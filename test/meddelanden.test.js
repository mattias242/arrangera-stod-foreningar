import { test } from "node:test";
import assert from "node:assert/strict";
import { recipients, isForMe, unreadCount, tallyAnswers, freezeResult } from "../core/core.js";

const people = {
  a: { name: "Anna", roles: ["tl"] },
  b: { name: "Bo", roles: ["bl", "bk"] },
  c: { name: "Cia", roles: ["start"] },
};

test("Meddelande till alla når alla utom avsändaren", () => {
  const r = recipients({ to: "all", fromKey: "a" }, people);
  assert.deepEqual(r.map(p => p.key), ["b", "c"]);
});

test("Meddelande till en roll når alla med rollen", () => {
  assert.deepEqual(recipients({ to: "bk", fromKey: "a" }, people).map(p => p.key), ["b"]);
  assert.equal(isForMe({ to: "bk", fromKey: "a" }, { key: "b", roles: ["bl", "bk"] }), true);
  assert.equal(isForMe({ to: "bk", fromKey: "a" }, { key: "c", roles: ["start"] }), false);
});

test("Olästa meddelanden räknas", () => {
  const me = { key: "b", roles: ["bl"] };
  const msgs = [
    { to: "all", fromKey: "a", at: 5 },
    { to: "bl", fromKey: "a", at: 30 },
    { to: "all", fromKey: "a", at: 40 },
    { to: "all", fromKey: "b", at: 50 },
    { to: "tl", fromKey: "c", at: 60 },
  ];
  assert.equal(unreadCount(msgs, me, 10), 2);
});

const ask = { id: "m1", to: "all", fromKey: "a", ask: true };

test("Ja/Nej-fråga räknar svar mot mottagarna", () => {
  const t = tallyAnswers(ask, [{ msg: "m1", key: "b", name: "Bo", answer: "ja", at: 1 }], people);
  assert.equal(t.ja, 1);
  assert.equal(t.total, 2);
  assert.equal(t.done, false);
  assert.deepEqual(t.missing, ["Cia"]);
});

test("Ja/Nej-frågan låses när alla svarat", () => {
  const answers = [
    { msg: "m1", key: "b", answer: "ja", at: 1 },
    { msg: "m1", key: "c", answer: "nej", at: 2 },
  ];
  const t = tallyAnswers(ask, answers, people);
  assert.equal(t.done, true);
  const closed = { ...ask, closed: freezeResult(t, 3) };
  const more = { ...people, d: { name: "Dan", roles: [] } };
  const after = tallyAnswers(closed, answers, more);
  assert.equal(after.total, 2);
  assert.equal(after.done, true);
  assert.equal(after.frozen, true);
});

test("Senaste svaret från en person gäller", () => {
  const t = tallyAnswers(ask, [
    { msg: "m1", key: "b", answer: "nej", at: 1 },
    { msg: "m1", key: "b", answer: "ja", at: 2 },
  ], people);
  assert.equal(t.ja, 1);
  assert.equal(t.nej, 0);
});
