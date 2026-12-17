# Arrangera – stöd för föreningens arrangemang

Ett generiskt, sportneutralt skal för ideella föreningar som arrangerar tävlingar, prov, utställningar och andra evenemang med många funktionärer. Varje förening eller idrott blir ett **paket** (konfiguration och innehåll) ovanpå skalet.

Skalet hjälper med det som brukar brista:

- **Vem gör vad och när** före, under och efter arrangemanget (checklistor per roll med förfallodatum).
- **Överblick**: beredskap totalt, per fas och per roll, försenat och det som förfaller inom 14 dagar.
- **Kommunikation under dagen**: meddelanden till alla eller till en roll, brådskande-markering och Ja/Nej-frågor som låses när alla svarat. Notiser i telefonen (iPhone och Android) via Web Push, se [docs/NOTISER.md](docs/NOTISER.md).
- **Efterarbetet**: händelselogg, rapporter som Markdown och AAR (lärdomar) från funktionärerna.

Underlaget och idéerna bakom finns i [docs/GENERISKT-SKAL.md](docs/GENERISKT-SKAL.md).

## Designprinciper

Utgå från funktionären, inte från systemen. Låg digital vana: stora tryckytor, få steg, **inga konton**. Allt går att skriva ut, papperet följer med som reserv. Varje uppgift visar sin källa, och det som inte är regelkrav märks som förslag. Appen utger sig aldrig för att vara ett förbunds.

**Pilot:** https://arrangera-klubbrum.mattias-wahlberg.workers.dev/ (Cloudflare, för test).

## Tre sätt att få en app för din förening

1. **Utan kod:** skriv ett paket för din idrott i YAML (`packs/<id>/pack.yaml`): roller, checklistor, villkor och rapportmallar. Se [CONTRIBUTING.md](CONTRIBUTING.md).
2. **I Lovable:** importera startpaketet (`npm run lovable` ger en zip med kärnan inbyggd, första importen är gratis) och bygg vidare i korta steg. Lovable Cloud räcker som databas; eget Supabase är ett tillval. Se [docs/LOVABLE.md](docs/LOVABLE.md).
3. **Själv med en AI-agent** (Claude Code, Codex m.fl.): [docs/BYGG-SJALV.md](docs/BYGG-SJALV.md) och [AGENTS.md](AGENTS.md).

Driften är fri: Cloudflare, Supabase, ett vanligt webbhotell med PHP (t.ex. HostUp) eller egen server med Docker. Se [docs/DRIFT.md](docs/DRIFT.md).

## Kom igång

Kräver Node 22.5 eller senare.

```sh
npm install           # YAML-tolken för paketen
npm test              # alla tester + kontroll att varje Gherkin-scenario har ett test
npm run dev           # http://localhost:8787 med klubbrum-API och lokal SQLite-databas
npm run packs         # översätt packs/*/pack.yaml till pack.js efter ändringar
npm run kallor        # kontrollera källregistret och skriv kallor/index.json
npm run kallor:oversyn   # uppgifter som byggts mot en äldre utgåva av förbundets regler
npm run build:cloudflare   # bygg in appen i Cloudflare-workern
npm start             # Node-servern för drift (PORT, DB_FILE)
```

Öppna sidan, tryck **Skapa klubbrum** och dela inbjudningslänken med funktionärerna. Den som har länken är med; nyckeln sparas lokalt och tas bort ur adressfältet.

Den som skapar klubbrummet blir klubbens administratör och får en egen **adminlänk** under Klubbrum. Bara med den går det att ändra klubbinfo (klubbens namn, hemort, kontakt och standardval per idrottspaket). Alla andra ser klubbinfo men kan inte ändra den.

## Struktur

