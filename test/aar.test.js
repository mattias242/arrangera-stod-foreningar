import { test } from "node:test";
import assert from "node:assert/strict";
import { summarizeAar } from "../core/core.js";

test("AAR summeras", () => {
  const s = summarizeAar({
    a: { name: "Anna", role: "Tävlingsledare", rating: 3, good: "Bra fika", improve: "Fler skyltar" },
    b: { name: "Bo", role: "Banläggare", rating: 4, good: "", improve: "Tidigare kartor" },
    c: { name: "Cia", role: "Start", rating: 5, good: "Snabb start" },
  });
  assert.equal(s.n, 3);
  assert.equal(s.avg, 4);
  assert.deepEqual(s.dist, [0, 0, 1, 1, 1]);
  assert.deepEqual(s.keep.map(k => k.role), ["Tävlingsledare", "Start"]);
  assert.equal(s.improve.length, 2);
});

test("AAR utan svar", () => {
  assert.equal(summarizeAar({}).avg, null);
});
