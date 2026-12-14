---
title: Install notes
description: "How to open the unsigned YouTube Music Desktop builds the first time: macOS Gatekeeper, Windows SmartScreen, and Linux AppImage or .deb."
---

# Install notes

The installers are not signed with a paid developer certificate, so each system shows a warning on first launch. The steps below get past it. Only do this for files you downloaded from the [official releases](https://github.com/matheusgrandi/youtube-music-desktop/releases/latest).

## macOS (Gatekeeper)

The macOS download is a universal build and runs natively on both Apple Silicon and Intel Macs.

1. Open the `.dmg` and drag the app to **Applications**.
2. Try to open the app. macOS says it cannot verify the developer.
3. Open **System Settings → Privacy & Security**, scroll to the Security section and click **Open Anyway** next to the app's name, then confirm.

Alternatively, run `xattr -dr com.apple.quarantine "/Applications/YouTube Music Desktop.app"` in Terminal.

## Windows (SmartScreen)

1. Run the `.exe` installer. Windows shows "Windows protected your PC".
2. Click **More info**, then **Run anyway**.
3. Follow the installer.

## Linux AppImage

Make the file executable, then run it:

```sh
chmod +x YouTube-Music-Desktop-*.AppImage
./YouTube-Music-Desktop-*.AppImage
```

You can also right-click the file, open **Properties → Permissions** and allow executing it as a program.

## Linux deb

```sh
sudo apt install ./youtube-music-desktop-*.deb
```
