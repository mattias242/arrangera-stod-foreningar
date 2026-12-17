import { test } from "node:test";
import assert from "node:assert/strict";
import { handle } from "../worker/worker.js";
import { createD1 } from "../worker/d1-node.js";
import { needsAdmin } from "../core/core.js";
import { httpTransport } from "../store/transports.js";
import { createStore, memoryBackend } from "../store/store.js";

const KEY = "abcdefghijklmnopqrstuv12";
const ADMIN = "adminadminadminadminad01";
const OTHER = "zyxwvutsrqponmlkjihgfe98";

function setup() {
  const env = { DB: createD1() };
  return async (method, url, { key = KEY, admin, body } = {}) => {
    const headers = { "content-type": "application/json", "x-room-key": key };
    if (admin) headers["x-admin-key"] = admin;
    const res = await handle(new Request("https://x.test" + url, { method, headers, body: body && JSON.stringify(body) }), env);
    const text = await res.text();
    return { status: res.status, json: text ? JSON.parse(text) : null };
  };
}

test("Den som skapar klubbrummet blir administratör", async () => {
  const call = setup();
  assert.deepEqual((await call("GET", "/api/admin")).json, { claimed: false, admin: false });
  assert.equal((await call("POST", "/api/admin", { admin: ADMIN })).status, 200);
  assert.deepEqual((await call("GET", "/api/admin", { admin: ADMIN })).json, { claimed: true, admin: true });
  assert.deepEqual((await call("GET", "/api/admin")).json, { claimed: true, admin: false });
});

test("Bara en kan göra anspråk på administratörsrollen", async () => {
  const call = setup();
  await call("POST", "/api/admin", { admin: ADMIN });
  assert.equal((await call("POST", "/api/admin", { admin: OTHER })).status, 403);
  assert.equal((await call("POST", "/api/admin", { admin: ADMIN })).status, 200);
});

test("Klubbinfo kan bara ändras med adminnyckeln", async () => {
  const call = setup();
  await call("POST", "/api/admin", { admin: ADMIN });
  const body = { path: "club", data: { name: "SOK" } };
  assert.equal((await call("PUT", "/api/doc", { body })).status, 403);
  assert.equal((await call("PUT", "/api/doc", { body, admin: OTHER })).status, 403);
  assert.equal((await call("DELETE", "/api/doc?path=club")).status, 403);
  assert.equal((await call("PUT", "/api/doc", { body, admin: ADMIN })).status, 200);
});

test("Andra dokument kräver ingen adminnyckel", async () => {
  const call = setup();
  await call("POST", "/api/admin", { admin: ADMIN });
  assert.equal((await call("PUT", "/api/doc", { body: { path: "events/e1", data: { name: "KM" } } })).status, 200);
});

test("Alla i klubbrummet kan läsa klubbinfo", async () => {
  const call = setup();
  await call("POST", "/api/admin", { admin: ADMIN });
  await call("PUT", "/api/doc", { body: { path: "club", data: { name: "SOK" } }, admin: ADMIN });
  const sync = await call("GET", "/api/sync?since=0");
  assert.deepEqual(sync.json.docs.map(d => [d.path, d.data.name]), [["club", "SOK"]]);
});

test("Klubbinfo är en adminsökväg", () => {
  assert.ok(needsAdmin("club"));
  assert.ok(!needsAdmin("events/e1"));
});

test("Adminnyckeln skickas med när den finns", async () => {
  let headers;
  const t = httpTransport({ key: KEY, adminKey: () => ADMIN, fetch: async (url, opts) => { headers = opts.headers; return new Response("{}"); } });
  await t.put("club", { name: "SOK" });
  assert.equal(headers["x-admin-key"], ADMIN);
});

test("En ändring som servern nekar blockerar inte synken", async () => {
  const sent = [];
  const transport = {
    put: async path => { if (path === "club") { const e = new Error("HTTP 403"); e.status = 403; throw e; } sent.push(path); },
    del: async () => {},
    pull: async since => ({ docs: [], cursor: since, more: false }),
  };
  const store = createStore({ backend: memoryBackend(), transport });
  store.put("club", { name: "X" });
  store.put("events/e1", { name: "KM" });
  const r = await store.sync();
  assert.ok(r.ok);
  assert.deepEqual(sent, ["events/e1"]);
  assert.deepEqual(store.pending(), []);
});

test("Adminlänken bär både klubbrumsnyckel och adminnyckel", async () => {
  const { adminLink, keyFromUrl } = await import("../store/store.js");
  const link = adminLink("https://klubb.test/ui/#/klubb", KEY, ADMIN);
  const r = keyFromUrl(link);
  assert.equal(r.key, KEY);
  assert.equal(r.admin, ADMIN);
  assert.ok(!r.cleanUrl.includes(KEY) && !r.cleanUrl.includes(ADMIN));
  assert.equal(keyFromUrl(`https://klubb.test/ui/?k=${KEY}`).admin, null);
});
