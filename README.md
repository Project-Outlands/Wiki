# Outlands Web / Wiki

一个 Cloudflare Pages 项目，服务 `otl.arcseekers.com`：

```text
otl.arcseekers.com/                 → 中文门户
otl.arcseekers.com/en/              → English portal
otl.arcseekers.com/download/        → 中文下载页
otl.arcseekers.com/en/download/     → English download page
otl.arcseekers.com/download/versions/   → 所有版本
otl.arcseekers.com/wiki/            → 中文 Starlight Wiki
otl.arcseekers.com/wiki/en/         → English Starlight Wiki
updates.arcseekers.com              → Outlands R2 元数据
```

## 本地开发

需要 Node.js 26（见 `.nvmrc`）。

```sh
npm ci
npm run dev          # 门户与下载页，http://localhost:4321
npm run dev:wiki     # Wiki，http://localhost:4322/wiki
```

开发服务器将 `/__metadata` 代理到 `https://updates.arcseekers.com`，因此本地读取元数据不受浏览器 CORS 限制。生产构建直接读取 R2 公开域名。

## 构建与检查

```sh
npm run check
npm run build
npm run preview
```

构建分为两步：

1. 根 Astro 项目生成门户、下载页与所有版本页到 `dist/`。
2. `wiki/` 下的 Starlight 项目以 `base: '/wiki'` 生成到 `wiki/dist/`。
3. `scripts/assemble-site.mjs` 将 Wiki 输出合并到 `dist/wiki/`。

Cloudflare Pages 只需部署最终的 `dist/`。

## 部署

使用 Cloudflare Pages 的 **Git Integration**：Cloudflare 连接 GitHub 仓库后自动构建、部署，并为 PR 生成 Preview Deployment。

Pages 项目配置：

| 项目 | 值 |
|---|---|
| Framework preset | Astro |
| Root directory | 仓库根目录 |
| Build command | `npm ci && npm run build` |
| Build output directory | `dist` |
| Production branch | `main` |
| Environment variable | `NODE_VERSION=26` |

此方式不需要 `CLOUDFLARE_API_TOKEN` 或 `CLOUDFLARE_ACCOUNT_ID`。

仓库中的 `.github/workflows/check.yml` 只运行类型检查、构建和产物完整性验证，不执行部署，避免与 Cloudflare 重复发布。

## R2 CORS

生产下载页从 `otl.arcseekers.com` 跨源读取 `updates.arcseekers.com`。请确认 R2 bucket 的 CORS `AllowedOrigins` 包含：

```text
https://otl.arcseekers.com
```

本地开发使用代理，不需要把 localhost 加入生产 CORS。

## 目录

```text
src/pages/          门户、下载页、所有版本页
src/components/     共享布局与下载页组件
src/scripts/        下载页原生 TypeScript（无前端框架）
src/styles/         极简 low-tech 样式
wiki/               独立 Starlight 应用
scripts/            构建输出合并
public/             Pages headers、redirects、favicon
```

`dist/`、`wiki/dist/`、`.astro/`、`wiki/.astro/`、`node_modules/` 与 `.wrangler/` 都不会进入 Git。
