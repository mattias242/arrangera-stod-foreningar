// npm run lovable: bygger dist/arrangera-lovable-start.zip, ett litet React-startpaket med kärnan
// inbyggd. Det importeras i Lovable (Upload code) så att Lovable inte behöver installera eller läsa
// hela skalet. Se docs/LOVABLE.md.
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { deflateRawSync } from "node:zlib";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const START = join(ROOT, "lovable/start");

/** Kärnfilerna som följer med, med samma inbördes sökvägar som i skalet. */
export const CORE_FILES = [
  "core/core.js", "core/theme.js", "store/store.js", "store/transports.js",
  "packs/index.js", "packs/orientering/pack.js", "packs/allman/pack.js", "supabase/klubbrum.sql",
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (["node_modules", "dist", ".env"].includes(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

/** Alla filer i startpaketet: { sökväg i zip: innehåll }. */
export function startFiles() {
  const files = {};
  for (const f of walk(START)) {
    const rel = relative(START, f).split("\\").join("/");
    files[rel === "ARRANGERA-API.md" ? "src/arrangera/README.md" : rel] = readFileSync(f);
  }
  for (const f of CORE_FILES) files[`src/arrangera/${f}`] = readFileSync(join(ROOT, f));
  files["src/arrangera/LICENSE"] = readFileSync(join(ROOT, "LICENSE"));
  return files;
}

const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
function crc32(buf) {
  let c = -1;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

/** En enkel zip-fil (deflate) utan beroenden. */
export function zip(files) {
  const parts = [], central = [];
  let offset = 0;
  for (const [name, data] of Object.entries(files)) {
    const nameBuf = Buffer.from(name, "utf8");
    const comp = deflateRawSync(data);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0800, 6); head.writeUInt16LE(8, 8);
    head.writeUInt32LE(0x00210000, 10); head.writeUInt32LE(crc32(data), 14); head.writeUInt32LE(comp.length, 18);
    head.writeUInt32LE(data.length, 22); head.writeUInt16LE(nameBuf.length, 26);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(8, 10);
    cen.writeUInt32LE(0x00210000, 12); cen.writeUInt32LE(crc32(data), 16); cen.writeUInt32LE(comp.length, 20); cen.writeUInt32LE(data.length, 24);
    cen.writeUInt16LE(nameBuf.length, 28); cen.writeUInt32LE(offset, 42);
    parts.push(head, nameBuf, comp);
    central.push(cen, nameBuf);
    offset += 30 + nameBuf.length + comp.length;
  }
  const cenBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(Object.keys(files).length, 8); end.writeUInt16LE(Object.keys(files).length, 10);
  end.writeUInt32LE(cenBuf.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, cenBuf, end]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2] || join(ROOT, "dist/arrangera-lovable-start.zip");
  mkdirSync(join(out, ".."), { recursive: true });
  const files = startFiles();
  writeFileSync(out, zip(files));
  console.log(`${out}: ${Object.keys(files).length} filer`);
}
