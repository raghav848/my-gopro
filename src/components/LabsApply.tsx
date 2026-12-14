import { useEffect, useState } from "react";
import type { LabsCommand } from "../lib/gopro/labsQr";
import { QrCode } from "./QrCode";

interface Props {
  name: string;
  labs: LabsCommand;
}

export function LabsApply({ name, labs }: Props) {
  const [full, setFull] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(labs.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <section className="panel labs">
      <div className="panel-head">
        <h3>Apply: point your GoPro at this code</h3>
      </div>

      <button className="qr-wrap" onClick={() => setFull(true)} aria-label="Show the code full screen">
        <QrCode text={labs.command} label={`GoPro Labs QR code for ${name}`} />
      </button>

      <ol className="scan-steps">
        <li>Turn the GoPro on (any mode, not recording).</li>
        <li>Hold it 15–30 cm from the screen, lens facing the code.</li>
        <li>It beeps and shows the settings. Done: every setting, Protune included.</li>
      </ol>

      <div className="apply-actions">
        <button className="btn primary" onClick={() => setFull(true)}>
          Full screen
        </button>
        <button className="btn ghost" onClick={copy}>
          {copied ? "Copied" : "Copy command"}
        </button>
      </div>

      <p className="cmd" aria-label="Labs command">
        <code>{labs.command}</code>
      </p>

      {labs.problems.length > 0 && <p className="error">Not in the code: {labs.problems.join(", ")}.</p>}

      {full && <FullScreenQr name={name} command={labs.command} onClose={() => setFull(false)} />}
    </section>
  );
}

function FullScreenQr({ name, command, onClose }: { name: string; command: string; onClose: () => void }) {
  // Keep the screen awake while the camera reads the code.
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    navigator.wakeLock
      ?.request("screen")
      .then((l) => (lock = l))
      .catch(() => undefined);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      lock?.release().catch(() => undefined);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="qr-full" role="dialog" aria-modal="true" aria-label={`${name} QR code`} onClick={onClose}>
      <div className="qr-full-inner">
        <QrCode text={command} label={`GoPro Labs QR code for ${name}`} />
        <p className="qr-full-name">{name}</p>
        <p className="qr-full-hint">Turn screen brightness up · tap to close</p>
      </div>
    </div>
  );
}
