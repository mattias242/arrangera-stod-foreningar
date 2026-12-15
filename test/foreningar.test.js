import { test } from "node:test";
import assert from "node:assert/strict";
import { orgSuggestions, resolveOrg } from "../core/core.js";
import { pack } from "./fixtures.js";

const past = [{ pack: "test", org: "Skogslöparna", orgType: "klubb" }, { pack: "annat", org: "Skogshundarna" }];

test("Förslag på föreningar", () => {
  const names = orgSuggestions(pack, past, "skog").map(o => o.name);
  assert.ok(names.includes("OK Skogsmården"));
  assert.ok(names.includes("Skogslöparna"));
  assert.ok(!names.includes("Skogshundarna"));
});

test("Stavning rättas och typ sätts", () => {
  assert.deepEqual(resolveOrg(pack, past, "  ok   skogsmården "), { name: "OK Skogsmården", type: "klubb", known: true });
});

test("Okänd förening som fritext", () => {
  assert.deepEqual(resolveOrg(pack, past, "Nya IK"), { name: "Nya IK", type: null, known: false });
});
