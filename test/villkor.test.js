import { test } from "node:test";
import assert from "node:assert/strict";
import { evalRule, ruleErrors, validatePack, taskApplies } from "../core/core.js";
import { pack, event } from "./fixtures.js";

const ev = (params = {}, kind = "medel") => event({ kind, params });

test("Villkor på en parameter", () => {
  const r = { param: "level", not: "nar" };
  assert.equal(evalRule(r, ev({ level: "distrikt" })), true);
  assert.equal(evalRule(r, ev({ level: "nar" })), false);
  assert.equal(evalRule({ param: "night", is: true }, ev({ night: true })), true);
  assert.equal(evalRule({ param: "level", in: ["distrikt", "nationell"] }, ev()), true);
});

test("Villkor med gränsvärde", () => {
  const r = { param: "starters", gte: 300 };
  assert.equal(evalRule(r, ev({ starters: 300 })), true);
  assert.equal(evalRule(r, ev({ starters: 299 })), false);
  assert.equal(evalRule({ param: "starters", lt: 100 }, ev({ starters: 99 })), true);
});

test("Villkor på arrangemangstyp", () => {
  const r = { kind: ["natt", "sprint"] };
  assert.equal(evalRule(r, ev({}, "natt")), true);
  assert.equal(evalRule(r, ev({}, "sprint")), true);
  assert.equal(evalRule(r, ev({}, "medel")), false);
});

test("Kombinerade villkor", () => {
  const r = { all: [{ param: "level", is: "nationell" }, { param: "starters", gte: 500 }] };
  assert.equal(evalRule(r, ev({ level: "nationell", starters: 600 })), true);
  assert.equal(evalRule(r, ev({ level: "nationell", starters: 100 })), false);
  assert.equal(evalRule({ any: [{ kind: "natt" }, { param: "night", is: true }] }, ev({ night: true })), true);
  assert.equal(evalRule({ none: [{ kind: "natt" }] }, ev()), true);
});

test("Okända villkor upptäcks vid validering", () => {
  assert.deepEqual(ruleErrors({ storlek: "stor" }), ["okänt villkor: storlek"]);
  const bad = { ...pack, roles: [...pack.roles, { id: "x", name: "X", when: { storlek: "stor" } }] };
  assert.match(validatePack(bad).join("\n"), /Roll x: okänt villkor: storlek/);
  assert.equal(evalRule({ storlek: "stor" }, ev()), false);
});

test("Kod som villkor är tillåtet för specialfall", () => {
  assert.equal(taskApplies({ ph: "f", days: 0, text: "x", if: e => e.params.starters === 100 }, ev()), true);
});
