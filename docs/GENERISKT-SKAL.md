# Generiskt skal för föreningsarrangemang

Underlag för ett nytt repo. Sammanfattar idéerna från Utställningskollen (`mattias242/skk-arrange`) så att de kan återanvändas av andra föreningar och idrotter, t.ex. orientering. Skalet ska vara sportneutralt; varje förening eller idrott blir ett **paket** (konfiguration + innehåll) ovanpå.

Senast uppdaterad 2026-12-15.

---

## 1. Problemet vi löser

Ideella föreningar arrangerar tävlingar, prov och utställningar med frivilliga funktionärer. Kunskapen finns i handböcker, PDF:er och i huvudet på några få eldsjälar. Det som brister är sällan reglerna utan:

- **Vem gör vad och när** före, under och efter arrangemanget.
- **Överblick**: är vi redo? Vad är försenat?
- **Kommunikation under dagen**: nå alla, eller bara de med en viss roll, snabbt.
- **Efterarbetet**: rapporter till förbund, markägare, uthyrare och lärdomar till nästa år.

## 2. Designprinciper (gäller alla paket)

1. **Utgå från människorna, inte systemen.** Designa för funktionären och arrangören, inte för förbundets IT.
2. **Låg digital vana, hög medelålder.** Appen får aldrig vara krångligare än papperet. Stora tryckytor (minst 44 px), 16 px i fält, få steg, inga konton.
3. **Papperet följer alltid med som reserv.** Allt ska gå att skriva ut eller exportera. En pilot körs med papper och app parallellt.
4. **Förtroende före funktioner.** Ange källa för varje uppgift och regel. Skilj tydligt på *regelkrav* och *klubbens antaganden/förslag*. Utge inte appen för att vara förbundets.
5. **Inga konton.** En förening får ett *klubbrum* med hemlig inbjudningslänk. Den som har länken är med. Man anger namn och roll(er), inget mer.
6. **Mobil först, fungerar offline-ish.** Lokal lagring först, synk när nät finns.
7. **Respektera förbundens data och villkor.** Hämta inte från interna tjänster eller genom skrapning utan skriftligt medgivande. Använd publika API:er där de finns (t.ex. Eventor i orientering), annars import av egna exportfiler.

## 3. Kärnbegrepp (sportneutrala)

| Begrepp | Betydelse | Exempel hund | Exempel orientering |
|---|---|---|---|
| **Förening / klubbrum** | Den som arrangerar. Klubbrummet är den delade arbetsytan. | Lokal brukshundklubb | OK-klubb |
| **Arrangemangstyp** (`kind`) | Mall som styr roller, uppgifter, dokument och källor. | Utställning, rallylydnad, B-prov, working test | Medeldistans, stafett, nattorientering, sprint |
| **Arrangemang** (`event`) | En konkret förekomst: namn, datum, plats, typ och parametrar. | Utställning 12 juni, 500 hundar, utomhus | Distrikts-SM 3 maj, 600 startande |
| **Parametrar** | Fält som påverkar vad som gäller. | Typ av arrangör, antal hundar, inne/ute, junior handling | Antal startande, tävlingsklass (närtävling/distrikt/nationell), arenatyp, natt |
| **Roll** | Ansvarsområde med beskrivning. Kan väljas bort. En person kan ha flera. | Kommissarie, bestyrelse, ringsekreterare | Tävlingsledare, banläggare, bankontrollant, tävlingskontrollant, sekretariat, start, mål/tidtagning |
| **Uppgift** | Rad i en rolls checklista: fas, dagar relativt arrangemangsdagen, text, flaggor, källa. | "Boka veterinär" (−60 d, krav vid ≥400 hundar) | "Kontrollera banor i terrängen" (−14 d) |
| **Fas** | Före, under, efter. | | |
| **Villkor/flaggor** | Bestämmer om en uppgift gäller utifrån parametrarna. | Bara länsklubb, bara inomhus, bara ≥400 hundar | Bara nationell tävling, bara natt, bara stafett |
| **Källa** | Länk till regel eller handbok för uppgiften. | SKK:s utställningshandbok | SOFT:s tävlingsanvisningar, banläggarhandbok |
| **Meddelande** | Till alla eller till en roll, ev. brådskande, ev. Ja/Nej-fråga. | "Hund i varm bil, reg.nr …" | "Saknas kontroll 47?" |
| **Händelselogg** | Typade händelser som senare hamnar i rapporter. | Protest, klagomål, varm bil | Protest, skadad löpare, felplacerad kontroll |
| **Dokument** | Genererade rapporter till mottagare. | Bestyrelserapport, BSI, Hundsport | Tävlingsledarrapport, resultat till Eventor, markägarrapport |
| **AAR** | Individuell reflektion efteråt som summeras. | | |

