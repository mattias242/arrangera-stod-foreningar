// Skalets gränssnitt: bara rendering och händelser. Logiken finns i core/.
import {
  PHASES, DEFAULT_AAR_QUESTIONS, word, daysLeft, rolesForKind, activeRoles, tasksForRole, allTasks,
  taskStatus, readiness, isForMe, unreadCount, tallyAnswers, freezeResult, summarizeAar, orgSuggestions,
  resolveOrg, resolveTo, documentsFor, buildDocument, coerceParams, defaultParams, newId, pushState, clubDefaults,
} from "../core/core.js";
import { createStore, localStorageBackend, keyFromUrl, newRoomKey, inviteLink, homeScreenUrl, adminLink } from "../store/store.js";
import { httpTransport, supabaseTransport, supabaseRestClient } from "../store/transports.js";
import config from "./config.js";
import { PACKS, getPack } from "../packs/index.js";
import { h, s as svg, icon, clear, todayIso, timeStr, copyText, download } from "./dom.js";
import { resolveTheme, themeVars, mergeComponents } from "../core/theme.js";
import * as shellParts from "./components.js";

const LS = window.localStorage;
const app = document.getElementById("app");

// ---------- Tema och utbytbara delar (ui/config.js) ----------

const { theme, errors: themeErrors } = resolveTheme(config.theme);
if (themeErrors.length) console.warn("Fel i temat i ui/config.js, standardvärden används:\n" + themeErrors.join("\n"));
const darkMode = typeof CSS !== "undefined" && CSS.supports("color", "light-dark(#000, #fff)");
for (const [k, v] of Object.entries(themeVars(theme, { darkMode }))) document.documentElement.style.setProperty(k, v);
document.documentElement.style.colorScheme = darkMode ? "light dark" : "light";
document.title = theme.name === "Arrangera" ? document.title : `${theme.name} – arrangemang`;
const parts = mergeComponents({ ...shellParts }, config.components);
const P = extra => ({ h, s: svg, icon, theme, parts, ...extra });

// ---------- Klubbrum och identitet ----------

const fromUrl = keyFromUrl(location.href);
if (fromUrl.key) {
  LS.setItem("arrangera.key", fromUrl.key);
  // Hemskärmsappen på iPhone har egen lagring: ta över funktionärens nyckel från adressen.
  if (fromUrl.me && !LS.getItem("arrangera.me")) LS.setItem("arrangera.me", fromUrl.me);
}
let roomKey = LS.getItem("arrangera.key");
if (fromUrl.admin && roomKey) LS.setItem(adminSlot(roomKey), fromUrl.admin);
if (fromUrl.key || fromUrl.admin) history.replaceState(null, "", fromUrl.cleanUrl);
let transport = null;
// Adminstatus för klubbrummet: null = okänd, annars { claimed, admin } från servern.
let adminState = null;
let store = makeStore();

function adminSlot(key) { return `arrangera.admin.${key.slice(0, 8)}`; }
function adminKey() { return roomKey ? LS.getItem(adminSlot(roomKey)) : null; }
/** Får den här enheten ändra klubbinfo? Utan klubbrum ja; annars bara med adminlänken. */
function canEditClub() { return !roomKey || !!(adminState && adminState.admin); }

async function refreshAdmin() {
  if (!transport) return;
  try {
    // Med adminnyckel i ett rum utan administratör: gör anspråk (först till kvarn).
    adminState = await transport.adminStatus();
    if (!adminState.claimed && adminKey()) { await transport.claimAdmin(); adminState = { claimed: true, admin: true }; }
  } catch (e) {
    if (e.status === 403) adminState = { claimed: true, admin: false };
  }
}

function makeStore() {
  const s = createStore({
    backend: localStorageBackend(LS, roomKey ? `arrangera.room.${roomKey.slice(0, 8)}` : "arrangera.local"),
    transport: (transport = roomKey ? makeTransport(roomKey) : null),
  });
  s.subscribe(() => scheduleRender());
  return s;
}

// Utan egen adress ligger API:t en nivå upp från ui/, så att appen även fungerar i en undermapp.
function apiBase() { return config.api || new URL("..", location.href).href.replace(/\/$/, ""); }

function makeTransport(key) {
  if (config.supabase) return supabaseTransport({ client: supabaseRestClient(config.supabase), key, adminKey });
  return httpTransport({ key, adminKey, base: apiBase(), fetch: (url, init) => fetch(url, init) });
}

function myKey() {
  let k = LS.getItem("arrangera.me");
  if (!k) { k = newId(); LS.setItem("arrangera.me", k); }
  return k;
}
const ME = myKey();

function me(evId) {
  const p = store.get(`events/${evId}/people/${ME}`) || {};
  return { key: ME, name: p.name || LS.getItem("arrangera.name") || "", roles: p.roles || [] };
}

// ---------- Synk ----------

let syncState = { ok: null, at: 0 };
let syncTimer = null;
async function sync() {
  if (!roomKey) return;
  const hadAdmin = adminState;
  if (!adminState) await refreshAdmin();
  const r = await store.sync();
  const statusChanged = syncState.ok !== r.ok;
  syncState = { ok: r.ok, at: Date.now() };
  const onHome = route().length === 0;
  if ((r.changed && r.changed.length) || statusChanged || onHome || hadAdmin !== adminState) scheduleRender();
}
function syncSoon() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(sync, 300);
}
setInterval(sync, 15000);
window.addEventListener("online", sync);

// ---------- Webbnotiser (se docs/NOTISER.md) ----------

const push = { key: undefined, on: false, busy: false, error: "" };
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const standalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
  navigator.serviceWorker.addEventListener("message", e => {
    if (e.data && e.data.type === "open" && typeof e.data.url === "string" && e.data.url.startsWith(location.origin)) location.href = e.data.url;
  });
}

