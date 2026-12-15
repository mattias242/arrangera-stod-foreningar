// Paket för orientering. UTKAST: allt är märkt som antagande (assumption: true) tills
// det verifierats mot SOFT:s anvisningar. Appen är inte förbundets.
//
// Regler för uppgifter (se AGENTS.md): id är <roll>-<index>. Lägg nya uppgifter sist,
// ta aldrig bort någon. Markera utgångna med retired: true.

const SRC = {
  anv: { src: "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf", srcName: "SOFT: Anvisningar OL-tävlingar 2025" },
  tl: { src: "https://orientering.se/media/g45g5tir/checklista-fo-r-ta-vlingsledare-ta-vlingskontrollant-20240228.docx", srcName: "SOFT: Checklista för tävlingsledare/tävlingskontrollant" },
  bl: { src: "https://www.orientering.se/media/ar3azwqh/banläggar-pm.pdf", srcName: "SOFT: Banläggar-PM" },
  bk: { src: "https://www.orientering.se/media/x0basjjq/bankontrollant-pm.pdf", srcName: "SOFT: Bankontrollant-PM" },
  plan: { src: "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf", srcName: "SOFT: TL-utbildning, planering av tävlingen" },
  rapport: { src: "https://www.orientering.se/media/kvykqgdi/tävlingsledarrapport.docx", srcName: "SOFT: Tävlingsledarrapport (mall)" },
  eventor: { src: "https://eventor.orientering.se/Documents/Guide_Eventor_-_Get_data_via_API.pdf", srcName: "Eventor: hämta data via API" },
};

// Antagande = klubbens förslag, inte verifierat regelkrav.
const a = (ph, days, text, src, extra = {}) => ({ ph, days, text, assumption: true, ...src, ...extra });

const notNar = ev => ev.params.level !== "nar";
const national = ev => ev.params.level === "nationell";
const night = ev => ev.kind === "natt";
const big = n => ev => (Number(ev.params.starters) || 0) >= n;

