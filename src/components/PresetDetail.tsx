import { useMemo, useState } from "react";
import { planFor } from "../lib/gopro/hero9";
import { hasRegionVariants, settingsFor } from "../lib/presets";
import { rowsFor } from "../lib/rows";
import type { Preset, Region } from "../lib/types";
import { useStored } from "../lib/useStored";
import { bluetoothAvailable } from "../lib/gopro/ble";
import { ApplyPanel } from "./ApplyPanel";
import { Checklist } from "./Checklist";
import { PreviewArt } from "./PreviewArt";
import { RegionToggle } from "./RegionToggle";

interface Props {
  preset: Preset;
  region: Region;
  onRegion: (r: Region) => void;
}

export function PresetDetail({ preset, region, onRegion }: Props) {
  const settings = settingsFor(preset, region);
  const plan = useMemo(() => planFor(settings, region), [settings, region]);
  const rows = useMemo(() => rowsFor(settings, region), [settings, region]);
  const presetKey = `${preset.id}:${region}`;
  const [checked, setChecked] = useStored<string[]>(`checks:${presetKey}`, []);
  const [shared, setShared] = useState(false);

  const toggle = (key: string) => setChecked((c) => (c.includes(key) ? c.filter((k) => k !== key) : [...c, key]));
  const markDone = (keys: string[]) => setChecked((c) => Array.from(new Set([...c, ...keys])));

  const share = async () => {
    const url = window.location.href;
    const text = `${preset.name}: ${rows.map((r) => `${r.label} ${r.value}`).join(", ")}`;
    try {
      if (navigator.share) await navigator.share({ title: preset.name, text, url });
      else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      }
    } catch {
      /* user cancelled */
    }
  };

  return (
    <article className="detail">
      <div className="detail-top">
        <a className="back" href="#/">
          ‹ All presets
        </a>
        <button className="btn ghost small" onClick={share}>
          {shared ? "Copied" : "Share"}
        </button>
      </div>

      <div className="detail-hero">
        <PreviewArt preset={preset} settings={settings} />
        <div>
          <h1>{preset.name}</h1>
          <p className="lead">{preset.summary}</p>
          <p className="muted small">{preset.useCase.join(" · ")}</p>
          {hasRegionVariants(preset) && (
            <div className="region-row">
              <span className="muted small">Mains power</span>
              <RegionToggle value={region} onChange={onRegion} />
            </div>
          )}
        </div>
      </div>

      <div className="detail-grid">
        <div className="col">
          <ApplyPanel presetKey={presetKey} plan={plan} onApplied={markDone} />
          <Checklist rows={rows} checked={checked} onToggle={toggle} autoAvailable={bluetoothAvailable()} />
          {checked.length > 0 && (
            <button className="btn ghost small reset" onClick={() => setChecked([])}>
              Clear ticks
            </button>
          )}
        </div>

        <div className="col">
          <Notes title="Why these values" items={preset.why} />
          {preset.tips && <Notes title="Tips" items={preset.tips} />}
          {preset.alternatives && <Notes title="Variations" items={preset.alternatives} />}
        </div>
      </div>
    </article>
  );
}

function Notes({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="panel notes">
      <h3>{title}</h3>
      <ul>
        {items.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    </section>
  );
}