function pushApi(method, body) {
  return fetch(`${apiBase()}/api/push`, { method, headers: { "content-type": "application/json", "x-room-key": roomKey }, body: JSON.stringify(body) });
}

async function loadPush() {
  push.key = null;
  if (roomKey && !config.supabase) {
    try {
      const r = await fetch(`${apiBase()}/api/push/key`);
      push.key = r.ok ? (await r.json()).publicKey || null : null;
    } catch { push.key = null; }
  }
  if (push.key && "serviceWorker" in navigator && "PushManager" in window) {
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      push.on = !!sub;
      // Skicka prenumerationen igen vid varje start, så att servern alltid har den aktuella.
      if (sub) pushApi("PUT", { person: ME, subscription: sub.toJSON() }).catch(() => {});
    } catch { push.on = false; }
  }
  scheduleRender();
}

function urlKey(b64) {
  const s = b64.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(s + "=".repeat((4 - (s.length % 4)) % 4)), c => c.charCodeAt(0));
}

async function setPush(on) {
  push.busy = true; push.error = ""; scheduleRender();
  try {
    if (on) {
      if (await Notification.requestPermission() !== "granted") throw Object.assign(new Error("Du behöver tillåta notiser för att få dem."), { own: true });
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlKey(push.key) });
      const r = await pushApi("PUT", { person: ME, subscription: sub.toJSON() });
      if (!r.ok) throw Object.assign(new Error("Servern tog inte emot notisvalet. Försök igen."), { own: true });
      push.on = true;
    } else {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await pushApi("DELETE", { endpoint: sub.endpoint }).catch(() => {});
        await sub.unsubscribe();
      }
      push.on = false;
    }
  } catch (e) {
    push.error = e.own ? e.message : "Det gick inte att ändra notiserna i den här webbläsaren. Prova igen, eller använd Chrome på Android och hemskärmsappen på iPhone.";
  }
  push.busy = false;
  scheduleRender();
}

/** Rutan för notiser på den här enheten (i Meddelanden). */
function pushBox(m) {
  if (push.key === undefined) return null;
  const state = pushState({
    serverKey: push.key, isIOS, standalone: standalone(),
    serviceWorker: "serviceWorker" in navigator, pushManager: "PushManager" in window,
    permission: window.Notification ? Notification.permission : "default",
  });
  if (state === "ingen-server") return null;
  const box = (...children) => h("section", { class: "box stack" }, h("h2", {}, "Notiser i telefonen"), ...children);
  if (state === "installera") {
    // Adressen som läggs till på hemskärmen bär med sig klubbrummet och vem du är.
    if (roomKey) history.replaceState(null, "", homeScreenUrl(location.href, roomKey, ME));
    return box(
      h("p", {}, "På iPhone och iPad kommer notiser bara till appen på hemskärmen:"),
      h("ol", {},
        h("li", {}, "Tryck på Dela-knappen (fyrkanten med en pil uppåt) i Safari."),
        h("li", {}, "Välj ", h("strong", {}, "Lägg till på hemskärmen"), "."),
        h("li", {}, "Öppna Arrangera från hemskärmen och slå på notiserna här.")),
      h("p", { class: "muted" }, "Kräver iOS 16.4 eller senare. Dela inte adressen som står i Safari just nu, den gäller bara dig. Använd inbjudningslänken för att bjuda in andra."));
  }
  if (state === "stods-inte") return box(h("p", {}, "Den här webbläsaren kan inte ta emot notiser. På Android fungerar Chrome, Firefox och Samsung Internet."));
  if (state === "nekad") return box(h("p", {}, "Notiser är avstängda för appen. Slå på dem i telefonens inställningar om du vill få dem."));
  if (!m.name) return box(h("p", {}, "Skriv ditt namn och välj dina roller under ", h("a", { href: location.hash.replace(/[^/]*$/, "roller") }, "Roller"), " först, så vet appen vilka meddelanden som är till dig."));
  return box(
    h("p", {}, push.on ? "Notiser är på. Du får en notis när ett meddelande når dig, även när appen är stängd." : "Få en notis i telefonen när ett meddelande når dig, även när appen är stängd."),
    push.error ? h("p", { class: "notice" }, push.error) : null,
    h("button", { class: `btn${push.on ? "" : " primary"}`, disabled: push.busy, onclick: () => setPush(!push.on) },
      push.busy ? "Vänta …" : push.on ? "Stäng av notiser" : "Slå på notiser"));
}

function save(path, data) {
  store.put(path, data);
  syncSoon();
}
function remove(path) {
  store.del(path);
  syncSoon();
}

// ---------- Rendering ----------

let renderQueued = false;
let pendingRender = false;
// Ett formulär som funktionären har börjat fylla i får aldrig ritas om av synk i bakgrunden.
let dirty = false;
app.addEventListener("input", e => { if (e.target.closest("form")) dirty = true; });
app.addEventListener("submit", () => setTimeout(() => { dirty = false; scheduleRender(); }), true);

function typing() {
  const a = document.activeElement;
  return a && app.contains(a) && ["INPUT", "TEXTAREA", "SELECT"].includes(a.tagName) && a.type !== "checkbox" && a.type !== "radio";
}

function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => {
    renderQueued = false;
    if (dirty || typing()) { pendingRender = true; return; }
    render();
  });
}
// Rita om det som väntar när ingen längre skriver (aldrig mitt i ett klick).
setInterval(() => { if (pendingRender) scheduleRender(); }, 2000);
window.addEventListener("hashchange", () => { window.scrollTo(0, 0); render(); });

function route() {
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  return parts;
}

