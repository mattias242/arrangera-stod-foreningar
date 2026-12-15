import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore, memoryBackend } from "../store/store.js";
import { supabaseTransport } from "../store/transports.js";
import { handle } from "../worker/worker.js";
import { createD1 } from "../worker/d1-node.js";

const KEY = "abcdefghijklmnopqrstuv12";

// Låtsas-Supabase: rpc-anropen körs mot samma serverlogik som klubbrum-API:t.
function fakeSupabase({ fail = false } = {}) {
  const env = { DB: createD1() };
  const calls = [];
  const call = async (method, url, key, body) => {
    const res = await handle(new Request("https://x.test" + url, {
      method, headers: { "x-room-key": key, "content-type": "application/json" }, body: body && JSON.stringify(body),
    }), env);
    return res.json();
  };
  return {
    calls,
    async rpc(name, args) {
      calls.push([name, args]);
      if (fail) return { data: null, error: { message: "Nätverksfel" } };
      if (name === "arr_put") return { data: (await call("PUT", "/api/doc", args.room_key, { path: args.doc_path, data: args.doc_data })).seq, error: null };
      if (name === "arr_del") return { data: (await call("DELETE", `/api/doc?path=${args.doc_path}`, args.room_key)).seq, error: null };
      if (name === "arr_sync") return { data: await call("GET", `/api/sync?since=${args.since}`, args.room_key), error: null };
      return { data: null, error: { message: "okänd funktion" } };
    },
  };
}

test("Datalagret synkar via Supabase", async () => {
  const client = fakeSupabase();
  const a = createStore({ backend: memoryBackend(), transport: supabaseTransport({ client, key: KEY }) });
  const b = createStore({ backend: memoryBackend(), transport: supabaseTransport({ client, key: KEY }) });
  a.put("events/e1", { name: "Höstmarknad" });
  assert.equal((await a.sync()).ok, true);
  await b.sync();
  assert.equal(b.get("events/e1").name, "Höstmarknad");
});

test("Fel från Supabase gör att ändringen ligger kvar", async () => {
  const a = createStore({ backend: memoryBackend(), transport: supabaseTransport({ client: fakeSupabase({ fail: true }), key: KEY }) });
  a.put("events/e1", { name: "X" });
  const r = await a.sync();
  assert.equal(r.ok, false);
  assert.deepEqual(a.pending(), ["events/e1"]);
});

test("Supabase-funktionerna anropas med klubbrumsnyckeln", async () => {
  const client = fakeSupabase();
  const a = createStore({ backend: memoryBackend(), transport: supabaseTransport({ client, key: KEY }) });
  a.put("events/e1/msgs/m1", { text: "Hej" });
  await a.sync();
  a.del("events/e1/msgs/m1");
  await a.sync();
  const names = client.calls.map(([n, args]) => [n, args.room_key, args.doc_path]);
  assert.deepEqual(names.filter(n => n[0] !== "arr_sync"), [
    ["arr_put", KEY, "events/e1/msgs/m1"],
    ["arr_del", KEY, "events/e1/msgs/m1"],
  ]);
});

test("Supabase kan nås utan Supabase-biblioteket", async () => {
  const { supabaseRestClient } = await import("../store/transports.js");
  let seen;
  const client = supabaseRestClient({ url: "https://abc.supabase.co/", anonKey: "anon123", fetch: async (url, init) => {
    seen = { url, init };
    return new Response(JSON.stringify(7), { status: 200 });
  } });
  const r = await client.rpc("arr_put", { room_key: KEY, doc_path: "events/e1", doc_data: {} });
  assert.deepEqual(r, { data: 7, error: null });
  assert.equal(seen.url, "https://abc.supabase.co/rest/v1/rpc/arr_put");
  assert.equal(seen.init.method, "POST");
  assert.equal(seen.init.headers.apikey, "anon123");
  assert.equal(seen.init.headers.authorization, "Bearer anon123");
  const bad = supabaseRestClient({ url: "https://abc.supabase.co", anonKey: "x", fetch: async () => new Response(JSON.stringify({ message: "Ogiltig sökväg" }), { status: 400 }) });
  assert.equal((await bad.rpc("arr_put", {})).error.message, "Ogiltig sökväg");
});
