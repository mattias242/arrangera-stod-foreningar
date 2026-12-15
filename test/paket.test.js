import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePack, defaultParams, coerceParams } from "../core/core.js";
import { pack } from "./fixtures.js";

test("Giltigt paket ger inga fel", () => {
  assert.deepEqual(validatePack(pack), []);
});

test("Fel i paket upptäcks", () => {
  const bad = {
    id: "bad", name: "Bad", kinds: [{ id: "k" }],
    roles: [{ id: "a", name: "A" }, { id: "a", name: "A igen" }],
    tasks: { okand: [{ ph: "f", days: 1, text: "x" }], a: [{ ph: "z", days: 1, text: "y" }] },
  };
  const errs = validatePack(bad).join("\n");
  assert.match(errs, /Dubbel roll: a/);
  assert.match(errs, /okänd roll: okand/);
  assert.match(errs, /a-0: ogiltig fas z/);
});

test("Parametrar får standardvärden och rätt typ", () => {
  assert.deepEqual(defaultParams(pack), { starters: 0, level: "nar", night: false });
  assert.deepEqual(coerceParams(pack, { starters: "250", night: "on", level: "nationell" }),
    { starters: 250, level: "nationell", night: true });
});
