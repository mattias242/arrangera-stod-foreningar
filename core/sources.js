// Källregistret: var förbundens regler, anvisningar och handböcker finns och vilken version som gäller.
// Ingen DOM och inga nätverksanrop. Registret innehåller aldrig själva dokumenten, bara hänvisningar.

export const DOC_KINDS = ["regler", "anvisning", "handbok", "mall", "stöd", "api"];
/** Ett förbund utan status är inventerat. "ej inventerat" betyder att dokumenten inte har letats fram ännu. */
export const REGISTER_STATUS = ["ej inventerat"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const URL_RE = /^https?:\/\//;

const today = () => new Date().toISOString().slice(0, 10);

/** Den senaste versionen vars `from` har passerats, eller null om ingen gäller ännu. */
export function currentVersion(doc, date = today()) {
  let best = null;
  for (const v of doc.versions || []) if (v.from <= date && (!best || v.from > best.from)) best = v;
  return best;
}

/** Fel i ett register (internt format) som lista med var de sitter. */
export function validateRegister(r) {
  const errs = [];
  if (!r || typeof r !== "object") return ["registret är tomt"];
  if (!r.id) errs.push("förbund: id saknas");
  if (!r.name) errs.push("förbund: namn saknas");
  if (r.site && !URL_RE.test(r.site)) errs.push("förbund: webbplats måste vara en adress");
  if (r.status && !REGISTER_STATUS.includes(r.status)) errs.push(`förbund: okänd status "${r.status}" (använd ${REGISTER_STATUS.join(", ")} eller ingen)`);
  if (!(r.docs || []).length && r.status !== "ej inventerat") errs.push('förbund: inga dokument; ange status "ej inventerat" tills dokumenten har letats fram');
  const seen = new Set();
  (r.docs || []).forEach((d, i) => {
    const where = `dokument[${i}]${d.id ? ` (${d.id})` : ""}`;
    if (!d.id) errs.push(`${where}: id saknas`);
    else if (seen.has(d.id)) errs.push(`${where}: dubbla id "${d.id}"`);
    seen.add(d.id);
    if (!d.title) errs.push(`${where}: titel saknas`);
    if (!DOC_KINDS.includes(d.kind)) errs.push(`${where}: okänt slag "${d.kind}" (använd ${DOC_KINDS.join(", ")})`);
    if (d.page && !URL_RE.test(d.page)) errs.push(`${where}: sida måste vara en adress`);
    if (!d.versions || !d.versions.length) errs.push(`${where}: minst en version behövs`);
    (d.versions || []).forEach((v, j) => {
      const w = `${where} version[${j}]`;
      if (!v.version) errs.push(`${w}: version saknas`);
      if (!DATE.test(v.from || "")) errs.push(`${w}: från måste vara ett datum (ÅÅÅÅ-MM-DD)`);
      if (!URL_RE.test(v.url || "")) errs.push(`${w}: url saknas eller är inte en adress`);
      if (v.checked && !DATE.test(v.checked)) errs.push(`${w}: kontrollerad måste vara ett datum (ÅÅÅÅ-MM-DD)`);
    });
  });
  return errs;
}

/**
 * Slår upp "<förbund>/<dokument>" till gällande version.
 * Ger { ref, url, name, version, from, page, kind, federation } eller { ref, error }.
 */
export function resolveSource(ref, registers, date = today()) {
  const [fid, did] = String(ref).split("/");
  const r = (registers || []).find(x => x.id === fid);
  if (!r) return { ref, error: `okänt förbund "${fid}" i källregistret` };
  const d = r.docs.find(x => x.id === did);
  if (!d) return { ref, error: `okänt dokument "${did}" hos ${fid} i källregistret` };
  const v = currentVersion(d, date);
  if (!v) return { ref, error: `ingen version gäller ännu för ${ref}` };
  return {
    ref, url: v.url, name: `${r.short || r.name}: ${d.title}${/^\d/.test(v.version) ? ` (${v.version})` : ""}`, version: v.version, from: v.from,
    page: d.page || r.site || null, kind: d.kind, federation: r.name,
  };
}

/** Uppgifter i ett paket som byggts mot en annan version än den som gäller nu. */
export function outdatedSources(pack, registers, date = today()) {
  const out = [];
  for (const [role, list] of Object.entries(pack.tasks || {})) {
    for (const t of list || []) {
      if (!t.srcRef || t.retired) continue;
      const s = resolveSource(t.srcRef, registers, date);
      if (s.error || s.version === t.srcVersion) continue;
      out.push({ role, text: t.text, ref: t.srcRef, built: t.srcVersion || null, current: s.version, url: s.url, page: s.page });
    }
  }
  return out;
}
