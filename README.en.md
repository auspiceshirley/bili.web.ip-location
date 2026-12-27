# Bilibili IP Location

A browser script for displaying the IP location of users in the comment section of the Bilibili web version.

[简体中文](README.md) | [繁體中文](README.zh-Hant.md) | [日本語](README.ja.md) | [English](README.en.md)

## Principle

The comment section on the Bilibili web version does not lack IP locations; they are simply not displayed on the page. What this script does is retrieve the data and then display it in an appropriate location.

## Usage

1. Install a script manager such as [Tampermonkey](https://github.com/Tampermonkey/tampermonkey) or [Violentmonkey](https://github.com/violentmonkey/violentmonkey);
2. Click the installation link to jump to the script manager's userscript installation page;

- [Install from Greasy Fork](https://greasyfork.org/scripts/599408) ![Greasy Fork Downloads](https://img.shields.io/greasyfork/dt/599408?style=float&color=%2367AC09)
- [Install from Github Release](https://github.com/auspiceshirley/bili.web.ip-location/releases/latest/download/bili.web.ip-location.user.js) ![GitHub Downloads (all assets, all releases)](https://img.shields.io/github/downloads/auspiceshirley/bili.web.ip-location/total?style=float&color=%2367AC09)
- [Install from jsDelivr](https://cdn.jsdelivr.net/gh/auspiceshirley/bili.web.ip-location@latest/bili.web.ip-location.user.js) ![jsDelivr hits (GitHub)](https://img.shields.io/jsdelivr/gh/hy/auspiceshirley/bili.web.ip-location?style=float&color=%2367AC09)

3. Install the script, then refresh the Bilibili website page that has a comment section.

## Features

As the name suggests, this script is used to display the IP location of comment users in the comment section of the Bilibili web version.

## Limitations

1. Comments made before the IP location feature was launched did not contain IP information in the first place, so they naturally cannot be displayed;

2. The personal space [space.bilibili.com](https://space.bilibili.com) webpage data interface does not provide the user's IP location information, so it cannot be displayed;

3. This script is written based on the existing webpage structure. When the names and structures of Bilibili's webpage components change, the script's functionality may become ineffective.
