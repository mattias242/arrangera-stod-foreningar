import { test } from "node:test";
import assert from "node:assert/strict";
import { validPath, clubDefaults, defaultParams } from "../core/core.js";
import pack from "../packs/orientering/pack.js";

const club = { name: "Stenungsunds OK", type: "klubb", home: "Stenungsund",
  params: { orientering: { level: "nationell", arena: "stad" } } };

test("Klubbinfo sparas på en egen sökväg i klubbrummet", () => {
  assert.ok(validPath("club"));
  assert.ok(!validPath("club/x"));
});

test("Nytt arrangemang fylls i från klubbinfo", () => {
  const d = clubDefaults(club, pack);
  assert.equal(d.org, "Stenungsunds OK");
  assert.equal(d.orgType, "klubb");
  assert.equal(d.place, "Stenungsund");
  assert.equal(d.params.level, "nationell");
  assert.equal(d.params.arena, "stad");
  assert.equal(d.params.starters, defaultParams(pack).starters);
});

test("Standardval som paketet inte känner till används inte", () => {
  const d = clubDefaults({ params: { orientering: { level: "okand" } } }, pack);
  assert.equal(d.params.level, defaultParams(pack).level);
});

test("Utan klubbinfo används paketets standardval", () => {
  const d = clubDefaults(undefined, pack);
  assert.equal(d.org, "");
  assert.equal(d.place, "");
  assert.deepEqual(d.params, defaultParams(pack));
});
