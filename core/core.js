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

// ---------- Villkor ----------
// Villkor skrivs som data så att paket kan göras utan kod, t.ex.
//   { param: "level", not: "nar" }   { param: "starters", gte: 300 }   { kind: ["natt", "sprint"] }
//   { all: [...] }  { any: [...] }  { none: [...] }
// En funktion (ev => boolean) är tillåten för specialfall.

const PARAM_OPS = ["is", "not", "in", "gte", "gt", "lte", "lt"];
const RULE_KEYS = new Set(["param", "kind", "all", "any", "none", ...PARAM_OPS]);

/** Fel i ett villkor (tom lista = giltigt). */
export function ruleErrors(rule) {
  if (rule == null || typeof rule === "function") return [];
  if (typeof rule !== "object" || Array.isArray(rule)) return ["villkoret måste vara ett objekt"];
  const errs = [];
  for (const k of Object.keys(rule)) if (!RULE_KEYS.has(k)) errs.push(`okänt villkor: ${k}`);
  if (PARAM_OPS.some(op => op in rule) && !rule.param) errs.push("param saknas");
  for (const k of ["all", "any", "none"]) {
    if (k in rule) {
      if (!Array.isArray(rule[k])) errs.push(`${k} måste vara en lista`);
      else for (const r of rule[k]) errs.push(...ruleErrors(r));
    }
  }
  return errs;
}

/** Gäller villkoret för arrangemanget? Ogiltiga villkor gäller inte. */
export function evalRule(rule, ev) {
  if (rule == null) return true;
  if (typeof rule === "function") {
    try { return !!rule(ev); } catch { return false; }
  }
  if (ruleErrors(rule).length) return false;
  const checks = [];
  if ("kind" in rule) checks.push([].concat(rule.kind).includes(ev.kind));
  if ("param" in rule) {
    const v = (ev.params || {})[rule.param];
    const n = Number(v);
    if ("is" in rule) checks.push(v === rule.is);
    if ("not" in rule) checks.push(v !== rule.not);
    if ("in" in rule) checks.push([].concat(rule.in).includes(v));
    if ("gte" in rule) checks.push(n >= rule.gte);
    if ("gt" in rule) checks.push(n > rule.gt);
    if ("lte" in rule) checks.push(n <= rule.lte);
    if ("lt" in rule) checks.push(n < rule.lt);
  }
  if ("all" in rule) checks.push(rule.all.every(r => evalRule(r, ev)));
  if ("any" in rule) checks.push(rule.any.some(r => evalRule(r, ev)));
  if ("none" in rule) checks.push(!rule.none.some(r => evalRule(r, ev)));
  return checks.every(Boolean);
}

