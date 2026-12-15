// Klubbrum-API (Cloudflare Worker + D1). Samma kod körs lokalt av scripts/dev.js.
//
//   GET    /api/sync?since=<cursor>   ändringar i rummet sedan cursor
//   PUT    /api/doc  { path, data }   spara ett dokument
//   DELETE /api/doc?path=<path>       ta bort ett dokument
//   GET    /api/openapi.yaml          API-dokumentationen (OpenAPI 3.1), ingen nyckel behövs
//
// Rummet anges med headern X-Room-Key (nyckeln från inbjudningslänken).
// Allt annat serveras som statiska filer från ASSETS_BASE (GitHub vid fast commit).

import { validPath } from "../core/core.js";

const KEY_RE = /^[A-Za-z0-9_-]{22,128}$/;
const MAX_BYTES = 64 * 1024;
const PAGE = 500;

const TYPES = {
  html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8",
  json: "application/json", svg: "image/svg+xml", png: "image/png", ico: "image/x-icon", md: "text/markdown; charset=utf-8",
  woff2: "font/woff2", webp: "image/webp",
};

const SECURITY = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...SECURITY },
  });
}

async function roomId(key) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function nextSeqStmts(db, room, path, data, deleted) {
  return [
    db.prepare("INSERT INTO rooms (room, seq) VALUES (?1, 1) ON CONFLICT(room) DO UPDATE SET seq = seq + 1").bind(room),
    db.prepare(
      `INSERT INTO docs (room, path, data, deleted, seq)
       VALUES (?1, ?2, ?3, ?4, (SELECT seq FROM rooms WHERE room = ?1))
       ON CONFLICT(room, path) DO UPDATE SET data = excluded.data, deleted = excluded.deleted, seq = excluded.seq`
    ).bind(room, path, data, deleted),
    db.prepare("SELECT seq FROM rooms WHERE room = ?1").bind(room),
  ];
}

async function api(request, env, url) {
  const key = request.headers.get("x-room-key") || "";
  if (!KEY_RE.test(key)) return json({ error: "Saknar giltig klubbrumsnyckel" }, 401);
  const room = await roomId(key);
  const db = env.DB;

  if (url.pathname === "/api/sync" && request.method === "GET") {
    const since = Math.max(0, parseInt(url.searchParams.get("since") || "0", 10) || 0);
    const { results } = await db.prepare(
      "SELECT path, data, deleted, seq FROM docs WHERE room = ?1 AND seq > ?2 ORDER BY seq LIMIT ?3"
    ).bind(room, since, PAGE).all();
    const docs = results.map(r => ({ path: r.path, data: r.deleted ? null : JSON.parse(r.data), deleted: !!r.deleted, seq: r.seq }));
    const cursor = docs.length ? docs[docs.length - 1].seq : since;
    return json({ docs, cursor, more: docs.length === PAGE });
  }

  if (url.pathname === "/api/doc" && request.method === "PUT") {
    const text = await request.text();
    if (text.length > MAX_BYTES) return json({ error: "För stort dokument" }, 413);
    let body;
    try { body = JSON.parse(text); } catch { return json({ error: "Ogiltig JSON" }, 400); }
    if (!body || !validPath(body.path)) return json({ error: "Ogiltig sökväg" }, 400);
    if (!body.data || typeof body.data !== "object" || Array.isArray(body.data)) return json({ error: "data måste vara ett objekt" }, 400);
    const out = await db.batch(nextSeqStmts(db, room, body.path, JSON.stringify(body.data), 0));
    return json({ ok: true, seq: out[2].results[0].seq });
  }

  if (url.pathname === "/api/doc" && request.method === "DELETE") {
    const path = url.searchParams.get("path");
    if (!validPath(path)) return json({ error: "Ogiltig sökväg" }, 400);
    const out = await db.batch(nextSeqStmts(db, room, path, null, 1));
    return json({ ok: true, seq: out[2].results[0].seq });
  }

  return json({ error: "Hittades inte" }, 404);
}

async function asset(url, env, fetchFn) {
  let path = url.pathname;
  if (path === "/" || path === "") return new Response(null, { status: 302, headers: { location: "/ui/", ...SECURITY } });
  if (path === "/ui/" || path === "/ui") path = "/ui/index.html";
  if (path.includes("..") || !/^\/(ui|core|packs|store)\/[A-Za-z0-9_\-/.]+$/.test(path)) {
    return new Response("Hittades inte", { status: 404, headers: SECURITY });
  }
  const res = await fetchFn(`${String(env.ASSETS_BASE || "").replace(/\/$/, "")}${path}`);
  if (!res.ok) return new Response("Hittades inte", { status: 404, headers: SECURITY });
  const ext = path.split(".").pop();
  return new Response(res.body, {
    status: 200,
    headers: { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": "public, max-age=300", ...SECURITY },
  });
}

async function openapi(env, fetchFn) {
  const res = await fetchFn(`${String(env.ASSETS_BASE || "").replace(/\/$/, "")}/docs/openapi.yaml`);
  if (!res.ok) return json({ error: "Hittades inte" }, 404);
  return new Response(res.body, {
    status: 200,
    headers: { "content-type": "application/yaml; charset=utf-8", "access-control-allow-origin": "*", "cache-control": "public, max-age=300", ...SECURITY },
  });
}

export async function handle(request, env, opts = {}) {
  const url = new URL(request.url);
  try {
    if (url.pathname === "/api/openapi.yaml" && request.method === "GET") return await openapi(env, opts.fetch || fetch);
    if (url.pathname.startsWith("/api/")) return await api(request, env, url);
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Metoden stöds inte", { status: 405 });
    return await asset(url, env, opts.fetch || fetch);
  } catch (e) {
    return json({ error: "Serverfel" }, 500);
  }
}

export default { fetch: (request, env) => handle(request, env) };