function render() {
  const [a, id, tab] = route();
  dirty = false;
  pendingRender = false;
  clear(app);
  document.body.classList.remove("has-tabs");
  if (a === "ny") return app.append(...viewNew());
  if (a === "klubb") return app.append(...viewClub());
  if (a === "e" && id) {
    const ev = store.get(`events/${id}`);
    const pack = ev && getPack(ev.pack);
    if (!ev || !pack) return app.append(header("Hittades inte", "#/"), main(h("p", {}, "Arrangemanget hittades inte. "), h("a", { href: "#/" }, "Till start")));
    return app.append(...viewEvent(id, { ...ev, id }, pack, tab || "oversikt"));
  }
  app.append(...viewHome());
}

function header(title, back, extra = {}) {
  return parts.header(P({ title, back, ...extra }));
}

function main(...children) {
  return h("main", { class: "wrap" }, ...children);
}

function syncStatus() {
  if (!roomKey) return "Sparas bara på den här enheten";
  return syncState.ok == null ? "Synkar …" : syncState.ok ? `Synkat ${timeStr(syncState.at)}` : "Ingen kontakt, ändringar skickas när nätet finns";
}

// ---------- Start ----------

function viewHome() {
  const events = store.list("events").sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return [header("Arrangemang", null, { status: syncStatus() }), main(h("div", { class: "stack" },
    h("p", { class: "lead" }, "Checklistor, beredskap och meddelanden för föreningens arrangemang. Före, under och efter."),
    roomCard(),
    clubCard(),
    h("section", {},
      h("h2", {}, "Arrangemang"),
      events.length
        ? h("ul", { class: "cards" }, events.map(e => {
          const pack = getPack(e.pack);
          const left = daysLeft(e.date, todayIso());
          return h("li", {}, h("a", { class: "card", href: `#/e/${e.id}` },
            h("strong", {}, e.name || "Namnlöst"),
            h("span", {}, `${e.date} · ${e.place || ""}`),
            h("span", { class: "muted" }, `${pack ? pack.name : e.pack} · ${left >= 0 ? `${left} dagar kvar` : "genomfört"}`)));
        }))
        : h("p", { class: "muted" }, "Inga arrangemang ännu."),
      h("a", { class: "btn primary", href: "#/ny" }, "Nytt arrangemang"))),
    parts.footer(P({})))];
}

function roomCard() {
  if (!roomKey) {
    return h("section", { class: "box" },
      h("h2", {}, "Klubbrum"),
      h("p", {}, "Just nu sparas allt bara på den här enheten. Skapa ett klubbrum för att dela med funktionärerna. Inga konton behövs: den som har länken är med."),
      h("button", { class: "btn primary", onclick: () => {
        roomKey = newRoomKey();
        LS.setItem("arrangera.key", roomKey);
        // Den som skapar klubbrummet blir administratör och får adminlänken.
        LS.setItem(adminSlot(roomKey), newRoomKey());
        adminState = null;
        const local = createStore({ backend: localStorageBackend(LS, "arrangera.local") });
        store = makeStore();
        // Flytta det som skapats lokalt in i klubbrummet.
        for (const ev of local.list("events")) copyEvent(local, ev.id);
        refreshAdmin().then(() => {
          if (local.get("club")) store.put("club", local.get("club"));
          sync();
        });
        loadPush();
        render();
      } }, "Skapa klubbrum"),
      h("p", { class: "muted" }, "Har du fått en länk? Öppna den, så kommer du med i klubbrummet."));
  }
  const link = inviteLink(location.href, roomKey);
  const status = syncState.ok == null ? "Synkar …" : syncState.ok ? `Synkat ${timeStr(syncState.at)}` : "Ingen kontakt, ändringar skickas när nätet finns";
  const pending = store.pending().length;
  return h("section", { class: "box" },
    h("h2", {}, "Klubbrum"),
    h("p", {}, "Dela länken bara med funktionärer. Den som har länken kan se och ändra allt i klubbrummet."),
    h("input", { class: "link", readOnly: true, value: link, onfocus: e => e.target.select() }),
    h("div", { class: "row" },
      h("button", { class: "btn", onclick: async e => { e.target.textContent = (await copyText(link)) ? "Kopierad" : "Markera och kopiera själv"; } }, "Kopiera länken"),
      h("button", { class: "btn", onclick: sync }, "Synka nu")),
    h("p", { class: "muted" }, status, pending ? ` · ${pending} ändringar väntar` : ""),
    adminBox());
}

function adminBox() {
  if (!adminState || !adminState.admin) return null;
  const link = adminLink(location.href, roomKey, adminKey());
  return h("details", { class: "admin" },
    h("summary", {}, "Adminlänk (du är administratör)"),
    h("p", {}, "Med adminlänken kan man ändra klubbinfo. Spara den på ett säkert ställe och dela den bara med den som ska vara administratör, till exempel en ersättare."),
    h("input", { class: "link", readOnly: true, value: link, onfocus: e => e.target.select() }),
    h("button", { class: "btn", onclick: async e => { e.target.textContent = (await copyText(link)) ? "Kopierad" : "Markera och kopiera själv"; } }, "Kopiera adminlänken"));
}

function copyEvent(from, id) {
  for (const path of [`events/${id}`]) store.put(path, from.get(path));
  for (const c of ["checks", "people", "msgs", "answers", "log", "aar"]) {
    for (const d of from.list(`events/${id}/${c}`)) {
      const { id: did, ...data } = d;
      store.put(`events/${id}/${c}/${did}`, data);
    }
  }
}

// ---------- Klubbinfo ----------

