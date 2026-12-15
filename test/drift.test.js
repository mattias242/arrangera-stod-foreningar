import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startServer } from "../server/node.js";

const KEY = "abcdefghijklmnopqrstuv12";
const api = base => async (method, url, body, key = KEY) => {
  const res = await fetch(base + url, { method, headers: { "x-room-key": key, "content-type": "application/json" }, body: body && JSON.stringify(body) });
  return { status: res.status, json: await res.json().catch(() => null) };
};

async function withNode(fn) {
  const server = await startServer({ port: 0, dbFile: ":memory:", quiet: true });
  try { await fn(`http://127.0.0.1:${server.address().port}`); } finally { server.close(); }
}

test("Node-servern serverar appen och klubbrum-API:t", async () => {
  await withNode(async base => {
    const home = await fetch(base + "/");
    assert.equal(home.status, 200);
    assert.match(await home.text(), /<main id="app">/);
    const call = api(base);
    assert.equal((await call("PUT", "/api/doc", { path: "events/e1", data: { name: "KM" } })).status, 200);
    assert.equal((await call("GET", "/api/sync?since=0")).json.docs[0].data.name, "KM");
  });
});

test("Node-servern lämnar inte ut filer utanför appen", async () => {
  await withNode(async base => {
    for (const p of ["/package.json", "/server/node.js", "/ui/../package.json", "/.git/config", "/ui/%2e%2e/package.json"]) {
      assert.equal((await fetch(base + p)).status, 404, p);
    }
  });
});

const hasPhp = spawnSync("php", ["-m"]).stdout?.toString().includes("pdo_sqlite");

test("PHP-varianten följer samma API", { skip: !hasPhp && "php med pdo_sqlite saknas" }, async () => {
  const dataDir = mkdtempSync(join(tmpdir(), "arrangera-php-"));
  const port = 18000 + Math.floor(Math.random() * 1000);
  const router = new URL("../server/php/router.php", import.meta.url).pathname;
  const root = new URL("..", import.meta.url).pathname;
  const php = spawn("php", ["-S", `127.0.0.1:${port}`, "-t", root, router], { env: { ...process.env, ARRANGERA_DATA: dataDir }, stdio: "ignore" });
  try {
    const base = `http://127.0.0.1:${port}`;
    for (let i = 0; i < 50; i++) { try { await fetch(base + "/api/sync"); break; } catch { await new Promise(r => setTimeout(r, 100)); } }
    const call = api(base);
    assert.equal((await call("PUT", "/api/doc", { path: "events/e1", data: { name: "KM" } })).status, 200);
    assert.equal((await call("PUT", "/api/doc", { path: "events/e1/msgs/m1", data: { text: "Hej" } })).status, 200);
    const first = await call("GET", "/api/sync?since=0");
    assert.deepEqual(first.json.docs.map(d => d.path), ["events/e1", "events/e1/msgs/m1"]);
    assert.equal((await call("DELETE", "/api/doc?path=events/e1/msgs/m1")).status, 200);
    const next = await call("GET", `/api/sync?since=${first.json.cursor}`);
    assert.deepEqual(next.json.docs.map(d => [d.path, d.deleted, d.data]), [["events/e1/msgs/m1", true, null]]);
    assert.deepEqual((await call("GET", "/api/sync?since=0", null, "zyxwvutsrqponmlkjihgfe98")).json.docs, []);
    assert.equal((await call("GET", "/api/sync?since=0", null, "kort")).status, 401);
    assert.equal((await call("PUT", "/api/doc", { path: "events/../x", data: {} })).status, 400);
    const home = await fetch(base + "/");
    assert.match(await home.text(), /<main id="app">/);
  } finally {
    php.kill();
  }
});

test("Appen kan byggas in i Cloudflare-workern", async () => {
  const { buildAssets } = await import("../scripts/build-cloudflare.js");
  const { embeddedFetch } = await import("../worker/cloudflare.js");
  const { handle } = await import("../worker/worker.js");
  const { createD1 } = await import("../worker/d1-node.js");
  const assets = buildAssets();
  assert.ok(assets["/ui/index.html"] && assets["/core/core.js"] && assets["/packs/orientering/pack.js"]);
  assert.ok(!Object.keys(assets).some(p => /\.(yaml|md|sql)$|^\/(server|test|worker)\//.test(p)));
  const env = { DB: createD1(), ASSETS_BASE: "local:" };
  const res = await handle(new Request("https://x.test/packs/orientering/pack.js"), env, { fetch: embeddedFetch(assets) });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /javascript/);
  assert.match(await res.text(), /orientering/);
});

test("Temats typsnitt och logga följer med i alla driftsätt", async () => {
  const { readFileSync } = await import("node:fs");
  const files = { "/ui/fonts/inter-latin-wght-normal.woff2": "font/woff2", "/ui/fonts/archivo-latin-800-normal.woff2": "font/woff2", "/ui/logo.svg": "image/svg+xml" };
  const check = async (get, label) => {
    for (const [path, type] of Object.entries(files)) {
      const res = await get(path);
      assert.equal(res.status, 200, `${label} ${path}`);
      assert.equal(res.headers.get("content-type").split(";")[0], type, `${label} ${path}`);
      assert.deepEqual(Buffer.from(await res.arrayBuffer()), readFileSync(new URL(`..${path}`, import.meta.url)), `${label} ${path}`);
    }
  };
  await withNode(base => check(p => fetch(base + p), "Node"));

  const { buildAssets } = await import("../scripts/build-cloudflare.js");
  const { embeddedFetch } = await import("../worker/cloudflare.js");
  const { handle } = await import("../worker/worker.js");
  const assets = JSON.parse(JSON.stringify(buildAssets()));
  await check(p => handle(new Request(`https://x.test${p}`), { ASSETS_BASE: "local:" }, { fetch: embeddedFetch(assets) }), "Worker");

  if (hasPhp) {
    const port = 19000 + Math.floor(Math.random() * 1000);
    const router = new URL("../server/php/router.php", import.meta.url).pathname;
    const root = new URL("..", import.meta.url).pathname;
    const php = spawn("php", ["-S", `127.0.0.1:${port}`, "-t", root, router], { stdio: "ignore" });
    try {
      const base = `http://127.0.0.1:${port}`;
      for (let i = 0; i < 50; i++) { try { await fetch(base + "/ui/logo.svg"); break; } catch { await new Promise(r => setTimeout(r, 100)); } }
      await check(p => fetch(base + p), "PHP");
    } finally {
      php.kill();
    }
  }
});
