import { test } from "node:test";
import assert from "node:assert/strict";
import { validPath } from "../core/core.js";

test("Giltiga sökvägar", () => {
  for (const p of ["events/e1", "events/e1/checks/tl-0", "events/e1/people/p_1", "events/e1/msgs/m1",
    "events/e1/answers/m1-p1", "events/e1/log/l1", "events/e1/aar/p1"]) assert.ok(validPath(p), p);
});

test("Ogiltiga sökvägar nekas", () => {
  for (const p of ["", "users/x", "events/e1/hemligt/x", "events/e1/checks/a/b", "events/../x",
    "events/e1/checks/..", "events/e1/checks/", null]) assert.ok(!validPath(p), String(p));
});
