# arknights-gamebulletin

明日方舟游戏内「公告」页的游戏外浏览版。仓库内保存的是原站构建产物的忠实副本，仅改了取数地址。

## 这是什么？

- 定位：让 `https://ak-webview.hypergryph.com/gameBulletin` 能在任何浏览器中打开。
- 解决的核心问题：原页与公告接口都只在游戏 WebView 内可用，接口不返回 CORS 头。

## 为什么存在？

- 背景 / 动机：保留原站未经改写的界面与行为，只把数据请求转到可跨域访问的代理上。

## 如何安装和运行？

- 前置要求：Node 26（`.nvmrc`），无需联网安装依赖（项目没有 `node_modules`）。
- 安装步骤：无。
- 运行 / 启动：
  - 开发预览：`pnpm dev`（先构建到 `dist/`，再在 `http://localhost:5173/` 提供服务）
  - 构建：`pnpm build`（产物在 `dist/`）
  - 部署前缀：`PAGES_BASE_PATH=/<repo>/ pnpm build`；省略或设为 `/` 即根路径部署

## 当前状态

- 阶段：可用
- 已知限制：
  - 数据依赖公共代理 `p.xrl.im`，其可用性不受本项目控制。
  - 仓库不含字体文件（体积原因），页面回退到系统字体。
  - 原站的 `uniwebview://` 游戏内跳转、与客户端的 JS Bridge 在浏览器中不可用（与在原浏览器里打开原站表现一致）。

## 核心技术

- 原站产物：rspack 打包的 React 18 + axios + better-scroll，rem 布局。
- 构建：`scripts/build.mjs`（纯 Node，无第三方依赖）。
- 本地服务：`scripts/serve.mjs`。