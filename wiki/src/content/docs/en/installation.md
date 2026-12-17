---
title: Installation
description: Install Outlands with the installer, Prism / MultiMC pack, or Loader JAR.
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

The installer carries its configuration and Loader JAR. Replace `<version>` with the release you downloaded.

## Prism / MultiMC

Download `outlands-<version>-mmc.zip` and import it as an instance ZIP. The `-local` variant embeds the JAR itself; official releases normally use the pack without `-local`.

## Loader JAR (`universal`)

The Loader JAR is the current official Loader artifact. `universal` is only the historical artifact name; it does not mean an old release and it does not contain Minecraft itself. It is published to Maven for existing installation workflows and advanced users, and is also used by the installer and Prism / MultiMC pack. The download page shows file sizes and SHA-256 hashes.

```sh
sha256sum outlands-<version>.jar
```

## Verify downloads

Each version manifest records every artifact's `url`, `size`, and `sha256`. Expand the SHA-256 section on the download page to copy a checksum.

## MDK (Mod Development Kit)

The MDK is an Unimined Gradle project for mod developers. It is released for the same Loader version, but publication can lag. It is not required to play. The download page links to the matching release for each Loader version; a 404 means that version has not been published yet. See [all MDK Releases](https://github.com/Project-Outlands/MDK-Unimined/releases) for available kits.
