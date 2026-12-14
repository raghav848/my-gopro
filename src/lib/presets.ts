import type { Preset, Region, Settings } from "./types";

// Every presets/*.json file is bundled at build time, sorted by file name
// (01-, 02-, ...). Adding a preset is just adding a file.
const modules = import.meta.glob<Preset>("../../presets/*.json", { eager: true, import: "default" });

export const presets: Preset[] = Object.keys(modules)
  .sort()
  .map((path) => modules[path]);

export function findPreset(id: string): Preset | undefined {
  return presets.find((p) => p.id === id);
}

/** The preset's settings with the 50Hz / 60Hz overrides applied. */
export function settingsFor(preset: Preset, region: Region): Settings {
  const override = preset.regionVariants?.[region];
  if (!override) return preset.settings;
  const { protune, ...rest } = override;
  return {
    ...preset.settings,
    ...rest,
    protune: { ...preset.settings.protune, ...protune },
  };
}

/** True when the preset changes between 50Hz and 60Hz (frame rate or shutter). */
export function hasRegionVariants(preset: Preset): boolean {
  return Boolean(preset.regionVariants?.["50Hz"] || preset.regionVariants?.["60Hz"]);
}

export function formatEv(ev: number | undefined): string {
  if (ev === undefined) return "0";
  if (ev === 0) return "0";
  return ev > 0 ? `+${ev}` : `${ev}`;
}

export function formatIso(min?: number, max?: number): string {
  if (min === undefined && max === undefined) return "Auto";
  return `${min ?? 100}–${max ?? 6400}`;
}

/** Short form for cards: every preset starts at ISO 100, so show the cap. */
export function formatIsoShort(min?: number, max?: number): string {
  if (max === undefined) return "Auto";
  return min === undefined || min === 100 ? `≤${max}` : `${min}–${max}`;
}
