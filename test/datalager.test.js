import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore, memoryBackend, keyFromUrl, newRoomKey, inviteLink } from "../store/store.js";
import { handle } from "../worker/worker.js";
import { createD1 } from "../worker/d1-node.js";

const KEY = "abcdefghijklmnopqrstuv12";

function server() {
  const env = { DB: createD1() };
  const state = { online: true };
  const fetchFn = async (url, init = {}) => {
    if (!state.online) throw new TypeError("Nätverksfel");
    return handle(new Request(new URL(url, "https://x.test"), init), env);
  };
  return { fetchFn, state };
}

test("Ändringar sparas lokalt först", () => {
  const s = createStore({ backend: memoryBackend() });
  s.put("events/e1/checks/tl-0", { done: true });
  assert.deepEqual(s.get("events/e1/checks/tl-0"), { done: true });
});

test("Ändringar skickas och andras ändringar hämtas vid synk", async () => {
  const { fetchFn } = server();
  const a = createStore({ backend: memoryBackend(), key: KEY, fetch: fetchFn });
  const b = createStore({ backend: memoryBackend(), key: KEY, fetch: fetchFn });
  a.put("events/e1/msgs/m1", { text: "Saknas kontroll 47?" });
  await a.sync();
  await b.sync();
  assert.equal(b.get("events/e1/msgs/m1").text, "Saknas kontroll 47?");
});

test("Ändringar ligger kvar när nätet saknas", async () => {
  const { fetchFn, state } = server();
  const a = createStore({ backend: memoryBackend(), key: KEY, fetch: fetchFn });
  state.online = false;
  a.put("events/e1", { name: "KM" });
  const r = await a.sync();
  assert.equal(r.ok, false);
  assert.deepEqual(a.pending(), ["events/e1"]);
  state.online = true;
  await a.sync();
  assert.deepEqual(a.pending(), []);
  const b = createStore({ backend: memoryBackend(), key: KEY, fetch: fetchFn });
  await b.sync();
  assert.equal(b.get("events/e1").name, "KM");
});

test("Borttagningar synkas", async () => {
  const { fetchFn } = server();
  const a = createStore({ backend: memoryBackend(), key: KEY, fetch: fetchFn });
  const b = createStore({ backend: memoryBackend(), key: KEY, fetch: fetchFn });
  a.put("events/e1/msgs/m1", { text: "Hej" });
  await a.sync(); await b.sync();
  b.del("events/e1/msgs/m1");
  await b.sync(); await a.sync();
  assert.equal(a.get("events/e1/msgs/m1"), undefined);
  assert.equal(b.get("events/e1/msgs/m1"), undefined);
});

test("Listning av en samling", () => {
  const s = createStore({ backend: memoryBackend() });
  s.put("events/e1", { name: "KM" });
  s.put("events/e2", { name: "DM" });
  s.put("events/e1/msgs/m1", { text: "a" });
  s.put("events/e1/msgs/m2", { text: "b" });
  s.put("events/e1/log/l1", { text: "c" });
  assert.deepEqual(s.list("events/e1/msgs").map(d => d.id), ["m1", "m2"]);
  assert.deepEqual(s.list("events").map(d => [d.id, d.name]), [["e1", "KM"], ["e2", "DM"]]);
});

test("Klubbrumsnyckel från inbjudningslänk", () => {
  const r = keyFromUrl("https://app.test/?k=" + KEY + "#/e/e1");
  assert.equal(r.key, KEY);
  assert.equal(r.cleanUrl, "https://app.test/#/e/e1");
  assert.equal(keyFromUrl("https://app.test/").key, null);
  assert.equal(inviteLink("https://app.test/#/x", KEY), "https://app.test/?k=" + KEY);
});

test("Ny klubbrumsnyckel är slumpad och lång", () => {
  const a = newRoomKey(), b = newRoomKey();
  assert.ok(a.length >= 22);
  assert.match(a, /^[A-Za-z0-9_-]+$/);
  assert.notEqual(a, b);
});
