import { test } from "node:test";
import assert from "node:assert/strict";
import { rolesForKind, suggestedRoles, activeRoles, allTasks } from "../core/core.js";
import { pack, event } from "./fixtures.js";

const ids = list => list.map(r => r.id);

test("Roller föreslås utifrån parametrar", () => {
  const ev = event({ params: { level: "nar" } });
  assert.ok(!ids(suggestedRoles(pack, ev)).includes("bk"));
  assert.ok(ids(rolesForKind(pack, ev)).includes("bk"));
  assert.ok(ids(suggestedRoles(pack, event())).includes("bk"));
});

test("Roller kan höra till en viss arrangemangstyp", () => {
  assert.ok(!ids(rolesForKind(pack, event())).includes("vx"));
  assert.ok(ids(activeRoles(pack, event({ kind: "stafett" }))).includes("vx"));
});

test("Föreningen väljer bort en roll", () => {
  const ev = event({ skipRoles: ["tl"] });
  assert.ok(!ids(activeRoles(pack, ev)).includes("tl"));
  assert.ok(!allTasks(pack, ev).some(t => t.role === "tl"));
});

test("Föreningen lägger till en roll som inte föreslogs", () => {
  const ev = event({ params: { level: "nar" }, addRoles: ["bk"] });
  assert.ok(ids(activeRoles(pack, ev)).includes("bk"));
});
