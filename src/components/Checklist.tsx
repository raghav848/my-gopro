import type { Row } from "../lib/rows";

interface Props {
  rows: Row[];
  checked: string[];
  onToggle: (key: string) => void;
  autoAvailable: boolean;
}

/** Every setting, grouped like the camera menus, with a tick box for doing it by hand. */
export function Checklist({ rows, checked, onToggle, autoAvailable }: Props) {
  const groups = ["Preferences", "Video", "Protune"] as const;
  const done = rows.filter((r) => checked.includes(r.key)).length;

  return (
    <section className="panel">
      <div className="panel-head">
        <h3>Settings</h3>
        <span className="progress-text">
          {done}/{rows.length} set
        </span>
      </div>
      <div className="progress" aria-hidden="true">
        <span style={{ width: `${(done / rows.length) * 100}%` }} />
      </div>

      {groups.map((g) => (
        <div key={g} className="check-group">
          <h4>
            {g}
            {g === "Preferences" && <span className="hint"> · under General</span>}
            {g === "Protune" && <span className="hint"> · set on the camera</span>}
          </h4>
          <ul className="checklist">
            {rows
              .filter((r) => r.group === g)
              .map((r) => {
                const on = checked.includes(r.key);
                return (
                  <li key={r.key}>
                    <label className={on ? "row done" : "row"}>
                      <input type="checkbox" checked={on} onChange={() => onToggle(r.key)} />
                      <span className="tick" aria-hidden="true" />
                      <span className="row-label">{r.label}</span>
                      {r.auto && autoAvailable && <span className="badge">BT</span>}
                      <span className="row-value">{r.value}</span>
                    </label>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </section>
  );
}
