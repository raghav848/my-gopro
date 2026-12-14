import { formatIsoShort, settingsFor } from "../lib/presets";
import type { Preset, Region } from "../lib/types";
import { hrefFor } from "../lib/useHashRoute";
import { PreviewArt } from "./PreviewArt";

export function PresetCard({ preset, region, index }: { preset: Preset; region: Region; index: number }) {
  const s = settingsFor(preset, region);
  return (
    <a className="card" href={hrefFor(preset.id)}>
      <PreviewArt preset={preset} settings={s} />
      <div className="card-body">
        <div className="card-title">
          <span className="card-index">{String(index + 1).padStart(2, "0")}</span>
          <h2>{preset.name}</h2>
        </div>
        <p className="card-summary">{preset.summary}</p>
        <dl className="stats">
          <div>
            <dt>Shutter</dt>
            <dd>{s.protune.shutter ?? "Auto"}</dd>
          </div>
          <div>
            <dt>ISO</dt>
            <dd>{formatIsoShort(s.protune.isoMin, s.protune.isoMax)}</dd>
          </div>
          <div>
            <dt>Stabilise</dt>
            <dd>{s.hypersmooth}</dd>
          </div>
          <div>
            <dt>Color</dt>
            <dd>{s.protune.color ?? "GoPro"}</dd>
          </div>
        </dl>
        <p className="card-uses">{preset.useCase.slice(0, 3).join(" · ")}</p>
      </div>
    </a>
  );
}
