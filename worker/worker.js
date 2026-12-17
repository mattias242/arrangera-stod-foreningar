// Klubbrum-API (Cloudflare Worker + D1). Samma kod körs lokalt av scripts/dev.js.
//
//   GET    /api/sync?since=<cursor>   ändringar i rummet sedan cursor
//   PUT    /api/doc  { path, data }   spara ett dokument
//   DELETE /api/doc?path=<path>       ta bort ett dokument
//   GET    /api/admin                 { claimed, admin } för rummet och ev. X-Admin-Key
//   POST   /api/admin                 gör anspråk på administratörsrollen med X-Admin-Key (först till kvarn)
//   GET    /api/openapi.yaml          API-dokumentationen (OpenAPI 3.1), ingen nyckel behövs
//   GET    /api/push/key              serverns publika VAPID-nyckel för webbnotiser (404 = inga notiser)
//   PUT    /api/push  { person, subscription }   slå på notiser för en enhet
//   DELETE /api/push  { endpoint }               stäng av notiser för en enhet
//
// Ett nytt meddelande (events/<id>/msgs/<id>) skickar en notis till mottagarnas enheter.
//
// Rummet anges med headern X-Room-Key (nyckeln från inbjudningslänken).
// Klubbinfo (sökvägen club) kräver dessutom X-Admin-Key (nyckeln från adminlänken).
// Allt annat serveras som statiska filer från ASSETS_BASE (GitHub vid fast commit).

import { validPath, needsAdmin, recipients, notificationFor } from "../core/core.js";
import { sendPush } from "./webpush.js";

const KEY_RE = /^[A-Za-z0-9_-]{22,128}$/;
const MAX_BYTES = 64 * 1024;
const PAGE = 500;
const PERSON_RE = /^[A-Za-z0-9_-]{1,64}$/;
const MSG_RE = /^events\/([A-Za-z0-9_-]{1,64})\/msgs\/([A-Za-z0-9_-]{1,64})$/;
// Bara kända push-tjänster (Chrome/Android, Safari/iPhone, Firefox, Edge), så att servern inte kan
// användas för att skicka anrop till godtyckliga adresser.
const PUSH_HOSTS = /^(fcm\.googleapis\.com|android\.googleapis\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|updates\.push\.services\.mozilla\.com|push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)$/;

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


// ---------- Webbnotiser ----------

function vapidOf(env) {
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) return null;
  return { publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY, subject: env.VAPID_SUBJECT };
}

function validSubscription(sub) {
  if (!sub || typeof sub !== "object" || typeof sub.endpoint !== "string" || sub.endpoint.length > 1000) return false;
  if (!sub.keys || typeof sub.keys.p256dh !== "string" || typeof sub.keys.auth !== "string") return false;
  if (!/^[A-Za-z0-9_-]{80,100}$/.test(sub.keys.p256dh) || !/^[A-Za-z0-9_-]{16,32}$/.test(sub.keys.auth)) return false;
  let url;
  try { url = new URL(sub.endpoint); } catch { return false; }
  return url.protocol === "https:" && !url.port && !url.username && PUSH_HOSTS.test(url.hostname);
}

async function pushApi(request, env, url, db, room) {
  if (!vapidOf(env)) return json({ error: "Servern har inga notiser" }, 404);
  let body;
  try { body = JSON.parse(await request.text()); } catch { return json({ error: "Ogiltig JSON" }, 400); }
  if (request.method === "PUT") {
    if (!body || !PERSON_RE.test(body.person || "")) return json({ error: "Ogiltig person" }, 400);
    if (!validSubscription(body.subscription)) return json({ error: "Ogiltig prenumeration" }, 400);
    const sub = { endpoint: body.subscription.endpoint, keys: { p256dh: body.subscription.keys.p256dh, auth: body.subscription.keys.auth } };
    await db.prepare(
      `INSERT INTO push_subs (room, endpoint, person, sub, at) VALUES (?1, ?2, ?3, ?4, ?5)
       ON CONFLICT(room, endpoint) DO UPDATE SET person = excluded.person, sub = excluded.sub, at = excluded.at`
    ).bind(room, sub.endpoint, body.person, JSON.stringify(sub), Date.now()).run();
    return json({ ok: true });
  }
  if (request.method === "DELETE") {
    if (!body || typeof body.endpoint !== "string") return json({ error: "Ogiltig prenumeration" }, 400);
    await db.prepare("DELETE FROM push_subs WHERE room = ?1 AND endpoint = ?2").bind(room, body.endpoint).run();
    return json({ ok: true });
  }
  return json({ error: "Hittades inte" }, 404);
}

