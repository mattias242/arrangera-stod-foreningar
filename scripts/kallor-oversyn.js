// npm run kallor:oversyn: visa uppgifter i paketen som byggts mot en annan version än den som gäller i källregistret.
import { PACKS } from "../packs/index.js";
import { outdatedSources } from "../core/sources.js";
import { loadRegisters } from "./kallorlib.js";

const regs = loadRegisters();
let n = 0;
for (const pack of PACKS) {
  for (const o of outdatedSources(pack, regs)) {
    n++;
    console.log(`${pack.id} / ${o.role}: ${o.text}\n  ${o.ref}: byggd mot ${o.built ?? "okänd"}, gällande ${o.current}\n  ${o.url}`);
  }
}
console.log(n ? `\n${n} uppgifter att se över. Uppdatera texten vid behov, höj källdatum i pack.yaml och kör npm run packs.` : "Alla paket pekar på gällande versioner.");
