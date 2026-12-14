// Checks every presets/*.json file against schema/preset.schema.json.
// Runs before each build so a broken preset never reaches the dashboard.
import { readFileSync, readdirSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";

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
  console.log(`✓ ${file}`);
}

if (failed) process.exit(1);
