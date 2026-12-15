import { test } from "node:test";
import assert from "node:assert/strict";
import { dueDate, daysLeft, word } from "../core/core.js";
import { pack } from "./fixtures.js";

test("Förfallodatum räknas från arrangemangsdagen", () => {
  assert.equal(dueDate("2027-05-03", -90), "2027-02-02");
  assert.equal(dueDate("2027-05-03", 7), "2027-05-10");
  assert.equal(dueDate("", 7), null);
});

test("Dagar kvar till arrangemanget", () => {
  assert.equal(daysLeft("2027-05-03", "2027-04-26"), 7);
  assert.equal(daysLeft("2027-05-03", "2027-05-04"), -1);
});

test("Paketet bestämmer ordvalet", () => {
  assert.equal(word(pack, "eventDay"), "tävlingsdagen");
  assert.equal(word({ id: "x" }, "eventDay"), "arrangemangsdagen");
  assert.equal(word(pack, "event"), "arrangemang");
});
