// Lokal utvecklingsserver: samma worker-kod som i Cloudflare, med node:sqlite som databas
// och statiska filer direkt från arbetskatalogen.
//   npm run dev            -> http://localhost:8787
//   PORT=9000 npm run dev
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { handle } from "../worker/worker.js";
import { createD1 } from "../worker/d1-node.js";

const root = new URL("..", import.meta.url);
const env = { DB: createD1(process.env.DEV_DB || ".dev.sqlite"), ASSETS_BASE: "local:" };
const localFetch = async url => {
  try {
    const body = await readFile(new URL(url.slice("local:/".length), root));
    return new Response(body, { status: 200 });
  } catch {
    return new Response("", { status: 404 });
  }
};

const port = Number(process.env.PORT) || 8787;
createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const request = new Request(`http://localhost:${port}${req.url}`, {
    method: req.method, headers: req.headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : body,
  });
  const out = await handle(request, env, { fetch: localFetch });
  res.writeHead(out.status, Object.fromEntries(out.headers));
  res.end(Buffer.from(await out.arrayBuffer()));
}).listen(port, () => console.log(`Klubbrum körs på http://localhost:${port}`));
