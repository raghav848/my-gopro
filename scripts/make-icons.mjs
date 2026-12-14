// Renders public/favicon.svg to the PNG icons the PWA manifest and iOS need.
// Run with: npm run icons   (uses the Playwright + Chromium on this machine)
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

// Playwright is not a project dependency: use the copy installed on the machine.
const { chromium } = createRequire(import.meta.url)("playwright");

const svg = readFileSync("public/favicon.svg", "utf8");
const targets = [
  { file: "public/icon-192.png", size: 192, pad: 0 },
  { file: "public/icon-512.png", size: 512, pad: 0 },
  { file: "public/apple-touch-icon.png", size: 180, pad: 0, square: true },
  { file: "public/icon-512-maskable.png", size: 512, pad: 0.12, square: true },
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const t of targets) {
  await page.setViewportSize({ width: t.size, height: t.size });
  const inner = Math.round(t.size * (1 - t.pad * 2));
  // iOS and maskable icons get a full-bleed background; the OS applies its own mask.
  const body = t.square ? svg.replace('rx="112"', 'rx="0"') : svg;
  await page.setContent(
    `<html><body style="margin:0;background:${t.square ? "#0b0d10" : "transparent"};display:grid;place-items:center;width:${t.size}px;height:${t.size}px">
       <div style="width:${inner}px;height:${inner}px">${body.replace("<svg ", `<svg width="${inner}" height="${inner}" `)}</div>
     </body></html>`,
  );
  await page.screenshot({ path: t.file, omitBackground: !t.square });
  console.log("wrote", t.file);
}
await browser.close();
