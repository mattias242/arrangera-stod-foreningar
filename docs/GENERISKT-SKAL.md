# Generiskt skal för föreningsarrangemang

Underlag för ett nytt repo. Sammanfattar idéerna från Utställningskollen (`mattias242/skk-arrange`) så att de kan återanvändas av andra föreningar och idrotter, t.ex. orientering. Skalet ska vara sportneutralt; varje förening eller idrott blir ett **paket** (konfiguration + innehåll) ovanpå.

Senast uppdaterad 2026-12-15 (paket som low code-data, fri drift, Lovable-väg, pilot i orientering).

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

## 6. Paketformat: low code (det som gör skalet anpassningsbart)

Ett paket är **data och dokument, inte kod**. En förening ska kunna göra ett paket för sin idrott utan att programmera: roller, checklistor före/under/efter, villkor, meddelandemallar och rapportmallar skrivs i en YAML-fil med svenska nycklar. Kärnan är den enda koden; den läser paketen och visar dem i appen. Kod i ett paket (en funktion som villkor eller rapport) tillåts bara för specialfall.

`packs/<id>/pack.yaml` översätts med `npm run packs` till `pack.js` som webbläsaren läser utan byggsteg. Fel visas med var de sitter.

```yaml
id: orientering
namn: Orientering
ord: { arrangemangsdag: tävlingsdagen, deltagare: startande, arrangemang: tävling }
parametrar:
  - { id: starters, etikett: Antal startande, typ: tal, standard: 200 }
  - id: level
    etikett: Tävlingsklass
    typ: val
    val: [{ id: nar, namn: Närtävling }, { id: distrikt, namn: Distriktstävling }, { id: nationell, namn: Nationell }]
källor:
  anv: { url: "https://orientering.se/…", namn: "SOFT: Anvisningar OL-tävlingar 2025" }
typer: [{ id: medel, namn: Medeldistans, källa: anv }]
roller:
  - { id: tl, namn: Tävlingsledare }
  - { id: bk, namn: Bankontrollant, villkor: { parameter: level, inte: nar } }
uppgifter:            # id = <roll>-<plats i listan>; lägg alltid till sist
  tl:
    - { fas: före, dagar: -90, text: Publicera inbjudan i Eventor, regelkrav: true, källa: anv }
händelser: [{ id: protest, namn: Protest, rapport: Tävlingsledarrapport }]
snabbmeddelanden: ["Saknas kontroll ", "Är alla löpare i mål?"]
dokument:
  - id: tlrapport
    namn: Tävlingsledarrapport
    mottagare: [{ villkor: { parameter: level, är: nationell }, text: Förbundet }, { text: Distriktet }]
    mall: |
      # Tävlingsledarrapport: {{ev.name}}
      {{#log.Tävlingsledarrapport}}
      - {{kindName}}: {{text}}
      {{/log.Tävlingsledarrapport}}
```

**Villkor som data:** `parameter` med `är`, `inte`, `en av`, `minst`, `mer än`, `högst`, `mindre än`; `typ` (arrangemangstyp); `alla`, `någon`, `ingen` för att kombinera. Ogiltiga villkor rapporteras vid validering och gäller aldrig.

**Rapportmallar i Markdown** (Mustache-liknande): `{{ev.name}}`, `{{ev.params.x}}`, `{{word.deltagare}}`, `{{aar.avg}}`, listor med `{{#log.<rapport>}}…{{/…}}` och text för tom lista med `{{^…}}`. Användartext escapas.

Lärdomar från skk-arrange som följer med:
- **Stabila uppgifts-id.** Sparad status pekar på id:t. Lägg nya uppgifter sist, ta aldrig bort, markera utgångna med `utgången: true`.
- **Villkor som deklarativa regler** i stället för enbokstavsflaggor (`"L"`, `"V"`, `"H"`).
- **Källa per uppgift** och per typ. Det som inte är `regelkrav: true` visas som förslag.
- **Ordval per paket** (t.ex. "utställningsdag" / "tävlingsdag" / "provdag", "hundar" / "startande").

## 7. Exempel: orientering

Utkast i `packs/orientering/pack.yaml`. Alla uppgifter är förslag tills de verifierats mot SOFT:s dokument.

