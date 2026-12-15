import { test } from "node:test";
import assert from "node:assert/strict";
import { tasksForRole, allTasks } from "../core/core.js";
import { pack, event } from "./fixtures.js";

test("Uppgifter har stabila id", () => {
  const tl = tasksForRole(pack, event(), "tl");
  assert.equal(tl[0].id, "tl-0");
  // tl-1 gäller bara nationella tävlingar, men "Starta tävlingen" behåller id tl-2.
  assert.equal(tl.find(t => t.text === "Starta tävlingen").id, "tl-2");
});

test("Uppgifter filtreras på parametrar", () => {
  const has = ev => tasksForRole(pack, ev, "tl").some(t => t.id === "tl-1");
  assert.equal(has(event()), false);
  assert.equal(has(event({ params: { level: "nationell" } })), true);
});

test("Utgångna uppgifter visas inte", () => {
  assert.ok(!tasksForRole(pack, event({ params: { level: "nationell" } }), "tl").some(t => t.id === "tl-4"));
});

test("Uppgifter sorteras på fas och förfallodatum", () => {
  const phases = allTasks(pack, event()).map(t => t.ph).join("");
  assert.match(phases, /^f+u+e+$/);
  const f = allTasks(pack, event()).filter(t => t.ph === "f").map(t => t.days);
  assert.deepEqual(f, [...f].sort((a, b) => a - b));
});
