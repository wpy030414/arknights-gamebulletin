# AGENTS.md

本仓库是明日方舟公告页构建产物的忠实副本，只改了取数地址；动手前先读 docs/ARCHITECTURE.md。

## 概述

- 本项目是什么：`ak-webview.hypergryph.com/gameBulletin` 的离线可部署副本，数据经 `p.xrl.im` 代理读取。

## 边界与范围

- 范围内：镜像原站产物、把取数地址改到代理、加部署前缀、本地预览与 Pages 发布。
- 非目标（明确排除）：重写界面、引入框架与构建工具链、补字体、实现游戏内跳转。

## Agent 操作指南

- 如何理解本项目：
  - `web/` 是原站产物的逐字节副本，除下面两处外**不得改动**。
  - 允许的改动只有两处：取数地址（`web/commons.98dcd4.js` 的 fetch 适配器）与代理主机选择。
  - 部署前缀不写进 `web/`，只由 `scripts/build.mjs` 在拷贝到 `dist/` 时替换。
- 全局规则 / 约定：
  - 升级上游产物时整目录替换 `web/`，然后重新施加那两处改动，并逐文件 diff 确认差异仅此两处。
  - 不要再引入 vp / Vite / Tailwind / shadcn 之类的脚手架，原产物自带样式。

## 目录速查

- `web/` — 原站构建产物（含已改动的取数逻辑）
- `web/assets/img/` — 原站页头纹理与罗德岛水印
- `scripts/build.mjs` — 前缀改写并输出 `dist/`
- `scripts/serve.mjs` — 本地预览 `dist/`（缺失时回退 `web/`）
- `.github/workflows/deploy.yml` — GitHub Pages 发布，注入 `PAGES_BASE_PATH`
- `docs/` — PRD、架构与决策记录