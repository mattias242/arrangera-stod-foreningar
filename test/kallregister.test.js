import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { currentVersion, resolveSource, validateRegister, outdatedSources } from "../core/sources.js";
import { registerFromYaml, loadRegisters, registerIndex } from "../scripts/kallorlib.js";
import { packFromYaml } from "../scripts/packlib.js";

const root = new URL("../kallor/", import.meta.url);

const REG = `
id: test
namn: Testförbundet
webbplats: https://example.org/
idrotter: [test]
dokument:
  - id: regler
    titel: Tävlingsregler
    slag: regler
    sida: https://example.org/regler/
    versioner:
      - { version: "2025", från: 2025-01-01, url: "https://example.org/regler-2025.pdf", kontrollerad: 2026-12-15 }
      - { version: "2027", från: 2027-01-01, url: "https://example.org/regler-2027.pdf", kontrollerad: 2026-12-15 }
`;
const reg = () => registerFromYaml(REG).register;

test("Källregistret är giltigt", () => {
  const files = readdirSync(root).filter(f => f.endsWith(".yaml"));
  assert.ok(files.length > 0);
  for (const f of files) {
    const { register, errors } = registerFromYaml(readFileSync(new URL(f, root), "utf8"));
    assert.deepEqual(errors, [], f);
    assert.equal(`${register.id}.yaml`, f);
    assert.ok(register.name && register.docs.length);
    for (const d of register.docs) assert.ok(d.versions.length, `${f}: ${d.id}`);
  }
});

test("Gällande version är den senaste som börjat gälla", () => {
  const doc = reg().docs[0];
  assert.equal(currentVersion(doc, "2026-12-15").version, "2025");
  assert.equal(currentVersion(doc, "2027-01-01").version, "2027");
  assert.equal(currentVersion(doc, "2024-06-01"), null);
});

test("En hänvisning slås upp till gällande version", () => {
  const regs = loadRegisters();
  const s = resolveSource("soft/anvisningar-ol", regs, "2026-12-15");
  assert.equal(s.error, undefined);
  assert.match(s.url, /^https:\/\//);
  assert.match(s.name, /SOFT/);
  assert.ok(s.version);
  assert.match(s.page, /^https:\/\/www\.orientering\.se\//);
  assert.equal(s.ref, "soft/anvisningar-ol");
});

test("Okänd hänvisning ger ett begripligt fel", () => {
  const regs = [reg()];
  assert.match(resolveSource("finns-ej/regler", regs).error, /okänt förbund "finns-ej"/);
  assert.match(resolveSource("test/saknas", regs).error, /okänt dokument "saknas" hos test/);
  assert.match(resolveSource("test/regler", regs, "2020-01-01").error, /ingen version gäller/);
});

test("Fel i källregistret listas med var det sitter", () => {
  const { errors } = registerFromYaml(`
id: fel
namn: Fel
dokument:
  - { id: a, titel: A, slag: roman, versioner: [{ version: "1", från: igår, url: "https://x.se/a" }] }
  - { id: a, titel: B, slag: regler, versioner: [{ version: "1", från: 2025-01-01 }] }
`);
  assert.ok(errors.some(e => /dokument\[0\].*okänt slag "roman"/.test(e)), errors.join("\n"));
  assert.ok(errors.some(e => /dokument\[0\].*datum/.test(e)), errors.join("\n"));
  assert.ok(errors.some(e => /dokument\[1\].*url/.test(e)), errors.join("\n"));
  assert.ok(errors.some(e => /dubbla id "a"/.test(e)), errors.join("\n"));
});

test("Paket kan hänvisa till källregistret", () => {
  const { pack, errors } = packFromYaml(`
id: mini
namn: Mini
roller: [{ id: tl, namn: Tävlingsledare }]
uppgifter:
  tl:
    - { fas: före, dagar: -30, text: Läs anvisningarna, källa: soft/anvisningar-ol }
    - { fas: före, dagar: -20, text: Okänd, källa: soft/finns-inte }
`, { registers: loadRegisters(), date: "2026-12-15" });
  const t = pack.tasks.tl[0];
  assert.equal(t.srcRef, "soft/anvisningar-ol");
  assert.match(t.src, /^https:\/\//);
  assert.match(t.srcName, /SOFT/);
  assert.ok(t.srcVersion);
  assert.ok(errors.some(e => /uppgifter\.tl\[1\].*okänt dokument "finns-inte"/.test(e)), errors.join("\n"));
});

test("Uppgifter byggda mot en äldre version flaggas för översyn", () => {
  const pack = { id: "p", tasks: { tl: [
    { text: "Följ reglerna", srcRef: "test/regler", srcVersion: "2025" },
    { text: "Egen", src: "https://example.org" },
  ] } };
  assert.deepEqual(outdatedSources(pack, [reg()], "2026-12-15"), []);
  const out = outdatedSources(pack, [reg()], "2027-02-01");
  assert.equal(out.length, 1);
  assert.deepEqual(
    { role: out[0].role, text: out[0].text, ref: out[0].ref, built: out[0].built, current: out[0].current },
    { role: "tl", text: "Följ reglerna", ref: "test/regler", built: "2025", current: "2027" });
  assert.match(out[0].url, /regler-2027/);
});

test("Det maskinläsbara registret är i takt med YAML-filerna", () => {
  const onDisk = JSON.parse(readFileSync(new URL("index.json", root), "utf8"));
  assert.deepEqual(onDisk, registerIndex(loadRegisters()));
  for (const r of onDisk.federations) assert.deepEqual(validateRegister(r), []);
});
