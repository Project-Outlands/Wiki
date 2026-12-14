---
title: 安装
description: 使用 Installer、Prism / MultiMC 整合包或通用 Jar 安装 Outlands。
---

## 环境要求

- Minecraft 1.12.2
- JDK 25（`java -version`）

## Installer

从[下载页](https://otl.arcseekers.com/download/)获取 `outlands-<version>-installer.jar`。

可以直接运行图形界面，也可以使用命令行：

```sh
java -jar outlands-<version>-installer.jar --installClient
```

服务端安装使用：

```sh
java -jar outlands-<version>-installer.jar --installServer
```

Installer 包含安装所需配置与通用 Jar。请将 `<version>` 替换为实际版本号。

## Prism / MultiMC

下载 `outlands-<version>-mmc.zip`，然后在启动器中作为实例 ZIP 导入。`-local` 变体包含 Jar 本身；正式发布通常使用不带 `-local` 的整合包。

## 通用 Jar

通用 Jar 位于 Maven 发布目录，适合已有安装流程或高级用户。下载页会显示文件大小与 SHA-256，便于校验。

```sh
sha256sum outlands-<version>.jar
```

## 验证下载

每个版本 manifest 都记录产物的 `url`、`size` 与 `sha256`。下载页的 SHA-256 区域可直接复制校验值。
