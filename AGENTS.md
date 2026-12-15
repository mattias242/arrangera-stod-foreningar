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
- **`store/`** är datalagret med utbytbar bakända (minne, localStorage, klubbrum-API).
- **`worker/`** är klubbrum-API:t (Cloudflare Worker + D1). Testas mot `node:sqlite`.
- **`packs/`** innehåller ett paket per förening/idrott. Paket är data plus små funktioner, aldrig egen UI.
- **Säkerhet:** all data är text. Använd `textContent`/`esc()`, aldrig rå `innerHTML` med data.

## Regler för paket

- **Stabila uppgifts-id** (`<roll>-<index>`). Lägg nya uppgifter sist, ta aldrig bort en uppgift. Markera utgångna med `retired: true`.
- **Villkor som funktioner** (`when`, `if`) som läser `ev.params`, inte enbokstavsflaggor.
- **Källa per uppgift** (`src`, `srcName`). Det som inte är regelkrav märks `assumption: true` och visas som klubbens förslag.
- **Ingen förbundsbranding.** Appen utger sig aldrig för att vara förbundets.
- **Respektera förbundens data.** Inga anrop till interna tjänster eller skrapning utan skriftligt medgivande.

## Designprinciper att testa mot

Låg digital vana och hög medelålder: stora tryckytor (minst 44 px), 16 px i fält, få steg, inga konton. Allt ska gå att skriva ut. Se `README.md` för helheten.

## Kommandon

```sh
npm test        # alla tester + kontroll att varje scenario har ett test
npm run dev     # lokal server med klubbrum-API på http://localhost:8787
```

## Licens och bidrag

Repot är under MPL 2.0. Idrottsspecifikt läggs i egna filer under `packs/`; generella förbättringar görs i skalet och delas tillbaka. Se [CONTRIBUTING.md](CONTRIBUTING.md).
