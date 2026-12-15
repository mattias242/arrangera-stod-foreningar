// Skalets utbytbara delar. En förening kan byta ut vilken som helst av dem i ui/config.js:
//
//   export default {
//     api: "",
//     components: {
//       footer: ({ h }) => h("footer", { class: "foot" }, "Stenungsunds OK · Vi ses i skogen!"),
//     },
//   };
//
// Varje del får ett objekt med h (skapar element), s (SVG), theme (det lösta temat) och det
// som just den delen behöver, och returnerar ett element. Se docs/TEMA.md.

/** Logga och namn längst upp till vänster. */
export function brand({ h, theme }) {
  return h("a", { class: "brand", href: "#/" },
    theme.logo ? h("img", { src: theme.logo, alt: "", width: 28, height: 28 }) : null,
    h("span", {}, theme.name));
}

/** Mörkt sidhuvud: logga, "vem är du", tillbaka-länk, titel och metarad. */
export function header({ h, parts, theme, title, back, meta, who, status }) {
  return h("header", { class: "top" },
    h("div", { class: "wrap" },
      h("div", { class: "row spread" },
        parts.brand({ h, theme }),
        who ? h("a", { class: "who", href: who.href }, who.label) : null),
      back ? h("a", { class: "back", href: back }, "‹ Tillbaka") : null,
      h("h1", {}, title),
      meta ? h("p", { class: "meta" }, meta) : null,
      status ? h("p", { class: "status" }, status) : null));
}

/** Översiktens mörka ruta med beredskapen som en ring och tre nyckeltal. */
export function hero({ h, s, readiness: r, left, eventDay }) {
  const R = 52, C = 2 * Math.PI * R;
  const ring = s("svg", { viewBox: "0 0 120 120", class: "ring", role: "img", "aria-label": `Beredskap ${r.pct} procent` },
    s("circle", { cx: 60, cy: 60, r: R, fill: "none", stroke: "currentColor", "stroke-opacity": ".18", "stroke-width": 12 }),
    s("circle", { cx: 60, cy: 60, r: R, fill: "none", class: "ring-value", "stroke-width": 12, "stroke-linecap": "round",
      "stroke-dasharray": `${(C * r.pct) / 100} ${C}`, transform: "rotate(-90 60 60)" }),
    s("text", { x: 60, y: 68, "text-anchor": "middle", class: "ring-text" }, `${r.pct}%`));
  return h("section", { class: "hero" },
    ring,
    h("div", {},
      h("h2", {}, "Beredskap"),
      h("p", { class: "sub" }, r.pct >= 100 ? "Allt är klart." : `${r.total - r.done} uppgifter kvar att bocka av.`)),
    h("div", { class: "kpis" },
        h("div", {}, h("b", {}, `${r.done}/${r.total}`), h("span", {}, "uppgifter klara")),
        h("div", {}, h("b", {}, String(r.overdue.length)), h("span", {}, "försenade")),
      h("div", {}, h("b", {}, left >= 0 ? String(left) : "–"), h("span", {}, left >= 0 ? `dagar till ${eventDay}` : "genomfört"))));
}

/** Sidfot på startsidan. */
export function footer({ h }) {
  return h("footer", { class: "foot muted" },
    "Appen är föreningens eget verktyg och inte ett förbunds. Regler och källor anges per uppgift; det som inte är regelkrav är klubbens förslag.");
}