## 4. Funktioner i skalet

### 4.1 Arrangemang och typ
- Skapa arrangemang: välj typ, datum, plats, arrangerande förening och typens parametrar.
- Föreningsval ur lista (paketet levererar listan) + föreningar från tidigare arrangemang, med rättstavning och automatisk typ av arrangör. Fritext tillåten.

### 4.2 Roller
- **Rollförslag** utifrån parametrar (regel per roll, t.ex. "bara vid ≥150 deltagare" eller "bara utomhus"). Förslag, inte krav; tydligt märkt.
- Föreningen kan **välja bort roller**. Bortvalda rollers uppgifter försvinner ur listor, beredskap och mottagarlistor.
- **En person kan ha flera roller** ("Mina roller"), och får meddelanden till alla sina roller.
- Funktionärslista: alla som öppnat arrangemanget med namn och roller.

### 4.3 Checklistor
- Per roll, uppdelat på före/under/efter, med förfallodatum räknat från arrangemangsdagen.
- Markering *regelkrav* och länk till källan.
- Bocka av (vem, när, anteckning) eller markera *ej aktuell* (räknas inte).
- Uppgifter filtreras automatiskt på parametrar och bortvalda roller.

### 4.4 Beredskapsöversikt
- Total beredskap, per fas, per roll, försenade uppgifter, vad som förfaller de närmaste 14 dagarna, dagar kvar.

### 4.5 Meddelanden under dagen
- Till alla eller till en roll, snabbmallar per paket, brådskande-markering, olästa räknas.
- **Ja/Nej-frågor**: svar räknas mot mottagarna (personer med rollen, eller alla utom avsändaren). När alla svarat blir frågan *Klar* och resultatet låses (fryses), så nya funktionärer inte ändrar utfallet.

### 4.6 Händelselogg
- Typade händelser (paketet definierar typerna och vilken rapportdel de hör till).

### 4.7 Dokument
- Mallar per paket som byggs från arrangemang, checklistor, logg och AAR. Mottagare kan bero på parametrar (t.ex. länsklubb → SKK, specialklubb → specialklubben).
- Kopiera eller ladda ner som Markdown; utskriftsvänligt.

### 4.8 AAR (After Action Review)
- Varje funktionär svarar kort: betyg 1–5, vad förväntade vi oss, vad hände, vad gick bra, vad kan bli bättre.
- Summeras automatiskt (snittbetyg, fördelning, behåll/förbättra), valfri AI-sammanfattning.
- Lärdomarna bör kunna föras över till nästa års arrangemang av samma typ (ny idé, inte byggt).

### 4.9 Delning utan konton
- Klubbrum med hemlig nyckel i inbjudningslänk (`?k=…`), sparas lokalt och tas bort ur adressfältet.
- Synk via `/api/sync?since=` (bara ändringar), `PUT/DELETE /api/doc`. Rummen är åtskilda; ogiltiga sökvägar nekas.
- Dela länken bara med funktionärer. (Rotera nyckel = idé för skalet.)

## 5. Datamodell (generisk)

Dokumentlager med sökvägar, samma som i Utställningskollen men utan hundspecifika fält:

