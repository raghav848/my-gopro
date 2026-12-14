// Maps our preset values to Open GoPro setting IDs and option values for the
// HERO9 Black.
//
// Source: GoPro's official Open GoPro SDK (open_gopro on PyPI, v0.22),
// models/constants/settings.py. Only these settings are exposed by the API:
// Protune values (ISO, shutter, white balance, EV, sharpness, color, bit rate,
// wind) are not, so they stay on the "set by hand" checklist.
//
// Not yet verified on a real HERO9. Values marked "verify" are the ones most
// likely to need adjusting after the first test.

import type { Region, Settings } from "../types";

export const SETTING = {
  resolution: 2,
  fps: 3,
  antiFlicker: 134,
  lens: 121,
  hypersmooth: 135,
} as const;

export interface ApiStep {
  key: "antiFlicker" | "resolution" | "fps" | "lens" | "hypersmooth";
  label: string;
  display: string;
  settingId: number;
  /** Values to try in order; the first one the camera accepts wins. */
  values: number[];
}

const RESOLUTION: Record<string, number> = {
  "5K|16:9": 24,
  "4K|16:9": 1,
  "4K|4:3": 18,
  "2.7K|16:9": 4,
  "2.7K|4:3": 6,
  "1440p|4:3": 7,
  "1080p|16:9": 9,
};

const FPS: Record<number, number> = {
  240: 0,
  200: 13,
  120: 1,
  100: 2,
  60: 5,
  50: 6,
  30: 8,
  25: 9,
  24: 10,
};

const LENS: Record<string, number> = {
  Wide: 0,
  Narrow: 2,
  SuperView: 3,
  Linear: 4,
  "Linear + Horizon Leveling": 8,
};

// HERO9 menu says Off / On / High / Boost. The API names them
// Off / Low / High / Boost, so "On" is sent as Low (1). The community goprocam
// library uses the same value (ON = 1) for setting 135.
const HYPERSMOOTH: Record<string, number> = {
  Off: 0,
  On: 1,
  High: 2,
  Boost: 3,
};

// The API lists both 60Hz/50Hz (2/3) and the older NTSC/PAL (0/1) values.
// Which pair the HERO9 accepts is not documented per model, so try both. verify
const ANTI_FLICKER: Record<Region, number[]> = {
  "60Hz": [2, 0],
  "50Hz": [3, 1],
};

export interface Plan {
  steps: ApiStep[];
  /** Settings in the preset that cannot be sent with this API, as readable labels. */
  notSupported: string[];
}

/**
 * The ordered list of writes for one preset. Order matters: anti-flicker
 * decides whether 25/50 fps exist, and resolution + fps decide which lens and
 * HyperSmooth options the camera allows.
 */
export function planFor(settings: Settings, region: Region): Plan {
  const steps: ApiStep[] = [];
  const notSupported: string[] = [];

  steps.push({
    key: "antiFlicker",
    label: "Anti-Flicker",
    display: region,
    settingId: SETTING.antiFlicker,
    values: ANTI_FLICKER[region],
  });

  const res = RESOLUTION[`${settings.resolution}|${settings.aspectRatio}`];
  if (res === undefined) notSupported.push(`Resolution ${settings.resolution} ${settings.aspectRatio}`);
  else
    steps.push({
      key: "resolution",
      label: "Resolution",
      display: `${settings.resolution} ${settings.aspectRatio}`,
      settingId: SETTING.resolution,
      values: [res],
    });

  const fps = FPS[settings.fps];
  if (fps === undefined) notSupported.push(`${settings.fps} fps`);
  else steps.push({ key: "fps", label: "FPS", display: String(settings.fps), settingId: SETTING.fps, values: [fps] });

  steps.push({
    key: "lens",
    label: "Lens",
    display: settings.lens,
    settingId: SETTING.lens,
    values: [LENS[settings.lens]],
  });

  steps.push({
    key: "hypersmooth",
    label: "HyperSmooth",
    display: settings.hypersmooth,
    settingId: SETTING.hypersmooth,
    values: [HYPERSMOOTH[settings.hypersmooth]],
  });

  return { steps, notSupported };
}
