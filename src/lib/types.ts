// Mirrors schema/preset.schema.json. The build validates every preset
// against the schema, so these types can be trusted at runtime.

export type Resolution = "5K" | "4K" | "2.7K" | "1440p" | "1080p";
export type AspectRatio = "16:9" | "4:3";
export type Lens = "SuperView" | "Wide" | "Linear" | "Linear + Horizon Leveling" | "Narrow";
export type HyperSmooth = "Off" | "On" | "High" | "Boost";

export interface Protune {
  bitrate?: "Standard" | "High";
  color?: "GoPro" | "Flat";
  whiteBalance?: string;
  isoMin?: number;
  isoMax?: number;
  shutter?: string;
  evComp?: number;
  sharpness?: "Low" | "Medium" | "High";
  windReduction?: "Auto" | "On" | "Off";
}

export interface Settings {
  resolution: Resolution;
  aspectRatio: AspectRatio;
  fps: number;
  lens: Lens;
  hypersmooth: HyperSmooth;
  protune: Protune;
}

export type Region = "50Hz" | "60Hz";

export type SettingsOverride = Partial<Omit<Settings, "protune">> & { protune?: Partial<Protune> };

export interface Preset {
  id: string;
  name: string;
  summary: string;
  previewImage?: string;
  useCase: string[];
  tags?: string[];
  cameras: string[];
  settings: Settings;
  regionVariants?: Partial<Record<Region, SettingsOverride>>;
  alternatives?: string[];
  why: string[];
  tips?: string[];
}
