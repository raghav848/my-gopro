import { isIOS } from "../lib/gopro/ble";
import { useStored } from "../lib/useStored";

/** iPhone has no install prompt, so explain Add to Home Screen once. */
export function InstallHint() {
  const [dismissed, setDismissed] = useStored("installHintDismissed", false);
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (dismissed || standalone || !isIOS()) return null;
  return (
    <div className="install-hint" role="note">
      <span>
        Install as an app: tap <b>Share</b> then <b>Add to Home Screen</b>. Works offline.
      </span>
      <button aria-label="Dismiss" onClick={() => setDismissed(true)}>
        ×
      </button>
    </div>
  );
}
