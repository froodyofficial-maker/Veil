## Veil 1.10.0 for Windows

**Download:** `Veil.exe` (Intel / AMD, most PCs) or `Veil-ARM64.exe` (Snapdragon / ARM). The zip has both plus a README and licences.

### New: works when port 443 is blocked (Instant)
- Veil still races HTTP/3 (UDP 443) and HTTP/2 (TCP 443) first. If neither gets through within a few seconds, it automatically checks Cloudflare's other MASQUE ports (8443, 4443, 8095, 4500, 1701, 500) on the usual addresses and on other addresses in Cloudflare's WARP ranges, over HTTP/3 and HTTP/2, many at once, and connects to the first that answers. Progress is shown while it checks.
- The address, port and transport that worked are remembered (`%APPDATA%\Veil\warp-endpoint.json`) and tried first next time, so later connects are quick. Settings → Reset WARP identity clears it.
- On HTTP/2, the start of each secure connection (the TLS ClientHello) is sent in small pieces, split inside the server name, so simple filters that look for it in one packet let it through.
- First-time activation does the same, and also tries Cloudflare's other client-API addresses and HTTPS ports if the usual one is blocked (always verified as api.cloudflareclient.com).
- If nothing answers anywhere, Veil says plainly that the network is blocking Cloudflare WARP and offers a one-click switch to **My server** (VLESS + REALITY), which doesn't use Cloudflare.
- The connection details show the port in use, e.g. *HTTP/3 (QUIC) over UDP 8443*.

### Verify
```
Get-FileHash .\Veil.exe -Algorithm SHA256
```
Compare with `SHA256SUMS.txt`. Veil isn't code-signed yet: on first launch choose **More info → Run anyway**.

Veil is an independent project, not affiliated with Cloudflare, Inc.
