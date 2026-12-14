import { formatEv } from "./presets";
import type { Region, Settings } from "./types";

export type RowKey =
  | "antiFlicker"
  | "resolution"
  | "fps"
  | "lens"
  | "hypersmooth"
  | "protune"
  | "bitrate"
  | "shutter"
  | "evComp"
  | "whiteBalance"
  | "isoMin"
  | "isoMax"
  | "sharpness"
  | "color"
  | "windReduction";

export interface Row {
  key: RowKey;
  label: string;
  value: string;
  group: "Preferences" | "Video" | "Protune";
  /** Can be sent to the HERO9 over Bluetooth. */
  auto: boolean;
}

/** Every setting in the order it appears in the HERO9 menus. */
export function rowsFor(s: Settings, region: Region): Row[] {
  const p = s.protune;
  const rows: Row[] = [
    { key: "antiFlicker", label: "Anti-Flicker", value: region, group: "Preferences", auto: true },
    { key: "resolution", label: "Resolution", value: `${s.resolution} ${s.aspectRatio}`, group: "Video", auto: true },
    { key: "fps", label: "FPS", value: String(s.fps), group: "Video", auto: true },
    { key: "lens", label: "Lens", value: s.lens, group: "Video", auto: true },
    { key: "hypersmooth", label: "HyperSmooth", value: s.hypersmooth, group: "Video", auto: true },
    { key: "protune", label: "Protune", value: "On", group: "Protune", auto: false },
  ];
  const add = (key: RowKey, label: string, value: string | number | undefined) => {
    if (value !== undefined) rows.push({ key, label, value: String(value), group: "Protune", auto: false });
  };
  add("bitrate", "Bit Rate", p.bitrate);
  add("shutter", "Shutter", p.shutter);
  add("evComp", "EV Comp", p.evComp === undefined ? undefined : formatEv(p.evComp));
  add("whiteBalance", "White Balance", p.whiteBalance);
  add("isoMin", "ISO Min", p.isoMin);
  add("isoMax", "ISO Max", p.isoMax);
  add("sharpness", "Sharpness", p.sharpness);
  add("color", "Color", p.color);
  add("windReduction", "Wind", p.windReduction);
  return rows;
}
