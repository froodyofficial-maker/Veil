# Veil

**A free, one-click VPN for Windows.** Press one button and your browsing is encrypted through Cloudflare's
global network; switch on Full Tunnel to cover every app. No account, no setup, no servers to pick.

**[Download Veil](https://froodyofficial-maker.github.io/Veil/#download)** · [All downloads & checksums](https://github.com/froodyofficial-maker/Veil/tree/downloads)

| Build | For |
|---|---|
| [`Veil.exe`](https://github.com/froodyofficial-maker/Veil/raw/downloads/Veil.exe) | Intel / AMD (most PCs) |
| [`Veil-ARM64.exe`](https://github.com/froodyofficial-maker/Veil/raw/downloads/Veil-ARM64.exe) | Snapdragon / ARM (Surface Pro X, Copilot+ PCs) |

Windows 10 or 11. Veil isn't code-signed yet, so SmartScreen may warn on first launch: **More info → Run anyway**.
Check the file with `Get-FileHash .\Veil.exe` against [`SHA256SUMS.txt`](https://github.com/froodyofficial-maker/Veil/blob/downloads/SHA256SUMS.txt).

> **Tips for shared or public Wi-Fi:** (1) open Veil once at home or on a mobile hotspot first; each PC activates
> once, and after that it works on any network. (2) Press Disconnect when you're done rather than leaving it on all
> day (Veil also disconnects by itself after 45 idle minutes).

## Highlights

- **Instant:** zero-config Cloudflare WARP over MASQUE (HTTP/3, QUIC), with an HTTP/2 fallback raced in parallel.
- **System proxy (default):** covers browsers and proxy-aware apps, no admin rights needed. Optional **split
  tunneling** sends only the sites you choose through Veil.
- **Full Tunnel (Games / UDP):** routes every app, UDP and system-wide DNS through Veil, with a kill switch (Windows
  Filtering Platform) that blocks anything outside the tunnel, IPv6 included.
- **Runs in the background:** close the window and you stay protected, with a tray icon.
- **Verified:** checks with Cloudflare that your traffic really arrives over WARP, and that your real IP is hidden.
- **Your own server (optional):** deploys and manages a private VLESS + REALITY server over SSH.
- **One identity per PC:** created on first launch and stored only in your Windows profile, never in the download.

## This repository

This repository holds the website (`main`, served by GitHub Pages) and the downloads (`downloads` branch).

```
index.html            the site
assets/css, js, img   styles, scripts (the hero globe is the app's own), screenshots
assets/fonts          Inter (SIL OFL 1.1)
scripts/check-clean.sh  CI hygiene check: no binaries, configs, keys or tokens in git
```

Binaries are never committed to `main`. The `downloads` branch is a single orphan commit that contains exactly
the output of the app's `release.sh` (packaged from an explicit allowlist and scanned for configs, keys and
tokens). It is replaced, not appended to, for each release, so the repository doesn't grow with old binaries.

---

Veil is an independent project and is not affiliated with, endorsed by or sponsored by Cloudflare, Inc.
Cloudflare and WARP are trademarks of Cloudflare, Inc.