/** Skickar notiser för ett nytt meddelande till mottagarnas enheter. Fel stoppar aldrig sparandet. */
async function notify(env, db, room, evId, msgId, msg, fetchFn) {
  const vapid = vapidOf(env);
  if (!vapid) return;
  const prefix = `events/${evId}/people/`;
  const { results: rows } = await db.prepare(
    "SELECT path, data FROM docs WHERE room = ?1 AND deleted = 0 AND substr(path, 1, ?2) = ?3"
  ).bind(room, prefix.length, prefix).all();
  const people = Object.fromEntries(rows.map(r => [r.path.slice(prefix.length), JSON.parse(r.data)]));
  const keys = new Set(recipients(msg, people).map(p => p.key).filter(k => k !== msg.fromKey));
  if (!keys.size) return;
  const evRow = await db.prepare("SELECT data FROM docs WHERE room = ?1 AND path = ?2 AND deleted = 0").bind(room, `events/${evId}`).first();
  const payload = notificationFor({ ...msg, id: msgId }, { ...(evRow ? JSON.parse(evRow.data) : {}), id: evId });
  const { results: subs } = await db.prepare("SELECT endpoint, person, sub FROM push_subs WHERE room = ?1").bind(room).all();
  await Promise.all(subs.filter(s => keys.has(s.person)).map(async s => {
    try {
      const res = await sendPush(JSON.parse(s.sub), payload, vapid, { fetch: fetchFn, urgency: msg.urgent ? "high" : "normal" });
      if (res.status === 404 || res.status === 410) {
        await db.prepare("DELETE FROM push_subs WHERE room = ?1 AND endpoint = ?2").bind(room, s.endpoint).run();
      }
    } catch { /* en enhet som inte nås får inte stoppa de andra */ }
  }));
}

async function api(request, env, url, opts = {}) {
  const key = request.headers.get("x-room-key") || "";
  if (!KEY_RE.test(key)) return json({ error: "Saknar giltig klubbrumsnyckel" }, 401);
  const room = await roomId(key);
  const db = env.DB;
  const adminKey = request.headers.get("x-admin-key") || "";
  const adminHash = KEY_RE.test(adminKey) ? await roomId(adminKey) : null;
  const stored = async () => (await db.prepare("SELECT admin FROM admins WHERE room = ?1").bind(room).first()) || null;
  const isAdmin = async () => { const s = await stored(); return !!(s && adminHash && s.admin === adminHash); };

  if (url.pathname === "/api/admin" && request.method === "GET") {
    const s = await stored();
    return json({ claimed: !!s, admin: !!(s && adminHash && s.admin === adminHash) });
  }

  if (url.pathname === "/api/admin" && request.method === "POST") {
    if (!adminHash) return json({ error: "Saknar giltig adminnyckel" }, 400);
    await db.prepare("INSERT INTO admins (room, admin) VALUES (?1, ?2) ON CONFLICT(room) DO NOTHING").bind(room, adminHash).run();
    return (await isAdmin()) ? json({ ok: true, admin: true }) : json({ error: "Klubbrummet har redan en administratör" }, 403);
  }

  if (url.pathname === "/api/push") return pushApi(request, env, url, db, room);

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
    if (needsAdmin(body.path) && !(await isAdmin())) return json({ error: "Kräver adminlänken" }, 403);
    const isMsg = MSG_RE.exec(body.path);
    const before = isMsg ? await db.prepare("SELECT deleted FROM docs WHERE room = ?1 AND path = ?2").bind(room, body.path).first() : null;
    const out = await db.batch(nextSeqStmts(db, room, body.path, JSON.stringify(body.data), 0));
    if (isMsg && (!before || before.deleted)) {
      const job = notify(env, db, room, isMsg[1], isMsg[2], body.data, opts.pushFetch || fetch).catch(() => {});
      if (opts.waitUntil) opts.waitUntil(job);
    }
    return json({ ok: true, seq: out[2].results[0].seq });
  }

  if (url.pathname === "/api/doc" && request.method === "DELETE") {
    const path = url.searchParams.get("path");
    if (!validPath(path)) return json({ error: "Ogiltig sökväg" }, 400);
    if (needsAdmin(path) && !(await isAdmin())) return json({ error: "Kräver adminlänken" }, 403);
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
    if (url.pathname === "/api/push/key" && request.method === "GET") {
      const vapid = vapidOf(env);
      return vapid ? json({ publicKey: vapid.publicKey }) : json({ error: "Servern har inga notiser" }, 404);
    }
    if (url.pathname.startsWith("/api/")) return await api(request, env, url, opts);
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Metoden stöds inte", { status: 405 });
    return await asset(url, env, opts.fetch || fetch);
  } catch (e) {
    return json({ error: "Serverfel" }, 500);
  }
}

export default { fetch: (request, env, ctx) => handle(request, env, { waitUntil: ctx && (p => ctx.waitUntil(p)) }) };
