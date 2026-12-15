// Översätter ett paket skrivet i YAML med svenska nycklar till skalets interna format.
// Används av `npm run packs` (skriver packs/<id>/pack.js) och av testerna.
import { parse } from "yaml";
import { validatePack } from "../core/core.js";
import { resolveSource } from "../core/sources.js";

const PHASE = { "före": "f", "under": "u", "efter": "e", f: "f", u: "u", e: "e" };
const PTYPE = { "tal": "number", "val": "select", "ja/nej": "bool", "text": "text" };
const OPS = {
  "är": "is", "inte": "not", "en av": "in", "minst": "gte", "mer än": "gt", "högst": "lte", "mindre än": "lt",
  "parameter": "param", "typ": "kind", "alla": "all", "någon": "any", "ingen": "none",
};

function known(obj, keys, where, errs) {
  for (const k of Object.keys(obj || {})) if (!keys.includes(k)) errs.push(`${where}: okänd nyckel "${k}"`);
}

function rule(r, where, errs) {
  if (r == null) return undefined;
  if (typeof r !== "object" || Array.isArray(r)) { errs.push(`${where}: villkoret måste vara ett objekt`); return undefined; }
  const out = {};
  for (const [k, v] of Object.entries(r)) {
    const op = OPS[k];
    if (!op) { errs.push(`${where}: okänt villkor "${k}"`); continue; }
    out[op] = ["all", "any", "none"].includes(op) ? [].concat(v).map(x => rule(x, where, errs)) : v;
  }
  return out;
}

const REF = /^[a-z0-9-]+\/[a-z0-9-]+$/;

// En källa är en adress, ett kortnamn under `källor:` eller en hänvisning <förbund>/<dokument> till källregistret.
// Ett kortnamn kan i sin tur peka på en hänvisning: `anv: soft/anvisningar-ol`.
function source(s, sources, where, errs, opt) {
  if (s == null) return {};
  if (typeof s === "string" && /^https?:\/\//.test(s)) return { src: s, srcName: s };
  const local = sources[s];
  const ref = typeof local === "string" ? local : !local && typeof s === "string" && REF.test(s) ? s : null;
  if (ref) {
    const r = resolveSource(ref, opt.registers || [], opt.date);
    if (r.error) { errs.push(`${where}: ${r.error}`); return {}; }
    return { src: r.url, srcName: r.name, srcRef: ref, srcVersion: r.version };
  }
  if (local) return { src: local.url, srcName: local.namn || local.url };
  errs.push(`${where}: okänd källa "${s}"`);
  return {};
}

/** YAML-text -> { pack, errors }. `opt.registers` (källregistret) och `opt.date` behövs för hänvisningar <förbund>/<dokument>. */
export function packFromYaml(text, opt = {}) {
  const errs = [];
  let y;
  try { y = parse(text); } catch (e) { return { pack: null, errors: [`YAML-fel: ${e.message.split("\n")[0]}`] }; }
  if (!y || typeof y !== "object") return { pack: null, errors: ["Paketet är tomt"] };
  known(y, ["id", "namn", "beskrivning", "ord", "föreningstyper", "föreningar", "parametrar", "typer", "källor", "källdatum",
    "roller", "uppgifter", "händelser", "snabbmeddelanden", "dokument", "aar-frågor"], "paket", errs);
  const sources = y["källor"] || {};
  // Hänvisningar till källregistret byggs mot den version som gällde på källdatum (så att pack.js blir reproducerbar).
  opt = { ...opt, date: opt.date || (y["källdatum"] ? String(y["källdatum"]).slice(0, 10) : undefined) };
  const ord = y.ord || {};

  const pack = {
    id: y.id,
    name: y.namn,
    description: y.beskrivning || "",
    words: Object.fromEntries(Object.entries({ eventDay: ord.arrangemangsdag, participants: ord.deltagare, event: ord.arrangemang })
      .filter(([, v]) => v)),
    orgTypes: (y["föreningstyper"] || []).map(o => ({ id: o.id, name: o.namn })),
    orgs: (y["föreningar"] || []).map(o => (typeof o === "string" ? { name: o, type: null } : { name: o.namn, type: o.typ || null })),
    params: (y.parametrar || []).map((p, i) => {
      known(p, ["id", "etikett", "typ", "val", "standard"], `parametrar[${i}]`, errs);
      const type = PTYPE[p.typ];
      if (!type) errs.push(`parametrar[${i}]: okänd typ "${p.typ}" (använd tal, val, ja/nej eller text)`);
      const out = { id: p.id, label: p.etikett, type };
      if (p.val) out.options = p.val.map(o => (typeof o === "string" ? { id: o, name: o } : { id: o.id, name: o.namn }));
      if (p.standard !== undefined) out.default = p.standard;
      return out;
    }),
    kinds: (y.typer || []).map((k, i) => ({ id: k.id, name: k.namn, ...source(k["källa"], sources, `typer[${i}]`, errs, opt) })),
    roles: (y.roller || []).map((r, i) => {
      known(r, ["id", "namn", "beskrivning", "typ", "villkor"], `roller[${i}]`, errs);
      const out = { id: r.id, name: r.namn, desc: r.beskrivning || "" };
      if (r.typ) out.kind = r.typ;
      const w = rule(r.villkor, `roll ${r.id}`, errs);
      if (w) out.when = w;
      return out;
    }),
    tasks: {},
    logKinds: (y["händelser"] || []).map(k => ({ id: k.id, name: k.namn, rep: k.rapport })),
    quick: y.snabbmeddelanden || [],
    documents: (y.dokument || []).map((d, i) => {
      known(d, ["id", "namn", "mottagare", "mall"], `dokument[${i}]`, errs);
      const to = Array.isArray(d.mottagare)
        ? d.mottagare.map(t => ({ when: rule(t.villkor, `dokument ${d.id}`, errs), text: t.text }))
        : d.mottagare || "";
      return { id: d.id, name: d.namn, to, template: d.mall };
    }),
    aarQuestions: y["aar-frågor"] ? y["aar-frågor"].map(q => ({ id: q.id, label: q.fråga })) : null,
  };

  for (const [roleId, list] of Object.entries(y.uppgifter || {})) {
    pack.tasks[roleId] = (list || []).map((t, i) => {
      const where = `uppgifter.${roleId}[${i}]`;
      known(t, ["fas", "dagar", "text", "regelkrav", "källa", "villkor", "typ", "utgången"], where, errs);
      const ph = PHASE[t.fas];
      if (!ph) errs.push(`${where}: fas måste vara före, under eller efter`);
      const out = { ph, days: t.dagar, text: t.text, ...source(t["källa"], sources, where, errs, opt) };
      if (t.regelkrav) out.req = true; else out.assumption = true;
      if (t.typ) out.kind = t.typ;
      const w = rule(t.villkor, where, errs);
      if (w) out.if = w;
      if (t["utgången"]) out.retired = true;
      return out;
    });
  }

  errs.push(...validatePack(pack));
  return { pack, errors: errs };
}

/** Paket -> ES-modul som webbläsaren kan läsa utan byggsteg. */
export function packToModule(pack, from) {
  return `// GENERERAD från ${from} av \`npm run packs\`. Ändra i YAML-filen, inte här.\nexport default ${JSON.stringify(pack, null, 2)};\n`;
}
