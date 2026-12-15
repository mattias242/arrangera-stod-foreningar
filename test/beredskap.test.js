import { test } from "node:test";
import assert from "node:assert/strict";
import { readiness } from "../core/core.js";
import { pack, event } from "./fixtures.js";

const ev = event();

test("Beredskap räknas på avbockade uppgifter", () => {
  const r = readiness(pack, ev, { "tl-0": { done: true } }, "2027-01-01");
  assert.equal(r.total, 5);
  assert.equal(r.done, 1);
  assert.equal(r.pct, 20);
});

test("Ej aktuella uppgifter räknas inte", () => {
  const r = readiness(pack, ev, { "tl-0": { done: true }, "bl-0": { na: true } }, "2027-01-01");
  assert.equal(r.total, 4);
  assert.equal(r.pct, 25);
});

test("Försenade och kommande uppgifter", () => {
  const r = readiness(pack, ev, {}, "2027-04-20");
  assert.deepEqual(r.overdue.map(t => t.id).sort(), ["bl-0", "tl-0"]);
  assert.deepEqual(r.upcoming.map(t => t.id).sort(), ["bk-0", "tl-2"]);
  assert.equal(r.daysLeft, 13);
});

test("Beredskap per fas och per roll", () => {
  const r = readiness(pack, ev, { "tl-0": { done: true }, "tl-2": { done: true } }, "2027-01-01");
  assert.deepEqual(r.byPhase.u, { total: 1, done: 1, pct: 100 });
  assert.deepEqual(r.byRole.tl, { total: 3, done: 2, pct: 67 });
  assert.deepEqual(Object.keys(r.byRole).sort(), ["bk", "bl", "tl"]);
});
