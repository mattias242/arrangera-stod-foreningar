// Web Push utan beroenden: kryptering enligt RFC 8291 (aes128gcm) och VAPID enligt RFC 8292.
// Bara WebCrypto, så samma kod går i Cloudflare Workers, Node (>= 22) och Deno.
//
// VAPID-nycklar skapas med `npm run vapid` och ges till servern som
//   VAPID_PUBLIC_KEY   publik nyckel, base64url (65 byte okomprimerad P-256-punkt)
//   VAPID_PRIVATE_KEY  privat nyckel, base64url (32 byte)
//   VAPID_SUBJECT      kontakt till den som driver servern, t.ex. mailto:kansli@klubben.se

const subtle = crypto.subtle;
const enc = new TextEncoder();

export function b64u(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function unb64u(str) {
  const s = String(str).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(s + "=".repeat((4 - (s.length % 4)) % 4)), c => c.charCodeAt(0));
}

function concat(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

async function hmac(key, data) {
  const k = await subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await subtle.sign("HMAC", k, data));
}

/** Krypterar text för en PushSubscription ({ endpoint, keys: { p256dh, auth } }). Ger hela anropskroppen. */
export async function encryptPayload(sub, text) {
  const uaPub = unb64u(sub.keys.p256dh);
  const auth = unb64u(sub.keys.auth);
  const ua = await subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const as = await subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await subtle.exportKey("raw", as.publicKey));
  const secret = new Uint8Array(await subtle.deriveBits({ name: "ECDH", public: ua }, as.privateKey, 256));
  const salt = crypto.getRandomValues(new Uint8Array(16));

  const prkKey = await hmac(auth, secret);
  const ikm = await hmac(prkKey, concat(enc.encode("WebPush: info\0"), uaPub, asPub, new Uint8Array([1])));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, concat(enc.encode("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, concat(enc.encode("Content-Encoding: nonce\0"), new Uint8Array([1])))).slice(0, 12);

  const key = await subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const plain = concat(enc.encode(text), new Uint8Array([2]));
  const cipher = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, plain));

  const header = new Uint8Array(21);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, 4096);
  header[20] = asPub.length;
  return concat(header, asPub, cipher);
}

async function signingKey(vapid) {
  const pub = unb64u(vapid.publicKey);
  const jwk = { kty: "EC", crv: "P-256", d: vapid.privateKey, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), ext: true };
  return subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
}

/** Authorization-headern för en push-tjänst: en ES256-token som gäller tjänstens origin i 12 timmar. */
export async function vapidAuthorization(endpoint, vapid, now = Date.now()) {
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = b64u(enc.encode(JSON.stringify({
    aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: vapid.subject || "mailto:ingen@example.invalid",
  })));
  const sig = await subtle.sign({ name: "ECDSA", hash: "SHA-256" }, await signingKey(vapid), enc.encode(`${head}.${claims}`));
  return `vapid t=${head}.${claims}.${b64u(sig)}, k=${vapid.publicKey}`;
}

/** Skickar en notis (ett JSON-objekt) till en prenumeration. Svaret 404/410 betyder att den är utgången. */
export async function sendPush(sub, payload, vapid, { fetch: fetchFn = globalThis.fetch, now = Date.now(), ttl = 3600, urgency = "normal" } = {}) {
  const body = await encryptPayload(sub, JSON.stringify(payload));
  return fetchFn(sub.endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/octet-stream",
      "content-encoding": "aes128gcm",
      ttl: String(ttl),
      urgency,
      authorization: await vapidAuthorization(sub.endpoint, vapid, now),
    },
    body,
  });
}

/** Nytt VAPID-nyckelpar som base64url ({ publicKey, privateKey }). */
export async function generateVapidKeys() {
  const kp = await subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const publicKey = b64u(await subtle.exportKey("raw", kp.publicKey));
  const { d } = await subtle.exportKey("jwk", kp.privateKey);
  return { publicKey, privateKey: d };
}
