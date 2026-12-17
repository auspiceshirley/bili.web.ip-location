// ==UserScript==
// @name         Bilibili IP Location
// @name:zh-TW   Bilibili IP Location
// @name:ja      Bilibili IP Location
// @name:en      Bilibili IP Location
// @namespace    bili.web.ip-location
// @version      1.1.1
// @author       Shirley Auspice
// @license      MIT
// @description  一个用于显示网页版哔哩哔哩评论区用户 IP 归属地的浏览器脚本。
// @description:zh-TW  一個用於顯示網頁版嗶哩嗶哩評論區用戶 IP 歸屬地的瀏覽器腳本。
// @description:ja  ウェブ版ビリビリのコメント欄にユーザーの IP 所在地を表示するためのブラウザスクリプトです。
// @description:en  A browser script for displaying the IP locations of users in the comment section of the Bilibili web version.
// @icon         https://www.bilibili.com/favicon.ico
// @match        https://www.bilibili.com/*
// @match        https://t.bilibili.com/*
// @match        https://live.bilibili.com/*
// @match        https://manga.bilibili.com/*
// @grant        unsafeWindow
// @run-at       document-start
// ==/UserScript==

(function () {
  "use strict";

  const page = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
  const LANG_SEGMENTS = new Set([
    "zh-Hans",
    "zh-Hant",
    "en",
    "ja",
    "th",
    "ar",
    "pt",
    "es",
    "id",
    "ms",
    "ru",
    "tr",
    "vi",
  ]);

  function pageKey(href) {
    const url = new URL(href, page.location.href);
    const parts = url.pathname.split("/").filter(Boolean);
    if (LANG_SEGMENTS.has(parts[0])) parts.shift();
    return `${url.origin}/${parts.join("/")}`;
  }

  function locationOf(reply) {
    const text = reply && reply.reply_control && reply.reply_control.location;
    return typeof text === "string" ? text.trim() : "";
  }

  function escapeHtml(s) {
    return s.replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  }

  let routeGeneration = 0;

  function paintComment(host) {
    const root = host.shadowRoot;
    if (!root) return;

    const text = locationOf(host.data);
    let node = host._ipLocationNode;

    if (!text) {
      if (node) {
        if (node.isConnected) node.remove();
        host._ipLocationNode = null;
      }
      return;
    }

    if (node && node.isConnected) {
      if (node.textContent !== text) node.textContent = text;
      return;
    }

    const pubdate = root.querySelector("#pubdate");
    if (!pubdate) return;

    node = document.createElement("div");
    node.id = "location";
    node.setAttribute("data-bili-ip-location", "");
    node.textContent = text;
    pubdate.insertAdjacentElement("afterend", node);
    host._ipLocationNode = node;
  }

  function patchActionButtons(Ctor) {
    if (
      !Ctor ||
      typeof Ctor !== "function" ||
      !Ctor.prototype ||
      Ctor.prototype.__ipPatched
    )
      return Ctor;
    const update = Ctor.prototype.update;
    if (typeof update !== "function") return Ctor;

    Ctor.prototype.update = function (...args) {
      const result = update.apply(this, args);
      try {
        paintComment(this);
      } catch (_) {}
      return result;
    };
    Ctor.prototype.__ipPatched = true;
    return Ctor;
  }

  function hookCommentComponent() {
    const registry = page.customElements;
    if (!registry || registry.__ipPatched) return;
    registry.__ipPatched = true;
    const existing = registry.get("bili-comment-action-buttons-renderer");
    if (existing) patchActionButtons(existing);
    const define = registry.define;
    registry.define = new Proxy(define, {
      apply(target, thisArg, args) {
        const [name, ctor, ...rest] = args;
        if (
          name === "bili-comment-action-buttons-renderer" &&
          typeof ctor === "function"
        ) {
          return Reflect.apply(target, thisArg, [
            name,
            patchActionButtons(ctor),
            ...rest,
          ]);
        }
        return Reflect.apply(target, thisArg, args);
      },
    });
  }

  function patchLegacy(Ctor, variation) {
    if (!Ctor || !Ctor.prototype || Ctor.prototype.__ipPatched) return;
    ["_createListCon", "_createSubReplyItem"].forEach((method) => {
      const original = Ctor.prototype[method];
      if (typeof original !== "function") return;

      Ctor.prototype[method] = function (...args) {
        const result = original.apply(this, args);
        const text = locationOf(args[0]);
        if (
          !text ||
          typeof result !== "string" ||
          result.includes('id="location"')
        )
          return result;
        const safe = escapeHtml(text);
        if (variation) {
          return result.replace(
            /<span class="time">(.*?)<\/span>/,
            `<span class="time">$1&nbsp;&nbsp;${safe}</span>`,
          );
        }
        return result.replace(
          /<span class="reply-time">(.*?)<\/span>/,
          `<span class="reply-time">$1</span><span class="reply-location" id="location">${safe}</span>`,
        );
      };
    });
    Ctor.prototype.__ipPatched = true;
  }

  let legacyHookInstalled = false;

  function hookLegacy(variation) {
    const existingCtor = page.bbComment;
    if (existingCtor) patchLegacy(existingCtor, variation);
    if (legacyHookInstalled) return;

    const desc = Object.getOwnPropertyDescriptor(page, "bbComment");
    if (desc && !desc.configurable) return;
    if (
      desc &&
      Object.prototype.hasOwnProperty.call(desc, "value") &&
      !desc.writable
    ) {
      return;
    }

    const originalGetter = desc && desc.get;
    const originalSetter = desc && desc.set;
    if (desc && (originalGetter || originalSetter) && !originalSetter) return;

    let current = desc
      ? originalGetter
        ? originalGetter.call(page)
        : desc.value
      : existingCtor;

    try {
      Object.defineProperty(page, "bbComment", {
        configurable: true,
        enumerable: desc ? !!desc.enumerable : true,
        get() {
          if (originalGetter) return originalGetter.call(this);
          if (desc && !Object.prototype.hasOwnProperty.call(desc, "value")) {
            return undefined;
          }
          return current;
        },
        set(value) {
          if (originalSetter) {
            originalSetter.call(this, value);
            current = originalGetter ? originalGetter.call(this) : value;
          } else {
            current = value;
          }
          patchLegacy(value, variation);
        },
      });
      legacyHookInstalled = true;
    } catch (_) {}
  }

  const activeWaits = new Set();

  function waitForOnce(selector, timeout) {
    return new Promise((resolve) => {
      let observer = null;
      let timer = null;
      let settled = false;
      let cancelWait = null;

      const finish = (node) => {
        if (settled) return;
        settled = true;
        if (observer) {
          observer.disconnect();
          observer = null;
        }
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        if (cancelWait) activeWaits.delete(cancelWait);
        resolve(node);
      };

      cancelWait = () => finish(null);
      activeWaits.add(cancelWait);

      const root = document.documentElement || document;
      try {
        observer = new MutationObserver(() => {
          const node = document.querySelector(selector);
          if (node) finish(node);
        });
        observer.observe(root, { childList: true, subtree: true });

        const existing = document.querySelector(selector);
        if (existing) {
          finish(existing);
          return;
        }
      } catch (_) {
        finish(null);
        return;
      }

      timer = setTimeout(() => finish(null), timeout);
    });
  }

  async function waitFor(
    selector,
    timeout = 5000,
    retries = 1,
    generation = routeGeneration,
  ) {
    if (generation !== routeGeneration) return null;
    const found = document.querySelector(selector);
    if (found) return found;
    const node = await waitForOnce(selector, timeout);
    if (generation !== routeGeneration) return null;
    if (node) return node;
    if (retries <= 0) return null;
    return waitFor(selector, timeout, retries - 1, generation);
  }

  const CACHE_LIMIT = 200;
  const locationCache = new Map();
  const pendingRequests = new Map();

  function cacheSet(cv, loc) {
    if (locationCache.has(cv)) locationCache.delete(cv);
    while (locationCache.size >= CACHE_LIMIT) {
      const firstKey = locationCache.keys().next().value;
      if (firstKey === undefined) break;
      locationCache.delete(firstKey);
    }
    locationCache.set(cv, loc);
  }

  async function articleLocation(cv) {
    if (locationCache.has(cv)) return locationCache.get(cv);
    if (pendingRequests.has(cv)) return pendingRequests.get(cv);

    const promise = (async () => {
      try {
        const payload = await (
          await page.fetch(
            `https://api.bilibili.com/x/article/viewinfo?id=${cv}`,
            {
              credentials: "include",
            },
          )
        ).json();
        const rawLocation = payload && payload.data && payload.data.location;
        const loc = typeof rawLocation === "string" ? rawLocation.trim() : "";
        if (loc) cacheSet(cv, loc);
        return loc;
      } catch (_) {
        return "";
      } finally {
        pendingRequests.delete(cv);
      }
    })();

    pendingRequests.set(cv, promise);
    return promise;
  }

  function removeLocation(root) {
    if (!root) return;
    root.querySelectorAll("#location").forEach((node) => node.remove());
  }

  function upsertLocation(container, articleId, text, anchor, position) {
    if (!container) return;

    const existing = container.querySelector("#location");
    if (!text) {
      if (existing) existing.remove();
      return;
    }

    const nextText = `${text} · `;

    if (existing) {
      if (existing.dataset.articleId === String(articleId)) {
        if (existing.textContent !== nextText) existing.textContent = nextText;
        return;
      }
      existing.remove();
    }

    const node = document.createElement("span");
    node.id = "location";
    node.setAttribute("data-bili-ip-location", "");
    node.dataset.articleId = String(articleId);
    node.textContent = nextText;

    if (position === "afterbegin") {
      container.insertAdjacentElement("afterbegin", node);
    } else if (anchor && anchor.parentElement === container) {
      anchor.insertAdjacentElement("afterend", node);
    } else {
      container.insertAdjacentElement("afterbegin", node);
    }
  }

  async function paintOpus(state) {
    const gen = routeGeneration;
    const authorPub = await waitFor(".opus-module-author__pub");
    if (gen !== routeGeneration || !authorPub) return;

    const basic = state && state.detail && state.detail.basic;
    if (!basic || !basic.rid_str || basic.article_type !== 0) {
      removeLocation(authorPub);
      return;
    }

    const rid = String(basic.rid_str);
    const text = await articleLocation(rid);
    if (gen !== routeGeneration) return;

    upsertLocation(authorPub, rid, text, null, "afterbegin");
  }

  let stateHookInstalled = false;

  function ensureStateHook() {
    const desc = Object.getOwnPropertyDescriptor(page, "__INITIAL_STATE__");

    if (stateHookInstalled) {
      const currentState = page.__INITIAL_STATE__;
      if (currentState) paintOpus(currentState);
      return;
    }

    if (desc && !desc.configurable) {
      const currentState = page.__INITIAL_STATE__;
      if (currentState) paintOpus(currentState);
      return;
    }
    if (
      desc &&
      Object.prototype.hasOwnProperty.call(desc, "value") &&
      !desc.writable
    ) {
      const currentState = page.__INITIAL_STATE__;
      if (currentState) paintOpus(currentState);
      return;
    }

    const originalGetter = desc && desc.get;
    const originalSetter = desc && desc.set;
    if (desc && (originalGetter || originalSetter) && !originalSetter) {
      const currentState = page.__INITIAL_STATE__;
      if (currentState) paintOpus(currentState);
      return;
    }

    let state = desc
      ? originalGetter
        ? originalGetter.call(page)
        : desc.value
      : page.__INITIAL_STATE__;

    try {
      Object.defineProperty(page, "__INITIAL_STATE__", {
        configurable: true,
        enumerable: desc ? !!desc.enumerable : true,
        get() {
          if (originalGetter) return originalGetter.call(this);
          if (desc && !Object.prototype.hasOwnProperty.call(desc, "value")) {
            return undefined;
          }
          return state;
        },
        set(value) {
          if (originalSetter) {
            originalSetter.call(this, value);
            state = originalGetter ? originalGetter.call(this) : value;
          } else {
            state = value;
          }
          paintOpus(originalGetter ? originalGetter.call(this) : state);
        },
      });
      stateHookInstalled = true;
    } catch (_) {
      return;
    }

    if (state) paintOpus(state);
  }

  async function paintArticle(href) {
    const gen = routeGeneration;
    const match = pageKey(href).match(/\/cv(\d+)/);
    const cv = match && match[1];
    if (!cv) {
      ensureStateHook();
      return;
    }

    const detail = await waitFor(".article-detail");
    if (gen !== routeGeneration || !detail) return;

    const publish = detail.querySelector(".publish-text");
    const container = publish ? publish.parentElement : detail;
    if (!container) return;

    const text = await articleLocation(cv);
    if (gen !== routeGeneration) return;

    if (!text) {
      removeLocation(container);
      return;
    }

    upsertLocation(container, cv, text, publish, "afterend");
  }

  function route(href) {
    routeGeneration++;
    activeWaits.forEach((cancel) => cancel());
    const key = pageKey(href);
    const isArticleRoute =
      key.startsWith("https://www.bilibili.com/read/") ||
      key.startsWith("https://www.bilibili.com/opus/");

    if (!isArticleRoute) {
      document
        .querySelectorAll(
          ".article-detail #location, .opus-module-author__pub #location",
        )
        .forEach((node) => node.remove());
    }
    if (key.startsWith("https://www.bilibili.com/blackboard/feed-topic.html"))
      hookLegacy(false);
    else if (key.startsWith("https://www.bilibili.com/blackboard/"))
      hookLegacy(true);
    else if (key.startsWith("https://www.bilibili.com/blackroom/ban/"))
      hookLegacy(true);
    if (
      key.startsWith("https://www.bilibili.com/read/") ||
      key.startsWith("https://www.bilibili.com/opus/")
    ) {
      paintArticle(href);
    }
  }

  let currentHref = page.location.href;
  let historyHooked = false;

  function onRouteChange() {
    const href = page.location.href;
    if (href === currentHref) return;
    currentHref = href;
    try {
      route(href);
    } catch (_) {}
  }

  function hookHistory() {
    if (historyHooked) return;
    const history = page.history;
    if (!history || typeof history.pushState !== "function") return;

    let ok = 0;

    try {
      const origPush = history.pushState;
      history.pushState = function (...args) {
        const r = origPush.apply(this, args);
        onRouteChange();
        return r;
      };
      ok++;
    } catch (_) {}

    try {
      const origReplace = history.replaceState;
      history.replaceState = function (...args) {
        const r = origReplace.apply(this, args);
        onRouteChange();
        return r;
      };
      ok++;
    } catch (_) {}

    try {
      page.addEventListener("popstate", onRouteChange);
      ok++;
    } catch (_) {}

    if (ok > 0) historyHooked = true;
  }

  hookCommentComponent();
  hookHistory();
  route(currentHref);
})();