function clubCard() {
  const c = store.get("club");
  return h("section", { class: "box" },
    h("h2", {}, "Klubben"),
    c && c.name
      ? h("p", {}, h("strong", {}, c.name), c.home ? ` · ${c.home}` : "")
      : h("p", { class: "muted" }, "Ange klubbens grundinfo en gång, så fylls nya arrangemang i automatiskt för alla i klubbrummet."),
    h("a", { class: "btn", href: "#/klubb" }, !canEditClub() ? "Visa klubbinfo" : c && c.name ? "Ändra klubbinfo" : "Ange klubbinfo"));
}

function viewClub() {
  if (!canEditClub()) return viewClubReadOnly();
  const c = store.get("club") || {};
  const form = h("form", { class: "stack" });
  const orgTypes = [...new Map(PACKS.flatMap(p => p.orgTypes || []).map(t => [t.id, t])).values()];
  const choosable = PACKS.map(p => ({ pack: p, params: (p.params || []).filter(x => x.type === "select") })).filter(x => x.params.length);
  form.append(
    h("p", { class: "muted" }, "Gäller alla som är med i klubbrummet. Uppgifterna fyller i nya arrangemang och kan ändras där."),
    field("Klubbens namn", h("input", { name: "name", value: c.name || "", autocomplete: "organization" })),
    orgTypes.length ? field("Typ av förening", h("select", { name: "type" },
      h("option", { value: "" }, "Välj"),
      orgTypes.map(t => h("option", { value: t.id, selected: c.type === t.id }, t.name)))) : null,
    field("Hemort", h("input", { name: "home", value: c.home || "" })),
    field("Webbplats", h("input", { name: "web", type: "url", inputmode: "url", value: c.web || "" })),
    field("Kontakt för arrangemang (e-post eller telefon)", h("input", { name: "contact", value: c.contact || "" })),
    ...choosable.map(({ pack, params }) => {
      const d = clubDefaults(c, pack).params;
      return h("fieldset", { class: "stack" }, h("legend", {}, `Standardval för ${pack.name.toLowerCase()}`),
        ...params.map(p => {
          const el = paramField(p, d[p.id]);
          el.querySelector("select").name = `${pack.id}.${p.id}`;
          return el;
        }));
    }),
    h("button", { class: "btn primary", type: "submit" }, "Spara"),
  );
  form.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(form);
    const params = {};
    for (const { pack, params: ps } of choosable) {
      params[pack.id] = {};
      for (const p of ps) params[pack.id][p.id] = fd.get(`${pack.id}.${p.id}`);
    }
    const text = k => String(fd.get(k) || "").trim();
    save("club", { name: text("name"), type: fd.get("type") || null, home: text("home"), web: text("web"), contact: text("contact"), params, at: Date.now() });
    location.hash = "#/";
  });
  return [header("Klubbinfo", "#/"), main(form)];
}

function viewClubReadOnly() {
  const c = store.get("club") || {};
  const orgTypes = new Map(PACKS.flatMap(p => p.orgTypes || []).map(t => [t.id, t.name]));
  const row = (k, v) => v ? [h("dt", {}, k), h("dd", {}, v)] : [];
  const packRows = PACKS.flatMap(pack => (pack.params || []).filter(p => p.type === "select").map(p => {
    const v = clubDefaults(c, pack).params[p.id];
    const opt = (p.options || []).find(o => (o.id ?? o) === v);
    return row(p.label, opt ? opt.name ?? opt : v);
  })).flat();
  const claimable = adminState && !adminState.claimed;
  return [header("Klubbinfo", "#/"), main(
    c.name ? h("dl", { class: "facts" }, ...row("Klubb", c.name), ...row("Typ", orgTypes.get(c.type)), ...row("Hemort", c.home),
      ...row("Webbplats", c.web), ...row("Kontakt", c.contact), ...packRows)
      : h("p", { class: "muted" }, "Ingen klubbinfo är angiven ännu."),
    h("p", { class: "muted" }, "Bara klubbens administratör kan ändra klubbinfo. Be den som skapade klubbrummet om adminlänken."),
    claimable ? h("button", { class: "btn", onclick: async () => {
      LS.setItem(adminSlot(roomKey), newRoomKey());
      await refreshAdmin();
      render();
    } }, "Bli administratör") : null,
    claimable ? h("p", { class: "muted" }, "Klubbrummet har ingen administratör ännu. Den som klickar först blir det och får adminlänken.") : null,
  )];
}

// ---------- Nytt arrangemang ----------

function viewNew() {
  let pack = PACKS[0];
  const pastEvents = store.list("events");
  const form = h("form", { class: "stack" });
  const paramsBox = h("div", { class: "stack" });
  const kindSel = h("select", { name: "kind", required: true });
  const orgList = h("datalist", { id: "orgs" });

  const orgInput = h("input", { name: "org", list: "orgs", autocomplete: "off" });
  const placeInput = h("input", { name: "place" });

  function fill() {
    const d = clubDefaults(store.get("club"), pack);
    clear(kindSel).append(...pack.kinds.map(k => h("option", { value: k.id }, k.name)));
    clear(orgList).append(...orgSuggestions(pack, pastEvents, "").map(o => h("option", { value: o.name })));
    clear(paramsBox).append(...(pack.params || []).map(p => paramField(p, d.params[p.id])));
    if (!orgInput.value) orgInput.value = d.org;
    if (!placeInput.value) placeInput.value = d.place;
  }

  form.append(
    PACKS.length > 1 ? field("Typ av förening eller idrott", h("select", { name: "pack", onchange: e => { pack = getPack(e.target.value); fill(); } },
      PACKS.map(p => h("option", { value: p.id }, p.name)))) : null,
    field("Typ av arrangemang", kindSel),
    field("Namn", h("input", { name: "name", required: true, autocomplete: "off" })),
    field("Datum", h("input", { name: "date", type: "date", required: true })),
    field("Plats", placeInput),
    field("Arrangerande förening", orgInput),
    orgList,
    paramsBox,
    h("button", { class: "btn primary", type: "submit" }, "Skapa"),
  );
  form.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(form);
    const raw = {};
    for (const p of pack.params || []) raw[p.id] = p.type === "bool" ? fd.get(p.id) === "on" : fd.get(p.id);
    const org = resolveOrg(pack, pastEvents, fd.get("org"));
    const id = newId();
    save(`events/${id}`, {
      name: String(fd.get("name")).trim(), pack: pack.id, kind: fd.get("kind"), date: fd.get("date"),
      place: String(fd.get("place") || "").trim(), org: org.name, orgType: org.type,
      params: coerceParams(pack, raw), skipRoles: [], addRoles: [], created: Date.now(),
    });
    location.hash = `#/e/${id}/roller`;
  });
  fill();
  return [header("Nytt arrangemang", "#/"), main(form)];
}

