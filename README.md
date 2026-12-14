# my-gopro

Five tuned video presets for the **GoPro HERO9 Black**, stored as JSON, plus a web app / PWA that shows them as cards and sends them to the camera over Bluetooth.

The main reason this exists: **out of the box, GoPro indoor footage looks worse than a modern phone.** The fix is mostly about stopping the camera from choosing a slow shutter and very high ISO indoors.

## The 5 presets

| # | Preset | Res / FPS | Lens | HyperSmooth | Shutter | ISO | Color | Best for |
|---|--------|-----------|------|-------------|---------|-----|-------|----------|
| 1 | [Indoor Clean](presets/01-indoor-clean.json) | 4K / 30 (25*) | Linear | On | 1/60 (1/50*) | 100–800 | GoPro, 4000K | Rooms, offices, restaurants |
| 2 | [Low Light / Night](presets/02-low-light-night.json) | 2.7K / 24 (25*) | Wide | On | 1/48 (1/50*) | 100–1600 | GoPro, EV -0.5 | Evenings, concerts, streets |
| 3 | [Cinematic 24p](presets/03-cinematic.json) | 5K / 24 | Linear | On | 1/48 + ND | 100–400 | Flat, 5500K | Travel films, B-roll to grade |
| 4 | [Action / Sports](presets/04-action-sports.json) | 4K / 60 | Wide | High | Auto | 100–400 | GoPro | Bike, ski, run, water (daylight) |
| 5 | [Vlog / Talking Head](presets/05-vlog.json) | 4K / 30 (25*) | Linear + Horizon Leveling | On | Auto | 100–1600 | GoPro | Selfie vlogs, walk-and-talk |

\* Use the 25 fps / 1/50 values if your mains power is 50Hz (India, Europe, UK, Australia, most of Asia and Africa). Use 30 fps / 1/60 for 60Hz (US, Canada). Also set **Preferences > General > Anti-Flicker** to match.

All presets use **Protune on, Bit Rate High**, and **Sharpness Low** (Medium for Action).

### HERO9 limits to know

- Records **8-bit only** and has no Log profile. **Flat** is the most gradable option; grade gently to avoid banding.
- No 9:16 vertical mode. Shoot 4:3 and crop for Reels/Shorts.
- HyperSmooth 3.0 levels are **Off / On / High / Boost**. High and Boost crop in more; Boost is not offered in every mode.
- Horizon Leveling works up to 4K30 / 2.7K60.
- If a lens or HyperSmooth option is greyed out, that resolution and frame rate combination does not support it.

## Why the defaults look bad indoors

1. **Auto shutter + auto ISO.** Indoors, the camera slows the shutter and pushes ISO up to 6400. Result: smear on movement and heavy noise that the camera then over-sharpens.
2. **Flicker.** A shutter that is not a multiple of the mains frequency makes LED and tube lights pulse or band.
3. **Sharpness High.** Turns noise into crunchy grain and adds halos.
4. **Wide/SuperView lens.** Fisheye stretch looks wrong in a room next to phone footage.
5. **Auto white balance** wanders between warm and cold lights.

**Indoor Clean** fixes all five. Read the `why` field in each JSON for the reasoning per setting.

### Honest expectation vs iPhone 17

The HERO9 has a small 1/2.3 inch sensor from 2020. A current phone has a much larger main sensor, a brighter lens and multi-frame computational processing (night-mode denoise, Smart HDR) in video. These presets close a lot of the gap, but in a dim room the phone will still win. **Adding light is the biggest improvement you can make**: open curtains, turn on every lamp, or add a small LED panel (the Media Mod or a cold-shoe mount takes one).

## How to set a preset on the camera (by hand, today)

1. Swipe to Video, tap the preset name at the bottom of the screen.
2. Scroll down and tap **+** to create a new preset (or the pencil icon to edit an existing one).
3. Set Resolution / FPS, Lens and HyperSmooth.
4. Turn **Protune** on and set Bit Rate, Shutter, EV Comp, White Balance, ISO Min, ISO Max, Sharpness, Color and Wind.
5. Name it (e.g. "Indoor") and save. It stays in the preset list.

Keep the camera on the latest firmware: GoPro Quik app > camera > Update.

## Dashboard (web app + PWA)

A small React app that shows each preset as a card with a preview, a 50Hz / 60Hz switch, a tick-off checklist of every setting, and a **Send to camera** button.

### Sending to the camera: what works where

| Device | Browse presets + checklist | One-tap send over Bluetooth |
|---|---|---|
| iPhone (Safari, Home Screen app, Chrome for iOS) | Yes, works offline | **No**: Apple blocks Web Bluetooth on iOS |
| iPhone with the **Bluefy** browser (App Store) | Yes | Yes |
| Android (Chrome) | Yes | Yes |
| Mac / Windows / ChromeOS (Chrome or Edge) | Yes | Yes |

**What gets sent:** GoPro's Bluetooth API (Open GoPro) only exposes the basic video settings on the HERO9: **Resolution, FPS, Lens, HyperSmooth and Anti-Flicker**. Protune values (shutter, ISO, white balance, EV, sharpness, color, bit rate, wind) are not in the API, so the app lists them as a checklist to set on the camera. Settings that were sent get ticked automatically.

Bluetooth needs HERO9 firmware **v1.70 or later**. The first time, put the camera in pairing mode: Preferences > Connections > Connect Device > GoPro Quik App.

> The Bluetooth code follows GoPro's official Open GoPro SDK and was tested against a simulated camera, **not yet a real HERO9**. Values marked `verify` in `src/lib/gopro/hero9.ts` are the most likely to need adjusting.

### Install on iPhone

Open the site in Safari, tap **Share**, then **Add to Home Screen**. It opens full screen and works offline.

### Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # validates presets/*.json, type-checks, builds to dist/
```

### Deploy to Vercel

1. In Vercel: **Add New > Project**, import `raghav848/my-gopro`.
2. Keep the detected settings (framework Vite, build `npm run build`, output `dist`; also in `vercel.json`).
3. Deploy. Every push to `main` redeploys; pushes to other branches get preview URLs.

Web Bluetooth needs HTTPS, which Vercel provides.

### Add or change a preset

Add a file to `presets/` (the number prefix sets the order) following `schema/preset.schema.json`. The build fails if a preset does not match the schema. To show a real still instead of the drawing, put the image in `public/previews/` and set `"previewImage": "/previews/<name>.jpg"`.

## Repo layout

```
presets/                   one JSON file per preset (the source of truth)
schema/preset.schema.json  shape every preset must follow (HERO9 menu values)
src/                       dashboard (React + Vite)
  lib/gopro/ble.ts         Web Bluetooth client for the Open GoPro API
  lib/gopro/hero9.ts       preset values -> HERO9 setting IDs
public/                    icons and static files for the PWA
scripts/                   preset validation, icon generation
docs/ROADMAP.md            what is done and what is next
```
