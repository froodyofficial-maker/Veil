# Veil

**A free, one-click VPN for Windows.** Press one button and your connection is encrypted through Cloudflare's
global network. No account, no setup, no servers to pick.

**[Download Veil](https://froodyofficial-maker.github.io/Veil/#download)** · [Latest release](https://github.com/froodyofficial-maker/Veil/releases/latest)

| Build | For |
|---|---|
| [`Veil.exe`](https://github.com/froodyofficial-maker/Veil/releases/latest/download/Veil.exe) | Intel / AMD (most PCs) |
| [`Veil-ARM64.exe`](https://github.com/froodyofficial-maker/Veil/releases/latest/download/Veil-ARM64.exe) | Snapdragon / ARM (Surface Pro X, Copilot+ PCs) |

Windows 10 or 11. Veil isn't code-signed yet, so SmartScreen may warn on first launch: **More info → Run anyway**.
Check the file with `Get-FileHash .\Veil.exe` against `SHA256SUMS.txt` in the release.

> **Tip for shared Wi-Fi (school, office, dorm):** open Veil once at home or on a mobile hotspot first. Each PC
> activates once; after that it works on any network.

## Highlights

- **Instant:** zero-config Cloudflare WARP over MASQUE (HTTP/3, QUIC), with an HTTP/2 fallback raced in parallel.
- **Full Tunnel (Games / UDP):** routes every app through Veil, with DNS leak protection via Windows Filtering Platform.
- **Runs in the background:** close the window and you stay protected, with a tray icon.
- **Verified:** checks with Cloudflare that your traffic really arrives over WARP, and that your real IP is hidden.
- **Your own server (optional):** deploys and manages a private VLESS + REALITY server over SSH.
- **One identity per PC:** created on first launch and stored only in your Windows profile, never in the download.

## This repository

This repository holds the website (served by GitHub Pages from `main`) and the release downloads (GitHub Releases).

```
index.html            the site
assets/css, js, img   styles, scripts (the hero globe is the app's own), screenshots
assets/fonts          Inter (SIL OFL 1.1)
scripts/check-clean.sh  CI hygiene check: no binaries, configs, keys or tokens in git
```

Binaries are never committed. Each release is built and packaged by the app's `release.sh` from an explicit
allowlist, and scanned for configs, keys and tokens before upload.

---

Veil is an independent project and is not affiliated with, endorsed by or sponsored by Cloudflare, Inc.
Cloudflare and WARP are trademarks of Cloudflare, Inc.
