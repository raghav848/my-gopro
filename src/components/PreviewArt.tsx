import { useId } from "react";
import type { Preset, Settings } from "../lib/types";

// A drawn stand-in for a real still. The drawing reacts to the preset:
//   lens        -> barrel distortion (SuperView bends most, Linear is straight)
//   color       -> Flat is desaturated and lower contrast
//   white bal.  -> warm or cool tint
// Put a real still in public/previews and set "previewImage" to replace it.

type Pt = [number, number];
type Scene = "indoor" | "night" | "cinematic" | "action" | "vlog";

const W = 320;

const BEND: Record<Settings["lens"], number> = {
  SuperView: 0.28,
  Wide: 0.18,
  Narrow: 0.02,
  Linear: 0,
  "Linear + Horizon Leveling": 0,
};

function pickScene(preset: Preset): Scene {
  const tags = new Set(preset.tags ?? []);
  if (tags.has("night")) return "night";
  if (tags.has("indoor")) return "indoor";
  if (tags.has("cinematic")) return "cinematic";
  if (tags.has("vlog")) return "vlog";
  return "action";
}

function kelvinTint(wb?: string): string | null {
  const k = wb ? parseInt(wb, 10) : NaN;
  if (Number.isNaN(k)) return null;
  if (k <= 3600) return "rgba(255,140,40,0.20)";
  if (k <= 4600) return "rgba(255,190,120,0.08)";
  if (k >= 6000) return "rgba(110,160,255,0.16)";
  return null;
}

