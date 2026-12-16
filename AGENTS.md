# AGENTS.md – så bygger vi

Gäller alla som bidrar till repot, människor som AI-agenter. `CLAUDE.md` pekar hit.

## Arbetssätt i korthet

1. **Små, korta steg.** Ett steg = ett beteende. Hellre tio commits på en timme än en stor på en dag.
2. **BDD först.** Varje beteende beskrivs som ett scenario i Gherkin på svenska innan det byggs.
3. **TDD utifrån Gherkin.** Scenariot blir ett test som först är rött, sedan grönt med minsta möjliga kod, sedan städat.
4. **Trunk based.** Vi arbetar mot `main` med många små commits. Inga långlivade grenar. Varje commit lämnar `main` grön och körbar.

## Ett steg, i ordning

1. **Beskriv beteendet** i en `.feature`-fil under `features/` (skalet) eller `packs/<paket>/features/` (paketets regler). Skriv på svenska med `# language: sv`:

   ```gherkin
   # language: sv
   Egenskap: Beredskapsöversikt
     Scenario: Ej aktuella uppgifter räknas inte
       Givet ett arrangemang med två uppgifter
       När en uppgift markeras som ej aktuell
       Så är beredskapen räknad på en uppgift
   ```

2. **Skriv testet** i `test/` med `node:test`. Testets namn är scenariots namn, ordagrant, så att vi kan spåra test ↔ scenario. `npm test` kontrollerar att varje scenario har ett test med samma namn.
3. **Kör `npm test` och se det bli rött.** Ett test som aldrig varit rött bevisar ingenting.
4. **Skriv minsta möjliga kod** som gör testet grönt.
5. **Städa** (refaktorera) med testerna gröna.
6. **Uppdatera dokumentationen** (README, AGENTS.md, CLAUDE.md) i samma commit om beteendet eller arbetssättet ändrats.
7. **Committa.** `npm test` ska vara grönt före varje commit. Ett steg per commit.

## Commits

- Kort rubrik på svenska i imperativ, max ~60 tecken: `Räkna inte ej aktuella uppgifter i beredskapen`.
- Scenario, test och kod för samma beteende hör till samma commit.
- Bryt inte bygget. Kan något inte bli klart, lägg det bakom att det inte syns i gränssnittet hellre än på en gren.
- Rena omstruktureringar committas separat från nya beteenden.

## Arkitekturregler

- **Ingen byggkedja i klienten.** Ren HTML/CSS/JS som ES-moduler, inga ramverk, inga beroenden i webbläsaren.
- **`core/` har ingen DOM.** All logik som går att testa ligger där. `ui/` gör bara rendering och händelser.
- **`store/`** är datalagret med utbytbar lagring lokalt och utbytbar transport (eget klubbrum-API eller Supabase).
- **Leverantörsneutral drift.** Klubbrum-API:t finns i `worker/` (Cloudflare, även körd av `server/node.js` och Docker), `server/php/` (webbhotell) och `supabase/klubbrum.sql`. Alla följer samma API, beskrivet i `docs/openapi.yaml`; ändras API:t ska specifikationen, alla varianter och deras tester ändras i samma commit.
- **Tema:** färger, typsnitt, namn och logga är variabler (`core/theme.js`, sätts i `ui/config.js`). `ui/style.css` använder bara variablerna, aldrig fasta färger utom vitt på röd/grön. Nya utbytbara delar läggs till i `COMPONENTS` och `ui/components.js` med test. Se `docs/TEMA.md`.
- **`packs/`** innehåller ett paket per förening/idrott som YAML (data, inte kod), aldrig egen UI.
- **`types/`** ska hållas i takt med de exporterade funktionerna i `core/` och `store/`, eftersom Lovable- och React-appar använder dem.
- **Säkerhet:** all data är text. Använd `textContent`/`esc()`, aldrig rå `innerHTML` med data.

## Regler för paket

- **Paket är data (low code).** Ett paket skrivs i `packs/<id>/pack.yaml` med svenska nycklar och översätts med `npm run packs` till `pack.js`. Ändra aldrig `pack.js` för hand; ett test stoppar om den inte är i takt med YAML-filen.
- **Stabila uppgifts-id** (`<roll>-<index>`). Lägg nya uppgifter sist, ta aldrig bort en uppgift. Markera utgångna med `utgången: true`.
- **Villkor som data** (`villkor: { parameter: level, inte: nar }`, `minst`, `typ`, `alla`, `någon`, `ingen`), inte kod eller enbokstavsflaggor. Kod (en funktion) tillåts bara för specialfall som inte går att uttrycka som data.
- **Rapporter som Markdown-mallar** (`mall:` med `{{ev.name}}`, `{{#log.Rapportnamn}}…{{/log.Rapportnamn}}`).
- **Källa per uppgift** (`källa:`). Det som inte är `regelkrav: true` visas som klubbens förslag.
- **Förbundens dokument via källregistret.** Alla RF:s förbund finns i `kallor/`; de som saknar dokument har `status: ej inventerat`. Hänvisa med `<förbund>/<dokument>` till `kallor/<förbund>.yaml` i stället för fasta adresser, och sätt `källdatum`. Registret innehåller bara hänvisningar och versioner, aldrig dokumentens text. Ta aldrig bort en version; lägg en ny sist med `från:`. Kör `npm run kallor` efter ändringar. Se `docs/KALLREGISTER.md`.
- **Ingen förbundsbranding.** Appen utger sig aldrig för att vara förbundets.
- **Respektera förbundens data.** Inga anrop till interna tjänster eller skrapning utan skriftligt medgivande.

## Designprinciper att testa mot

Låg digital vana och hög medelålder: stora tryckytor (minst 44 px), 16 px i fält, få steg, inga konton. Allt ska gå att skriva ut. Se `README.md` för helheten.

## Kommandon

```sh
npm install     # en gång: utvecklingsberoenden (YAML-tolken för paketen)
npm test        # alla tester + kontroll att varje scenario har ett test
npm run packs   # översätt packs/*/pack.yaml till pack.js (kör även npm run kallor)
npm run kallor  # kontrollera kallor/*.yaml och skriv kallor/index.json
npm run kallor:oversyn  # paketuppgifter byggda mot en äldre utgåva
npm run dev     # lokal server med klubbrum-API på http://localhost:8787

npm run lovable # startpaketet för Lovable -> dist/arrangera-lovable-start.zip
npm run vapid   # VAPID-nyckelpar för webbnotiser (docs/NOTISER.md)

# Guider: docs/NOTISER.md, docs/DRIFT.md, docs/LOVABLE.md, docs/BYGG-SJALV.md, docs/TEMA.md, docs/KALLREGISTER.md
```

## Licens och bidrag

Repot är under MPL 2.0. Idrottsspecifikt läggs i egna filer under `packs/`; generella förbättringar görs i skalet och delas tillbaka. Se [CONTRIBUTING.md](CONTRIBUTING.md).
