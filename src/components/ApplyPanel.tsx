import { bluetoothAvailable, isIOS } from "../lib/gopro/ble";
import type { Plan } from "../lib/gopro/hero9";
import { apply, connect, disconnect, useGoPro, type StepState } from "../lib/gopro/useGoPro";

interface Props {
  presetKey: string;
  plan: Plan;
  onApplied: (keys: string[]) => void;
}

const LABELS: Record<StepState, string> = {
  pending: "Waiting",
  running: "Sending…",
  ok: "Set",
  error: "Refused",
  invalid: "Not allowed in this mode",
  timeout: "No answer",
};
const label = (s?: StepState) => (s ? LABELS[s] : "");

export function ApplyPanel({ presetKey, plan, onApplied }: Props) {
  const cam = useGoPro();

  if (!bluetoothAvailable()) {
    return (
      <section className="panel apply">
        <h3>Send to camera</h3>
        {isIOS() ? (
          <>
            <p>
              iPhone browsers, including this app from the Home Screen, can't use Bluetooth. Apple blocks Web Bluetooth on iOS.
            </p>
            <p>To send settings with one tap from your iPhone, open this page in <strong>Bluefy</strong>, a free App Store browser that supports it. Otherwise, use the checklist below.</p>
          </>
        ) : (
          <p>This browser can't use Bluetooth. Use Chrome or Edge on a computer or Android phone, or follow the checklist below.</p>
        )}
      </section>
    );
  }

  const isThis = cam.appliedFor === presetKey;
  const results = isThis ? cam.results : {};
  const finished = isThis && !cam.applying && Object.keys(results).length > 0;
  const okCount = plan.steps.filter((s) => results[s.key] === "ok").length;

  const run = async () => {
    const ok = await apply(presetKey, plan);
    if (ok.length) onApplied(ok);
  };

  return (
    <section className="panel apply">
      <div className="panel-head">
        <h3>Send to camera</h3>
        <span className={`conn conn-${cam.conn}`}>
          <i aria-hidden="true" />
          {cam.conn === "connected" ? cam.cameraName : cam.conn === "connecting" ? "Connecting…" : "Not connected"}
        </span>
      </div>

      <p className="muted small">
        Sends resolution, FPS, lens, HyperSmooth and anti-flicker to the active video preset over Bluetooth. Protune values are not in GoPro's API, so set those by hand from the list below.
      </p>

      <div className="apply-actions">
        <button className="btn primary" onClick={run} disabled={cam.applying || cam.conn === "connecting"}>
          {cam.applying ? "Sending…" : cam.conn === "connected" ? "Apply to GoPro" : "Connect & apply"}
        </button>
        {cam.conn === "connected" ? (
          <button className="btn ghost" onClick={disconnect} disabled={cam.applying}>
            Disconnect
          </button>
        ) : (
          <button className="btn ghost" onClick={() => void connect()} disabled={cam.conn === "connecting"}>
            Connect only
          </button>
        )}
      </div>

      {cam.error && <p className="error">{cam.error}</p>}

      {isThis && Object.keys(results).length > 0 && (
        <ul className="steps">
          <li className={`step s-${results.group}`}>
            <span>Switch to Video mode</span>
            <em>{label(results.group)}</em>
          </li>
          {plan.steps.map((s) => (
            <li key={s.key} className={`step s-${results[s.key]}`}>
              <span>
                {s.label} <b>{s.display}</b>
              </span>
              <em>{label(results[s.key])}</em>
            </li>
          ))}
        </ul>
      )}

      {finished && (
        <p className="small muted">
          {okCount}/{plan.steps.length} sent.
          {okCount < plan.steps.length && " If a value was refused, set it on the camera; some lens and HyperSmooth options only exist at certain resolutions and frame rates."}
        </p>
      )}

      {plan.notSupported.length > 0 && <p className="small muted">Not sendable: {plan.notSupported.join(", ")}.</p>}

      <details className="pair-help">
        <summary>First time? Pair the camera</summary>
        <ol>
          <li>Update the HERO9 to the latest firmware in the GoPro Quik app (Open GoPro needs v1.70 or later).</li>
          <li>On the camera: swipe down › Preferences › Connections › Connect Device › GoPro Quik App.</li>
          <li>Tap <strong>Connect & apply</strong> and pick the GoPro from the list.</li>
        </ol>
        <p>Tip: on the camera, create a custom preset (e.g. "Indoor") and select it first. The settings then land in that preset instead of changing Standard.</p>
      </details>
    </section>
  );
}