function field(label, input) {
  return h("label", { class: "field" }, h("span", {}, label), input);
}

function paramField(p, value) {
  if (p.type === "bool") {
    return h("label", { class: "check" }, h("input", { type: "checkbox", name: p.id, checked: !!value }), h("span", {}, p.label));
  }
  if (p.type === "select") {
    return field(p.label, h("select", { name: p.id }, p.options.map(o => {
      const id = o.id ?? o, name = o.name ?? o;
      return h("option", { value: id, selected: id === value }, name);
    })));
  }
  return field(p.label, h("input", { name: p.id, type: p.type === "number" ? "number" : "text", inputmode: p.type === "number" ? "numeric" : null, value: value ?? "" }));
}

// ---------- Arrangemang ----------

function eventData(id) {
  const people = Object.fromEntries(store.list(`events/${id}/people`).map(({ id: k, ...p }) => [k, p]));
  const checks = Object.fromEntries(store.list(`events/${id}/checks`).map(({ id: k, ...c }) => [k, c]));
  const msgs = store.list(`events/${id}/msgs`).sort((a, b) => (b.at || 0) - (a.at || 0));
  const answers = store.list(`events/${id}/answers`);
  const log = store.list(`events/${id}/log`).sort((a, b) => (b.at || 0) - (a.at || 0));
  const aar = Object.fromEntries(store.list(`events/${id}/aar`).map(({ id: k, ...a }) => [k, a]));
  return { people, checks, msgs, answers, log, aar };
}

// Flikar. De fyra första plus "Mer" ryms i mobilens bottenmeny; på datorn visas alla.
const ICONS = {
  oversikt: ["M12 3a9 9 0 1 0 9 9", "M12 12l5-5", "M21 3v6h-6"],
  lista: ["M9 6h11M9 12h11M9 18h11", "M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"],
  meddelanden: ["M4 5h16v11H9l-5 4z"],
  roller: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 21c0-4 3.6-6 8-6s8 2 8 6"],
  logg: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 7v5l3 2"],
  dokument: ["M6 3h9l4 4v14H6z", "M14 3v5h5M9 13h7M9 17h7"],
  aar: ["M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"],
  folk: ["M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z", "M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5", "M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.8c2.4.6 4 2.3 4 5.2"],
  mer: ["M5 12h.01M12 12h.01M19 12h.01"],
};
const TABS = [
  ["oversikt", "Översikt", true], ["lista", "Checklista", true], ["meddelanden", "Meddelanden", true], ["roller", "Roller", true],
  ["logg", "Logg"], ["dokument", "Dokument"], ["aar", "Efteråt (AAR)"], ["folk", "Funktionärer"],
];

function viewEvent(id, ev, pack, tab) {
  const data = eventData(id);
  const m = me(id);
  const lastRead = Number(LS.getItem(`arrangera.read.${id}`) || 0);
  const unread = unreadCount(data.msgs, m, lastRead);
  const left = daysLeft(ev.date, todayIso());
  const roleName = rid => (pack.roles.find(r => r.id === rid) || {}).name || rid;
  const ctx = { id, ev, pack, data, me: m, roleName, left };

  const views = {
    oversikt: viewOverview, lista: viewChecklist, meddelanden: viewMessages, roller: viewRoles,
    logg: viewLog, dokument: viewDocuments, aar: viewAar, folk: viewPeople, mer: viewMore,
  };
  if (!views[tab]) tab = "oversikt";
  const secondary = !TABS.some(([t, , primary]) => primary && t === tab) && tab !== "mer";
  const when = left > 0 ? `${left} dagar kvar till ${word(pack, "eventDay")}` : left === 0 ? `Idag är ${word(pack, "eventDay")}` : "Genomfört";
  document.body.classList.add("has-tabs");
  const link = (t, label, cls) => h("a", { href: `#/e/${id}/${t}`, class: cls, "aria-current": t === tab || (t === "mer" && secondary && cls === "more") ? "page" : null },
    icon(...ICONS[t]), h("span", {}, label), t === "meddelanden" && unread ? h("span", { class: "badge" }, String(unread)) : null);
  return [
    header(ev.name, "#/", {
      meta: [ev.date, ev.place, ev.org, when].filter(Boolean).join(" · "),
      who: { href: `#/e/${id}/roller`, label: m.name || "Vem är du?" },
      status: syncStatus(),
    }),
    h("nav", { class: "tabs", "aria-label": "Meny för arrangemanget" },
      TABS.map(([t, label, primary]) => link(t, label, primary ? null : "sec")), link("mer", "Mer", "more")),
    main(h("div", { class: "stack" },
      !m.name ? h("p", { class: "notice" }, "Börja med att skriva ditt namn och välja dina roller under ", h("a", { href: `#/e/${id}/roller` }, "Roller"), ".") : null,
      views[tab](ctx))),
  ];
}

