// Datalager: dokument med sökvägar, lokalt först, synk mot klubbrum-API:t när nät finns.
// Bakändan är utbytbar (minne, localStorage). Ingen DOM här.

import { validPath } from "../core/core.js";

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
 * createStore({ backend, key, fetch, base })
 *   key: klubbrummets nyckel. Utan nyckel sparas allt bara lokalt.
 */
export function createStore({ backend = memoryBackend(), key = null, fetch: fetchFn, base = "" } = {}) {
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

  async function request(method, url, body) {
    const res = await fetchFn(base + url, {
      method,
      headers: { "content-type": "application/json", "x-room-key": key },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function doSync() {
    if (!key || !fetchFn) return { ok: false, reason: "lokalt" };
    try {
      for (const [path, p] of Object.entries(state.pending)) {
        if (p.op === "del") await request("DELETE", `/api/doc?path=${encodeURIComponent(path)}`);
        else if (path in state.docs) await request("PUT", "/api/doc", { path, data: state.docs[path] });
        delete state.pending[path];
        persist();
      }
      const changed = [];
      for (;;) {
        const r = await request("GET", `/api/sync?since=${state.cursor}`);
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
    get key() { return key; },
  };
}

// ---------- Klubbrumsnyckel ----------

/** Läs ?k= ur adressen. cleanUrl är adressen utan nyckeln (för history.replaceState). */
export function keyFromUrl(href) {
  const u = new URL(href);
  const key = u.searchParams.get("k");
  if (!key) return { key: null, cleanUrl: href };
  u.searchParams.delete("k");
  return { key, cleanUrl: u.toString() };
}

export function inviteLink(href, key) {
  const u = new URL(href);
  u.hash = "";
  u.search = "";
  u.searchParams.set("k", key);
  return u.toString();
}

export function newRoomKey(cryptoObj = globalThis.crypto) {
  const bytes = new Uint8Array(24);
  cryptoObj.getRandomValues(bytes);
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  return [...bytes].map(b => abc[b & 63]).join("");
}
