// Transporter: hur datalagret pratar med ett klubbrum. Alla har samma form:
//   put(path, data)  del(path)  pull(since) -> { docs: [{ path, data, deleted, seq }], cursor, more }

/** Eget klubbrum-API: Cloudflare Worker, Node-server eller PHP (se server/). */
export function httpTransport({ key, adminKey = null, fetch: fetchFn = globalThis.fetch, base = "" }) {
  async function request(method, url, body) {
    const headers = { "content-type": "application/json", "x-room-key": key };
    const admin = typeof adminKey === "function" ? adminKey() : adminKey;
    if (admin) headers["x-admin-key"] = admin;
    const res = await fetchFn(base + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (!res.ok) { const e = new Error(`HTTP ${res.status}`); e.status = res.status; throw e; }
    return res.json();
  }
  return {
    put: (path, data) => request("PUT", "/api/doc", { path, data }),
    del: path => request("DELETE", `/api/doc?path=${encodeURIComponent(path)}`),
    pull: since => request("GET", `/api/sync?since=${since}`),
    adminStatus: () => request("GET", "/api/admin"),
    claimAdmin: () => request("POST", "/api/admin"),
  };
}

/**
 * Supabase (eller annan Postgres med PostgREST). Kräver supabase/klubbrum.sql.
 * client är en Supabase-klient (createClient(url, anonKey)) eller något med samma rpc().
 */
export function supabaseTransport({ client, key, adminKey = null }) {
  const admin = () => (typeof adminKey === "function" ? adminKey() : adminKey) || null;
  async function rpc(name, args) {
    const { data, error } = await client.rpc(name, { room_key: key, ...args });
    if (error) {
      const e = new Error(error.message || String(error));
      if (/adminlänken|administratör/.test(e.message)) e.status = 403;
      throw e;
    }
    return data;
  }
  return {
    put: (path, data) => rpc("arr_put", { doc_path: path, doc_data: data, admin_key: admin() }),
    del: path => rpc("arr_del", { doc_path: path, admin_key: admin() }),
    pull: since => rpc("arr_sync", { since }),
    adminStatus: () => rpc("arr_admin", { admin_key: admin() }),
    claimAdmin: () => rpc("arr_admin_claim", { admin_key: admin() }),
  };
}

/** Minimal Supabase-klient för rpc() via REST, så att webbappen klarar sig utan bibliotek och byggsteg. */
export function supabaseRestClient({ url, anonKey, fetch: fetchFn = globalThis.fetch }) {
  const base = String(url).replace(/\/$/, "");
  return {
    async rpc(name, args) {
      try {
        const res = await fetchFn(`${base}/rest/v1/rpc/${name}`, {
          method: "POST",
          headers: { "content-type": "application/json", apikey: anonKey, authorization: `Bearer ${anonKey}` },
          body: JSON.stringify(args),
        });
        const body = await res.json().catch(() => null);
        if (!res.ok) return { data: null, error: { message: (body && body.message) || `HTTP ${res.status}` } };
        return { data: body, error: null };
      } catch (e) {
        return { data: null, error: { message: String(e && e.message || e) } };
      }
    },
  };
}
