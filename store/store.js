// Datalager: dokument med sökvägar, lokalt först, synk mot klubbrum-API:t när nät finns.
// Bakändan är utbytbar (minne, localStorage). Ingen DOM här.

import { validPath } from "../core/core.js";
import { httpTransport } from "./transports.js";

export { httpTransport, supabaseTransport } from "./transports.js";

export function memoryBackend(initial) {
  let saved = initial ? JSON.parse(JSON.stringify(initial)) : null;
  return {
    load: () => (saved ? JSON.parse(JSON.stringify(saved)) : null),
    save: state => { saved = JSON.parse(JSON.stringify(state)); },
  };
}

export function localStorageBackend(storage, name = "arrangera") {
  return {
    load: () => { try { return JSON.parse(storage.getItem(name) || "null"); } catch { return null; } },
    save: state => { try { storage.setItem(name, JSON.stringify(state)); } catch { /* full lagring: behåll i minnet */ } },
  };
}

/**
 * createStore({ backend, transport })
 *   transport: httpTransport(...) eller supabaseTransport(...). Utan transport sparas allt bara lokalt.
 *   Kortform: createStore({ backend, key, fetch, base }) ger en httpTransport.
 */
export function createStore({ backend = memoryBackend(), transport = null, key = null, fetch: fetchFn, base = "" } = {}) {
  if (!transport && key && fetchFn) transport = httpTransport({ key, fetch: fetchFn, base });
  const state = backend.load() || { docs: {}, cursor: 0, pending: {} };
  const listeners = new Set();
  let syncing = null;

  const persist = () => backend.save(state);
  const notify = paths => { for (const fn of listeners) { try { fn(paths); } catch { /* lyssnarfel ska inte stoppa lagret */ } } };

  function put(path, data) {
    if (!validPath(path)) throw new Error(`Ogiltig sökväg: ${path}`);
    state.docs[path] = data;
    state.pending[path] = { op: "put" };
    persist();
    notify([path]);
  }

  function del(path) {
    if (!validPath(path)) throw new Error(`Ogiltig sökväg: ${path}`);
    delete state.docs[path];
    state.pending[path] = { op: "del" };
    persist();
    notify([path]);
  }

  function get(path) {
    return state.docs[path];
  }

  /** Direkta dokument i en samling, t.ex. "events" eller "events/e1/msgs". */
  function list(prefix) {
    const p = prefix.replace(/\/$/, "") + "/";
    return Object.keys(state.docs)
      .filter(k => k.startsWith(p) && !k.slice(p.length).includes("/"))
      .sort()
      .map(k => ({ id: k.slice(p.length), ...state.docs[k] }));
  }

  async function doSync() {
    if (!transport) return { ok: false, reason: "lokalt" };
    try {
      for (const [path, p] of Object.entries(state.pending)) {
        try {
          if (p.op === "del") await transport.del(path);
          else if (path in state.docs) await transport.put(path, state.docs[path]);
        } catch (e) {
          // Nekad (t.ex. klubbinfo utan adminlänk): släpp ändringen så att den inte blockerar resten.
          if (!(e && (e.status === 403 || e.status === 400))) throw e;
        }
        delete state.pending[path];
        persist();
      }
      const changed = [];
      for (;;) {
        const r = await transport.pull(state.cursor);
        for (const d of r.docs) {
          if (state.pending[d.path]) continue; // lokal ändring väntar, den vinner
          if (d.deleted) delete state.docs[d.path];
          else state.docs[d.path] = d.data;
          changed.push(d.path);
        }
        state.cursor = r.cursor;
        if (!r.more) break;
      }
      persist();
      if (changed.length) notify(changed);
      return { ok: true, changed };
    } catch (e) {
      persist();
      return { ok: false, reason: String(e && e.message || e) };
    }
  }

  return {
    get, put, del, list,
    pending: () => Object.keys(state.pending),
    sync: () => (syncing ||= doSync().finally(() => { syncing = null; })),
    subscribe: fn => { listeners.add(fn); return () => listeners.delete(fn); },
    get online() { return !!transport; },
  };
}

// ---------- Klubbrumsnyckel ----------

/** Klubbrumsnyckeln (?k=), ev. funktionärens nyckel (?p=) och adminnyckeln (?a=) ur adressen, och adressen utan dem. */
export function keyFromUrl(href) {
  const u = new URL(href);
  const key = u.searchParams.get("k");
  const admin = u.searchParams.get("a");
  if (!key && !admin) return { key: null, me: null, admin: null, cleanUrl: href };
  const me = u.searchParams.get("p");
  u.searchParams.delete("k");
  u.searchParams.delete("p");
  u.searchParams.delete("a");
  return { key, me: me && /^[A-Za-z0-9_-]{1,64}$/.test(me) ? me : null, admin, cleanUrl: u.toString() };
}

/**
 * Adressen att lägga till på hemskärmen. En hemskärmsapp på iPhone delar inte lagring med Safari,
 * så adressen bär med sig klubbrummets nyckel och funktionärens nyckel.
 */
export function homeScreenUrl(href, key, me) {
  const u = new URL(href);
  u.search = "";
  u.searchParams.set("k", key);
  if (me) u.searchParams.set("p", me);
  return u.toString();
}

export function inviteLink(href, key) {
  const u = new URL(href);
  u.hash = "";
  u.search = "";
  u.searchParams.set("k", key);
  return u.toString();
}

/** Länk för klubbens administratör: klubbrumsnyckeln plus adminnyckeln. */
export function adminLink(href, key, admin) {
  const u = new URL(inviteLink(href, key));
  u.searchParams.set("a", admin);
  return u.toString();
}

export function newRoomKey(cryptoObj = globalThis.crypto) {
  const bytes = new Uint8Array(24);
  cryptoObj.getRandomValues(bytes);
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  return [...bytes].map(b => abc[b & 63]).join("");
}
