/** One-time GoPro Labs firmware install, from GoPro's own guide. */
export function LabsSetup({ open = false }: { open?: boolean }) {
  return (
    <details className="panel setup" open={open}>
      <summary>
        <h3>One-time setup: GoPro Labs firmware</h3>
        <span className="muted small">needed once for the QR codes to work</span>
      </summary>
      <p className="small">
        Labs is GoPro's official experimental firmware. It keeps every normal feature and adds QR code control. You can go back to standard
        firmware any time.
      </p>
      <ol className="small">
        <li>
          On a computer, download <strong>HERO9 Black Labs v1.72.70</strong> from{" "}
          <a href="https://gopro.github.io/labs/" target="_blank" rel="noreferrer">
            gopro.github.io/labs
          </a>
          .
        </li>
        <li>Unzip it. Copy the <code>UPDATE</code> folder (not the zip) to the top level of the camera's microSD card.</li>
        <li>With the camera off, put the card back in and power on. It beeps and restarts a few times; a check mark means done.</li>
        <li>Charge the battery to 50% or more first. If it says CAMERA UPDATE FAILED, reseat the battery and try again.</li>
      </ol>
      <p className="small muted">
        Full guide:{" "}
        <a href="https://gopro.github.io/labs/install/" target="_blank" rel="noreferrer">
          gopro.github.io/labs/install
        </a>
      </p>
    </details>
  );
}