```
events/{eventId}                       { name, kind, org, orgType, date, place, params: {…}, skipRoles: [rollId], created }
events/{eventId}/checks/{taskId}       { done, na, by, role, at, note }
events/{eventId}/people/{personKey}    { name, roles: [rollId], at }
events/{eventId}/msgs/{id}             { to: "all"|rollId, text, urgent, ask, closed, fromName, fromRole, fromKey, at }
events/{eventId}/answers/{msgId-personKey} { msg, key, name, answer: "ja"|"nej", at }
events/{eventId}/log/{id}              { kind, text, byName, byRole, at }
events/{eventId}/aar/{personKey}       { name, role, rating, expected, happened, good, improve, at }
```

Skillnad mot skk-arrange: `clubType`, `dogs`, `indoor`, `handling` flyttas in i `params`, vars fält definieras av arrangemangstypen.

## 6. Paketformat (det som gör skalet anpassningsbart)

Ett paket är ren data plus några små funktioner. Förslag:

```js
export default {
  id: "orientering",
  name: "Orientering",
  orgTypes: [{ id: "klubb", name: "Klubb" }, { id: "distrikt", name: "Distrikt" }],
  orgs: [ /* föreningslista: namn + typ */ ],
  params: [   // fält i "Nytt arrangemang"
    { id: "starters", label: "Antal startande", type: "number" },
    { id: "level", label: "Tävlingsklass", type: "select", options: ["nar", "distrikt", "nationell"] },
    { id: "night", label: "Natt", type: "bool" }
  ],
  kinds: [ { id: "medel", name: "Medeldistans", src: "https://…", srcName: "…" } ],
  roles: [
    { id: "tl", kind: "*", name: "Tävlingsledare", desc: "…", when: ev => true },
    { id: "bl", kind: "*", name: "Banläggare", desc: "…" },
    { id: "bk", kind: "*", name: "Bankontrollant", desc: "…", when: ev => ev.params.level !== "nar" }
  ],
  tasks: {    // per roll, stabila id = <roll>-<index>, lägg alltid till sist
    tl: [ { ph: "f", days: -90, text: "…", req: true, if: ev => ev.params.level === "nationell", src: "…" } ]
  },
  logKinds: [ { id: "protest", name: "Protest", rep: "Tävlingsledarrapport" } ],
  quick: [ "Saknas kontroll ", "Skadad löpare vid " ],
  documents: [ { id: "tlrapport", name: "Tävlingsledarrapport", to: ev => "Distriktet", build: ctx => "# …" } ],
  aarQuestions: null  // null = skalets standardfrågor
};
```

Lärdomar från skk-arrange att ta med:
- **Stabila uppgifts-id.** Sparad status pekar på id:t. Lägg nya uppgifter sist, ta aldrig bort, markera utgångna med en flagga.
- **Villkor som funktioner eller deklarativa regler** i stället för enbokstavsflaggor (`"L"`, `"V"`, `"H"`); flaggorna blev svåra att läsa när typerna blev fler.
- **Källa per uppgift** och per typ. Antaganden märks som antaganden.
- **Ordval per paket** (t.ex. "utställningsdag" / "tävlingsdag" / "provdag", "hundar" / "startande").

## 7. Exempel: orientering

Utkast att verifiera mot SOFT:s dokument innan något byggs.

- **Roller:** tävlingsledare, biträdande tävlingsledare, banläggare, bankontrollant (förbundets kontrollant), tävlingskontrollant, sekretariat/anmälan, start, mål och tidtagning (SportIdent/emit), resultat och speaker, arena/bygg, parkering, servering, sjukvård, markägar- och myndighetskontakt, miljö/vilt.
- **Parametrar:** antal startande, tävlingsklass (närtävling, distriktstävling, nationell), distans/form (sprint, medel, lång, stafett, natt), arenatyp.
- **Dokument:** tävlingsledarrapport, resultat till Eventor, rapport/tack till markägare, ev. rapport till kommun eller länsstyrelse, sjukvårds- och olycksrapport.
- **Händelser:** protest, skadad/saknad löpare (efterlysning vid målgång, "alla ute ur skogen"-kontroll), felaktig kontroll, tidtagningsfel.
- **Meddelanden/Ja-Nej:** "Är alla löpare i mål?" till start/mål, "Kontroll 47 på plats?" till banläggare.
- **Integration:** Eventor har ett dokumenterat API för klubbar med API-nyckel (anmälningar, startlistor, resultat). Bättre läge än i hundsporten, där SKK saknar publikt API.

