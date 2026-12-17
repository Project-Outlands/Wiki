---
title: 发布元数据
description: Outlands R2 更新元数据的目录、渠道与缓存约定。
---

公开元数据基址：<https://updates.arcseekers.com>。

## 主要对象

| 路径 | 用途 |
|---|---|
| `/release-index.json` | 所有版本的完整索引 |
| `/channels/latest.json` | 最新稳定版 |
| `/channels/recommended.json` | 推荐稳定版 |
| `/channels/prerelease.json` | 最新预发布版 |
| `/versions/<version>.json` | 单个版本的不可变 manifest |
| `/changelog/<version>.md` | 单个版本的更新日志 |
| `/forge/promotions_slim.json` | Forge 兼容更新 JSON |

## 版本 manifest

manifest 使用不带 `v` 的 SemVer，并记录：

- `version`、`tag`、`channel`
- `releasedAt`、`minecraft`、`branch`、`commit`
- `changelog` 与 `githubRelease`
- `artifacts` 中的 `universal`、`installer`、`mmc`；其中 `universal` 是当前 Loader 主包的历史键名
- 每个产物的 `url`、`size`、`sha256`

## 缓存

- `/versions/*` 与 `/changelog/*`：长期不可变缓存。
- `/channels/*`、`/release-index.json` 与 Forge JSON：短 TTL 或重新验证。

下载页以 `release-index.json` 为主数据源；如果索引缺少渠道指向的版本，会尝试读取 `/versions/<version>.json`。因此旧索引或缺失的单版本对象不会直接让页面失效。
