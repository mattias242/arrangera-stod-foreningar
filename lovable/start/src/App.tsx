// Minsta möjliga app: arrangemang, beredskap och checklista. All logik kommer från src/arrangera
// (skalets kärna, ändras inte här). Bygg vidare i små steg, se docs/LOVABLE.md i skalet.
import { useState } from "react";
import { PHASES, allTasks, taskStatus, readiness, defaultParams, newId } from "./arrangera/core/core.js";
import { resolveTheme, themeVars } from "./arrangera/core/theme.js";
import pack from "./arrangera/packs/orientering/pack.js";
import { useStore } from "./useStore";

// Föreningens tema: byt namn, logga och färger här (se src/arrangera/README.md).
const { theme } = resolveTheme({ name: "Arrangera" });
for (const [k, v] of Object.entries(themeVars(theme))) document.documentElement.style.setProperty(k, v);

const today = () => new Date().toISOString().slice(0, 10);

export default function App() {
  const store = useStore();
  const [openId, setOpenId] = useState<string | null>(null);
  const events = store.list("events") as any[];
  const ev = openId ? events.find(e => e.id === openId) : null;

  return (
    <>
      <header className="top">
        <div className="wrap">
          <button className="brand" onClick={() => setOpenId(null)}>{theme.name}</button>
          <h1>{ev ? ev.name : "Arrangemang"}</h1>
          {ev && <p className="meta">{ev.date} · {ev.place}</p>}
        </div>
      </header>
      <main className="wrap">{ev ? <EventView ev={ev} /> : <Home events={events} open={setOpenId} />}</main>
    </>
  );
}

function Home({ events, open }: { events: any[]; open: (id: string) => void }) {
  const store = useStore();
  const create = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const id = newId();
    store.put(`events/${id}`, {
      name: String(fd.get("name")).trim(), pack: pack.id, kind: fd.get("kind"), date: fd.get("date"),
      place: String(fd.get("place") || "").trim(), params: defaultParams(pack), skipRoles: [], addRoles: [], created: Date.now(),
    });
    open(id);
  };
  return (
    <>
      <ul className="cards">
        {events.map(e => (
          <li key={e.id}><button className="card" onClick={() => open(e.id)}><strong>{e.name}</strong><span>{e.date} · {e.place}</span></button></li>
        ))}
      </ul>
      <form className="box stack" onSubmit={create}>
        <h2>Nytt arrangemang</h2>
        <label>Typ<select name="kind">{pack.kinds.map((k: any) => <option key={k.id} value={k.id}>{k.name}</option>)}</select></label>
        <label>Namn<input name="name" required /></label>
        <label>Datum<input name="date" type="date" required /></label>
        <label>Plats<input name="place" /></label>
        <button className="btn primary">Skapa</button>
      </form>
    </>
  );
}

function EventView({ ev }: { ev: any }) {
  const store = useStore();
  const checks = Object.fromEntries((store.list(`events/${ev.id}/checks`) as any[]).map(({ id, ...c }) => [id, c]));
  const r = readiness(pack, ev, checks, today());
  const tasks = allTasks(pack, ev);
  const toggle = (t: any) => {
    const done = taskStatus(checks[t.id]) !== "done";
    store.put(`events/${ev.id}/checks/${t.id}`, { done, na: false, by: "Jag", role: t.role, at: Date.now() });
  };
  return (
    <>
      <section className="hero"><h2>Beredskap</h2><p className="big">{r.pct} %</p><p>{r.done} av {r.total} uppgifter klara · {r.overdue.length} försenade</p></section>
      {PHASES.map((p: any) => (
        <section key={p.id}>
          <h2>{p.name}</h2>
          <ul className="tasks">
            {tasks.filter((t: any) => t.ph === p.id).map((t: any) => {
              const st = taskStatus(checks[t.id]);
              return (
                <li key={t.id} className={`task ${st}`}>
                  <div><strong>{t.due}</strong> · {pack.roles.find((x: any) => x.id === t.role)?.name}<p>{t.text}</p></div>
                  <button className={`btn ${st === "done" ? "on" : ""}`} onClick={() => toggle(t)}>{st === "done" ? "✓ Klar" : "Klar"}</button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
