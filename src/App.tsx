import { PresetCard } from "./components/PresetCard";
import { PresetDetail } from "./components/PresetDetail";
import { RegionToggle } from "./components/RegionToggle";
import { InstallHint } from "./components/InstallHint";
import { findPreset, presets } from "./lib/presets";
import type { Region } from "./lib/types";
import { useHashRoute } from "./lib/useHashRoute";
import { useStored } from "./lib/useStored";
import { useGoPro } from "./lib/gopro/useGoPro";

export default function App() {
  const route = useHashRoute();
  const [region, setRegion] = useStored<Region>("region", "50Hz");
  const cam = useGoPro();
  const preset = route ? findPreset(route) : undefined;

  return (
    <div className="app">
      <header className="topbar">
        <a href="#/" className="brand">
          <span className="rec" aria-hidden="true" />
          Presets
          <span className="model">HERO9 Black</span>
        </a>
        {cam.conn === "connected" && <span className="conn conn-connected"><i aria-hidden="true" />{cam.cameraName}</span>}
      </header>

      <main>
        {preset ? (
          <PresetDetail preset={preset} region={region} onRegion={setRegion} />
        ) : (
          <>
            <InstallHint />
            <section className="intro">
              <h1>Five looks for your HERO9</h1>
              <p className="muted">
                Tuned to beat the default indoor look. Open a preset and point your GoPro at its QR code: every setting, Protune included, in one
                scan. Needs the free GoPro Labs firmware, installed once.
              </p>
              <div className="region-row">
                <span className="muted small">Mains power where you film</span>
                <RegionToggle value={region} onChange={setRegion} />
              </div>
              <p className="muted small">50Hz: India, Europe, UK, Australia. 60Hz: US, Canada. Keeps indoor lights from flickering.</p>
            </section>
            {route && <p className="error">No preset called "{route}". Showing all presets.</p>}
            <section className="grid">
              {presets.map((p, i) => (
                <PresetCard key={p.id} preset={p} region={region} index={i} />
              ))}
            </section>
          </>
        )}
      </main>

      <footer className="foot muted small">
        Presets live in <code>presets/*.json</code>. QR codes use GoPro Labs; Bluetooth uses the Open GoPro API. Not yet tested on a camera.
      </footer>
    </div>
  );
}
