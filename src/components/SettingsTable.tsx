import type { Row, Via } from "../lib/rows";

const BADGE: Record<Via, { text: string; title: string }> = {
  qr: { text: "QR", title: "Set by the QR code" },
  once: { text: "Once", title: "Camera preference: set once (Preferences › General), or with Bluetooth below" },
  default: { text: "Default", title: "Camera default; QR codes can't change it" },
};

export function SettingsTable({ rows }: { rows: Row[] }) {
  const groups = ["Video", "Protune", "Camera"] as const;
  const inQr = rows.filter((r) => r.via === "qr").length;

  return (
    <section className="panel">
      <div className="panel-head">
        <h3>What gets set</h3>
        <span className="progress-text">
          {inQr} of {rows.length} in the code
        </span>
      </div>

      {groups.map((g) => (
        <div key={g} className="check-group">
          <h4>{g}</h4>
          <ul className="checklist">
            {rows
              .filter((r) => r.group === g)
              .map((r) => (
                <li key={r.key} className="row">
                  <span className="row-label">{r.label}</span>
                  <span className={`badge badge-${r.via}`} title={BADGE[r.via].title}>
                    {BADGE[r.via].text}
                  </span>
                  <span className="row-value">{r.value}</span>
                </li>
              ))}
          </ul>
        </div>
      ))}

      <p className="small muted foot-note">
        <b>Anti-Flicker</b> is a camera-wide preference, not part of a preset, so a QR code can't set it. Set it once to match your mains power, or
        let Bluetooth set it below. <b>Wind</b> stays on the camera's Auto, which turns wind reduction on when it hears wind.
      </p>
    </section>
  );
}
