import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { DEFAULT_THEME, COMPONENTS, resolveTheme, themeVars, mergeComponents } from "../core/theme.js";

test("Standardtemat har namn, logga, färger och typsnitt", () => {
  const { theme, errors } = resolveTheme(undefined);
  assert.deepEqual(errors, []);
  assert.equal(theme.name, "Arrangera");
  assert.equal(theme.logo, "logo.svg");
  assert.ok(existsSync(new URL("../ui/logo.svg", import.meta.url)), "ui/logo.svg finns");
  const v = themeVars(theme);
  assert.equal(v["--brand-deep"], "#12235a");
  assert.equal(v["--on-brand"], "#ffffff");
  assert.match(v["--font-heading"], /^Archivo,/);
  assert.match(v["--font-body"], /^Inter,/);
  for (const f of ["inter-latin-wght-normal.woff2", "archivo-latin-800-normal.woff2"]) {
    assert.ok(existsSync(new URL(`../ui/fonts/${f}`, import.meta.url)), `typsnittet ${f} följer med`);
  }
});

test("Föreningen byter namn, logga och färger", () => {
  const { theme, errors } = resolveTheme({ name: "Stenungsunds OK", logo: "sok.svg", colors: { brand: "#1f6f43" } });
  assert.deepEqual(errors, []);
  assert.equal(theme.name, "Stenungsunds OK");
  assert.equal(theme.logo, "sok.svg");
  const v = themeVars(theme);
  assert.equal(v["--brand"], "#1f6f43");
  assert.equal(v["--danger"], themeVars(resolveTheme().theme)["--danger"]);
  assert.equal(Object.keys(v).length, Object.keys(DEFAULT_THEME.colors).length + 3);
});

test("Färger kan ha ett ljust och ett mörkt läge", () => {
  const { theme } = resolveTheme({ colors: { brand: { light: "#1f6f43", dark: "#4fd18b" }, ok: ["#000", "#fff"] } });
  assert.equal(themeVars(theme)["--brand"], "light-dark(#1f6f43, #4fd18b)");
  assert.equal(themeVars(theme)["--ok"], "light-dark(#000, #fff)");
  assert.equal(themeVars(theme, { darkMode: false })["--brand"], "#1f6f43");
});

test("Felaktiga temavärden stoppas och standardvärdet används", () => {
  const std = themeVars(resolveTheme().theme);
  const { theme, errors } = resolveTheme({
    colors: { brand: "red;} body{display:none", ink: { light: "#000", dark: "url(x)" }, rosa: "#f0f" },
    fonts: { body: "x; background:url(https://ond.example)" },
    logo: "https://ond.example/logo.svg",
    radius: 99,
    name: "",
  });
  const v = themeVars(theme);
  assert.equal(v["--brand"], std["--brand"]);
  assert.equal(v["--ink"], std["--ink"]);
  assert.equal(v["--font-body"], std["--font-body"]);
  assert.equal(v["--radius"], std["--radius"]);
  assert.equal(theme.logo, "logo.svg");
  assert.equal(theme.name, "Arrangera");
  assert.equal(errors.length, 7);
  assert.ok(errors.some(e => e.includes('Okänd färg "rosa"')));
  assert.ok(errors.some(e => e.includes("Loggan")));
  assert.ok(resolveTheme({ logo: "../hemlig.svg" }).errors.length === 1);
  assert.equal(resolveTheme({ logo: false }).theme.logo, null);
});

test("Delar av gränssnittet kan bytas ut", () => {
  const defaults = Object.fromEntries(COMPONENTS.map(c => [c, () => `skalets ${c}`]));
  const parts = mergeComponents(defaults, { header: () => "klubbens sidhuvud" });
  assert.equal(parts.header(), "klubbens sidhuvud");
  assert.equal(parts.footer(), "skalets footer");
  assert.equal(mergeComponents(defaults, undefined).brand(), "skalets brand");
});

test("Okända delar avvisas", () => {
  assert.throws(() => mergeComponents({}, { sidfot: () => null }), /Okänd del "sidfot".*brand, header, hero, footer/);
  assert.throws(() => mergeComponents({}, { header: "<h1>" }), /måste vara en funktion/);
});
