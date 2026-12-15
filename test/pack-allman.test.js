import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePack, suggestedRoles, allTasks } from "../core/core.js";
import pack from "../packs/allman/index.js";

const ev = (params = {}) => ({ name: "Höstmarknad", pack: "allman", kind: "marknad", date: "2027-09-04", skipRoles: [],
  params: { visitors: 200, public: true, indoor: false, ...params } });

test("Det allmänna paketet är giltigt", () => {
  assert.deepEqual(validatePack(pack), []);
});

test("Säkerhetsansvarig föreslås vid stora evenemang", () => {
  assert.ok(!suggestedRoles(pack, ev({ visitors: 50 })).some(r => r.id === "sak"));
  assert.ok(suggestedRoles(pack, ev({ visitors: 500 })).some(r => r.id === "sak"));
});

test("Tillstånd för offentlig tillställning när allmänheten bjuds in", () => {
  assert.ok(allTasks(pack, ev()).some(t => /Polisen/.test(t.text)));
  assert.ok(!allTasks(pack, ev({ public: false })).some(t => /Polisen/.test(t.text)));
});
