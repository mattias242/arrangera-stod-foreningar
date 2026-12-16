// Klubbrum på egen server: samma kod som Cloudflare-workern, med SQLite (node:sqlite) som databas
// och appens filer från disken. Används av `npm start`, `npm run dev` och Docker-imagen.
//
//   PORT=8787 DB_FILE=./data/klubbrum.sqlite node server/node.js
//
// Webbnotiser: sätt VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY och VAPID_SUBJECT (skapas med npm run vapid).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { handle } from "../worker/worker.js";
import { createD1 } from "../worker/d1-node.js";

const ROOT = new URL("..", import.meta.url);

async function localFetch(url) {
  try {
    const rel = url.slice("local:/".length);
    const body = await readFile(new URL(rel, ROOT));
    return new Response(body, { status: 200 });
  } catch {
    return new Response("", { status: 404 });
  }
}

export function startServer({ port = 8787, host = "0.0.0.0", dbFile = "data/klubbrum.sqlite", quiet = false } = {}) {
  if (dbFile !== ":memory:") mkdirSync(dirname(dbFile), { recursive: true });
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  const env = { DB: createD1(dbFile), ASSETS_BASE: "local:", VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT };
  const server = createServer(async (req, res) => {
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const request = new Request(`http://localhost${req.url}`, {
        method: req.method,
        headers: req.headers,
        body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks),
      });
      const out = await handle(request, env, { fetch: localFetch });
      res.writeHead(out.status, Object.fromEntries(out.headers));
      res.end(Buffer.from(await out.arrayBuffer()));
    } catch {
      res.writeHead(400).end();
    }
  });
  return new Promise(resolve => server.listen(port, host === "0.0.0.0" && port === 0 ? "127.0.0.1" : host, () => {
    if (!quiet) console.log(`Klubbrum körs på http://localhost:${server.address().port}  (databas: ${dbFile})`);
    resolve(server);
  }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  startServer({ port: Number(process.env.PORT) || 8787, host: process.env.HOST || "0.0.0.0", dbFile: process.env.DB_FILE || "data/klubbrum.sqlite" });
}
