import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";
import { posix } from "node:path";
import { startFiles, zip, CORE_FILES } from "../scripts/lovable-start.js";

const files = startFiles();

test("Startpaketet för Lovable har kärnan oförändrad", () => {
  for (const f of CORE_FILES) {
    assert.deepEqual(files[`src/arrangera/${f}`], readFileSync(new URL(`../${f}`, import.meta.url)), f);
  }
  assert.match(String(files["src/arrangera/README.md"]), /createStore/);
  assert.match(String(files["src/arrangera/LICENSE"]), /Mozilla Public License/);
  assert.ok(!Object.keys(files).some(p => /node_modules|(^|\/)dist\/|\.env/.test(p)));
  for (const f of ["package.json", "index.html", "src/App.tsx", "README.md"]) assert.ok(files[f], f);
});

function unzip(buf) {
  const out = {};
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  let p = buf.readUInt32LE(end + 16);
  for (let i = 0; i < buf.readUInt16LE(end + 10); i++) {
    const comp = buf.readUInt32LE(p + 20), nlen = buf.readUInt16LE(p + 28), off = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nlen);
    const start = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28);
    out[name] = inflateRawSync(buf.subarray(start, start + comp));
    p += 46 + nlen;
  }
  return out;
}

test("Startpaketet är en giltig zip-fil", () => {
  const back = unzip(zip(files));
  assert.deepEqual(Object.keys(back).sort(), Object.keys(files).sort());
  for (const [k, v] of Object.entries(files)) assert.deepEqual(back[k], Buffer.from(v), k);
});

test("Startpaketet hänvisar bara till filer som finns i paketet", () => {
  for (const [name, data] of Object.entries(files)) {
    if (!/\.(js|ts|tsx)$/.test(name)) continue;
    for (const [, spec] of String(data).matchAll(/(?:from|import)\s+["'](\.{1,2}\/[^"']+)["']/g)) {
      const target = posix.normalize(posix.join(posix.dirname(name), spec));
      const found = [target, `${target}.ts`, `${target}.tsx`].some(t => files[t]);
      assert.ok(found, `${name} importerar ${spec}`);
    }
  }
});

test("Stegen i Lovable-guiden är korta", () => {
  const doc = readFileSync(new URL("../docs/LOVABLE.md", import.meta.url), "utf8");
  const prompts = [...doc.matchAll(/```text\n([\s\S]*?)```/g)].map(m => m[1]);
  assert.ok(prompts.length >= 5, "minst fem steg");
  for (const p of prompts) assert.ok(p.length <= 700, `för lång prompt (${p.length} tecken): ${p.slice(0, 60)}`);
  assert.match(doc, /Lovable Cloud/);
  assert.match(doc, /eget Supabase/i);
});