export default {
  id: "orientering",
  name: "Orientering",
  description: "Utkast för orienteringstävlingar. Uppgifterna är förslag att verifiera mot SOFT:s anvisningar.",
  words: { eventDay: "tävlingsdagen", participants: "startande", event: "tävling" },
  orgTypes: [{ id: "klubb", name: "Klubb" }, { id: "distrikt", name: "Distrikt" }],
  orgs: [],
  params: [
    { id: "starters", label: "Antal startande (uppskattning)", type: "number", default: 200 },
    { id: "level", label: "Tävlingsklass", type: "select", options: [
      { id: "nar", name: "Närtävling" }, { id: "distrikt", name: "Distriktstävling" }, { id: "nationell", name: "Nationell tävling" },
    ], default: "distrikt" },
    { id: "arena", label: "Arenatyp", type: "select", options: [
      { id: "skog", name: "Skog/terräng" }, { id: "stad", name: "Stad/park" },
    ], default: "skog" },
  ],
  kinds: [
    { id: "sprint", name: "Sprint", ...SRC.anv },
    { id: "medel", name: "Medeldistans", ...SRC.anv },
    { id: "lang", name: "Långdistans", ...SRC.anv },
    { id: "stafett", name: "Stafett", ...SRC.anv },
    { id: "natt", name: "Nattorientering", ...SRC.anv },
  ],
  roles: [
    { id: "tl", name: "Tävlingsledare", desc: "Leder och ansvarar för hela tävlingen." },
    { id: "btl", name: "Biträdande tävlingsledare", desc: "Avlastar och ersätter tävlingsledaren.", when: big(300) },
    { id: "bl", name: "Banläggare", desc: "Lägger banorna och ansvarar för kontrollerna i terrängen." },
    { id: "bk", name: "Bankontrollant", desc: "Förbundets/distriktets kontrollant av banorna.", when: notNar },
    { id: "tk", name: "Tävlingskontrollant", desc: "Kontrollerar att tävlingen genomförs enligt reglerna.", when: national },
    { id: "sek", name: "Sekretariat och anmälan", desc: "Anmälningar, efteranmälningar, hyrbrickor och frågor." },
    { id: "start", name: "Start", desc: "Startlistor, upprop och startfållan." },
    { id: "mal", name: "Mål och tidtagning", desc: "Elektronisk stämpling, utläsning och kontroll att alla är i mål." },
    { id: "res", name: "Resultat och speaker", desc: "Resultatlistor, Eventor och speakning på arenan.", when: big(100) },
    { id: "arena", name: "Arena och bygg", desc: "Bygger arenan, skyltning, el och toaletter." },
    { id: "park", name: "Parkering", desc: "Parkeringsplats och trafik.", when: ev => ev.params.arena === "skog" || big(300)(ev) },
    { id: "serv", name: "Servering", desc: "Försäljning av mat och fika." },
    { id: "sjuk", name: "Sjukvård", desc: "Första hjälpen på arenan och vid behov i terrängen." },
    { id: "mark", name: "Markägar- och myndighetskontakt", desc: "Markägare, jakträttshavare, kommun och länsstyrelse." },
    { id: "miljo", name: "Miljö och vilt", desc: "Hänsyn till natur, vilt och känsliga områden.", when: ev => ev.params.arena === "skog" },
    { id: "vx", kind: "stafett", name: "Växlingsansvarig", desc: "Växlingsfållan och kontroll av lagens växlingar." },
  ],
  tasks: {
    tl: [
      a("f", -365, "Ansök om tävlingen hos distriktet och lägg upp den i Eventor", SRC.anv),
      a("f", -180, "Utse funktionärer till alla roller och fördela ansvaret", SRC.plan),
      a("f", -120, "Gör budget och sätt avgifter", SRC.plan),
      a("f", -90, "Publicera inbjudan i Eventor", SRC.anv),
      a("f", -30, "Håll funktionärsmöte och gå igenom checklistorna", SRC.tl),
      a("f", -7, "Publicera PM till de tävlande", SRC.anv),
      a("u", 0, "Leda tävlingen och fatta beslut vid störningar", SRC.tl),
      a("u", 0, "Hantera protester enligt tävlingsreglerna", SRC.anv),
      a("e", 7, "Skriv tävlingsledarrapport", SRC.rapport),
      a("e", 14, "Samla in AAR och skicka tack till funktionärerna", SRC.plan),
      a("e", 30, "Gör ekonomisk slutredovisning", SRC.plan),
    ],
    btl: [
      a("f", -60, "Gå igenom tävlingsledarens checklista och ta över delar", SRC.tl),
      a("u", 0, "Vara kontaktperson på arenan när tävlingsledaren är upptagen", SRC.tl),
    ],
    bl: [
      a("f", -180, "Rekognosera terrängen och välj tävlingsområde", SRC.bl),
      a("f", -90, "Lägg banskisser och stäm av med bankontrollanten", SRC.bl),
      a("f", -30, "Beställ kartor", SRC.bl),
      a("f", -14, "Kontrollera banor i terrängen", SRC.bl),
      a("f", -1, "Placera ut kontroller", SRC.bl),
      a("u", 0, "Vara tillgänglig vid frågor om kontroller", SRC.bl),
      a("e", 1, "Ta in alla kontroller och sätt tillbaka märkning", SRC.bl),
      a("f", -1, "Tänd och kontrollera reflexer på nattkontroller", SRC.bl, { kind: "natt" }),
    ],
    bk: [
      a("f", -90, "Granska banskisserna", SRC.bk),
      a("f", -14, "Kontrollera kontrollpunkterna i terrängen", SRC.bk),
      a("f", -1, "Kontrollera utplacerade kontroller", SRC.bk),
      a("e", 7, "Lämna bankontrollantens rapport", SRC.bk),
    ],
    tk: [
      a("f", -30, "Gå igenom tävlingens förberedelser med tävlingsledaren", SRC.tl),
      a("u", 0, "Kontrollera genomförandet på tävlingsdagen", SRC.tl),
      a("e", 7, "Skriv tävlingskontrollantens rapport", SRC.tl),
    ],
    sek: [
      a("f", -60, "Öppna anmälan i Eventor", SRC.eventor),
      a("f", -5, "Stäng ordinarie anmälan och exportera anmälningslista", SRC.eventor),
      a("u", 0, "Ta emot efteranmälningar och lämna ut hyrbrickor", SRC.anv),
      a("e", 3, "Fakturera klubbar och följ upp saknade hyrbrickor", SRC.anv),
    ],
    start: [
      a("f", -3, "Skriv ut startlistor", SRC.anv),
      a("u", 0, "Bygg startfållan och synka startklockan", SRC.anv),
      a("u", 0, "Rapportera ej startande till mål och sekretariat", SRC.anv),
    ],
    mal: [
      a("f", -7, "Testa stämplingsutrustning och utläsning", SRC.anv),
      a("u", 0, "Läs ut brickor och kontrollera felstämplingar", SRC.anv),
      a("u", 0, "Kontrollera att alla startade löpare är i mål (alla ute ur skogen)", SRC.anv, { req: false }),
    ],
    res: [
      a("u", 0, "Publicera preliminära resultat på arenan", SRC.anv),
      a("e", 1, "Ladda upp resultat till Eventor", SRC.eventor),
    ],
    arena: [
      a("f", -30, "Planera arenan: start, mål, toaletter, el och skyltning", SRC.plan),
      a("f", -1, "Bygg arenan och sätt upp vägvisning", SRC.plan),
      a("e", 0, "Riva arenan och städa", SRC.plan),
    ],
    park: [
      a("f", -60, "Ordna parkeringsplats och eventuellt tillstånd", SRC.plan),
      a("u", 0, "Dirigera parkering", SRC.plan),
    ],
    serv: [
      a("f", -14, "Planera meny och handla", SRC.plan),
      a("e", 1, "Redovisa kassan", SRC.plan),
    ],
    sjuk: [
      a("f", -30, "Bemanna sjukvården och ta fram larmplan", SRC.plan),
      a("u", 0, "Ha första hjälpen-utrustning på arenan", SRC.plan),
      a("e", 3, "Rapportera olyckor och tillbud", SRC.plan),
    ],
    mark: [
      a("f", -270, "Inhämta markägarnas tillstånd", SRC.anv),
      a("f", -180, "Kontakta jakträttshavare om tidpunkten", SRC.anv),
      a("f", -90, "Samråd med kommun/länsstyrelse vid behov", SRC.anv, { if: big(500) }),
      a("e", 14, "Skicka rapport och tack till markägarna", SRC.anv),
    ],
    miljo: [
      a("f", -180, "Kontrollera skyddade områden och viltvård", SRC.anv),
      a("e", 3, "Följ upp eventuella markskador", SRC.anv),
    ],
    vx: [
      a("f", -14, "Planera växlingsfållan", SRC.anv),
      a("u", 0, "Bemanna växlingen och kontrollera lagens växlingar", SRC.anv),
    ],
  },
  logKinds: [
    { id: "protest", name: "Protest", rep: "Tävlingsledarrapport" },
    { id: "skada", name: "Skadad löpare", rep: "Olycks- och tillbudsrapport" },
    { id: "saknad", name: "Saknad löpare", rep: "Olycks- och tillbudsrapport" },
    { id: "kontroll", name: "Felaktig eller saknad kontroll", rep: "Tävlingsledarrapport" },
    { id: "tid", name: "Tidtagningsfel", rep: "Tävlingsledarrapport" },
    { id: "mark", name: "Markskada eller klagomål från markägare", rep: "Markägarrapport" },
  ],
  quick: ["Saknas kontroll ", "Skadad löpare vid ", "Är alla löpare i mål?", "Kontroll på plats? Nr "],
  documents: [
    {
      id: "tlrapport",
      name: "Tävlingsledarrapport (utkast)",
      to: ev => (ev.params.level === "nationell" ? "Förbundet och distriktet" : "Distriktet"),
      build: ctx => {
        const { ev, logByReport } = ctx;
        const items = [...(logByReport["Tävlingsledarrapport"] || []), ...(logByReport["Olycks- och tillbudsrapport"] || [])];
        return [
          `# Tävlingsledarrapport: ${ev.name}`, "",
          `Arrangör: ${ev.org || ""}. Datum: ${ev.date}. Plats: ${ev.place || ""}.`,
          `Antal startande (uppskattning): ${ev.params.starters}.`, "",
          "Utkast byggt från appen. Använd SOFT:s mall för den rapport som skickas in.", "",
          "## Händelser", "",
          ...(items.length ? items.map(i => `- ${i.kindName}: ${i.text}`) : ["Inga noterade händelser."]),
          "", "## Lärdomar", "",
          ctx.aarSummary.n ? `Snittbetyg från funktionärerna: ${ctx.aarSummary.avg} av 5.` : "Inga AAR-svar ännu.",
        ].join("\n");
      },
    },
    {
      id: "markagare",
      name: "Rapport och tack till markägare",
      to: () => "Markägare och jakträttshavare",
      build: ctx => {
        const items = ctx.logByReport["Markägarrapport"] || [];
        return [
          `# Tack för att vi fick vara på er mark`, "",
          `${ctx.ev.org || "Klubben"} genomförde ${ctx.ev.name} den ${ctx.ev.date} med cirka ${ctx.ev.params.starters} startande.`, "",
          "## Noteringar om marken", "",
          ...(items.length ? items.map(i => `- ${i.text}`) : ["Inga markskador har noterats."]),
        ].join("\n");
      },
    },
  ],
  aarQuestions: null,
};