**Pilot:** Stenungsunds OK:s tävling i april 2027. Klubbens egna, upparbetade checklistor blir underlag för paketet. Klubben använder WeUnite, som synkar mot Idrottsarenan (medlemmar) och Eventor (tävlingar). Skalet ska vara ett specialverktyg för arrangemanget som synkar mot navet, inte ett nytt register: hämta tävling och funktionärer därifrån, skicka tillbaka det som ska synas utåt.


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

## 9. Teknik, drift och arbetssätt

- **Ingen byggkedja i klienten:** ren HTML/CSS/JS som ES-moduler, inga ramverk. `core/` utan DOM (all testbar logik), `ui/` bara rendering, `store/` som datalager med utbytbar transport.
- **Leverantörsneutral drift** (se `docs/DRIFT.md`), samma API överallt:
  1. *Gratis och enkelt:* Cloudflare Worker + D1 (appens filer inbyggda i workern), eller Supabase + valfri statisk hosting.
  2. *Föreningens webbhotell* (t.ex. HostUp): PHP 8 + SQLite, `server/php/`.
  3. *Egen server eller större skala:* Docker (Node + SQLite) eller Supabase/Postgres.
- **Tre sätt att bygga en egen app:**
  - *Paket utan kod:* skriv `pack.yaml`.
  - *Lovable:* ett litet startpaket (React + Vite, kärnan inbyggd) importeras gratis och byggs vidare i korta steg för att räcka på gratisnivåns credits. Lovable Cloud är standard, eget Supabase ett tillval för den som vill kunna flytta (`docs/LOVABLE.md`).
  - *Själv med Claude Code, Codex m.fl.:* AGENTS.md styr arbetssättet (`docs/BYGG-SJALV.md`).
- **Tema:** standardtemat är grundlayouten från utställningsappen (mörkt sidhuvud, kort, rundade knappar, bottenmeny på mobil, Archivo + Inter, mörkt läge). Färger, typsnitt, namn och logga är variabler i `ui/config.js`, och sidhuvud, logga, beredskapsruta och sidfot kan bytas mot egna delar (`docs/TEMA.md`). Paket har aldrig eget utseende.
- **Säkerhet:** all data är text; `textContent`, aldrig rå `innerHTML`. Rummet identifieras av SHA-256 av nyckeln. Ingen förbundsbranding.
- **Arbetssätt:** trunk based direkt på `main` med många små commits. **BDD** med Gherkin på svenska i `features/` och `packs/<id>/features/`, **TDD** med `node:test` där testnamnet är scenariots namn (kontrolleras av `npm test`). README, AGENTS.md och CLAUDE.md uppdateras i samma commit som ändringen.
- **Licens:** MPL 2.0. Idrottsspecifikt i egna filer får licensieras fritt; ändringar i skalets filer delas tillbaka.
- **Struktur:**

```
core/        Sportneutral logik (villkor, förfallodatum, beredskap, rollförslag, svar, AAR, mallmotor)
ui/          Skalets gränssnitt (ui/config.js väljer lagring)
store/       Datalager + transporter (eget API, Supabase)
worker/      Klubbrum-API för Cloudflare (samma kod körs av server/node.js)
server/      Node-server (Docker) och PHP-variant för webbhotell
supabase/    SQL för Supabase/Postgres
packs/       Ett paket per förening/idrott som YAML (orientering, allman, …)
types/       TypeScript-typer för den som bygger i React/Lovable
features/    Gherkin för skalet; varje paket har egna features/ med sina regler
```

## 10. Öppna frågor till nästa steg

Besvarade (2026-12-15):
- *Ett repo per paket eller samma repo?* Samma repo till att börja med (`packs/`). Varje paket är fristående filer och kan flyttas ut senare.
- *Flera paket i ett klubbrum?* Ja. Varje arrangemang har eget `pack`.
- *Första sport att verifiera skalet?* Orientering, med Stenungsunds OK:s tävling i april 2027 som pilot.

Kvar:
1. Ska lärdomar (AAR) automatiskt bli nya uppgifter nästa år?
2. Behövs nyckelrotation eller adminroll i klubbrummet?
3. Integration: hämta tävling och funktionärer från Eventor/WeUnite i stället för att mata in dem.
4. Flytta hundpaketen från skk-arrange till YAML-paket här.
