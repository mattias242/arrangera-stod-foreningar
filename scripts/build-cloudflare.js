// npm run build:cloudflare: bygger in appens filer i workern (worker/assets.generated.js).
// Därefter: cd worker && npx wrangler deploy   (wrangler.toml: main = "cloudflare.js")
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIRS = ["ui", "core", "store", "packs"];
const EXT = /\.(html|js|css|svg|json|woff2|png|webp)$/;
const BINARY = /\.(woff2|png|webp)$/;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (name !== "features") walk(p, out); }
    else if (EXT.test(name)) out.push(p);
  }
  return out;
}

export function buildAssets() {
  const assets = {};
  for (const d of DIRS) {
    for (const f of walk(join(ROOT, d))) {
      // Typsnitt och bilder lagras som base64 och packas upp av embeddedFetch.
      assets["/" + relative(ROOT, f).split("\\").join("/")] = BINARY.test(f) ? { b64: readFileSync(f).toString("base64") } : readFileSync(f, "utf8");
    }
  }
  return assets;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const assets = buildAssets();
  writeFileSync(join(ROOT, "worker/assets.generated.js"),
    `// GENERERAD av npm run build:cloudflare. Checka inte in.\nexport default ${JSON.stringify(assets)};\n`);
  console.log(`worker/assets.generated.js: ${Object.keys(assets).length} filer`);
}
