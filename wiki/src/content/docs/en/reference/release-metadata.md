---
title: Release metadata
description: Layout, channels, and caching for Outlands R2 update metadata.
---

Public metadata base URL: <https://updates.arcseekers.com>.

## Main objects

| Path | Purpose |
|---|---|
| `/release-index.json` | Complete index of all releases |
| `/channels/latest.json` | Latest stable release |
| `/channels/recommended.json` | Recommended stable release |
| `/channels/prerelease.json` | Latest prerelease |
| `/versions/<version>.json` | Immutable manifest for one version |
| `/changelog/<version>.md` | Release notes for one version |
| `/forge/promotions_slim.json` | Forge-compatible update JSON |

## Version manifest

A manifest uses SemVer without the `v` prefix and records:

- `version`, `tag`, and `channel`
- `releasedAt`, `minecraft`, `branch`, and `commit`
- `changelog` and `githubRelease`
- `universal`, `installer`, and `mmc` under `artifacts`; `universal` is the historical key for the current Loader JAR
- `url`, `size`, and `sha256` for each artifact

## Caching

- `/versions/*` and `/changelog/*`: long-lived immutable caching.
- `/channels/*`, `/release-index.json`, and the Forge JSON: short TTLs or revalidation.

The download page treats `release-index.json` as its primary data source. If a channel points to a version missing from the index, it tries `/versions/<version>.json`, so an older index or a missing per-version object does not immediately break the page.