function viewMore({ id }) {
  return h("section", {}, h("h2", {}, "Mer"),
    h("ul", { class: "cards" }, TABS.filter(([, , primary]) => !primary).map(([t, label]) =>
      h("li", {}, h("a", { class: "card", href: `#/e/${id}/${t}` }, h("strong", {}, label))))));
}

function bar(label, r) {
  return h("div", { class: "bar" },
    h("span", {}, label, h("span", { class: "muted" }, ` ${r.done}/${r.total}`)),
    h("progress", { max: 100, value: r.pct, "aria-label": label }),
    h("b", {}, `${r.pct} %`));
}

function viewOverview({ id, ev, pack, data, roleName, left }) {
  const r = readiness(pack, ev, data.checks, todayIso());
  const taskLine = t => h("li", {}, h("strong", {}, t.due), " ", roleName(t.role), ": ", t.text);
  return h("div", { class: "stack" },
    parts.hero(P({ readiness: r, ev, pack, left, eventDay: word(pack, "eventDay") })),
    h("div", { class: "phases" }, PHASES.map(p => h("div", { class: "box" }, h("b", {}, `${r.byPhase[p.id].pct} %`), h("span", {}, p.name)))),
    r.overdue.length ? h("section", { class: "box warn" }, h("h2", {}, `Försenat (${r.overdue.length})`), h("ul", {}, r.overdue.map(taskLine))) : null,
    h("section", { class: "box" }, h("h2", {}, "Närmaste 14 dagarna"),
      r.upcoming.length ? h("ul", {}, r.upcoming.map(taskLine)) : h("p", { class: "muted" }, "Inget förfaller.")),
    h("section", { class: "box" }, h("h2", {}, "Per roll"),
      activeRoles(pack, ev).map(role => h("a", { class: "plain", href: `#/e/${id}/lista`, onclick: () => LS.setItem(`arrangera.filter.${id}`, role.id) },
        bar(role.name, r.byRole[role.id])))));
}

function viewChecklist({ id, ev, pack, data, me: m, roleName }) {
  const active = activeRoles(pack, ev);
  let filter = LS.getItem(`arrangera.filter.${id}`) || (m.roles.length ? "mine" : "all");
  const pick = h("select", { onchange: e => { LS.setItem(`arrangera.filter.${id}`, e.target.value); render(); } },
    h("option", { value: "mine", selected: filter === "mine" }, "Mina roller"),
    h("option", { value: "all", selected: filter === "all" }, "Alla roller"),
    active.map(r => h("option", { value: r.id, selected: filter === r.id }, r.name)));
  const roleIds = filter === "mine" ? m.roles : filter === "all" ? active.map(r => r.id) : [filter];
  const tasks = allTasks(pack, ev).filter(t => roleIds.includes(t.role));

  const item = t => {
    const c = data.checks[t.id];
    const st = taskStatus(c);
    const set = patch => save(`events/${id}/checks/${t.id}`, { done: false, na: false, ...c, ...patch, by: m.name || "Okänd", role: t.role, at: Date.now() });
    return h("li", { class: `task ${st}` },
      h("div", { class: "task-main" },
        h("div", {}, h("strong", {}, t.due), filter !== "mine" && roleIds.length === 1 ? null : h("span", { class: "muted" }, ` · ${roleName(t.role)}`)),
        h("p", {}, t.text),
        h("div", { class: "tags" },
          t.req ? h("span", { class: "tag req" }, "Regelkrav") : null,
          t.assumption ? h("span", { class: "tag" }, "Förslag") : null,
          t.src ? h("a", { href: t.src, target: "_blank", rel: "noopener" }, `Källa: ${t.srcName || "länk"}`) : null),
        c && (c.done || c.na) ? h("p", { class: "muted" }, `${st === "na" ? "Ej aktuell" : "Klar"} · ${c.by || ""} · ${timeStr(c.at)}`) : null,
        c && c.note ? h("p", { class: "note" }, c.note) : null,
        h("details", {}, h("summary", {}, "Anteckning"),
          h("form", { class: "row", onsubmit: e => { e.preventDefault(); set({ note: new FormData(e.target).get("note").trim() }); } },
            h("input", { name: "note", value: (c && c.note) || "" }), h("button", { class: "btn" }, "Spara")))),
      h("div", { class: "task-actions" },
        h("button", { class: `btn ${st === "done" ? "on" : ""}`, onclick: () => set({ done: st !== "done", na: false }) }, st === "done" ? "✓ Klar" : "Klar"),
        h("button", { class: `btn small ${st === "na" ? "on" : ""}`, onclick: () => set({ na: st !== "na", done: false }) }, "Ej aktuell")));
  };

  return h("div", { class: "stack" },
    field("Visa", pick),
    filter === "mine" && !m.roles.length ? h("p", { class: "notice" }, "Du har inga roller ännu. Välj dem under ", h("a", { href: `#/e/${id}/roller` }, "Roller"), ".") : null,
    PHASES.map(p => {
      const list = tasks.filter(t => t.ph === p.id);
      return list.length ? h("section", {}, h("h2", {}, p.name), h("ul", { class: "tasks" }, list.map(item))) : null;
    }),
    h("button", { class: "btn", onclick: () => window.print() }, "Skriv ut"));
}

