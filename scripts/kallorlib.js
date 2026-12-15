// Översätter källregistrets YAML-filer (kallor/<förbund>.yaml, svenska nycklar) till internt format
// och bygger kallor/index.json. Används av `npm run kallor`, `npm run packs` och testerna.
import { parse } from "yaml";
import { readFileSync, readdirSync } from "node:fs";
import { validateRegister } from "../core/sources.js";

const KALLOR = new URL("../kallor/", import.meta.url);

function known(obj, keys, where, errs) {
  for (const k of Object.keys(obj || {})) if (!keys.includes(k)) errs.push(`${where}: okänd nyckel "${k}"`);
}
const day = v => (v instanceof Date ? v.toISOString().slice(0, 10) : v == null ? v : String(v));

/** YAML-text -> { register, errors }. */
export function registerFromYaml(text) {
  const errs = [];
  let y;
  try { y = parse(text); } catch (e) { return { register: null, errors: [`YAML-fel: ${e.message.split("\n")[0]}`] }; }
  if (!y || typeof y !== "object") return { register: null, errors: ["Registret är tomt"] };
  known(y, ["id", "namn", "kortnamn", "webbplats", "idrotter", "rf-idrott", "status", "not", "dokument"], "förbund", errs);
  const register = {
    id: y.id,
    name: y.namn,
    ...(y.kortnamn ? { short: y.kortnamn } : {}),
    site: y.webbplats || null,
    sports: y.idrotter || [],
    ...(y["rf-idrott"] ? { rfSports: [].concat(y["rf-idrott"]) } : {}),
    ...(y.status ? { status: y.status } : {}),
    ...(y.not ? { note: y.not } : {}),
    docs: (y.dokument || []).map((d, i) => {
      known(d, ["id", "titel", "slag", "sida", "versioner", "not"], `dokument[${i}]`, errs);
      return {
        id: d.id, title: d.titel, kind: d.slag, page: d.sida || null,
        ...(d.not ? { note: d.not } : {}),
        versions: (d.versioner || []).map((v, j) => {
          known(v, ["version", "från", "url", "kontrollerad", "not"], `dokument[${i}] version[${j}]`, errs);
          return {
            version: v.version == null ? v.version : String(v.version), from: day(v["från"]), url: v.url,
            ...(v.kontrollerad ? { checked: day(v.kontrollerad) } : {}),
            ...(v.not ? { note: v.not } : {}),
          };
        }),
      };
    }),
  };
  errs.push(...validateRegister(register));
  return { register, errors: errs };
}

/** Alla register i kallor/*.yaml, sorterade på id. Kastar vid fel. */
export function loadRegisters(dir = KALLOR) {
  const regs = [];
  for (const f of readdirSync(dir).filter(f => f.endsWith(".yaml")).sort()) {
    const { register, errors } = registerFromYaml(readFileSync(new URL(f, dir), "utf8"));
    if (errors.length) throw new Error(`kallor/${f}:\n  ${errors.join("\n  ")}`);
    regs.push(register);
  }
  return regs;
}

/** Det maskinläsbara registret (kallor/index.json). Inga tidsstämplar, så att filen bara ändras när innehållet gör det. */
export function registerIndex(registers) {
  return {
    format: "arrangera-kallregister/1",
    description: "Hänvisningar till förbundens regler, anvisningar och handböcker med gällande version. Innehåller inga dokument. Hänvisa med <förbund>/<dokument>.",
    federations: registers,
  };
}
