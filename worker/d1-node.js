// Minimal D1-liknande adapter ovanpå node:sqlite, för tester och lokal utveckling (används inte i Cloudflare).
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

export function createD1(file = ":memory:") {
  const db = new DatabaseSync(file);
  db.exec(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  const bound = (sql, args) => ({
    sql, args,
    first() { return Promise.resolve(db.prepare(sql).get(...args) ?? null); },
    all() { return Promise.resolve({ results: db.prepare(sql).all(...args) }); },
    run() { const r = db.prepare(sql).run(...args); return Promise.resolve({ success: true, meta: { changes: r.changes } }); },
    _sync() { return db.prepare(sql).all(...args); },
  });
  return {
    prepare(sql) {
      return { ...bound(sql, []), bind: (...args) => bound(sql, args) };
    },
    batch(stmts) {
      db.exec("BEGIN");
      try {
        const out = stmts.map(s => ({ results: s._sync() }));
        db.exec("COMMIT");
        return Promise.resolve(out);
      } catch (e) {
        db.exec("ROLLBACK");
        return Promise.reject(e);
      }
    },
  };
}
