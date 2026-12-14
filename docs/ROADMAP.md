# Roadmap

Camera: **GoPro HERO9 Black**. Phone: **iPhone 13**.

Goal: a web app + PWA (hosted on Vercel) that shows every preset as a card and gets a whole preset onto the GoPro with no manual menu work.

## Phase 1: Dashboard (done)

- [x] React + Vite app at the repo root, deployable to Vercel as-is.
- [x] Presets read from `presets/*.json` at build time, validated against the schema before every build.
- [x] Preset cards with a drawn preview that reflects lens, color profile and white balance (or a real still via `previewImage`).
- [x] Detail page: settings table, 50Hz / 60Hz switch, why / tips / variations, share link.
- [x] PWA: installable from Safari (Add to Home Screen), works offline, iPhone safe areas.

## Phase 2: Apply a whole preset automatically (built, needs a real-camera test)

### Why QR codes (GoPro Labs) and not only Bluetooth

| Route | Protune (shutter, ISO, WB, EV, sharpness, color, bit rate) | Works from iPhone Safari |
|---|---|---|
| Open GoPro Bluetooth API | **No**: not exposed for the HERO9 (checked against GoPro's SDK, both the 2021 and current versions) | No (no Web Bluetooth on iOS) |
| Camera Wi-Fi HTTP API | Only via undocumented setting IDs | No (HTTPS page can't call the camera's plain-HTTP address) |
| **GoPro Labs QR codes** | **Yes**, documented by GoPro | **Yes**: the camera reads the code off the screen |

- [x] `src/lib/gopro/labsQr.ts` builds the Labs command per preset, following GoPro's command reference and the order of their own QR builder.
- [x] QR code on each preset page, with a full-screen view that keeps the screen awake.
- [x] Verified: every rendered QR code decodes back to the exact expected command.
- [x] Optional Bluetooth panel (`src/lib/gopro/ble.ts`, `hero9.ts`) for Anti-Flicker, the one setting QR codes can't change.
- [ ] **Test on the HERO9** with Labs v1.72.70 installed:
  - Scan each code and check every value in the camera menus.
  - Check 25 fps sticks when Anti-Flicker is 50Hz (and whether it needs to be).
  - Bluetooth (Chrome, Android or Bluefy): check Anti-Flicker values (the app tries 3 then 1 for 50Hz, 2 then 0 for 60Hz).

### Limits

- Labs on the HERO9 can't create named presets (that's HERO12+), so a scan rewrites the current video preset. Switching looks = scanning another code.
- Anti-Flicker and Wind have no QR command. Anti-Flicker is set once per country (or by Bluetooth); Wind stays on the camera's Auto.

## Phase 3: Camera to web

- [ ] "Read from camera" over Bluetooth: show the camera's current basic settings as a draft preset card.
- [ ] "Save": download the JSON, or open a GitHub pull request to this repo with the new file, so Vercel redeploys with it.
- [ ] Optional native iPhone wrapper (Capacitor) if Bluetooth from Safari is ever needed. Needs a Mac with Xcode.
