import { test } from "node:test";
import assert from "node:assert/strict";
import { encryptPayload, sendPush, b64u, unb64u, generateVapidKeys } from "../worker/webpush.js";
import { notificationFor, pushState } from "../core/core.js";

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
