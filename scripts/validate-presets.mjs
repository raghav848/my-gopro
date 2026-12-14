// Checks every presets/*.json file against schema/preset.schema.json, and that
// each preset (50Hz and 60Hz) turns into a complete GoPro Labs QR command.
// Runs before each build so a broken preset never reaches the dashboard.
import { readFileSync, readdirSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import { buildLabsCommand } from "../src/lib/gopro/labsQr.ts";

const schema = JSON.parse(readFileSync("schema/preset.schema.json", "utf8"));
const validate = new Ajv2020({ allErrors: true }).compile(schema);

const files = readdirSync("presets").filter((f) => f.endsWith(".json")).sort();
const ids = new Set();
let failed = false;

for (const file of files) {
  const preset = JSON.parse(readFileSync(`presets/${file}`, "utf8"));
  if (!validate(preset)) {
    failed = true;
    console.error(`✗ ${file}`);
    for (const err of validate.errors) console.error(`   ${err.instancePath || "/"} ${err.message}`);
    continue;
  }
  if (ids.has(preset.id)) {
    failed = true;
    console.error(`✗ ${file}: duplicate id "${preset.id}"`);
    continue;
  }
  ids.add(preset.id);

  const codes = [];
  let ok = true;
  for (const region of ["50Hz", "60Hz"]) {
    const o = preset.regionVariants?.[region] ?? {};
    const settings = { ...preset.settings, ...o, protune: { ...preset.settings.protune, ...(o.protune ?? {}) } };
    const { command, problems } = buildLabsCommand(settings);
    if (problems.length) {
      failed = true;
      ok = false;
      console.error(`✗ ${file} (${region}): not expressible as a Labs QR code: ${problems.join(", ")}`);
    }
    codes.push(command);
  }
  if (ok) console.log(`✓ ${file}  ${[...new Set(codes)].join("  ")}`);
}

if (failed) process.exit(1);
