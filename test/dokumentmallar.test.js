import { test } from "node:test";
import assert from "node:assert/strict";
import { renderTemplate, buildDocument } from "../core/core.js";
import { pack, event } from "./fixtures.js";

const withDoc = doc => ({ ...pack, documents: [doc] });
const build = (doc, ctx) => buildDocument(withDoc({ id: "r", name: "R", ...doc }), "r", { ev: event(), ...ctx });

test("Fält från arrangemanget fylls i", () => {
  const d = build({ template: "# Rapport: {{ev.name}} ({{ev.params.starters}} {{word.participants}})" });
  assert.equal(d.markdown, "# Rapport: Klubbmästerskap (100 startande)");
});

const LIST = "{{#log.Tävlingsledarrapport}}- {{kindName}}: {{text}}\n{{/log.Tävlingsledarrapport}}{{^log.Tävlingsledarrapport}}Inga händelser.{{/log.Tävlingsledarrapport}}";

test("Händelser för en rapport listas", () => {
  const d = build({ template: LIST }, { log: [{ kind: "protest", text: "Protest mot H21" }, { kind: "skada", text: "Stukad fot" }] });
  assert.equal(d.markdown, "- Protest: Protest mot H21\n");
});

test("Text när en lista är tom", () => {
  assert.equal(build({ template: LIST }, { log: [] }).markdown, "Inga händelser.");
});

test("Användartext i mallen escapas", () => {
  const d = build({ template: LIST }, { log: [{ kind: "protest", text: "*fet* [länk](x)" }] });
  assert.equal(d.markdown, "- Protest: \\*fet\\* \\[länk\\](x)\n");
  assert.equal(renderTemplate("{{a}}", { a: "<b>" }), "\\<b\\>");
});

test("Mottagare väljs med villkor", () => {
  const to = [{ when: { param: "level", is: "nationell" }, text: "Förbundet" }, { text: "Distriktet" }];
  assert.equal(build({ template: "x", to }, { ev: event({ params: { level: "nationell" } }) }).to, "Förbundet");
  assert.equal(build({ template: "x", to }).to, "Distriktet");
});

test("Rader med bara sektionstaggar lämnar inga tomrader", () => {
  const tpl = "Före\n{{#items}}\n- {{.}}\n{{/items}}\n{{^items}}\nInga\n{{/items}}\nEfter\n";
  assert.equal(renderTemplate(tpl, { items: ["a", "b"] }), "Före\n- a\n- b\nEfter\n");
  assert.equal(renderTemplate(tpl, { items: [] }), "Före\nInga\nEfter\n");
  assert.equal(renderTemplate("{{#n}}x{{/n}}{{^n}}noll{{/n}}", { n: 0 }), "noll");
});
