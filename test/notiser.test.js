import { test } from "node:test";
import assert from "node:assert/strict";
import { encryptPayload, sendPush, b64u, unb64u, generateVapidKeys } from "../worker/webpush.js";
import { notificationFor, pushState } from "../core/core.js";
import { handle } from "../worker/worker.js";
import { createD1 } from "../worker/d1-node.js";
import { readFileSync, existsSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { keyFromUrl, homeScreenUrl } from "../store/store.js";

const subtle = crypto.subtle;
const enc = new TextEncoder();

async function hmac(key, data) {
  const k = await subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await subtle.sign("HMAC", k, data));
}
const cat = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };

/** En "webbläsare": nyckelpar och auth-hemlighet, som i PushSubscription.toJSON(). */
export async function fakeBrowser() {
  const kp = await subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const pub = new Uint8Array(await subtle.exportKey("raw", kp.publicKey));
  const auth = crypto.getRandomValues(new Uint8Array(16));
  return {
    sub: { endpoint: "https://push.example/send/abc", keys: { p256dh: b64u(pub), auth: b64u(auth) } },
    // Mottagarsidan enligt RFC 8291, skriven separat från servern för att pröva den.
    async decrypt(body) {
      const salt = body.slice(0, 16), idlen = body[20], asPub = body.slice(21, 21 + idlen), ct = body.slice(21 + idlen);
      const asKey = await subtle.importKey("raw", asPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
      const secret = new Uint8Array(await subtle.deriveBits({ name: "ECDH", public: asKey }, kp.privateKey, 256));
      const prkKey = await hmac(auth, secret);
      const ikm = await hmac(prkKey, cat(enc.encode("WebPush: info\0"), pub, asPub, new Uint8Array([1])));
      const prk = await hmac(salt, ikm);
      const cek = (await hmac(prk, cat(enc.encode("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))).slice(0, 16);
      const nonce = (await hmac(prk, cat(enc.encode("Content-Encoding: nonce\0"), new Uint8Array([1])))).slice(0, 12);
      const key = await subtle.importKey("raw", cek, "AES-GCM", false, ["decrypt"]);
      const plain = new Uint8Array(await subtle.decrypt({ name: "AES-GCM", iv: nonce }, key, ct));
      assert.equal(plain[plain.length - 1], 2, "sista posten avslutas med 0x02");
      return new TextDecoder().decode(plain.slice(0, -1));
    },
  };
}

test("Notisinnehållet krypteras så att bara mottagarens enhet kan läsa det", async () => {
  const browser = await fakeBrowser();
  const body = await encryptPayload(browser.sub, JSON.stringify({ title: "Hej" }));
  assert.equal(new DataView(body.buffer, body.byteOffset).getUint32(16), 4096);
  assert.ok(!new TextDecoder().decode(body).includes("Hej"));
  assert.deepEqual(JSON.parse(await browser.decrypt(body)), { title: "Hej" });
  const other = await fakeBrowser();
  await assert.rejects(other.decrypt(body));
});

test("Push-tjänsten får en signerad VAPID-token för sin adress", async () => {
  const vapid = { ...(await generateVapidKeys()), subject: "mailto:test@example.se" };
  const browser = await fakeBrowser();
  let sent;
  const res = await sendPush(browser.sub, { title: "T" }, vapid, {
    fetch: async (url, init) => { sent = { url, init }; return new Response(null, { status: 201 }); },
    now: 1_800_000_000_000,
  });
  assert.equal(res.status, 201);
  assert.equal(sent.url, browser.sub.endpoint);
  const h = sent.init.headers;
  assert.equal(h["content-encoding"], "aes128gcm");
  assert.ok(Number(h.ttl) > 0);
  const m = /^vapid t=([^,]+), k=(.+)$/.exec(h.authorization);
  assert.ok(m, h.authorization);
  assert.equal(m[2], vapid.publicKey);
  const [hd, pl, sig] = m[1].split(".");
  const claims = JSON.parse(new TextDecoder().decode(unb64u(pl)));
  assert.equal(claims.aud, "https://push.example");
  assert.equal(claims.sub, "mailto:test@example.se");
  assert.ok(claims.exp > 1_800_000_000 && claims.exp <= 1_800_000_000 + 24 * 3600);
  const pub = await subtle.importKey("raw", unb64u(vapid.publicKey), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  assert.ok(await subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pub, unb64u(sig), enc.encode(`${hd}.${pl}`)));
  assert.deepEqual(JSON.parse(await browser.decrypt(new Uint8Array(sent.init.body))), { title: "T" });
});

test("Notisen visar arrangemanget, avsändaren och texten", () => {
  const msg = { id: "m1", to: "all", text: "Samling vid målet kl 9", urgent: true, fromName: "Eva", fromKey: "p1", at: 1 };
  const n = notificationFor(msg, { id: "e1", name: "KM" });
  assert.equal(n.title, "Brådskande – KM");
  assert.equal(n.body, "Eva: Samling vid målet kl 9");
  assert.equal(n.url, "/ui/#/e/e1/meddelanden");
  assert.equal(n.tag, "m1");
  assert.equal(notificationFor({ ...msg, urgent: false, ask: true }, { id: "e1", name: "KM" }).title, "Ja/Nej-fråga – KM");
  assert.equal(notificationFor({ ...msg, urgent: false }, { id: "e1" }).title, "Nytt meddelande");
  assert.ok(notificationFor({ ...msg, text: "x".repeat(500) }, { id: "e1" }).body.length <= 200);
});

test("På iPhone måste appen läggas till på hemskärmen först", () => {
  const iphone = { serverKey: "K", isIOS: true, standalone: false, serviceWorker: true, pushManager: false, permission: "default" };
  assert.equal(pushState(iphone), "installera");
  assert.equal(pushState({ ...iphone, standalone: true, pushManager: true }), "kan-slas-pa");
  assert.equal(pushState({ ...iphone, standalone: true, pushManager: true, permission: "denied" }), "nekad");
  assert.equal(pushState({ ...iphone, serverKey: null }), "ingen-server");
  assert.equal(pushState({ serverKey: "K", isIOS: false, serviceWorker: true, pushManager: false }), "stods-inte");
  assert.equal(pushState({ serverKey: "K", isIOS: false, serviceWorker: true, pushManager: true, permission: "default" }), "kan-slas-pa");
});

// ---------- Klubbrum-API:t ----------

const KEY = "abcdefghijklmnopqrstuv12";

async function room({ withVapid = true, gone = [] } = {}) {
  const vapid = await generateVapidKeys();
  const env = { DB: createD1(), ...(withVapid ? { VAPID_PUBLIC_KEY: vapid.publicKey, VAPID_PRIVATE_KEY: vapid.privateKey, VAPID_SUBJECT: "mailto:t@example.se" } : {}) };
  const pushed = [];
  const pending = [];
  const opts = {
    waitUntil: p => pending.push(p),
    pushFetch: async (url, init) => { pushed.push({ url, init }); return new Response(null, { status: gone.includes(url) ? 410 : 201 }); },
  };
  const call = async (method, url, body, key = KEY) => {
    const headers = { "content-type": "application/json" };
    if (key) headers["x-room-key"] = key;
    const res = await handle(new Request("https://x.test" + url, { method, headers, body: body && JSON.stringify(body) }), env, opts);
    const text = await res.text();
    await Promise.all(pending.splice(0));
    return { status: res.status, json: text ? JSON.parse(text) : null };
  };
  const devices = {};
  const join = async (person, roles = []) => {
    const b = await fakeBrowser();
    b.sub.endpoint = `https://fcm.googleapis.com/fcm/send/${person}`;
    devices[b.sub.endpoint] = { person, browser: b };
    await call("PUT", `/api/doc`, { path: `events/e1/people/${person}`, data: { name: person, roles } });
    assert.equal((await call("PUT", "/api/push", { person, subscription: b.sub })).status, 200);
    return b;
  };
  const send = (id, msg) => call("PUT", "/api/doc", { path: `events/e1/msgs/${id}`, data: { text: "Hej", at: 1, ...msg } });
  const reached = async () => {
    const out = [];
    for (const p of pushed.splice(0)) {
      const d = devices[p.url];
      out.push({ person: d.person, payload: JSON.parse(await d.browser.decrypt(new Uint8Array(p.init.body))) });
    }
    return out;
  };
  return { call, join, send, reached, env, pushed, vapid };
}

test("Utan VAPID-nycklar på servern finns inga notiser", async () => {
  const r = await room({ withVapid: false });
  assert.equal((await r.call("GET", "/api/push/key")).status, 404);
  assert.equal((await r.call("PUT", "/api/push", { person: "p1", subscription: (await fakeBrowser()).sub })).status, 404);
  assert.equal(pushState({ serverKey: null }), "ingen-server");
});

test("En funktionär slår på notiser på sin enhet", async () => {
  const r = await room();
  const key = await r.call("GET", "/api/push/key", null, null);
  assert.equal(key.status, 200);
  assert.equal(key.json.publicKey, r.vapid.publicKey);
  const sub = (await fakeBrowser()).sub;
  for (const endpoint of ["https://fcm.googleapis.com/fcm/send/x", "https://web.push.apple.com/QAB", "https://updates.push.services.mozilla.com/wpush/v2/x", "https://wns2-par02p.notify.windows.com/w/?token=x"]) {
    assert.equal((await r.call("PUT", "/api/push", { person: "p1", subscription: { ...sub, endpoint } })).status, 200, endpoint);
  }
  for (const endpoint of ["https://evil.example/x", "http://fcm.googleapis.com/x", "https://fcm.googleapis.com.evil.example/x", "https://localhost/x"]) {
    assert.equal((await r.call("PUT", "/api/push", { person: "p1", subscription: { ...sub, endpoint } })).status, 400, endpoint);
  }
  assert.equal((await r.call("PUT", "/api/push", { person: "../x", subscription: sub })).status, 400);
  assert.equal((await r.call("PUT", "/api/push", { person: "p1", subscription: { endpoint: "https://fcm.googleapis.com/x" } })).status, 400);
  assert.equal((await r.call("PUT", "/api/push", { person: "p1", subscription: sub }, null)).status, 401);
});

test("Nytt meddelande skickar notis till mottagarna men inte avsändaren", async () => {
  const r = await room();
  await r.call("PUT", "/api/doc", { path: "events/e1", data: { name: "KM" } });
  for (const p of ["anna", "bo", "cia"]) await r.join(p);
  await r.send("m1", { to: "all", fromKey: "anna", fromName: "Anna", text: "Lunch nu" });
  const got = await r.reached();
  assert.deepEqual(got.map(g => g.person).sort(), ["bo", "cia"]);
  assert.deepEqual(got[0].payload, { title: "KM", body: "Anna: Lunch nu", url: "/ui/#/e/e1/meddelanden", tag: "m1", urgent: false });
});

test("Meddelande till en roll skickar notis bara till dem med rollen", async () => {
  const r = await room();
  await r.join("anna", ["start"]);
  await r.join("bo", ["mal"]);
  await r.send("m1", { to: "mal", fromKey: "cia" });
  assert.deepEqual((await r.reached()).map(g => g.person), ["bo"]);
  // Andra klubbrum når inte dessa enheter.
  await r.call("PUT", "/api/doc", { path: "events/e1/msgs/m9", data: { to: "all", fromKey: "x", text: "Hej" } }, "zyxwvutsrqponmlkjihgfe98");
  assert.deepEqual(await r.reached(), []);
});

test("Ändring av ett meddelande skickar ingen ny notis", async () => {
  const r = await room();
  await r.join("anna");
  await r.send("m1", { to: "all", fromKey: "bo", ask: true });
  assert.equal((await r.reached()).length, 1);
  await r.send("m1", { to: "all", fromKey: "bo", ask: true, closed: { ja: 1 } });
  assert.deepEqual(await r.reached(), []);
});

test("Utgångna prenumerationer tas bort", async () => {
  const r = await room({ gone: ["https://fcm.googleapis.com/fcm/send/anna"] });
  await r.join("anna");
  await r.send("m1", { to: "all", fromKey: "bo" });
  assert.equal(r.pushed.splice(0).length, 1);
  await r.send("m2", { to: "all", fromKey: "bo" });
  assert.equal(r.pushed.length, 0);
});

test("Avstängda notiser skickas inte längre", async () => {
  const r = await room();
  const anna = await r.join("anna");
  await r.join("bo");
  assert.equal((await r.call("DELETE", "/api/push", { endpoint: anna.sub.endpoint })).status, 200);
  await r.send("m1", { to: "all", fromKey: "cia" });
  assert.deepEqual((await r.reached()).map(g => g.person), ["bo"]);
});

// ---------- Appen ----------

test("Appen kan läggas till på hemskärmen", () => {
  const ui = f => new URL(`../ui/${f}`, import.meta.url);
  const manifest = JSON.parse(readFileSync(ui("manifest.json"), "utf8"));
  assert.ok(manifest.name && manifest.short_name);
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, undefined, "start_url saknas med flit: hemskärmen ska spara adressen med nycklarna");
  for (const size of [192, 512]) {
    const icon = manifest.icons.find(i => i.sizes === `${size}x${size}`);
    assert.ok(icon && existsSync(ui(icon.src)), `ikon ${size}`);
  }
  const html = readFileSync(ui("index.html"), "utf8");
  assert.match(html, /<link rel="manifest" href="manifest.json">/);
  assert.match(html, /<link rel="apple-touch-icon" href="icon-180.png">/);
  assert.ok(existsSync(ui("icon-180.png")));
  assert.match(readFileSync(ui("app.js"), "utf8"), /serviceWorker\.register\("sw\.js"/);
});

test("Appen på hemskärmen öppnar samma klubbrum och samma funktionär", () => {
  const url = homeScreenUrl("https://app.test/ui/#/e/e1/meddelanden", "abcdefghijklmnopqrstuv12", "p1");
  assert.equal(url, "https://app.test/ui/?k=abcdefghijklmnopqrstuv12&p=p1#/e/e1/meddelanden");
  const r = keyFromUrl(url);
  assert.equal(r.key, "abcdefghijklmnopqrstuv12");
  assert.equal(r.me, "p1");
  assert.equal(r.cleanUrl, "https://app.test/ui/#/e/e1/meddelanden");
  assert.equal(keyFromUrl("https://app.test/ui/?k=abcdefghijklmnopqrstuv12").me, null);
});

test("Service workern visar notisen och öppnar meddelandena vid tryck", async () => {
  const listeners = {};
  const shown = [];
  const opened = [];
  const focused = [];
  const posted = [];
  const client = { url: "https://app.test/ui/#/", focus: async () => { focused.push(client.url); return client; }, postMessage: m => posted.push(m) };
  const self = {
    location: { origin: "https://app.test" },
    addEventListener: (type, fn) => { listeners[type] = fn; },
    registration: { showNotification: async (title, opts) => shown.push({ title, ...opts }) },
    clients: { matchAll: async () => [client], openWindow: async u => opened.push(u), claim: async () => {} },
    skipWaiting: () => {},
  };
  runInNewContext(readFileSync(new URL("../ui/sw.js", import.meta.url), "utf8"), { self, URL });
  const fire = async (type, ev) => { let p; listeners[type]({ ...ev, waitUntil: x => { p = x; } }); await p; };

  await fire("push", { data: { json: () => ({ title: "Brådskande – KM", body: "Eva: Kom", url: "/ui/#/e/e1/meddelanden", tag: "m1", urgent: true }) } });
  assert.equal(shown[0].title, "Brådskande – KM");
  assert.equal(shown[0].body, "Eva: Kom");
  assert.equal(shown[0].tag, "m1");
  assert.equal(shown[0].requireInteraction, true);

  const n = { data: shown[0].data, close: () => {} };
  await fire("notificationclick", { notification: n });
  assert.deepEqual(JSON.parse(JSON.stringify(posted)), [{ type: "open", url: "https://app.test/ui/#/e/e1/meddelanden" }]);
  assert.equal(focused.length, 1);

  self.clients.matchAll = async () => [];
  await fire("notificationclick", { notification: n });
  assert.deepEqual([...opened], ["https://app.test/ui/#/e/e1/meddelanden"]);
});
