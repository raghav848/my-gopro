# Roadmap: preset dashboard + one-click apply

Camera: **GoPro HERO9 Black**.

Goal: a web page (hosted on Vercel) that shows every preset as a card, and with one click sends that preset to the GoPro. Later, the reverse: read the camera's current settings and save them as a new preset.

## Phase 1: Dashboard (read-only)

- Next.js (or plain Vite + React) app in `web/`, deployed to Vercel.
- At build time, read `presets/*.json` and validate them against `schema/preset.schema.json`.
- One card per preset: name, summary, tags, key values (Res / FPS / Lens / Shutter / ISO), and a short sample clip or still as the preview image.
- Detail view: full settings table, the `why` and `tips` text, and a 50Hz / 60Hz toggle that applies `regionVariants`.
- Adding a preset = adding a JSON file to `presets/`. Vercel redeploys on push.

## Phase 2: One-click apply to the camera (Web Bluetooth)

### Why Bluetooth and not Wi-Fi

GoPro's official **Open GoPro** API works over two links:

| Link | From a Vercel web page | Notes |
|------|------------------------|-------|
| **Bluetooth LE** | Works via the Web Bluetooth API | Settings can be read and written over BLE. This is the route. |
| Wi-Fi (HTTP at `10.5.5.9:8080`) | Blocked | The page is HTTPS, the camera is plain HTTP on a local address, so the browser refuses (mixed content / private network access). The phone also loses internet while on the camera's Wi-Fi. |

### Browser support (important)

- Works: **Chrome or Edge** on Windows, macOS, Android, ChromeOS.
- Does not work: **Safari on iPhone/iPad, and every iOS browser** (Apple does not expose Web Bluetooth). From an iPhone you would need a Web Bluetooth browser app (e.g. Bluefy) or a small native app later.

### Flow

1. User clicks **Apply to GoPro** on a card.
2. Page calls `navigator.bluetooth.requestDevice` filtered on the GoPro BLE service; the browser shows its device picker.
3. First time only: camera must be in pairing mode (Preferences > Wireless Connections > Connect Device).
4. Page maps each preset value (e.g. `lens: "Linear"`) to its Open GoPro setting ID and option ID, and writes them one by one to the settings characteristic, checking each response.
5. Card shows per-setting success/failure. Anything the model does not support is skipped and reported.

### Work items

- [ ] Update the HERO9 to the latest firmware first. Open GoPro needs HERO9 firmware v1.70 or later.
- [ ] Spike: connect from Chrome to the camera and change one setting (e.g. resolution). This proves pairing works through Web Bluetooth before building anything else.
- [ ] `web/lib/opengopro-map.ts`: table from our menu labels to Open GoPro setting/option IDs, for the HERO9 Black. Take IDs from the official Open GoPro spec for the HERO9 and its firmware; do not guess them. Some settings may not be writable over the API on the HERO9; the spike should list which ones are.
- [ ] Order of writes: resolution and FPS first (they limit which lens and HyperSmooth values are allowed), then lens, HyperSmooth, then Protune values.
- [ ] Read the camera model on connect and warn if it is not a HERO9 Black (in case another camera is added later).
- [ ] Check whether settings written over the API stick after power off on the HERO9. If not, the page applies them to the active preset each session, or you save them as a custom preset on the camera by hand once.

## Phase 3: Camera to web

- [ ] "Read from camera": query the current settings over BLE and show them as a draft preset card.
- [ ] "Save": either download the JSON, or open a GitHub pull request to this repo with the new file (needs a GitHub login in the app), so Vercel redeploys with it.

## Open questions

- Mostly desktop Chrome, Android, or iPhone? (Decides whether Web Bluetooth is enough.)
