import { bluetoothAvailable, isIOS } from "../lib/gopro/ble";
import type { Plan } from "../lib/gopro/hero9";
import { apply, connect, disconnect, useGoPro, type StepState } from "../lib/gopro/useGoPro";

interface Props {
  presetKey: string;
  plan: Plan;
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

/**
 * Optional. The QR code sets everything except Anti-Flicker; Bluetooth can set
 * Anti-Flicker (plus resolution, FPS, lens and HyperSmooth), so together they
 * cover the whole preset without touching the camera menus.
 */
export function BluetoothPanel({ presetKey, plan }: Props) {
  const cam = useGoPro();
  const supported = bluetoothAvailable();

  const isThis = cam.appliedFor === presetKey;
  const results = isThis ? cam.results : {};
  const finished = isThis && !cam.applying && Object.keys(results).length > 0;
  const okCount = plan.steps.filter((s) => results[s.key] === "ok").length;

  return (
    <details className="panel bt">
      <summary>
        <h3>Bluetooth (optional)</h3>
        <span className="muted small">sets Anti-Flicker, which QR codes can't</span>
      </summary>

      {!supported ? (
        <p className="small">
          {isIOS()
            ? "iPhone browsers can't use Bluetooth (Apple blocks it). To use it from the iPhone, open this page in the free Bluefy browser."
            : "This browser can't use Bluetooth. Use Chrome or Edge on a computer or Android phone."}{" "}
          You don't need it if Anti-Flicker is already right on the camera.
        </p>
      ) : (
        <>
          <div className="panel-head">
            <p className="muted small">Sends Anti-Flicker, resolution, FPS, lens and HyperSmooth. Scan the QR code after this for the rest.</p>
            <span className={`conn conn-${cam.conn}`}>
              <i aria-hidden="true" />
              {cam.conn === "connected" ? cam.cameraName : cam.conn === "connecting" ? "Connecting…" : "Not connected"}
            </span>
          </div>

          <div className="apply-actions">
            <button className="btn" onClick={() => void apply(presetKey, plan)} disabled={cam.applying || cam.conn === "connecting"}>
              {cam.applying ? "Sending…" : cam.conn === "connected" ? "Send over Bluetooth" : "Connect & send"}
            </button>
            {cam.conn === "connected" && (
              <button className="btn ghost" onClick={disconnect} disabled={cam.applying}>
                Disconnect
              </button>
            )}
            {cam.conn !== "connected" && (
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
            </p>
          )}

          <p className="small muted">
            First time: on the camera, swipe down › Preferences › Connections › Connect Device › GoPro Quik App, then tap Connect. Needs HERO9
            firmware v1.70 or later (Labs v1.72.70 is newer).
          </p>
        </>
      )}
    </details>
  );
}
