// Builds a GoPro Labs QR command for a preset.
//
// GoPro Labs is GoPro's official experimental firmware (HERO9 Black:
// v1.72.70). With it installed, the camera reads QR codes through its lens and
// applies the settings in them, Protune included. No app, Bluetooth or Wi-Fi.
//
// Grammar and order follow GoPro's "Labs Command Language" reference and their
// QR builder (gopro.github.io/labs/control/tech and /control/custom):
//   mV            video mode first, so Protune lands on the video preset
//   r4 p30        resolution, frame rate
//   e1 !N fL      HyperSmooth, short pause, lens (the builder pauses between
//                 the two because one can reset the other)
//   cG b1 w40     color, bit rate, white balance
//   i8M1S180      ISO max, ISO min, shutter angle (S0 = auto)
//   x-.5 sL       EV compensation, sharpness
//
// Not settable by QR on the HERO9: Anti-Flicker (a camera preference) and
// Wind reduction.

import type { Settings } from "../types";

export interface QrPart {
  key: string;
  label: string;
  value: string;
  code: string;
}

export interface LabsCommand {
  command: string;
  parts: QrPart[];
  /** Preset values that cannot be expressed as a Labs QR code. */
  problems: string[];
}

const RES: Record<string, string> = {
  "5K|16:9": "r5",
  "4K|16:9": "r4",
  "4K|4:3": "r4T",
  "2.7K|16:9": "r27",
  "2.7K|4:3": "r27T",
  "1440p|4:3": "r1440",
  "1080p|16:9": "r1080",
};

const FPS = new Set([24, 25, 30, 50, 60, 100, 120, 200, 240]);

const LENS: Record<Settings["lens"], string> = {
  Wide: "fW",
  Linear: "fL",
  SuperView: "fS",
  Narrow: "fN",
  "Linear + Horizon Leveling": "fH",
};

const EIS: Record<Settings["hypersmooth"], string> = { Off: "e0", On: "e1", High: "e2", Boost: "e3" };

const COLOR = { GoPro: "cG", Flat: "cF" } as const;
const BITRATE = { Standard: "b0", High: "b1" } as const;
const SHARP = { Low: "sL", Medium: "sM", High: "sH" } as const;

const WB_KELVIN = new Set([2300, 2800, 3200, 4000, 4500, 5000, 5500, 6000, 6500]);
const ISO_STEPS = new Set([100, 200, 400, 800, 1600, 3200, 6400]);
const SHUTTER_ANGLES = [360, 180, 90, 45, 22, 10, 5, 2];

function whiteBalance(wb: string | undefined, problems: string[]): string | null {
  if (!wb) return null;
  if (wb === "Auto") return "wA";
  if (wb === "Native") return "wN";
  const k = parseInt(wb, 10);
  if (WB_KELVIN.has(k)) return `w${String(k).slice(0, 2)}`;
  problems.push(`White balance ${wb}`);
  return null;
}

function iso(v: number | undefined, label: string, problems: string[]): string | null {
  if (v === undefined) return null;
  if (ISO_STEPS.has(v)) return String(v / 100);
  problems.push(`${label} ${v}`);
  return null;
}

/** "1/60" at 30 fps -> 180 (degrees). "Auto" -> 0. */
export function shutterAngle(shutter: string | undefined, fps: number): number | null {
  if (!shutter || shutter === "Auto") return 0;
  const m = /^1\/(\d+(?:\.\d+)?)$/.exec(shutter.trim());
  if (!m) return null;
  const angle = (360 * fps) / parseFloat(m[1]);
  const match = SHUTTER_ANGLES.find((a) => Math.abs(a - angle) <= 1.5);
  return match ?? null;
}

function ev(v: number): string {
  if (v === 0) return "x0";
  const sign = v < 0 ? "-" : "";
  const abs = Math.abs(v);
  return `x${sign}${abs < 1 ? String(abs).replace(/^0/, "") : String(abs)}`;
}

export function buildLabsCommand(s: Settings): LabsCommand {
  const parts: QrPart[] = [];
  const problems: string[] = [];
  const p = s.protune;
  const push = (key: string, label: string, value: string, code: string | null) => {
    if (code) parts.push({ key, label, value, code });
  };

  push("mode", "Mode", "Video", "mV");

  const res = RES[`${s.resolution}|${s.aspectRatio}`];
  if (!res) problems.push(`Resolution ${s.resolution} ${s.aspectRatio}`);
  push("resolution", "Resolution", `${s.resolution} ${s.aspectRatio}`, res ?? null);

  if (!FPS.has(s.fps)) problems.push(`${s.fps} fps`);
  push("fps", "FPS", String(s.fps), FPS.has(s.fps) ? `p${s.fps}` : null);

  push("hypersmooth", "HyperSmooth", s.hypersmooth, EIS[s.hypersmooth]);
  push("pause", "Pause", "", "!N");
  push("lens", "Lens", s.lens, LENS[s.lens]);

  if (p.color) push("color", "Color", p.color, COLOR[p.color]);
  if (p.bitrate) push("bitrate", "Bit Rate", p.bitrate, BITRATE[p.bitrate]);
  push("whiteBalance", "White Balance", p.whiteBalance ?? "", whiteBalance(p.whiteBalance, problems));

  // ISO max, ISO min and shutter angle travel together: i<max>M<min>S<angle>
  const max = iso(p.isoMax, "ISO Max", problems);
  const min = iso(p.isoMin, "ISO Min", problems);
  const angle = shutterAngle(p.shutter, s.fps);
  if (angle === null) problems.push(`Shutter ${p.shutter} at ${s.fps} fps`);
  if (max) {
    let code = `i${max}`;
    if (min) code += `M${min}`;
    if (angle !== null) code += `S${angle}`;
    const shutterText = angle === 0 ? "Auto" : `${p.shutter} (${angle}°)`;
    push("iso", "ISO / Shutter", `${p.isoMin ?? 100}–${p.isoMax}, ${shutterText}`, code);
  }

  if (p.evComp !== undefined) push("evComp", "EV Comp", String(p.evComp), ev(p.evComp));
  if (p.sharpness) push("sharpness", "Sharpness", p.sharpness, SHARP[p.sharpness]);

  return { command: parts.map((x) => x.code).join(""), parts, problems };
}
