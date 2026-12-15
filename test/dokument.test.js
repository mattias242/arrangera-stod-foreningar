import { test } from "node:test";
import assert from "node:assert/strict";
import { logByReport, buildDocument } from "../core/core.js";
import { pack, event } from "./fixtures.js";

const log = [
  { kind: "protest", text: "Protest mot H21" },
  { kind: "skada", text: "Stukad fot vid kontroll 31" },
];

test("Händelser grupperas per rapport", () => {
  const g = logByReport(pack, log);
  assert.equal(g["Tävlingsledarrapport"][0].text, "Protest mot H21");
  assert.equal(g["Olycksrapport"][0].kindName, "Skadad löpare");
});

test("Checklisterapport finns för alla paket", () => {
  const d = buildDocument(pack, "checklista", { ev: event(), checks: { "tl-0": { done: true, by: "Anna" } } });
  assert.match(d.markdown, /- \[x\] 2027-02-02 Sök tävlingstillstånd \*\*\(regelkrav\)\*\* \(Anna\)/);
  assert.match(d.markdown, /- \[ \] .*Starta tävlingen/);
});

test("Mottagare beror på parametrar", () => {
  assert.equal(buildDocument(pack, "tlrapport", { ev: event({ params: { level: "nationell" } }), log }).to, "Förbundet");
  const d = buildDocument(pack, "tlrapport", { ev: event(), log });
  assert.equal(d.to, "Distriktet");
  assert.match(d.markdown, /Protester: 1/);
});

test("Text från användare escapas i Markdown", () => {
  const d = buildDocument(pack, "checklista", { ev: event({ name: "**Fet** #1" }) });
  assert.match(d.markdown, /^# Checklisterapport: \\\*\\\*Fet\\\*\\\* \\#1/);
});
