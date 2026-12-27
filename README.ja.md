# Bilibili IP Location

ウェブ版ビリビリのコメント欄にユーザーの IP 所在地を表示するためのブラウザスクリプトです。

[简体中文](README.md) | [繁體中文](README.zh-Hant.md) | [日本語](README.ja.md) | [English](README.en.md)

## 原理

ビリビリのウェブ版コメント欄に IP 所在地がないわけではなく、ページ上に表示されていないだけです。このスクリプトが行うことは、データを取得し、適切な位置にデータを表示することです。

## 使い方

1. [Tampermonkey](https://github.com/Tampermonkey/tampermonkey)、[Violentmonkey](https://github.com/violentmonkey/violentmonkey) などのスクリプトマネージャーをインストールします；
2. インストールリンクをクリックして、スクリプトマネージャーのユーザースクリプトインストール画面に移動します；

- [Greasy Fork からインストール](https://greasyfork.org/scripts/599408) ![Greasy Fork Downloads](https://img.shields.io/greasyfork/dt/599408?style=float&color=%2367AC09)
- [Github Release からインストール](https://github.com/auspiceshirley/bili.web.ip-location/releases/latest/download/bili.web.ip-location.user.js) ![GitHub Downloads (all assets, all releases)](https://img.shields.io/github/downloads/auspiceshirley/bili.web.ip-location/total?style=float&color=%2367AC09)
- [jsDelivr からインストール](https://cdn.jsdelivr.net/gh/auspiceshirley/bili.web.ip-location@latest/bili.web.ip-location.user.js) ![jsDelivr hits (GitHub)](https://img.shields.io/jsdelivr/gh/hy/auspiceshirley/bili.web.ip-location?style=float&color=%2367AC09)

3. スクリプトをインストールし、コメント欄があるビリビリのウェブサイトページを更新します。

## 機能

名前の通り、このスクリプトはビリビリのウェブ版コメント欄にコメントユーザーの IP 所在地を表示するためのものです。

## 制限

1. IP 所在地機能が導入される前のコメントには、そもそも IP 情報が含まれていないため、当然表示できません；

2. 個人スペース [space.bilibili.com](https://space.bilibili.com) のウェブデータインターフェースは、そのユーザーの IP 所在地情報を提供していないため、表示できません；

3. 本スクリプトは既存のウェブ構造に基づいて作成されているため、ビリビリのウェブコンポーネントの名称や構造が変更された場合、スクリプトの機能が失效する可能性があります。
