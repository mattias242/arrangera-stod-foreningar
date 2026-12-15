// npm run kallor: kontrollera kallor/*.yaml och skriv det maskinläsbara registret kallor/index.json.
import { writeFileSync } from "node:fs";
import { loadRegisters, registerIndex } from "./kallorlib.js";

try {
  const regs = loadRegisters();
  writeFileSync(new URL("../kallor/index.json", import.meta.url), JSON.stringify(registerIndex(regs), null, 2) + "\n");
  console.log(`kallor/index.json  (${regs.length} förbund, ${regs.reduce((n, r) => n + r.docs.length, 0)} dokument)`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
