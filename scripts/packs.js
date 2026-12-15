// npm run packs: översätt packs/*/pack.yaml till packs/*/pack.js och stoppa vid fel.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { packFromYaml, packToModule } from "./packlib.js";
import { loadRegisters } from "./kallorlib.js";

const registers = loadRegisters();

const root = new URL("../packs/", import.meta.url);
let failed = false;
for (const d of readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory())) {
  const y = new URL(`${d.name}/pack.yaml`, root);
  if (!existsSync(y)) continue;
  const { pack, errors } = packFromYaml(readFileSync(y, "utf8"), { registers });
  if (errors.length) {
    failed = true;
    console.error(`packs/${d.name}/pack.yaml:`);
    for (const e of errors) console.error(`  ${e}`);
    continue;
  }
  writeFileSync(new URL(`${d.name}/pack.js`, root), packToModule(pack, `packs/${d.name}/pack.yaml`));
  console.log(`packs/${d.name}/pack.js  (${pack.roles.length} roller, ${Object.values(pack.tasks).flat().length} uppgifter)`);
}
process.exit(failed ? 1 : 0);
