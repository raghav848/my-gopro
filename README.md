# my-gopro

Five tuned video presets for GoPro HERO11 / HERO12 / HERO13 Black, stored as JSON so a dashboard can read them later.

The main reason this exists: **out of the box, GoPro indoor footage looks worse than a modern phone.** The fix is mostly about stopping the camera from choosing a slow shutter and very high ISO indoors.

## The 5 presets

| # | Preset | Res / FPS | Lens | Shutter | ISO | Color | Best for |
|---|--------|-----------|------|---------|-----|-------|----------|
| 1 | [Indoor Clean](presets/01-indoor-clean.json) | 4K / 30 (25*) | Linear | 1/60 (1/50*) | 100–800 | GoPro, 4000K | Rooms, offices, restaurants |
| 2 | [Low Light / Night](presets/02-low-light-night.json) | 4K / 24 (25*) | Wide | 1/48 (1/50*) | 100–1600 | GoPro, EV -0.5 | Evenings, concerts, streets |
| 3 | [Cinematic 24p](presets/03-cinematic.json) | 5.3K / 24 | Linear | 1/48 + ND | 100–400 | Log, 5500K | Travel films, B-roll to grade |
| 4 | [Action / Sports](presets/04-action-sports.json) | 4K / 60 | SuperView | Auto | 100–400 | GoPro | Bike, ski, run, water (daylight) |
| 5 | [Vlog / Talking Head](presets/05-vlog.json) | 4K / 30 (25*) | Linear + Horizon Leveling | Auto | 100–1600 | GoPro | Selfie vlogs, walk-and-talk |

\* Use the 25 fps / 1/50 values if your mains power is 50Hz (India, Europe, UK, Australia, most of Asia and Africa). Use 30 fps / 1/60 for 60Hz (US, Canada). Also set **Preferences > Anti-Flicker** to match.

All presets use **Protune on, Bitrate High, 10-bit**, and **Sharpness Low** (Medium for Action).

## Why the defaults look bad indoors

1. **Auto shutter + auto ISO.** Indoors, the camera slows the shutter and pushes ISO up to 6400. Result: smear on movement and heavy noise that the camera then over-sharpens.
2. **Flicker.** A shutter that is not a multiple of the mains frequency makes LED and tube lights pulse or band.
3. **Sharpness High.** Turns noise into crunchy grain and adds halos.
4. **Wide/SuperView lens.** Fisheye stretch looks wrong in a room next to phone footage.
5. **Auto white balance** wanders between warm and cold lights.

**Indoor Clean** fixes all five. Read the `why` field in each JSON for the reasoning per setting.

### Honest expectation vs iPhone 17

A phone has a larger main sensor, a brighter lens and multi-frame computational processing (night-mode denoise, Smart HDR) that a GoPro does not do in video. These presets close a lot of the gap, but in a dim room the phone will still win. **Adding light is the biggest improvement you can make**: open curtains, turn on every lamp, or add a small LED panel on the cold-shoe mount.

## How to set a preset on the camera (by hand, today)

1. Swipe to the video mode, tap the preset name at the bottom, then the **pencil** to edit (or **+** to create a new preset).
2. Set Resolution, FPS, Lens and HyperSmooth.
3. On HERO12/13, switch **Controls** to **Pro** to unlock Protune, then set the values under **Protune**.
4. Name it (e.g. "Indoor") and save. It stays in the preset list.

Menu labels differ slightly between models. Setting names in the JSON match the camera menu.

## Repo layout

```
presets/                 one JSON file per preset (the source of truth)
schema/preset.schema.json  shape every preset must follow
docs/ROADMAP.md          plan for the dashboard + one-click apply to the camera
```

## Next

See [docs/ROADMAP.md](docs/ROADMAP.md) for the dashboard (preset cards, Vercel deploy) and the plan to push a preset to the camera over Bluetooth from the browser.
