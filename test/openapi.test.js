import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { PATH_PATTERN } from "../core/core.js";
import { handle } from "../worker/worker.js";
import { createD1 } from "../worker/d1-node.js";

const text = readFileSync(new URL("../docs/openapi.yaml", import.meta.url), "utf8");
const spec = parse(text);

test("Specifikationen beskriver alla anrop", () => {
  assert.match(spec.openapi, /^3\.1\./);
  assert.ok(spec.paths["/api/sync"].get);
  assert.ok(spec.paths["/api/doc"].put);
  assert.ok(spec.paths["/api/doc"].delete);
  assert.ok(spec.paths["/api/push/key"].get);
  assert.ok(spec.paths["/api/push"].put && spec.paths["/api/push"].delete);
  const scheme = spec.components.securitySchemes.roomKey;
  assert.deepEqual([scheme.type, scheme.in, scheme.name], ["apiKey", "header", "X-Room-Key"]);
  for (const op of [spec.paths["/api/sync"].get, spec.paths["/api/doc"].put, spec.paths["/api/doc"].delete]) {
    assert.ok(op.responses["200"] && op.responses["401"], op.operationId);
  }
});

test("Specifikationen och koden har samma regel för sökvägar", () => {
  assert.equal(spec.components.schemas.Path.pattern, PATH_PATTERN);
});

test("Specifikationen går att hämta från servern", async () => {
  const env = { DB: createD1(), ASSETS_BASE: "https://raw.example/c" };
  let asked;
  const res = await handle(new Request("https://x.test/api/openapi.yaml"), env, {
    fetch: async url => { asked = url; return new Response(text); },
  });
  assert.equal(res.status, 200);
  assert.equal(asked, "https://raw.example/c/docs/openapi.yaml");
  assert.match(res.headers.get("content-type"), /yaml/);
  assert.match(await res.text(), /openapi: 3\.1/);
});
