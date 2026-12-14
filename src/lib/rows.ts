import { formatEv } from "./presets";
import type { Region, Settings } from "./types";

/** How a setting reaches the camera. */
export type Via = "qr" | "once" | "default";

export interface Row {
  key: string;
  label: string;
  value: string;
  group: "Video" | "Protune" | "Camera";
  via: Via;
}

/** Every setting in the order of the HERO9 menus, with how it gets applied. */
export function rowsFor(s: Settings, region: Region): Row[] {
  const p = s.protune;
  const rows: Row[] = [
    { key: "resolution", label: "Resolution", value: `${s.resolution} ${s.aspectRatio}`, group: "Video", via: "qr" },
    { key: "fps", label: "FPS", value: String(s.fps), group: "Video", via: "qr" },
    { key: "lens", label: "Lens", value: s.lens, group: "Video", via: "qr" },
    { key: "hypersmooth", label: "HyperSmooth", value: s.hypersmooth, group: "Video", via: "qr" },
  ];
  const add = (key: string, label: string, value: string | number | undefined) => {
    if (value !== undefined) rows.push({ key, label, value: String(value), group: "Protune", via: "qr" });
  };
  add("bitrate", "Bit Rate", p.bitrate);
  add("shutter", "Shutter", p.shutter);
  add("evComp", "EV Comp", p.evComp === undefined ? undefined : formatEv(p.evComp));
  add("whiteBalance", "White Balance", p.whiteBalance);
  add("isoMin", "ISO Min", p.isoMin);
  add("isoMax", "ISO Max", p.isoMax);
  add("sharpness", "Sharpness", p.sharpness);
  add("color", "Color", p.color);
  rows.push({ key: "antiFlicker", label: "Anti-Flicker", value: region, group: "Camera", via: "once" });
  if (p.windReduction) rows.push({ key: "windReduction", label: "Wind", value: p.windReduction, group: "Camera", via: "default" });
  return rows;
}
