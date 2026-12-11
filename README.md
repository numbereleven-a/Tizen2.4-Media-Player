# Tizen2.4 Media Player

[README на русском](README_RU.md)

Lightweight local USB media player for Samsung Smart TVs running **Tizen 2.4** (video, photos, and audio via Samsung `AVPlay`).

## Why use this instead of the stock TV player

- **Compact bottom OSD:** All playback controls sit in a single slim bar at the bottom instead of covering the top and center of the frame. Choose from 3 sizes (`Mini`, `Compact`, `Normal`) — down to ~10% of screen height.
- **Faster D-pad seeking:**
  - Press `◄` / `►` directly while the panel is hidden to scrub with dynamic acceleration (`×1` → `×3` → `×6`), target time + delta preview bubble, and a `380 ms` commit delay so the decoder is not choked on every click.
  - Separate configurable steps for timeline arrows (`10s` / `30s` / `1m`) and `◄◄` / `►►` (`30s` / `1m` / `5m`).
  - **5 equal-interval jump tiles** above the seek bar for quick jumps across long movies.
  - Dedicated **Restart (`0:00`)** button right on the control bar.

> **Why are there no seek preview thumbnails?**
> On Samsung Tizen 2.4 web apps, `webapis.avplay` is a single-instance hardware decoder with no API to extract preview frames from arbitrary timestamps while a video is playing, and HTML5 `<video>` / `<canvas>` cannot decode large local MKV/AC3 USB files on WebKit 538.1. Opening a second decoder or interrupting the active stream would stall playback, so the player uses 5 time-jump tiles and accelerating delta scrubbing instead.

## Screenshots

### Compact bottom playback bar & 5 jump segments

![Player bottom OSD](docs/screenshots/player-osd.png)

### USB file browser (grid view)

![USB file browser](docs/screenshots/browser.png)

---

> **Supported OS:** Built and tested for **Tizen 2.4** (Samsung 2015–2016 J/K series). Other Tizen versions have not been tested.

**Tested device:**

| TV | Tizen | Confirmed operation |
|---|---|---|
| Samsung UE50KU6000 (KU6000 series) | 2.4.0 | USB file browsing (including `>2 GB` MKV via hybrid `filesystem` + `content` API), hardware `AVPlay` playback, seeking, audio/subtitle track switching, resume history, photo viewer |

| | |
|---|---|
| App name | Tizen2.4 Media Player |
| Supported OS | Samsung Smart TV — Tizen 2.4 (WebKit 538.1, pure ES5); no other OS tested |
| Playback engine | Samsung `webapis.avplay` (hardware video/audio) + `<img>` photo viewer |
| Media source | Local USB drives (with hybrid `tizen.filesystem` + `tizen.content` support for `>2 GB` files) |
| Interface language | English and Russian (auto-detected, switchable in Settings) |
| License | MIT; see [LICENSE](LICENSE) |
| Release | [Download the installation package](https://github.com/numbereleven-a/Tizen2.4-Media-Player/releases/latest) |

## Install

The release ZIP contains one unsigned `.wgt`. Sign it with a Samsung certificate profile that includes your TV's DUID before installation. Personal certificates and device-specific signatures are not included.

1. Download the release ZIP from the [latest release](https://github.com/numbereleven-a/Tizen2.4-Media-Player/releases/latest) and extract the `.wgt`. For the CLI steps below, open the `.wgt` as a ZIP and extract its contents into `extracted_folder`.
2. Install Tizen Studio with Samsung TV Extension and Certificate Manager.
3. Enable Developer Mode on your TV, connect it, and create a Samsung certificate profile for your TV's DUID. See Samsung's [certificate guide](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/creating-certificates.html) and [TV connection guide](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/tv-device.html).
4. Package and sign the widget with your certificate profile:
   ```text
   tizen package -t wgt -s YOUR_CERTIFICATE_PROFILE -o out -- extracted_folder
   ```
5. Install the signed `.wgt` on the connected TV and launch **Tizen2.4 Media Player** from Apps.

### Updating an existing installation

Sign updates with the same author certificate and install over the existing app to preserve preferences and saved resume positions. Uninstalling clears local data.

## Controls

### Playback

| Button | Action |
|---|---|
| `OK` | Show bottom OSD (focused on Play/Pause); press again to toggle pause/play |
| `◄` / `►` (OSD hidden or on timeline) | Scrub timeline with `×1` / `×3` / `×6` acceleration (`380 ms` commit delay) |
| `▲` / `▼` (OSD visible) | Switch focus between control bar, timeline, and 5 jump tiles |
| `◄◄` / `►►` | Jump backward / forward by configured step (`30s` / `1m` / `5m`) |
| `INFO` | Toggle playback OSD |
| `BACK` | Close settings or OSD first (with `1.2 s` grace after auto-hide); press again when hidden to exit to file list |
| `STOP` | Stop playback and return to file list |

### File browser

| Button | Action |
|---|---|
| Arrows | Navigate folders and files (`►` at row edge or `▲` at top opens header actions) |
| `OK` / `PLAY` | Open folder or play media |
| `INFO` / `TOOLS` / `GREEN` | Open browser settings (language, filter, view mode, preview mode, sort, OSD size, seek steps, repeat, aspect) |
| `YELLOW` / `BLUE` / `RED` | Cycle view mode / cycle media filter / rescan USB drives |
| `BACK` | Go up one folder (or exit app from drive root) |

## Limitations

- **Hardware codecs:** Uses the TV's built-in `AVPlay` decoder, so codec and container support matches what the TV hardware supports natively.
- **No external subtitle files:** Only embedded subtitle tracks inside the media container are supported (no external `.srt` / `.ass` loading yet).
- **USB only:** No DLNA, SMB, or network streaming.
- **No seek preview thumbnails:** Explained in the note at the top.
- **Track language labels:** Some MKV files report empty track language metadata through Tizen 2.4 `AVPlay` and are shown by index (`#1`, `#2`).

## Build from source

Requirements: Node.js (for ES5 syntax check) and Tizen Studio CLI with a Samsung TV certificate profile.

```powershell
node --check ./app/js/app.js
tizen package -t wgt -s YOUR_CERTIFICATE_PROFILE -o out -- ./app
```

Notes:
- Keep `app/js/app.js` strict ES5 (no `let`/`const`/arrow functions and no block-scoped `function` declarations inside `if`/`for`/`try` for WebKit 538.1).
- Update the version in both `app/config.xml` and `app/js/app.js` before packaging a new release.

[![Downloads](https://img.shields.io/github/downloads/numbereleven-a/Tizen2.4-Media-Player/total?label=Downloads)](https://github.com/numbereleven-a/Tizen2.4-Media-Player/releases)

## ☕ Support development

If you find this project useful, you can support its continued development.

- **Boosty** — [boosty.to/numbereleven](https://boosty.to/numbereleven)
- **Telegram Wallet** — USDT on the TON network

![TON wallet QR code](.github/assets/TON.png)

~~~
UQCPR4mSZ_FgQ54Ng-0pHg8ZuBA3OtPQFccw9CKCyFGWBPFU
~~~

Thank you for your support!
