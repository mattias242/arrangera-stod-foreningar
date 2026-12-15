// Transporter: hur datalagret pratar med ett klubbrum. Alla har samma form:
//   put(path, data)  del(path)  pull(since) -> { docs: [{ path, data, deleted, seq }], cursor, more }

/** Eget klubbrum-API: Cloudflare Worker, Node-server eller PHP (se server/). */
export function httpTransport({ key, fetch: fetchFn = globalThis.fetch, base = "" }) {
  async function request(method, url, body) {
    const res = await fetchFn(base + url, {
      method,
      headers: { "content-type": "application/json", "x-room-key": key },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }
  return {
    put: (path, data) => request("PUT", "/api/doc", { path, data }),
    del: path => request("DELETE", `/api/doc?path=${encodeURIComponent(path)}`),
    pull: since => request("GET", `/api/sync?since=${since}`),
  };
}

/**
 * Supabase (eller annan Postgres med PostgREST). Kräver supabase/klubbrum.sql.
 * client är en Supabase-klient (createClient(url, anonKey)) eller något med samma rpc().
 */
export function supabaseTransport({ client, key }) {
  async function rpc(name, args) {
    const { data, error } = await client.rpc(name, { room_key: key, ...args });
    if (error) throw new Error(error.message || String(error));
    return data;
  }
  return {
    put: (path, data) => rpc("arr_put", { doc_path: path, doc_data: data }),
    del: path => rpc("arr_del", { doc_path: path }),
    pull: since => rpc("arr_sync", { since }),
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
