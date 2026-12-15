import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url)));

test("Kärnan, datalagret och paketen kan importeras via paketnamnet", async () => {
  const core = await import(`${pkg.name}`);
  const store = await import(`${pkg.name}/store`);
  const orientering = (await import(`${pkg.name}/packs/orientering`)).default;
  const { packFromYaml } = await import(`${pkg.name}/yaml`);
  assert.equal(typeof core.readiness, "function");
  assert.equal(typeof store.createStore, "function");
  assert.equal(typeof store.supabaseTransport, "function");
  assert.equal(orientering.id, "orientering");
  assert.equal(typeof packFromYaml, "function");
});

test("Typer finns för TypeScript", () => {
  assert.ok(pkg.exports["."].types);
  assert.ok(existsSync(new URL(`../${pkg.exports["."].types}`, import.meta.url)));
});