function viewRoles({ id, ev, pack, data, me: m }) {
  const all = rolesForKind(pack, ev);
  const active = new Set(activeRoles(pack, ev).map(r => r.id));
  const mine = new Set(m.roles);
  const savePerson = (patch) => {
    const name = patch.name ?? m.name;
    if (patch.name != null) LS.setItem("arrangera.name", patch.name);
    save(`events/${id}/people/${ME}`, { name, roles: [...mine], ...patch, at: Date.now() });
  };
  const toggleRole = (rid, on) => {
    const skip = new Set(ev.skipRoles || []), add = new Set(ev.addRoles || []);
    const role = all.find(r => r.id === rid);
    if (on) { skip.delete(rid); if (!role.suggested) add.add(rid); } else { skip.add(rid); add.delete(rid); }
    const { id: _, ...rest } = ev;
    save(`events/${id}`, { ...rest, skipRoles: [...skip], addRoles: [...add] });
  };

  return h("div", { class: "stack" },
    h("section", { class: "box" },
      h("h2", {}, "Jag"),
      h("form", { class: "stack", onsubmit: e => { e.preventDefault(); savePerson({ name: new FormData(e.target).get("name").trim() }); } },
        field("Ditt namn", h("input", { name: "name", value: m.name, required: true, autocomplete: "name" })),
        h("button", { class: "btn primary" }, "Spara namn")),
      h("h3", {}, "Mina roller"),
      h("p", { class: "muted" }, "Du kan ha flera roller. Du får meddelanden till alla dina roller."),
      h("div", { class: "stack" }, all.filter(r => active.has(r.id)).map(r =>
        h("label", { class: "check" }, h("input", { type: "checkbox", checked: mine.has(r.id), onchange: e => {
          if (e.target.checked) mine.add(r.id); else mine.delete(r.id);
          savePerson({});
        } }), h("span", {}, r.name))))),
    h("section", { class: "box" },
      h("h2", {}, "Roller i arrangemanget"),
      h("p", { class: "muted" }, "Förslagen bygger på typ och uppgifter om arrangemanget. De är förslag, inte krav. Bortvalda rollers uppgifter försvinner från listor och beredskap."),
      h("ul", { class: "roles" }, all.map(r => h("li", { class: active.has(r.id) ? "" : "off" },
        h("label", { class: "check" }, h("input", { type: "checkbox", checked: active.has(r.id), onchange: e => toggleRole(r.id, e.target.checked) }),
          h("span", {}, h("strong", {}, r.name), r.suggested ? h("span", { class: "tag" }, "Föreslagen") : h("span", { class: "tag muted" }, "Inte föreslagen"))),
        r.desc ? h("p", { class: "muted" }, r.desc) : null,
        h("p", { class: "muted" }, `${tasksForRole(pack, ev, r.id).length} uppgifter`))))));
}

function viewMessages({ id, ev, pack, data, me: m, roleName }) {
  LS.setItem(`arrangera.read.${id}`, String(Date.now()));
  const active = activeRoles(pack, ev);
  const text = h("textarea", { name: "text", rows: 3, required: true });
  const form = h("form", { class: "stack box", onsubmit: e => {
    e.preventDefault();
    if (!m.name) { alertBox(form, "Skriv ditt namn under Roller först."); return; }
    const fd = new FormData(form);
    const mid = newId();
    save(`events/${id}/msgs/${mid}`, {
      to: fd.get("to"), text: String(fd.get("text")).trim(), urgent: fd.get("urgent") === "on", ask: fd.get("ask") === "on",
      closed: null, fromName: m.name, fromRole: m.roles[0] || "", fromKey: ME, at: Date.now(),
    });
    form.reset();
  } },
  h("h2", {}, "Nytt meddelande"),
  field("Till", h("select", { name: "to" }, h("option", { value: "all" }, "Alla"), active.map(r => h("option", { value: r.id }, r.name)))),
  h("div", { class: "row wrap-items" }, (pack.quick || []).map(q => h("button", { type: "button", class: "btn small", onclick: () => { text.value = q; text.focus(); } }, q.trim()))),
  field("Meddelande", text),
  h("label", { class: "check" }, h("input", { type: "checkbox", name: "urgent" }), h("span", {}, "Brådskande")),
  h("label", { class: "check" }, h("input", { type: "checkbox", name: "ask" }), h("span", {}, "Ja/Nej-fråga")),
  h("button", { class: "btn primary" }, "Skicka"));

  const card = msg => {
    const t = msg.ask ? tallyAnswers(msg, data.answers, data.people) : null;
    if (t && t.done && !t.frozen) save(`events/${id}/msgs/${msg.id}`, { ...strip(msg), closed: freezeResult(t, Date.now()) });
    const forMe = isForMe(msg, m);
    const mine = data.answers.find(a => a.msg === msg.id && a.key === ME);
    return h("li", { class: `msg${msg.urgent ? " urgent" : ""}${msg.fromKey === ME ? " mine" : ""}` },
      h("div", { class: "muted" }, `${msg.fromName || "Okänd"}${msg.fromRole ? ` (${roleName(msg.fromRole)})` : ""} → ${msg.to === "all" ? "Alla" : roleName(msg.to)} · ${timeStr(msg.at)}`),
      msg.urgent ? h("strong", { class: "tag req" }, "Brådskande") : null,
      h("p", { class: "msg-text" }, msg.text),
      t ? h("div", { class: "stack" },
        h("p", {}, h("strong", {}, t.done ? "Klar: " : "Svar: "), `Ja ${t.ja}, Nej ${t.nej} av ${t.total}`,
          !t.done && t.missing && t.missing.length ? h("span", { class: "muted" }, ` · Väntar på: ${t.missing.join(", ")}`) : null),
        forMe && !t.done ? h("div", { class: "row" },
          ["ja", "nej"].map(ans => h("button", { class: `btn ${mine && mine.answer === ans ? "on" : ""}`, onclick: () =>
            save(`events/${id}/answers/${msg.id}-${ME}`, { msg: msg.id, key: ME, name: m.name, answer: ans, at: Date.now() }) }, ans === "ja" ? "Ja" : "Nej"))) : null) : null,
      msg.fromKey === ME ? h("button", { class: "btn small", onclick: () => remove(`events/${id}/msgs/${msg.id}`) }, "Ta bort") : null);
  };
  return h("div", { class: "stack" }, pushBox(m), form, h("ul", { class: "msgs" }, data.msgs.map(card)));
}

