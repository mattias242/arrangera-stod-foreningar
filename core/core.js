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

