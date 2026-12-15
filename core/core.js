// Sportneutral kärnlogik. Ingen DOM, inga sidoeffekter: allt här ska gå att testa med node:test.
// Paket (packs/*) levererar data; den här modulen tolkar den.

export const PHASES = [
  { id: "f", name: "Före" },
  { id: "u", name: "Under" },
  { id: "e", name: "Efter" },
];

export const DEFAULT_WORDS = {
  eventDay: "arrangemangsdagen",
  participants: "deltagare",
  event: "arrangemang",
};

export const DEFAULT_AAR_QUESTIONS = [
  { id: "expected", label: "Vad förväntade vi oss?" },
  { id: "happened", label: "Vad hände?" },
  { id: "good", label: "Vad gick bra (behåll)?" },
  { id: "improve", label: "Vad kan bli bättre?" },
];

const DAY = 86400000;

// ---------- Datum ----------

/** "2027-05-03" -> UTC-millisekunder vid midnatt. */
export function parseDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return NaN;
  return Date.UTC(+m[1], +m[2] - 1, +m[3]);
}

export function formatDate(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Förfallodatum: arrangemangsdagen + days (negativt = före). */
export function dueDate(eventDate, days) {
  const base = parseDate(eventDate);
  if (Number.isNaN(base)) return null;
  return formatDate(base + (Number(days) || 0) * DAY);
}

/** Hela dagar från today till eventDate (negativt om arrangemanget har varit). */
export function daysLeft(eventDate, today) {
  const a = parseDate(eventDate), b = parseDate(today);
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((a - b) / DAY);
}

// ---------- Ordval ----------

export function word(pack, key) {
  return (pack && pack.words && pack.words[key]) || DEFAULT_WORDS[key] || key;
}

// ---------- Roller ----------

function kindMatches(spec, kind) {
  if (spec == null || spec === "*") return true;
  if (Array.isArray(spec)) return spec.includes(kind);
  return spec === kind;
}

function safeWhen(fn, ev) {
  if (typeof fn !== "function") return true;
  try { return !!fn(ev); } catch { return false; }
}

/** Alla roller som hör till arrangemangets typ, med flagga om de föreslås utifrån parametrarna. */
export function rolesForKind(pack, ev) {
  return (pack.roles || [])
    .filter(r => kindMatches(r.kind, ev.kind))
    .map(r => ({ ...r, suggested: safeWhen(r.when, ev) }));
}

/** Föreslagna roller (förslag, inte krav). */
export function suggestedRoles(pack, ev) {
  return rolesForKind(pack, ev).filter(r => r.suggested);
}

/**
 * Aktiva roller: föreslagna roller som inte valts bort, plus roller som föreningen
 * uttryckligen lagt till (ev.addRoles) trots att de inte föreslogs.
 */
export function activeRoles(pack, ev) {
  const skip = new Set(ev.skipRoles || []);
  const add = new Set(ev.addRoles || []);
  return rolesForKind(pack, ev).filter(r => !skip.has(r.id) && (r.suggested || add.has(r.id)));
}

// ---------- Uppgifter ----------

export function taskId(roleId, index) {
  return `${roleId}-${index}`;
}

/** Gäller uppgiften för arrangemanget? */
export function taskApplies(task, ev) {
  if (!task || task.retired) return false;
  if (!kindMatches(task.kind, ev.kind)) return false;
  return safeWhen(task.if, ev);
}

/** Uppgifter för en roll, med stabila id och förfallodatum. Utgångna och ej gällande filtreras bort. */
export function tasksForRole(pack, ev, roleId) {
  const list = (pack.tasks && pack.tasks[roleId]) || [];
  const out = [];
  list.forEach((t, i) => {
    if (!taskApplies(t, ev)) return;
    out.push({
      ...t,
      id: taskId(roleId, i),
      role: roleId,
      due: dueDate(ev.date, t.days),
    });
  });
  return out;
}

/** Alla uppgifter för aktiva roller, sorterade på fas och förfallodatum. */
export function allTasks(pack, ev) {
  const order = { f: 0, u: 1, e: 2 };
  return activeRoles(pack, ev)
    .flatMap(r => tasksForRole(pack, ev, r.id))
    .sort((a, b) => (order[a.ph] - order[b.ph]) || ((a.days || 0) - (b.days || 0)));
}

export function taskStatus(check) {
  if (!check) return "open";
  if (check.na) return "na";
  if (check.done) return "done";
  return "open";
}

