// Ett litet sportneutralt testpaket som bara används av testerna.
export const pack = {
  id: "test",
  name: "Testpaket",
  words: { eventDay: "tävlingsdagen", participants: "startande" },
  orgTypes: [{ id: "klubb", name: "Klubb" }, { id: "distrikt", name: "Distrikt" }],
  orgs: [{ name: "OK Skogsmården", type: "klubb" }, { name: "Göteborgs OF", type: "distrikt" }],
  params: [
    { id: "starters", label: "Antal startande", type: "number" },
    { id: "level", label: "Tävlingsklass", type: "select", options: ["nar", "distrikt", "nationell"] },
    { id: "night", label: "Natt", type: "bool" },
  ],
  kinds: [{ id: "medel", name: "Medeldistans" }, { id: "stafett", name: "Stafett" }],
  roles: [
    { id: "tl", kind: "*", name: "Tävlingsledare" },
    { id: "bl", kind: "*", name: "Banläggare" },
    { id: "bk", kind: "*", name: "Bankontrollant", when: ev => ev.params.level !== "nar" },
    { id: "vx", kind: "stafett", name: "Växlingsansvarig" },
    { id: "sj", kind: "*", name: "Sjukvård", when: ev => ev.params.starters >= 150 },
  ],
  tasks: {
    tl: [
      { ph: "f", days: -90, text: "Sök tävlingstillstånd", req: true, src: "https://example.org/regel" },
      { ph: "f", days: -30, text: "Beställ kartor", if: ev => ev.params.level === "nationell" },
      { ph: "u", days: 0, text: "Starta tävlingen" },
      { ph: "e", days: 7, text: "Skicka tävlingsledarrapport" },
      { ph: "f", days: -10, text: "Gammal uppgift", retired: true },
    ],
    bl: [
      { ph: "f", days: -14, text: "Kontrollera banor i terrängen" },
      { ph: "u", days: 0, text: "Tänd nattkontroller", if: ev => ev.params.night },
    ],
    bk: [{ ph: "f", days: -7, text: "Godkänn banorna", req: true }],
    vx: [{ ph: "u", days: 0, text: "Bemanna växlingen" }],
    sj: [{ ph: "f", days: -20, text: "Boka sjukvårdare" }],
  },
  logKinds: [
    { id: "protest", name: "Protest", rep: "Tävlingsledarrapport" },
    { id: "skada", name: "Skadad löpare", rep: "Olycksrapport" },
  ],
  quick: ["Saknas kontroll "],
  documents: [
    { id: "tlrapport", name: "Tävlingsledarrapport", to: ev => (ev.params.level === "nationell" ? "Förbundet" : "Distriktet"),
      build: ctx => `# Tävlingsledarrapport ${ctx.ev.name}\n\nProtester: ${(ctx.logByReport["Tävlingsledarrapport"] || []).length}` },
  ],
};

export function event(over = {}) {
  return {
    name: "Klubbmästerskap", pack: "test", kind: "medel", org: "OK Skogsmården", orgType: "klubb",
    date: "2027-05-03", place: "Skogen", skipRoles: [], created: 1,
    ...over,
    params: { starters: 100, level: "distrikt", night: false, ...(over.params || {}) },
  };
}
