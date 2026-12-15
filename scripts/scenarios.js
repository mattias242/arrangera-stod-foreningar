// Kontrollerar att varje Gherkin-scenario har ett node:test med exakt samma namn (se AGENTS.md).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

function walk(dir, ext, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, ext, out);
    else if (p.endsWith(ext)) out.push(p);
  }
  return out;
}

const root = new URL("..", import.meta.url).pathname;
const scenarios = [];
for (const f of walk(root, ".feature")) {
  for (const line of readFileSync(f, "utf8").split("\n")) {
    const m = /^\s*(Scenario|Abstrakt scenario|Scenariomall):\s*(.+?)\s*$/.exec(line);
    if (m) scenarios.push({ file: f.slice(root.length), name: m[2] });
  }
}
const tests = walk(join(root, "test"), ".test.js").map(f => readFileSync(f, "utf8")).join("\n");
const missing = scenarios.filter(s => !tests.includes(JSON.stringify(s.name)));
if (missing.length) {
  console.error("Scenarier utan test med samma namn:");
  for (const s of missing) console.error(`  ${s.file}: ${s.name}`);
  process.exit(1);
}
console.log(`Alla ${scenarios.length} scenarier har tester.`);
