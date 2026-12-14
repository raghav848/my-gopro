import type { Region } from "../lib/types";

export function RegionToggle({ value, onChange }: { value: Region; onChange: (r: Region) => void }) {
  return (
    <div className="segmented" role="radiogroup" aria-label="Mains power frequency">
      {(["50Hz", "60Hz"] as Region[]).map((r) => (
        <button key={r} role="radio" aria-checked={value === r} className={value === r ? "on" : ""} onClick={() => onChange(r)}>
          {r}
        </button>
      ))}
    </div>
  );
}
