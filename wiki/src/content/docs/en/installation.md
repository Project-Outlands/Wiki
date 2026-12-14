---
title: Installation
description: Install Outlands with the installer, Prism / MultiMC pack, or universal JAR.
---

## Requirements

- Minecraft 1.12.2
- JDK 25 (`java -version`)

## Installer

Download `outlands-<version>-installer.jar` from the [download page](https://otl.arcseekers.com/en/download/).

Run the GUI directly, or use the command line:

```sh
java -jar outlands-<version>-installer.jar --installClient
```

For a server:

```sh
java -jar outlands-<version>-installer.jar --installServer
```

The installer carries its configuration and universal JAR. Replace `<version>` with the release you downloaded.

## Prism / MultiMC

Download `outlands-<version>-mmc.zip` and import it as an instance ZIP. The `-local` variant embeds the JAR itself; official releases normally use the pack without `-local`.

## Universal JAR

The universal JAR is published to Maven and is intended for existing installation workflows or advanced users. The download page shows file sizes and SHA-256 hashes.

```sh
sha256sum outlands-<version>.jar
```

## Verify downloads

Each version manifest records every artifact's `url`, `size`, and `sha256`. Expand the SHA-256 section on the download page to copy a checksum.