export function PreviewArt({ preset, settings, label = true }: { preset: Preset; settings: Settings; label?: boolean }) {
  const filterId = useId().replace(/:/g, "");
  const H = settings.aspectRatio === "4:3" ? 240 : 180;

  if (preset.previewImage) {
    return (
      <div className="art" style={{ aspectRatio: `${W} / ${H}` }}>
        <img src={preset.previewImage} alt={`Still shot with the ${preset.name} preset`} loading="lazy" />
        {label && <ArtLabel settings={settings} />}
      </div>
    );
  }

  const cx = W / 2;
  const cy = H / 2;
  const k = BEND[settings.lens];

  // Barrel-style bend that keeps the frame edges fixed: lines bow away from
  // the centre (strongest in the middle of the frame), so wide lenses read
  // as wide without leaving empty corners.
  const d = ([x, y]: Pt): Pt => {
    const nx = Math.max(-1, Math.min(1, (x - cx) / cx));
    const ny = Math.max(-1, Math.min(1, (y - cy) / cy));
    return [x + k * cx * 0.35 * nx * (1 - ny * ny), y + k * cy * 0.6 * ny * (1 - nx * nx)];
  };

  // Subdivide edges so straight lines visibly curve.
  const path = (pts: Pt[], close = true): string => {
    const out: Pt[] = [];
    const n = close ? pts.length : pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      for (let s = 0; s < 14; s++) {
        const t = s / 14;
        out.push(d([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]));
      }
    }
    if (!close) out.push(d(pts[pts.length - 1]));
    return out.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("") + (close ? "Z" : "");
  };
  const rect = (x: number, y: number, w: number, h: number) =>
    path([
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ]);
  const dot = (x: number, y: number, r: number) => {
    const [px, py] = d([x, y]);
    return { cx: px, cy: py, r };
  };

  const flat = settings.protune.color === "Flat";
  const tint = kelvinTint(settings.protune.whiteBalance);
  const ev = settings.protune.evComp ?? 0;
  const scene = pickScene(preset);
  const leveling = settings.lens === "Linear + Horizon Leveling";

  return (
    <div className="art" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Illustration of the ${preset.name} look`}>
        <defs>
          <filter id={`f${filterId}`}>
            <feColorMatrix type="saturate" values={flat ? "0.45" : "1.15"} />
          </filter>
          <radialGradient id={`glow${filterId}`}>
            <stop offset="0" stopColor="#ffe2a8" stopOpacity="0.95" />
            <stop offset="1" stopColor="#ffe2a8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`sky${filterId}`} x1="0" y1="0" x2="0" y2="1">
            {scene === "night" && (
              <>
                <stop offset="0" stopColor="#070b18" />
                <stop offset="1" stopColor="#1d2540" />
              </>
            )}
            {scene === "indoor" && (
              <>
                <stop offset="0" stopColor="#4a3c30" />
                <stop offset="1" stopColor="#6b5543" />
              </>
            )}
            {scene === "cinematic" && (
              <>
                <stop offset="0" stopColor="#4b3d78" />
                <stop offset="0.6" stopColor="#e07a5f" />
                <stop offset="1" stopColor="#f6c177" />
              </>
            )}
            {scene === "action" && (
              <>
                <stop offset="0" stopColor="#2f86e0" />
                <stop offset="1" stopColor="#bfe0ff" />
              </>
            )}
            {scene === "vlog" && (
              <>
                <stop offset="0" stopColor="#7fb4e6" />
                <stop offset="1" stopColor="#dcecf8" />
              </>
            )}
          </linearGradient>
        </defs>

        <g filter={`url(#f${filterId})`}>
          <rect width={W} height={H} fill="#0e1014" />
          <path d={rect(-40, -40, W + 80, H + 80)} fill={`url(#sky${filterId})`} />

          {scene === "indoor" && (
            <>
              <path d={rect(-40, H * 0.68, W + 80, H * 0.5)} fill="#3a2d24" />
              <path d={rect(30, H * 0.18, 80, H * 0.36)} fill="#cfe3f2" opacity="0.85" />
              <path d={rect(68, H * 0.18, 4, H * 0.36)} fill="#6b5543" />
              <circle {...dot(258, H * 0.3, 38)} fill={`url(#glow${filterId})`} />
              <path d={rect(252, H * 0.33, 12, H * 0.38)} fill="#2a211b" />
              <path d={rect(120, H * 0.6, 110, 12)} fill="#5a4334" />
              <circle {...dot(176, H * 0.42, 15)} fill="#e9c9a8" />
              <path d={rect(158, H * 0.5, 36, H * 0.22)} fill="#3d6b8f" />
            </>
          )}

          {scene === "night" && (
            <>
              {[
                [-20, 0.38, 60],
                [42, 0.25, 50],
                [96, 0.45, 44],
                [146, 0.3, 58],
                [208, 0.42, 40],
                [252, 0.22, 90],
              ].map(([x, top, w], i) => (
                <g key={i}>
                  <path d={rect(x, H * top, w, H)} fill="#11162a" />
                  {Array.from({ length: 6 }).map((_, j) => (
                    <path
                      key={j}
                      d={rect(x + 8 + (j % 3) * (w / 3.4), H * top + 12 + Math.floor(j / 3) * 20, 6, 8)}
                      fill={(i + j) % 3 ? "#ffd27a" : "#2a3150"}
                      opacity="0.9"
                    />
                  ))}
                </g>
              ))}
              <path d={rect(-40, H * 0.8, W + 80, H)} fill="#0b0e1a" />
              <circle {...dot(80, H * 0.62, 26)} fill={`url(#glow${filterId})`} />
              <circle {...dot(240, H * 0.6, 22)} fill={`url(#glow${filterId})`} />
            </>
          )}

          {scene === "cinematic" && (
            <>
              <circle {...dot(220, H * 0.58, 26)} fill="#ffe3a3" opacity="0.95" />
              <path
                d={path([
                  [-40, H * 0.75],
                  [40, H * 0.5],
                  [110, H * 0.68],
                  [180, H * 0.46],
                  [260, H * 0.66],
                  [W + 40, H * 0.55],
                  [W + 40, H + 40],
                  [-40, H + 40],
                ])}
                fill="#3b2b4d"
              />
              <path
                d={path([
                  [-40, H * 0.85],
                  [80, H * 0.72],
                  [200, H * 0.82],
                  [W + 40, H * 0.7],
                  [W + 40, H + 40],
                  [-40, H + 40],
                ])}
                fill="#22192e"
              />
            </>
          )}

          {scene === "action" && (
            <>
              <circle {...dot(262, H * 0.2, 14)} fill="#fff6d0" />
              <path
                d={path([
                  [-40, H * 0.62],
                  [50, H * 0.3],
                  [120, H * 0.55],
                  [190, H * 0.22],
                  [280, H * 0.52],
                  [W + 40, H * 0.4],
                  [W + 40, H + 40],
                  [-40, H + 40],
                ])}
                fill="#5c7a99"
              />
              <path
                d={path([
                  [170, H * 0.27],
                  [190, H * 0.22],
                  [212, H * 0.3],
                  [196, H * 0.33],
                ])}
                fill="#f4f8fc"
              />
              <path
                d={path([
                  [-40, H * 0.95],
                  [W + 40, H * 0.6],
                  [W + 40, H + 40],
                  [-40, H + 40],
                ])}
                fill="#eef4fa"
              />
              {[0, 1, 2].map((i) => (
                <path key={i} d={path([[60 + i * 14, H * 0.82 - i * 6], [120 + i * 14, H * 0.74 - i * 6]], false)} stroke="#9fb4c8" strokeWidth="2" fill="none" />
              ))}
              <circle {...dot(176, H * 0.66, 7)} fill="#ff6b35" />
              <path d={rect(170, H * 0.7, 12, 18)} fill="#e94f1d" />
            </>
          )}

          {scene === "vlog" && (
            <>
              <path d={rect(-40, H * 0.62, W + 80, H)} fill="#8a9aa8" />
              {[10, 70, 230, 280].map((x, i) => (
                <path key={i} d={rect(x, H * (0.25 + (i % 2) * 0.08), 40, H)} fill={i % 2 ? "#b7c4cf" : "#a3b2bf"} opacity="0.8" />
              ))}
              <path d={rect(110, H * 0.62, 100, H)} fill="#2f5d7c" />
              <circle {...dot(160, H * 0.43, 31)} fill="#3a2a20" />
              <circle {...dot(160, H * 0.47, 28)} fill="#e8c3a0" />
            </>
          )}

          {flat && <rect width={W} height={H} fill="#808080" opacity="0.2" />}
          {tint && <rect width={W} height={H} fill={tint} />}
          {ev !== 0 && <rect width={W} height={H} fill={ev < 0 ? "#000" : "#fff"} opacity={Math.min(Math.abs(ev) * 0.18, 0.35)} />}
        </g>

        {leveling && (
          <g transform={`translate(${W - 58} 12)`} aria-hidden="true">
            <rect width="46" height="16" rx="8" fill="rgba(0,0,0,0.55)" />
            <line x1="8" y1="8" x2="38" y2="8" stroke="#fff" strokeWidth="1.5" />
            <circle cx="23" cy="8" r="3" fill="#ffb547" />
          </g>
        )}
      </svg>
      {label && <ArtLabel settings={settings} />}
    </div>
  );
}

function ArtLabel({ settings }: { settings: Settings }) {
  return (
    <span className="art-label">
      {settings.resolution} · {settings.fps}
      <span className="art-label-dim"> · {settings.lens.replace(" + Horizon Leveling", " + HL")}</span>
    </span>
  );
}
