# ARCHITECTURE — 明日方舟公告页游戏外浏览版

## 系统概述

```
浏览器
  └─ 原站产物（React 18 + axios，rem 布局）
       ├─ 静态资源 ──▶ /<base>/…（仓库内 web/ 的副本，dist 扁平结构）
       │                └─ 字体文件缺失，回退系统字体
       └─ axios fetch 适配器
            └─ /api/game/* ──改写──▶ https://p.xrl.im/?url=<encodeURIComponent(官方地址)>
                                          └─▶ ak-webview.hypergryph.com
```

## 核心模块

| 模块 | 职责 |
|------|------|
| `web/` | 原站构建产物，除取数逻辑外逐字节保持上游 |
| `scripts/build.mjs` | 拷贝 `web/` 到 `dist/`，并把绝对资源路径改成部署前缀 |
| `scripts/serve.mjs` | 本地预览 `dist/`（无构建时回退 `web/`），剥离前缀映射到扁平目录 |
| `.github/workflows/deploy.yml` | 注入 `PAGES_BASE_PATH`、构建、发布 Pages |

## 模块关系

- `build.mjs` 只读 `web/`，只写 `dist/`；`web/` 本身不含任何部署前缀。
- `serve.mjs` 与静态托管走同一套 URL 规则，因此本地能跑通即部署也能跑通。

## 数据流

- 列表：`GET /api/game/bulletinList?target=…` → fetch 适配器改写 → 代理 → 按 `category` 分组渲染。
- 详情：`GET /api/game/bulletin/<cid>` → 同上。
- 已读：写入浏览器本地存储，不经过网络。

## 外部系统

- `ak-webview.hypergryph.com`：公告接口，无 CORS。
- `p.xrl.im`：公共 CORS 代理，回显 `access-control-allow-origin: *`。
- `web.hycdn.cn`：公告配图（运行时直接引用）。
- GitHub Pages：静态托管。

## 重要技术边界

- 取数改动位置：`web/commons.98dcd4.js` 中 axios 的 fetch 适配器入口，以及适配器优先级改为 `["fetch","xhr","http"]`。这是把 `R="/api/game"` 留给上游原值、同时让它走代理的唯一位置。
- 前缀改写：上游写死 `https://web.hycdn.cn/arknights/webview/` 与 `/arknights/webview/` 两种形式，且前者包含后者；`build.mjs` 先把两者替换为同一标记，再统一还原为 `<prefix>/`（dist 内部是扁平结构，资源直接位于站点前缀下）。
- 字体：`web/assets/fonts/` 不随仓库分发，对应的 CSS `@font-face` 请求会 404，浏览器自动回退系统字体。
- 原站把字号写在 rem 上，根字号随视口变化，这是缩放的唯一来源。