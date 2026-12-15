# my-gopro

Five tuned video presets for the **GoPro HERO9 Black**, stored as JSON, plus a web app / PWA that shows them as cards and applies them to the camera with one QR scan, Protune included.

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

## How a preset gets onto the camera: one QR scan

The HERO9's Bluetooth API can't change Protune settings, so the app uses **GoPro Labs** instead: GoPro's official experimental firmware, which lets the camera read settings from a QR code through its lens.

1. Open a preset in the app (on your iPhone).
2. Point the GoPro at the QR code on the screen, 15–30 cm away.
3. The camera beeps and applies **everything except Anti-Flicker and Wind**: resolution, FPS, lens, HyperSmooth, bit rate, shutter, EV, white balance, ISO min/max, sharpness and color.

No pairing, no Wi-Fi, no menus. Each scan overwrites the current video preset, so switching looks is just scanning another code.

| Preset | 50Hz code | 60Hz code |
|---|---|---|
| Indoor Clean | `mVr4p25e1!NfLcGb1w40i8M1S180x0sL` | `mVr4p30e1!NfLcGb1w40i8M1S180x0sL` |
| Low Light / Night | `mVr27p25e1!NfWcGb1wAi16M1S180x-.5sL` | `mVr27p24e1!NfWcGb1wAi16M1S180x-.5sL` |
| Cinematic 24p | `mVr5p24e1!NfLcFb1w55i4M1S180x0sL` | same |
| Action / Sports | `mVr4p60e2!NfWcGb1wAi4M1S0x0sM` | same |
| Vlog | `mVr4p25e1!NfHcGb1wAi16M1S0x0sL` | `mVr4p30e1!NfHcGb1wAi16M1S0x0sL` |

How to read one: `mV` video mode · `r4` 4K · `p25` 25 fps · `e1` HyperSmooth On · `!N` short pause · `fL` Linear · `cG` GoPro color · `b1` high bit rate · `w40` 4000K · `i8M1S180` ISO max 800, min 100, 180° shutter (1/50 at 25 fps) · `x0` EV 0 · `sL` sharpness Low. Grammar and order follow GoPro's [Labs command reference](https://gopro.github.io/labs/control/tech/) and their own QR builder.

**Not in the code:**
- **Anti-Flicker** is a camera preference, not a preset setting. Set it once to your mains frequency, or let the app's optional Bluetooth panel set it.
- **Wind** stays on the camera's Auto, which switches wind reduction on when it hears wind.

### One-time setup: install Labs firmware (about 5 minutes)

1. On a computer, download **HERO9 Black Labs v1.72.70** from [gopro.github.io/labs](https://gopro.github.io/labs/).
2. Unzip it and copy the `UPDATE` folder (not the zip) to the top level of the microSD card.
3. With the camera off, insert the card and power on. It beeps and restarts a few times; a check mark means done.

Charge the battery above 50% first. Labs keeps every standard feature, and you can return to standard firmware any time. Full guide: [gopro.github.io/labs/install](https://gopro.github.io/labs/install/).

## Dashboard (web app + PWA)

A small React app that shows each preset as a card with a preview and a 50Hz / 60Hz switch.

Each preset page shows its **QR code** (tap for full screen, which also keeps the screen awake), a table of what the code sets, the one-time Labs setup, and an optional **Bluetooth** panel.

### What works where

| | QR code (needs Labs firmware) | Bluetooth (optional) |
|---|---|---|
| Sets | Everything except Anti-Flicker and Wind | Anti-Flicker, resolution, FPS, lens, HyperSmooth |
| iPhone Safari / Home Screen app | Yes | No: Apple blocks Web Bluetooth on iOS |
| iPhone with the Bluefy browser | Yes | Yes |
| Android, Mac, Windows (Chrome/Edge) | Yes | Yes |

Bluetooth uses GoPro's official Open GoPro API and needs firmware v1.70 or later (Labs v1.72.70 is newer). Its only job now is Anti-Flicker; you can skip it if that is already right on the camera.

> Tested here: every QR code rendered by the app was decoded with an independent QR reader and matched the expected command, and the Bluetooth code was run against a simulated camera. **Not yet tested on a real HERO9.**

### Install on iPhone

Open the site in Safari, tap **Share**, then **Add to Home Screen**. It opens full screen and works offline.

### Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # validates presets/*.json, type-checks, builds to dist/
```

### Deploy to Vercel (manual, from GitHub Actions)

Deploys happen only when you start them. Vercel's automatic deploys on push are switched off in `vercel.json` (`git.deploymentEnabled: false`).

**One-time setup**
1. Create a token at [vercel.com/account/settings/tokens](https://vercel.com/account/settings/tokens).
2. In GitHub: **Settings › Secrets and variables › Actions › New repository secret**, name `VERCEL_TOKEN`, paste the token.

**Each deploy**
1. GitHub › **Actions › Deploy to Vercel › Run workflow**.
2. Keep **Use workflow from: main**, pick **production** (or **preview**), and run.
3. The URL appears in the run summary and under the repo's **Deployments**.

The first run links to a Vercel project called `my-gopro`, or creates it if there isn't one. To deploy to a different existing project, also add the secrets `VERCEL_ORG_ID` (Vercel › Settings › General › Vercel ID, or your Team ID) and `VERCEL_PROJECT_ID` (project › Settings › General › Project ID). Production deploys are only allowed from `main`.

The **CI** workflow runs on every pull request and push to `main`. It only validates the presets, type-checks and builds; it never deploys.

Web Bluetooth needs HTTPS, which Vercel provides.

### Add or change a preset

Add a file to `presets/` (the number prefix sets the order) following `schema/preset.schema.json`. The build fails if a preset does not match the schema. To show a real still instead of the drawing, put the image in `public/previews/` and set `"previewImage": "/previews/<name>.jpg"`.

## Repo layout

```
presets/                   one JSON file per preset (the source of truth)
schema/preset.schema.json  shape every preset must follow (HERO9 menu values)
src/                       dashboard (React + Vite)
  lib/gopro/labsQr.ts      preset -> GoPro Labs QR command
  lib/gopro/ble.ts         Web Bluetooth client for the Open GoPro API
  lib/gopro/hero9.ts       preset values -> HERO9 Bluetooth setting IDs
public/                    icons and static files for the PWA
scripts/                   preset validation, icon generation
docs/ROADMAP.md            what is done and what is next
.github/workflows/         CI build check, and the manual Vercel deploy
```
