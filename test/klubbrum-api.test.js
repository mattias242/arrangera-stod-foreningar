import { test } from "node:test";
import assert from "node:assert/strict";
import { handle } from "../worker/worker.js";
import { createD1 } from "../worker/d1-node.js";

const KEY = "abcdefghijklmnopqrstuv12";
const OTHER = "zyxwvutsrqponmlkjihgfe98";

function api(env) {
  return async (method, url, { key = KEY, body } = {}) => {
    const headers = { "content-type": "application/json" };
    if (key) headers["x-room-key"] = key;
    const res = await handle(new Request("https://x.test" + url, { method, headers, body: body && JSON.stringify(body) }), env);
    const text = await res.text();
    return { status: res.status, json: text ? JSON.parse(text) : null };
  };
}

const setup = () => api({ DB: createD1() });

test("Dokument sparas och hämtas i samma klubbrum", async () => {
  const call = setup();
  const put = await call("PUT", "/api/doc", { body: { path: "events/e1", data: { name: "KM" } } });
  assert.equal(put.status, 200);
  const sync = await call("GET", "/api/sync?since=0");
  assert.deepEqual(sync.json.docs.map(d => [d.path, d.data.name]), [["events/e1", "KM"]]);
});

test("Synk ger bara ändringar sedan senaste hämtningen", async () => {
  const call = setup();
  await call("PUT", "/api/doc", { body: { path: "events/e1", data: { name: "KM" } } });
  const first = await call("GET", "/api/sync?since=0");
  await call("PUT", "/api/doc", { body: { path: "events/e1/log/l1", data: { text: "Protest" } } });
  const next = await call("GET", `/api/sync?since=${first.json.cursor}`);
  assert.deepEqual(next.json.docs.map(d => d.path), ["events/e1/log/l1"]);
});

test("Rummen är åtskilda", async () => {
  const call = setup();
  await call("PUT", "/api/doc", { body: { path: "events/e1", data: { name: "Hemlig" } } });
  const other = await call("GET", "/api/sync?since=0", { key: OTHER });
  assert.deepEqual(other.json.docs, []);
});

test("Ogiltiga sökvägar nekas av servern", async () => {
  const call = setup();
  assert.equal((await call("PUT", "/api/doc", { body: { path: "events/../x", data: {} } })).status, 400);
  assert.equal((await call("PUT", "/api/doc", { body: { path: "admin", data: {} } })).status, 400);
});

test("Saknad eller för kort nyckel nekas", async () => {
  const call = setup();
  assert.equal((await call("GET", "/api/sync?since=0", { key: null })).status, 401);
  assert.equal((await call("GET", "/api/sync?since=0", { key: "kort" })).status, 401);
});

test("Borttagna dokument synkas som borttagna", async () => {
  const call = setup();
  await call("PUT", "/api/doc", { body: { path: "events/e1/msgs/m1", data: { text: "Hej" } } });
  const first = await call("GET", "/api/sync?since=0");
  assert.equal((await call("DELETE", "/api/doc?path=events/e1/msgs/m1")).status, 200);
  const next = await call("GET", `/api/sync?since=${first.json.cursor}`);
  assert.deepEqual(next.json.docs.map(d => [d.path, d.deleted, d.data]), [["events/e1/msgs/m1", true, null]]);
});

test("Statiska filer hämtas vid fast commit", async () => {
  let asked;
  const env = { DB: createD1(), ASSETS_BASE: "https://raw.example/repo/abc123" };
  const root = await handle(new Request("https://x.test/"), env);
  assert.equal(root.status, 302);
  assert.equal(root.headers.get("location"), "/ui/");
  const res = await handle(new Request("https://x.test/ui/"), env, {
    fetch: async url => { asked = url; return new Response("<!doctype html>", { status: 200 }); },
  });
  assert.equal(asked, "https://raw.example/repo/abc123/ui/index.html");
  assert.match(res.headers.get("content-type"), /text\/html/);
});
