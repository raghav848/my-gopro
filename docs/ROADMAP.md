# Roadmap

Camera: **GoPro HERO9 Black**. Phone: **iPhone 13**.

Goal: a web app + PWA (hosted on Vercel) that shows every preset as a card and, with one tap, sends that preset to the GoPro. Later, the reverse: read the camera's settings and save them as a new preset.

## Phase 1: Dashboard (done)

- [x] React + Vite app at the repo root, deployable to Vercel as-is.
- [x] Presets read from `presets/*.json` at build time, validated against the schema before every build.
- [x] Preset cards with a drawn preview that reflects lens, color profile and white balance (or a real still via `previewImage`).
- [x] Detail page: settings checklist grouped like the camera menus, tick state saved on the device, 50Hz / 60Hz switch, why / tips / variations, share link.
- [x] PWA: installable from Safari (Add to Home Screen), works offline, iPhone safe areas.

## Phase 2: One-tap apply over Bluetooth (built, needs a real-camera test)

- [x] Web Bluetooth client for the Open GoPro API (`src/lib/gopro/ble.ts`): connect, switch to Video mode, write settings one at a time, read each result.
- [x] HERO9 mapping (`src/lib/gopro/hero9.ts`) from the official Open GoPro SDK: Resolution (2), FPS (3), Anti-Flicker (134), Lens (121), HyperSmooth (135).
- [x] Per-setting result in the UI; settings that were sent are ticked in the checklist.
- [ ] **Test on the HERO9** with Chrome on a computer or Android, or Bluefy on the iPhone. Check:
  - HyperSmooth "On" is accepted as value 1 (the API calls it "Low").
  - Which anti-flicker values the HERO9 accepts (the app tries 3 then 1 for 50Hz, 2 then 0 for 60Hz).
  - Whether settings stay after the camera powers off.

### Why the iPhone can't do one-tap from Safari

Apple does not implement Web Bluetooth in any iOS browser, including Home Screen web apps. The Wi-Fi route does not help either: the camera's API is plain HTTP on `10.5.5.9`, which an HTTPS page is not allowed to call, and the phone loses internet while on the camera's Wi-Fi.

Options for one-tap from the iPhone:

1. **Bluefy** (works today): a free App Store browser with Web Bluetooth. Open the Vercel URL in it.
2. **Native wrapper** (later): package this same app with Capacitor and a BLE plugin, so it installs as a real iPhone app. Needs a Mac with Xcode and an Apple developer account to install on the phone.

## Phase 3: Camera to web

- [ ] "Read from camera": query the current settings over BLE and show them as a draft preset card.
- [ ] "Save": download the JSON, or open a GitHub pull request to this repo with the new file, so Vercel redeploys with it.

## Not possible with the public API on HERO9

Setting Protune values (shutter, ISO, white balance, EV, sharpness, color, bit rate, wind) and creating named custom presets. These stay as a checklist.