Källor att läsa:
- [Anvisningar OL-tävlingar 2025](https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf)
- [Checklista för tävlingsledare/tävlingskontrollant](https://orientering.se/media/g45g5tir/checklista-fo-r-ta-vlingsledare-ta-vlingskontrollant-20240228.docx)
- [Banläggar-PM](https://www.orientering.se/media/ar3azwqh/banläggar-pm.pdf), [Bankontrollant-PM](https://www.orientering.se/media/x0basjjq/bankontrollant-pm.pdf)
- [Tävlingsledarrapport (mall)](https://www.orientering.se/media/kvykqgdi/tävlingsledarrapport.docx)
- [TL-utbildning: planering av tävlingen](https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf)
- [Eventor: hämta data via API](https://eventor.orientering.se/Documents/Guide_Eventor_-_Get_data_via_API.pdf)

## 8. Nuvarande paket som ska flyttas ut från skk-arrange

| Paket | Typer | Källor |
|---|---|---|
| Hund – utställning | Utställning (19 roller, 177 uppgifter) | SKK:s utställningshandbok |
| Hund – brukshund | Rallylydnad | SBK:s arrangörskompendium 2026 |
| Hund – retriever | B-prov, working test | SSRK:s anvisningar 2026, WT-regler 2027–2031 |

Idéer från hundsporten som kan bli generella moduler senare:
- **Deltagarkontroll** (ID/vaccination i entrén): importera egen anmälningslista, chipläsare via Bluetooth i tangentbordsläge (iOS Safari saknar Web Bluetooth), foto av papper som reserv. I orientering motsvarar det bricknummerkontroll.
- **Garantitrappa** för kontroller: 1) foto + regelberäkning, 2) avläsning + logg, 3) signerat digitalt intyg.

## 9. Teknik och arbetssätt (beprövat i skk-arrange)

- **Ingen byggkedja i klienten:** ren HTML/CSS/JS, inga ramverk. `core.js` utan DOM (all testbar logik), `app.js` bara rendering och händelser, `store.js` som datalager med utbytbar bakända (localStorage / egen server / Claude-artifact).
- **Server:** Cloudflare Worker + D1, statiska filer från GitHub vid fast commit (`ASSETS_BASE`). Tester av API:t mot `node:sqlite`.
- **Säkerhet:** all data är text; `textContent`/`esc()`, aldrig rå `innerHTML`. Ingen förbundsbranding.
- **Arbetssätt:** trunk based direkt på `main`, inga pull requests. **BDD** med Gherkin på svenska (`# language: sv`) i `features/`, **TDD** med `node:test`. `npm test` grönt före varje commit. README, AGENTS.md och CLAUDE.md uppdateras i samma commit som ändringen.
- **Föreslagen struktur för nya repot:**

```
core/        Sportneutral logik (gäller, förfallodatum, beredskap, rollförslag, svar, AAR, dokumentmotor)
ui/          Skalets gränssnitt
store/       Datalager + synk
worker/      Klubbrum-API (Cloudflare)
packs/       Ett paket per förening/idrott (hund-utstallning, hund-sbk, hund-ssrk, orientering …)
features/    Gherkin för skalet; varje paket har egna features/ med sina regler
```

## 10. Öppna frågor till nästa steg

1. Ett repo per paket, eller paketen i samma repo som skalet?
2. Ska ett klubbrum kunna ha flera paket (en klubb som både har rallylydnad och utställning)?
3. Ska lärdomar (AAR) automatiskt bli nya uppgifter nästa år?
4. Behövs nyckelrotation eller adminroll i klubbrummet?
5. Vilken första sport/förening ska verifiera att skalet är generiskt (orientering föreslås)?
