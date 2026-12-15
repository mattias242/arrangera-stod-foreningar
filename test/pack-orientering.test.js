import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePack, suggestedRoles, allTasks, rolesForKind } from "../core/core.js";
import pack from "../packs/orientering/pack.js";

const ev = (over = {}) => ({
  name: "Test", pack: "orientering", kind: "medel", date: "2027-05-03", skipRoles: [],
  ...over, params: { starters: 300, level: "distrikt", night: false, arena: "skog", ...(over.params || {}) },
});
const roleIds = e => suggestedRoles(pack, e).map(r => r.id);

test("Orienteringspaketet är giltigt", () => {
  assert.deepEqual(validatePack(pack), []);
});

test("Bankontrollant föreslås inte vid närtävling", () => {
  assert.ok(!roleIds(ev({ params: { level: "nar" } })).includes("bk"));
  assert.ok(roleIds(ev()).includes("bk"));
});

test("Nattuppgifter gäller bara nattorientering", () => {
  assert.ok(!allTasks(pack, ev()).some(t => /natt/i.test(t.text)));
  assert.ok(allTasks(pack, ev({ kind: "natt" })).some(t => /natt/i.test(t.text)));
});

test("Växlingsansvarig finns bara vid stafett", () => {
  assert.ok(rolesForKind(pack, ev({ kind: "stafett" })).some(r => r.id === "vx"));
  assert.ok(!rolesForKind(pack, ev()).some(r => r.id === "vx"));
});

test("Varje uppgift har en källa och märks som antagande", () => {
  for (const [role, list] of Object.entries(pack.tasks)) {
    list.forEach((t, i) => {
      assert.ok(t.src, `${role}-${i} saknar källa`);
      assert.ok(t.req || t.assumption, `${role}-${i} är varken regelkrav eller antagande`);
    });
  }
});

test("Alla ute ur skogen", () => {
  assert.ok(allTasks(pack, ev()).some(t => t.role === "mal" && /alla .*i mål/i.test(t.text)));
});

test("Arrangören anger system för karta, banläggning och tävlingsadministration", () => {
  const ids = pack.params.map(p => p.id);
  for (const id of ["kartprogram", "banprogram", "tavlingsadmin"]) assert.ok(ids.includes(id), `${id} saknas`);
  const admin = pack.params.find(p => p.id === "tavlingsadmin").options.map(o => o.id);
  assert.ok(admin.includes("meos") && admin.includes("ola"));
});

test("Uppgifter för tävlingsadministrationen följer valt system", () => {
  const texts = allTasks(pack, ev({ params: { tavlingsadmin: "meos" } })).map(t => t.text);
  assert.ok(texts.some(t => /MeOS/.test(t)));
  assert.ok(!texts.some(t => /OLA/.test(t)));
});
