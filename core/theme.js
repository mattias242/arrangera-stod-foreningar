// Tema: färger, typsnitt, namn och logga som variabler. Ren logik utan DOM.
//
// Standardtemat är grundlayouten från utställningsappen (mörkblått sidhuvud, kort, rundade
// knappar, Archivo + Inter). En förening byter tema i ui/config.js:
//
//   export default { api: "", theme: { name: "Stenungsunds OK", logo: "sok.svg",
//     colors: { brand: { light: "#1f6f43", dark: "#4fd18b" }, "brand-deep": "#0f3d24" } } };
//
// Varje färg blir en CSS-variabel (--brand, --brand-deep, ...) som ui/style.css använder.

const C = (light, dark) => ({ light, dark: dark ?? light });

export const DEFAULT_THEME = Object.freeze({
  name: "Arrangera",
  logo: "logo.svg",
  colors: Object.freeze({
    bg: C("#ffffff", "#0d1530"),
    ink: C("#101a3a", "#eef1fb"),
    muted: C("#566083", "#a9b2d3"),
    line: C("#dfe3f0", "#243058"),
    card: C("#f4f6fc", "#141e40"),
    mine: C("#e6ecff", "#1c2a5c"),
    brand: C("#173a9e", "#5b7cf0"),
    "brand-deep": C("#12235a"),
    "on-brand": C("#ffffff"),
    accent: C("#b9800c", "#f2b134"),
    "on-accent": C("#1b1300"),
    danger: C("#c81e3a", "#ff5d76"),
    ok: C("#1f7a4a", "#4fd18b"),
  }),
  fonts: Object.freeze({
    body: "Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    heading: "Archivo, Inter, system-ui, sans-serif",
  }),
  radius: 14,
});

/** Delar av gränssnittet som en förening kan byta ut med egna funktioner i ui/config.js. */
export const COMPONENTS = ["brand", "header", "hero", "footer"];

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const FONT = /^[A-Za-z0-9 ,'"-]{1,200}$/;
const LOGO = /^(?!.*\.\.)[A-Za-z0-9_\-/.]+\.(svg|png|webp)$/;
const DATA_LOGO = /^data:image\/(png|webp|svg\+xml)(;base64)?,/;
const NAME_MAX = 60;

function color(value) {
  if (typeof value === "string") return HEX.test(value) ? C(value) : null;
  if (Array.isArray(value) && value.length === 2) value = { light: value[0], dark: value[1] };
  if (value && typeof value === "object" && HEX.test(value.light) && (value.dark == null || HEX.test(value.dark))) return C(value.light, value.dark);
  return null;
}

/**
 * Lägger föreningens tema ovanpå standardtemat. Felaktiga värden ersätts med standardvärdet
 * och beskrivs i errors, så att appen alltid går att använda.
 */
export function resolveTheme(theme = {}) {
  const errors = [];
  const t = theme && typeof theme === "object" ? theme : {};
  const out = {
    name: DEFAULT_THEME.name, logo: DEFAULT_THEME.logo, colors: { ...DEFAULT_THEME.colors },
    fonts: { ...DEFAULT_THEME.fonts }, radius: DEFAULT_THEME.radius,
  };
  if (t.name != null) {
    const n = String(t.name).trim();
    if (n && n.length <= NAME_MAX) out.name = n;
    else errors.push(`Namnet måste vara 1–${NAME_MAX} tecken.`);
  }
  if (t.logo != null) {
    const l = String(t.logo);
    if (t.logo === false || l === "") out.logo = null;
    else if (LOGO.test(l) || DATA_LOGO.test(l)) out.logo = l;
    else errors.push(`Loggan "${l.slice(0, 80)}" måste vara en svg-, png- eller webp-fil bredvid appen (i ui/), inte en adress till en annan webbplats.`);
  }
  for (const [k, v] of Object.entries(t.colors || {})) {
    if (!(k in DEFAULT_THEME.colors)) { errors.push(`Okänd färg "${k}". Färger som går att sätta: ${Object.keys(DEFAULT_THEME.colors).join(", ")}.`); continue; }
    const c = color(v);
    if (c) out.colors[k] = c;
    else errors.push(`Färgen "${k}" måste vara en färgkod som #1f6f43, eller { light, dark } med två färgkoder.`);
  }
  for (const [k, v] of Object.entries(t.fonts || {})) {
    if (!(k in DEFAULT_THEME.fonts)) { errors.push(`Okänt typsnitt "${k}". Använd body eller heading.`); continue; }
    if (typeof v === "string" && FONT.test(v)) out.fonts[k] = v;
    else errors.push(`Typsnittet för ${k} får bara innehålla bokstäver, siffror, mellanslag, komma, bindestreck och citattecken.`);
  }
  if (t.radius != null) {
    const r = Number(t.radius);
    if (Number.isFinite(r) && r >= 0 && r <= 32) out.radius = r;
    else errors.push("Rundningen (radius) måste vara ett tal mellan 0 och 32.");
  }
  return { theme: out, errors };
}

/**
 * CSS-variablerna för ett (redan löst) tema. Med darkMode: true följer färgerna telefonens
 * mörka läge via light-dark(); utan stöd i webbläsaren används bara de ljusa värdena.
 */
export function themeVars(theme, { darkMode = true } = {}) {
  const vars = {};
  for (const [k, c] of Object.entries(theme.colors)) {
    vars[`--${k}`] = darkMode && c.dark !== c.light ? `light-dark(${c.light}, ${c.dark})` : c.light;
  }
  vars["--font-body"] = theme.fonts.body;
  vars["--font-heading"] = theme.fonts.heading;
  vars["--radius"] = `${theme.radius}px`;
  return vars;
}

/** Skalets delar med föreningens utbytta delar ovanpå. Okända namn ger fel. */
export function mergeComponents(defaults, overrides = {}) {
  const out = { ...defaults };
  for (const [k, fn] of Object.entries(overrides || {})) {
    if (!COMPONENTS.includes(k)) throw new Error(`Okänd del "${k}". Delar som går att byta: ${COMPONENTS.join(", ")}.`);
    if (typeof fn !== "function") throw new Error(`Delen "${k}" måste vara en funktion som returnerar ett element.`);
    out[k] = fn;
  }
  return out;
}