function safeWhen(rule, ev) {
  return evalRule(rule, ev);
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

// ---------- Beredskap ----------

function pct(done, total) {
  return total === 0 ? 100 : Math.round((done / total) * 100);
}

/**
 * Beredskapsöversikt. checks: { [taskId]: { done, na, … } }.
 * Uppgifter markerade "ej aktuell" räknas inte.
 */
export function readiness(pack, ev, checks, today) {
  checks = checks || {};
  const tasks = allTasks(pack, ev).filter(t => taskStatus(checks[t.id]) !== "na");
  const isDone = t => taskStatus(checks[t.id]) === "done";
  const sum = list => {
    const done = list.filter(isDone).length;
    return { total: list.length, done, pct: pct(done, list.length) };
  };
  const byPhase = {};
  for (const p of PHASES) byPhase[p.id] = sum(tasks.filter(t => t.ph === p.id));
  const byRole = {};
  for (const r of activeRoles(pack, ev)) byRole[r.id] = sum(tasks.filter(t => t.role === r.id));
  const horizon = dueDate(today, 14);
  const overdue = tasks.filter(t => !isDone(t) && t.due && t.due < today);
  const upcoming = tasks.filter(t => !isDone(t) && t.due && t.due >= today && t.due <= horizon);
  return {
    ...sum(tasks),
    byPhase,
    byRole,
    overdue,
    upcoming,
    daysLeft: daysLeft(ev.date, today),
  };
}

// ---------- Personer och meddelanden ----------

/** Personer (people-dokument) som ska nås av ett meddelande. */
export function recipients(msg, people) {
  const list = Object.entries(people || {}).map(([key, p]) => ({ key, ...p }));
  if (msg.to === "all") return list.filter(p => p.key !== msg.fromKey);
  return list.filter(p => (p.roles || []).includes(msg.to));
}

/** Når meddelandet den här personen? */
export function isForMe(msg, me) {
  if (!me) return false;
  if (msg.fromKey === me.key) return false;
  return msg.to === "all" || (me.roles || []).includes(msg.to);
}

/** Notisen för ett meddelande: rubrik, text och vart ett tryck leder. Används av servern vid utskick. */
export function notificationFor(msg, ev = {}) {
  const kind = msg.urgent ? "Brådskande" : msg.ask ? "Ja/Nej-fråga" : ev.name ? "" : "Nytt meddelande";
  const title = [kind, ev.name].filter(Boolean).join(" – ");
  const text = `${msg.fromName ? `${msg.fromName}: ` : ""}${msg.text || ""}`;
  return {
    title,
    body: text.length > 200 ? `${text.slice(0, 199)}…` : text,
    url: `/ui/#/e/${ev.id}/meddelanden`,
    tag: msg.id,
    urgent: !!msg.urgent,
  };
}

/**
 * Vad funktionären kan göra med notiser på sin enhet:
 * ingen-server | stods-inte | installera (iPhone/iPad i Safari) | nekad | kan-slas-pa
 */
export function pushState({ serverKey, isIOS, standalone, serviceWorker, pushManager, permission }) {
  if (!serverKey) return "ingen-server";
  if (isIOS && !standalone) return "installera";
  if (!serviceWorker || !pushManager) return "stods-inte";
  if (permission === "denied") return "nekad";
  return "kan-slas-pa";
}

export function unreadCount(msgs, me, lastRead) {
  return (msgs || []).filter(m => isForMe(m, me) && (m.at || 0) > (lastRead || 0)).length;
}

/**
 * Räkna svar på en Ja/Nej-fråga. Om frågan är stängd gäller det frysta resultatet,
 * så att funktionärer som tillkommit efteråt inte ändrar utfallet.
 */
export function tallyAnswers(msg, answers, people) {
  if (msg.closed && typeof msg.closed === "object") return { ...msg.closed, done: true, frozen: true };
  const expected = recipients(msg, people);
  const keys = new Set(expected.map(p => p.key));
  const mine = (answers || []).filter(a => a.msg === msg.id && keys.has(a.key));
  const latest = new Map();
  for (const a of mine) {
    const prev = latest.get(a.key);
    if (!prev || (a.at || 0) >= (prev.at || 0)) latest.set(a.key, a);
  }
  const vals = [...latest.values()];
  const ja = vals.filter(a => a.answer === "ja").length;
  const nej = vals.filter(a => a.answer === "nej").length;
  const total = expected.length;
  const missing = expected.filter(p => !latest.has(p.key)).map(p => p.name);
  return { ja, nej, total, missing, done: total > 0 && ja + nej === total, frozen: false };
}

/** Värde att spara i msg.closed när alla har svarat. */
export function freezeResult(tally, at) {
  return { ja: tally.ja, nej: tally.nej, total: tally.total, at };
}

// ---------- AAR ----------

export function summarizeAar(aars) {
  const list = Object.values(aars || {}).filter(a => a && a.rating);
  const dist = [0, 0, 0, 0, 0];
  for (const a of list) {
    const r = Math.min(5, Math.max(1, Math.round(Number(a.rating))));
    dist[r - 1]++;
  }
  const n = list.length;
  const avg = n ? Math.round((list.reduce((s, a) => s + Number(a.rating), 0) / n) * 10) / 10 : null;
  const pick = k => list.filter(a => (a[k] || "").trim()).map(a => ({ name: a.name, role: a.role, text: a[k].trim() }));
  return { n, avg, dist, keep: pick("good"), improve: pick("improve") };
}

// ---------- Föreningar ----------

export function normalizeName(s) {
  return String(s || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("sv");
}

/** Förslag på föreningar ur paketets lista och tidigare arrangemang. */
export function orgSuggestions(pack, pastEvents, input) {
  const seen = new Map();
  for (const o of pack.orgs || []) seen.set(normalizeName(o.name), { name: o.name, type: o.type || null });
  for (const e of pastEvents || []) {
    if (!e.org || e.pack !== pack.id) continue;
    const k = normalizeName(e.org);
    if (!seen.has(k)) seen.set(k, { name: e.org.trim(), type: e.orgType || null });
  }
  const q = normalizeName(input);
  const all = [...seen.values()];
  if (!q) return all;
  return all.filter(o => normalizeName(o.name).includes(q))
    .sort((a, b) => normalizeName(a.name).indexOf(q) - normalizeName(b.name).indexOf(q));
}

/** Rätta stavning och sätt typ om namnet finns. Fritext tillåten. */
export function resolveOrg(pack, pastEvents, input) {
  const q = normalizeName(input);
  const hit = orgSuggestions(pack, pastEvents, "").find(o => normalizeName(o.name) === q);
  return hit ? { ...hit, known: true } : { name: String(input || "").trim(), type: null, known: false };
}

// ---------- Händelselogg ----------

export function logByReport(pack, log) {
  const kinds = new Map((pack.logKinds || []).map(k => [k.id, k]));
  const out = {};
  for (const item of log || []) {
    const k = kinds.get(item.kind);
    const rep = (k && k.rep) || "Övrigt";
    (out[rep] = out[rep] || []).push({ ...item, kindName: k ? k.name : item.kind });
  }
  return out;
}

// ---------- Dokument ----------

export function mdEscape(s) {
  return String(s == null ? "" : s).replace(/([\\`*_[\]#|<>])/g, "\\$1");
}

// ---------- Mallar ----------
// Mustache-liknande Markdown-mallar:
//   {{ev.name}}                 värde (escapas som Markdown)
//   {{#lista}}…{{/lista}}       upprepas för varje element, eller en gång om värdet är sant
//   {{^lista}}…{{/lista}}       visas om listan är tom eller värdet falskt
// Sökvägar delas på punkt; delarna får innehålla mellanslag och å, ä, ö.

function lookup(stack, path) {
  if (path === ".") return stack[stack.length - 1];
  const parts = path.split(".");
  for (let i = stack.length - 1; i >= 0; i--) {
    const scope = stack[i];
    if (scope != null && typeof scope === "object" && parts[0] in scope) {
      let v = scope;
      for (const p of parts) v = v == null ? undefined : v[p];
      return v;
    }
  }
  return undefined;
}

function parseTemplate(tpl) {
  // Sektionstaggar som står ensamma på en rad tar bort hela raden (som i Mustache).
  tpl = tpl.replace(/^[ \t]*(\{\{\s*[#^/][^}]*\}\})[ \t]*\r?\n/gm, "$1");
  const root = { children: [] };
  const stack = [root];
  const re = /\{\{\s*([#^/]?)\s*([^}]*?)\s*\}\}/g;
  let last = 0, m;
  while ((m = re.exec(tpl))) {
    const top = stack[stack.length - 1];
    if (m.index > last) top.children.push(tpl.slice(last, m.index));
    last = re.lastIndex;
    const [, sigil, name] = m;
    if (sigil === "#" || sigil === "^") {
      const node = { section: name, inverted: sigil === "^", children: [] };
      top.children.push(node);
      stack.push(node);
    } else if (sigil === "/") {
      if (stack.length > 1 && top.section === name) stack.pop();
      else throw new Error(`Mallfel: {{/${name}}} saknar början`);
    } else {
      top.children.push({ value: name });
    }
  }
  if (stack.length > 1) throw new Error(`Mallfel: {{#${stack[stack.length - 1].section}}} avslutas aldrig`);
  if (last < tpl.length) root.children.push(tpl.slice(last));
  return root.children;
}

function renderNodes(nodes, stack) {
  let out = "";
  for (const n of nodes) {
    if (typeof n === "string") out += n;
    else if ("value" in n) {
      const v = lookup(stack, n.value);
      out += v == null ? "" : mdEscape(v);
    } else {
      const v = lookup(stack, n.section);
      const empty = v == null || v === false || v === "" || v === 0 || (Array.isArray(v) && v.length === 0);
      if (n.inverted) { if (empty) out += renderNodes(n.children, stack); continue; }
      if (empty) continue;
      if (Array.isArray(v)) for (const item of v) out += renderNodes(n.children, [...stack, item]);
      else out += renderNodes(n.children, typeof v === "object" ? [...stack, v] : stack);
    }
  }
  return out;
}

export function renderTemplate(tpl, view) {
  return renderNodes(parseTemplate(String(tpl || "")), [view]);
}

/** Mottagare: text, lista med { when, text } (första som gäller) eller funktion. */
export function resolveTo(to, ev) {
  if (typeof to === "function") {
    try { return to(ev) || ""; } catch { return ""; }
  }
  if (Array.isArray(to)) {
    const hit = to.find(t => evalRule(t.when, ev));
    return hit ? hit.text : "";
  }
  return to || "";
}

/** Skalets standarddokument som alla paket får. */
export const SHELL_DOCUMENTS = [
  {
    id: "checklista",
    name: "Checklisterapport",
    to: () => "Föreningen",
    build: ctx => {
      const { ev, pack, checks } = ctx;
      const lines = [`# Checklisterapport: ${mdEscape(ev.name)}`, "",
        `${mdEscape(ev.org || "")}, ${ev.date}, ${mdEscape(ev.place || "")}`, ""];
      for (const r of activeRoles(pack, ev)) {
        const tasks = tasksForRole(pack, ev, r.id);
        if (!tasks.length) continue;
        lines.push(`## ${mdEscape(r.name)}`, "");
        for (const t of tasks) {
          const st = taskStatus(checks[t.id]);
          const box = st === "done" ? "[x]" : st === "na" ? "[-]" : "[ ]";
          const c = checks[t.id];
          const who = st === "done" && c.by ? ` (${mdEscape(c.by)})` : "";
          const note = c && c.note ? ` – ${mdEscape(c.note)}` : "";
          lines.push(`- ${box} ${t.due} ${mdEscape(t.text)}${t.req ? " **(regelkrav)**" : ""}${who}${note}`);
        }
        lines.push("");
      }
      return lines.join("\n");
    },
  },
  {
    id: "aar",
    name: "Lärdomar (AAR)",
    to: () => "Föreningen och nästa års arrangörer",
    build: ctx => {
      const s = summarizeAar(ctx.aar);
      const lines = [`# Lärdomar: ${mdEscape(ctx.ev.name)}`, ""];
      if (!s.n) return lines.concat(["Inga svar ännu."]).join("\n");
      lines.push(`Antal svar: ${s.n}. Snittbetyg: ${s.avg} av 5.`, "");
      lines.push("Fördelning: " + s.dist.map((n, i) => `${i + 1}: ${n}`).join(", "), "");
      lines.push("## Behåll", "", ...s.keep.map(k => `- ${mdEscape(k.text)} (${mdEscape(k.role || k.name)})`), "");
      lines.push("## Förbättra", "", ...s.improve.map(k => `- ${mdEscape(k.text)} (${mdEscape(k.role || k.name)})`));
      return lines.join("\n");
    },
  },
];

export function documentsFor(pack) {
  return [...SHELL_DOCUMENTS, ...(pack.documents || [])];
}

export function buildDocument(pack, docId, ctx) {
  const doc = documentsFor(pack).find(d => d.id === docId);
  if (!doc) throw new Error(`Okänt dokument: ${docId}`);
  const full = {
    checks: {}, log: [], aar: {}, people: {}, msgs: [],
    ...ctx,
    pack,
    roles: activeRoles(pack, ctx.ev),
    tasks: allTasks(pack, ctx.ev),
    logByReport: logByReport(pack, ctx.log),
    aarSummary: summarizeAar(ctx.aar),
    word: k => word(pack, k),
  };
  const to = resolveTo(doc.to, ctx.ev);
  if (typeof doc.build === "function") return { id: doc.id, name: doc.name, to, markdown: doc.build(full) };
  const view = {
    ev: ctx.ev, params: ctx.ev.params || {}, words: { ...DEFAULT_WORDS, ...(pack.words || {}) },
    log: full.logByReport, aar: full.aarSummary, roles: full.roles,
    people: Object.values(full.people || {}),
  };
  view.word = view.words;
  return { id: doc.id, name: doc.name, to, markdown: renderTemplate(doc.template, view) };
}

// ---------- Sökvägar i dokumentlagret ----------

const ID = "[A-Za-z0-9_-]{1,64}";
/** Mönstret för giltiga sökvägar. Samma mönster finns i docs/openapi.yaml, server/php och supabase/. */
export const PATH_PATTERN = `^(club|events/${ID}(/(checks|people|msgs|log|aar)/${ID}|/answers/${ID}-${ID})?)$`;
const PATH_RE = new RegExp(PATH_PATTERN);

/** Bara kända sökvägar accepteras, både i klienten och i servern. */
export function validPath(path) {
  return typeof path === "string" && path.length <= 200 && PATH_RE.test(path);
}

/** Sökvägar som bara klubbrummets administratör får ändra (X-Admin-Key). Alla i rummet kan läsa dem. */
export const ADMIN_PATHS = ["club"];
export function needsAdmin(path) {
  return ADMIN_PATHS.includes(path);
}

export function newId(rand = Math.random) {
  const abc = "abcdefghijklmnopqrstuvwxyz0123456789";
  let s = "";
  for (let i = 0; i < 12; i++) s += abc[Math.floor(rand() * abc.length)];
  return s;
}

// ---------- Paketvalidering ----------

/** Returnerar en lista med fel. Tom lista = giltigt paket. */
export function validatePack(pack) {
  const errs = [];
  if (!pack || typeof pack !== "object") return ["Paketet saknas"];
  if (!/^[a-z0-9-]+$/.test(pack.id || "")) errs.push("id saknas eller är ogiltigt");
  if (!pack.name) errs.push("name saknas");
  if (!Array.isArray(pack.kinds) || !pack.kinds.length) errs.push("kinds saknas");
  const kindIds = new Set((pack.kinds || []).map(k => k.id));
  const roleIds = new Set();
  for (const r of pack.roles || []) {
    if (!r.id || !/^[A-Za-z0-9_]+$/.test(r.id)) errs.push(`Roll med ogiltigt id: ${r.id}`);
    if (roleIds.has(r.id)) errs.push(`Dubbel roll: ${r.id}`);
    roleIds.add(r.id);
    if (!r.name) errs.push(`Roll ${r.id} saknar namn`);
    const ks = r.kind == null || r.kind === "*" ? [] : [].concat(r.kind);
    for (const k of ks) if (!kindIds.has(k)) errs.push(`Roll ${r.id} pekar på okänd typ ${k}`);
    for (const e of ruleErrors(r.when)) errs.push(`Roll ${r.id}: ${e}`);
  }
  for (const [roleId, list] of Object.entries(pack.tasks || {})) {
    if (!roleIds.has(roleId)) errs.push(`Uppgifter för okänd roll: ${roleId}`);
    (list || []).forEach((t, i) => {
      const id = taskId(roleId, i);
      if (!["f", "u", "e"].includes(t.ph)) errs.push(`${id}: ogiltig fas ${t.ph}`);
      if (typeof t.days !== "number") errs.push(`${id}: days måste vara ett tal`);
      if (!t.text) errs.push(`${id}: text saknas`);
      for (const e of ruleErrors(t.if)) errs.push(`${id}: ${e}`);
    });
  }
  const paramIds = new Set();
  for (const p of pack.params || []) {
    if (paramIds.has(p.id)) errs.push(`Dubbel parameter: ${p.id}`);
    paramIds.add(p.id);
    if (!["number", "select", "bool", "text"].includes(p.type)) errs.push(`Parameter ${p.id}: okänd typ ${p.type}`);
    if (p.type === "select" && !(p.options || []).length) errs.push(`Parameter ${p.id}: options saknas`);
  }
  const docIds = new Set(SHELL_DOCUMENTS.map(d => d.id));
  for (const d of pack.documents || []) {
    if (docIds.has(d.id)) errs.push(`Dubbelt dokument-id: ${d.id}`);
    docIds.add(d.id);
    if (typeof d.build !== "function" && typeof d.template !== "string") errs.push(`Dokument ${d.id}: template saknas`);
    if (typeof d.template === "string") {
      try { parseTemplate(d.template); } catch (e) { errs.push(`Dokument ${d.id}: ${e.message}`); }
    }
    if (Array.isArray(d.to)) for (const t of d.to) for (const e of ruleErrors(t.when)) errs.push(`Dokument ${d.id}: ${e}`);
  }
  return errs;
}

/** Standardvärden för parametrar när ett arrangemang skapas. */
export function defaultParams(pack) {
  const out = {};
  for (const p of pack.params || []) {
    if (p.default !== undefined) out[p.id] = p.default;
    else if (p.type === "bool") out[p.id] = false;
    else if (p.type === "select") out[p.id] = (p.options[0] && (p.options[0].id ?? p.options[0])) ?? "";
    else if (p.type === "number") out[p.id] = 0;
    else out[p.id] = "";
  }
  return out;
}

/**
 * Förifyllda värden för ett nytt arrangemang från klubbinfo (sökvägen "club").
 * club.params är klubbens standardval per paket: { <paket-id>: { <parameter>: värde } }.
 * Bara värden som paketet känner till används.
 */
export function clubDefaults(club, pack) {
  const c = club || {};
  const params = defaultParams(pack);
  const own = (c.params && c.params[pack.id]) || {};
  for (const p of pack.params || []) {
    if (!(p.id in own)) continue;
    const v = own[p.id];
    if (p.type === "select" && !(p.options || []).some(o => (o.id ?? o) === v)) continue;
    params[p.id] = coerceParams(pack, { ...params, [p.id]: v })[p.id];
  }
  return { org: c.name || "", orgType: c.type || null, place: c.home || "", params };
}

/** Normalisera värden från formulär enligt parametertyp. */
export function coerceParams(pack, raw) {
  const out = defaultParams(pack);
  for (const p of pack.params || []) {
    if (!(p.id in (raw || {}))) continue;
    const v = raw[p.id];
    if (p.type === "number") out[p.id] = Number(v) || 0;
    else if (p.type === "bool") out[p.id] = v === true || v === "true" || v === "on";
    else out[p.id] = String(v);
  }
  return out;
}