function strip(doc) {
  const { id, ...rest } = doc;
  return rest;
}

function alertBox(parent, text) {
  parent.append(h("p", { class: "notice" }, text));
}

function viewLog({ id, pack, data, me: m }) {
  const kinds = pack.logKinds || [];
  const form = h("form", { class: "stack box", onsubmit: e => {
    e.preventDefault();
    const fd = new FormData(form);
    save(`events/${id}/log/${newId()}`, { kind: fd.get("kind"), text: String(fd.get("text")).trim(), byName: m.name, byRole: m.roles[0] || "", at: Date.now() });
    form.reset();
  } },
  h("h2", {}, "Ny händelse"),
  field("Typ", h("select", { name: "kind" }, kinds.map(k => h("option", { value: k.id }, k.name)), h("option", { value: "ovrigt" }, "Övrigt"))),
  field("Vad hände?", h("textarea", { name: "text", rows: 3, required: true })),
  h("button", { class: "btn primary" }, "Spara i loggen"));
  const kindName = k => (kinds.find(x => x.id === k) || {}).name || "Övrigt";
  return h("div", { class: "stack" }, form,
    h("ul", { class: "msgs" }, data.log.map(l => h("li", { class: "msg" },
      h("div", { class: "muted" }, `${kindName(l.kind)} · ${l.byName || ""} · ${timeStr(l.at)}`),
      h("p", { class: "msg-text" }, l.text)))));
}

function viewDocuments({ id, ev, pack, data }) {
  const out = h("div", { class: "stack" });
  const show = docId => {
    const d = buildDocument(pack, docId, { ev, checks: data.checks, log: data.log, aar: data.aar, people: data.people, msgs: data.msgs });
    clear(out).append(
      h("h2", {}, d.name), h("p", { class: "muted" }, `Mottagare: ${d.to}`),
      h("div", { class: "row wrap-items" },
        h("button", { class: "btn", onclick: async e => { e.target.textContent = (await copyText(d.markdown)) ? "Kopierat" : "Kunde inte kopiera"; } }, "Kopiera"),
        h("button", { class: "btn", onclick: () => download(`${d.id}-${ev.date}.md`, d.markdown) }, "Ladda ner (.md)"),
        h("button", { class: "btn", onclick: () => window.print() }, "Skriv ut")),
      h("pre", { class: "doc" }, d.markdown));
  };
  return h("div", { class: "stack" },
    h("ul", { class: "cards" }, documentsFor(pack).map(d => {
      const to = resolveTo(d.to, ev);
      return h("li", {}, h("button", { class: "card", onclick: () => show(d.id) }, h("strong", {}, d.name), h("span", { class: "muted" }, to)));
    })),
    out);
}

function viewAar({ id, pack, data, me: m, roleName }) {
  const qs = pack.aarQuestions || DEFAULT_AAR_QUESTIONS;
  const mine = data.aar[ME] || {};
  const form = h("form", { class: "stack box", onsubmit: e => {
    e.preventDefault();
    const fd = new FormData(form);
    const doc = { name: m.name, role: m.roles.map(roleName).join(", "), rating: Number(fd.get("rating")) || null, at: Date.now() };
    for (const q of qs) doc[q.id] = String(fd.get(q.id) || "").trim();
    save(`events/${id}/aar/${ME}`, doc);
  } },
  h("h2", {}, "Din reflektion"),
  h("fieldset", { class: "rating" }, h("legend", {}, "Betyg på arrangemanget (1–5)"),
    [1, 2, 3, 4, 5].map(n => h("label", {}, h("input", { type: "radio", name: "rating", value: n, checked: mine.rating === n, required: true }), h("span", {}, String(n))))),
  qs.map(q => field(q.label, h("textarea", { name: q.id, rows: 2, value: mine[q.id] || "" }))),
  h("button", { class: "btn primary" }, mine.at ? "Uppdatera" : "Skicka"));

  const s = summarizeAar(data.aar);
  return h("div", { class: "stack" }, form,
    h("section", { class: "box" }, h("h2", {}, "Sammanfattning"),
      s.n ? h("div", {},
        h("p", {}, `${s.n} svar · snittbetyg ${s.avg} av 5`),
        h("p", { class: "muted" }, s.dist.map((n, i) => `${i + 1}: ${n}`).join(" · ")),
        h("h3", {}, "Behåll"), h("ul", {}, s.keep.map(k => h("li", {}, k.text, h("span", { class: "muted" }, ` (${k.role || k.name})`)))),
        h("h3", {}, "Förbättra"), h("ul", {}, s.improve.map(k => h("li", {}, k.text, h("span", { class: "muted" }, ` (${k.role || k.name})`)))))
        : h("p", { class: "muted" }, "Inga svar ännu.")));
}

function viewPeople({ data, roleName }) {
  const list = Object.values(data.people).sort((a, b) => String(a.name).localeCompare(String(b.name), "sv"));
  return h("section", { class: "box" }, h("h2", {}, `Funktionärer (${list.length})`),
    list.length ? h("ul", {}, list.map(p => h("li", {}, h("strong", {}, p.name || "Namnlös"), " ",
      h("span", { class: "muted" }, (p.roles || []).map(roleName).join(", ") || "Ingen roll vald"))))
      : h("p", { class: "muted" }, "Ingen har öppnat arrangemanget ännu."));
}

render();
sync();
loadPush();