```
core/        Sportneutral logik utan DOM: villkor, förfallodatum, rollförslag, checklistor, beredskap,
             meddelanden och Ja/Nej-svar, AAR, föreningsval, mallmotor för rapporter, paketvalidering,
             tema (core/theme.js)
store/       Datalager: lokalt först, synk via transport (eget klubbrum-API eller Supabase)
worker/      Klubbrum-API för Cloudflare Worker + D1 (samma kod körs av Node-servern)
server/      Node-server (även Docker-imagen) och PHP-variant för webbhotell
supabase/    SQL för Supabase/Postgres
ui/          Gränssnitt i ren HTML/CSS/JS, inga ramverk; ui/config.js väljer lagring, tema och utbytbara delar
packs/       Ett paket per förening/idrott som YAML: orientering (utkast), allman (föreningsevenemang)
kallor/      Källregistret: alla RF:s specialförbund, var deras regler finns och vilken version som gäller (docs/KALLREGISTER.md)
types/       TypeScript-typer för den som bygger i React/Lovable
features/    Gherkin på svenska för skalet; paketens egna regler i packs/<paket>/features/
test/        node:test, ett test per scenario med samma namn
docs/        Underlag, driftguide, Lovable-guide, bygga själv, tema (docs/TEMA.md), källregistret
lovable/     Startpaketet för Lovable (React + Vite); kärnan kopieras in av npm run lovable
```

## Paket

Ett paket är data: roller med villkor, uppgifter per roll (fas, dagar relativt arrangemangsdagen, villkor, `regelkrav` och `källa`), parametrar som visas i "Nytt arrangemang", händelsetyper, snabbmeddelanden, rapportmallar i Markdown och ordval. Se [packs/orientering/pack.yaml](packs/orientering/pack.yaml) och avsnitt 6 i underlaget.

Källor hänvisar helst till **källregistret** (`källa: soft/anvisningar-ol`), så att uppgiften alltid pekar på förbundets gällande utgåva och det syns när en ny kommer. Registret innehåller inga dokument, bara hänvisningar med version, och kan användas av alla som bygger egna appar. Se [docs/KALLREGISTER.md](docs/KALLREGISTER.md).

Uppgifternas id är `<roll>-<plats i listan>`. Lägg nya uppgifter sist och ta aldrig bort någon; skriv `utgången: true` i stället.

| Paket | Status |
|---|---|
| `orientering` | Utkast. Alla uppgifter är förslag tills de verifierats mot SOFT:s anvisningar. Pilot: Stenungsunds OK, april 2027. |
| `allman` | Allmänt föreningsevenemang (marknad, fest, turnering). Visar att skalet inte är bundet till idrott. |

Hundpaketen från Utställningskollen (`skk-arrange`) är inte flyttade hit ännu.

## Klubbrum-API och datamodell

```
GET    /api/sync?since=<cursor>   ändringar sedan cursor (sidor om 500)
PUT    /api/doc   { path, data }  spara dokument
DELETE /api/doc?path=<path>       ta bort dokument
```

Hela API:t är beskrivet i OpenAPI 3.1: [docs/openapi.yaml](docs/openapi.yaml). Servern lämnar ut den på `/api/openapi.yaml`, så den kan öppnas i [Swagger Editor](https://editor.swagger.io/?url=https://arrangera-klubbrum.mattias-wahlberg.workers.dev/api/openapi.yaml) eller läsas in i Postman, Lovable och andra verktyg.

Rummet anges med headern `X-Room-Key`. Servern lagrar bara SHA-256 av nyckeln, rummen är åtskilda och bara kända sökvägar accepteras (`validPath` i `core/core.js`). Supabase-varianten har samma modell via funktionerna `arr_put`, `arr_del` och `arr_sync`.

```
events/{eventId}                           { name, pack, kind, org, orgType, date, place, params, skipRoles, addRoles, created }
events/{eventId}/checks/{taskId}           { done, na, by, role, at, note }
events/{eventId}/people/{personKey}        { name, roles, at }
events/{eventId}/msgs/{id}                 { to, text, urgent, ask, closed, fromName, fromRole, fromKey, at }
events/{eventId}/answers/{msgId-personKey} { msg, key, name, answer, at }
events/{eventId}/log/{id}                  { kind, text, byName, byRole, at }
events/{eventId}/aar/{personKey}           { name, role, rating, expected, happened, good, improve, at }
```

Varje arrangemang har eget `pack`, så ett klubbrum kan ha arrangemang från flera paket.

## Arbetssätt och bidrag

Små steg, Gherkin (BDD), TDD med `node:test` och trunk based med många små commits. Se [AGENTS.md](AGENTS.md). Vill du bygga en app för din idrott eller bidra tillbaka, läs [CONTRIBUTING.md](CONTRIBUTING.md).

## Licens

[MPL 2.0](LICENSE). Bygg gärna egna paket i egna filer; förbättringar av skalets filer delas tillbaka.
