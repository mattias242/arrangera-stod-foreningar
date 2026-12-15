import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { packFromYaml, packToModule } from "../scripts/packlib.js";
import { loadRegisters } from "../scripts/kallorlib.js";

const YAML = `
id: mini
namn: Minipaket
typer: [{ id: lopp, namn: Lopp }]
källor:
  regler: { url: "https://example.org/regler", namn: "Förbundets regler" }
roller:
  - { id: tl, namn: Tävlingsledare, villkor: { parameter: nivå, inte: liten } }
uppgifter:
  tl:
    - { fas: före, dagar: -30, text: Sök tillstånd, regelkrav: true, källa: regler }
    - { fas: efter, dagar: 7, text: Skriv rapport, villkor: { alla: [{ parameter: antal, minst: 100 }] } }
`;

test("YAML med svenska nycklar översätts till skalets format", () => {
  const { pack, errors } = packFromYaml(YAML);
  assert.deepEqual(errors, []);
  assert.deepEqual(pack.roles[0].when, { param: "nivå", not: "liten" });
  assert.equal(pack.tasks.tl[0].ph, "f");
  assert.equal(pack.tasks.tl[0].days, -30);
  assert.equal(pack.tasks.tl[0].req, true);
  assert.deepEqual(pack.tasks.tl[1].if, { all: [{ param: "antal", gte: 100 }] });
});

test("Uppgifter utan regelkrav märks som förslag", () => {
  const { pack } = packFromYaml(YAML);
  assert.equal(pack.tasks.tl[1].assumption, true);
  assert.equal(pack.tasks.tl[0].assumption, undefined);
});

test("Källor anges en gång och återanvänds", () => {
  const { pack } = packFromYaml(YAML);
  assert.equal(pack.tasks.tl[0].src, "https://example.org/regler");
  assert.equal(pack.tasks.tl[0].srcName, "Förbundets regler");
});

test("Fel i YAML-paket ger begripliga meddelanden", () => {
  const bad = YAML.replace("fas: före", "fas: igår").replace("inte: liten", "ungefär: liten").replace("källa: regler", "källa: okänd");
  const { errors } = packFromYaml(bad);
  const all = errors.join("\n");
  assert.match(all, /uppgifter\.tl\[0\]: fas måste vara före, under eller efter/);
  assert.match(all, /roll tl: okänt villkor "ungefär"/);
  assert.match(all, /uppgifter\.tl\[0\]: okänd källa "okänd"/);
  assert.match(packFromYaml("id: [").errors[0], /YAML-fel/);
});

test("Genererade paketfiler är i takt med YAML-filerna", () => {
  const dirs = readdirSync(new URL("../packs/", import.meta.url), { withFileTypes: true }).filter(d => d.isDirectory());
  let n = 0;
  for (const d of dirs) {
    const yamlUrl = new URL(`../packs/${d.name}/pack.yaml`, import.meta.url);
    if (!existsSync(yamlUrl)) continue;
    const { pack, errors } = packFromYaml(readFileSync(yamlUrl, "utf8"), { registers: loadRegisters() });
    assert.deepEqual(errors, [], d.name);
    const js = readFileSync(new URL(`../packs/${d.name}/pack.js`, import.meta.url), "utf8");
    assert.equal(js, packToModule(pack, `packs/${d.name}/pack.yaml`), `Kör npm run packs (${d.name})`);
    n++;
  }
  assert.ok(n >= 2);
});
