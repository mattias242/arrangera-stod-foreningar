# Arrangera – stöd för föreningens arrangemang

Ett generiskt, sportneutralt skal för ideella föreningar som arrangerar tävlingar, prov, utställningar och andra evenemang med många funktionärer. Varje förening eller idrott blir ett **paket** (konfiguration och innehåll) ovanpå skalet.

Skalet hjälper med det som brukar brista:

- **Vem gör vad och när** före, under och efter arrangemanget (checklistor per roll med förfallodatum).
- **Överblick**: beredskap totalt, per fas och per roll, försenat och det som förfaller inom 14 dagar.
- **Kommunikation under dagen**: meddelanden till alla eller till en roll, brådskande-markering och Ja/Nej-frågor som låses när alla svarat.
- **Efterarbetet**: händelselogg, rapporter som Markdown och AAR (lärdomar) från funktionärerna.

Underlaget och idéerna bakom finns i [docs/GENERISKT-SKAL.md](docs/GENERISKT-SKAL.md).

## Designprinciper

Utgå från funktionären, inte från systemen. Låg digital vana: stora tryckytor, få steg, **inga konton**. Allt går att skriva ut, papperet följer med som reserv. Varje uppgift visar sin källa, och det som inte är regelkrav märks som förslag. Appen utger sig aldrig för att vara ett förbunds.

## Kom igång

Kräver Node 22.5 eller senare. Inga beroenden att installera.

```sh
npm test       # alla tester + kontroll att varje Gherkin-scenario har ett test
npm run dev    # http://localhost:8787 med klubbrum-API och lokal SQLite-databas
```

Öppna sidan, tryck **Skapa klubbrum** och dela inbjudningslänken med funktionärerna. Den som har länken är med; nyckeln sparas lokalt och tas bort ur adressfältet.

## Struktur

```
core/        Sportneutral logik utan DOM: förfallodatum, rollförslag, checklistor, beredskap,
             meddelanden och Ja/Nej-svar, AAR, föreningsval, dokumentmotor, paketvalidering
store/       Datalager: lokalt först (localStorage), synk mot klubbrummet när nät finns
worker/      Klubbrum-API (Cloudflare Worker + D1) och D1-adapter för node:sqlite
ui/          Gränssnitt i ren HTML/CSS/JS, inga ramverk och ingen byggkedja
packs/       Ett paket per förening/idrott: orientering (utkast), allman (föreningsevenemang)
features/    Gherkin på svenska för skalet; paketens egna regler i packs/<paket>/features/
test/        node:test, ett test per scenario med samma namn
scripts/     dev-server och scenariokontroll
```

## Paket

Ett paket är data plus några små funktioner: roller med villkor (`when`), uppgifter per roll med fas, dagar relativt arrangemangsdagen, villkor (`if`), regelkrav (`req`) eller förslag (`assumption`) och källa (`src`), parametrar som visas i "Nytt arrangemang", händelsetyper, snabbmeddelanden, dokumentmallar och ordval. Se [packs/orientering/index.js](packs/orientering/index.js) och avsnitt 6 i underlaget.

Viktigt: uppgifternas id är `<roll>-<index>`. Lägg nya uppgifter sist och ta aldrig bort någon; markera utgångna med `retired: true`.

Nuvarande paket:

| Paket | Status |
|---|---|
| `orientering` | Utkast. Alla uppgifter är märkta som förslag tills de verifierats mot SOFT:s anvisningar. |
| `allman` | Allmänt föreningsevenemang (marknad, fest, turnering). Visar att skalet inte är bundet till idrott. |

Hundpaketen från Utställningskollen (`skk-arrange`) är inte flyttade hit ännu.

## Klubbrum-API

```
GET    /api/sync?since=<cursor>   ändringar sedan cursor (sidor om 500)
PUT    /api/doc   { path, data }  spara dokument
DELETE /api/doc?path=<path>       ta bort dokument
```

Rummet anges med headern `X-Room-Key`. Servern lagrar bara SHA-256 av nyckeln, rummen är åtskilda och bara kända sökvägar accepteras (se `validPath` i `core/core.js`).

Datamodell:

```
events/{eventId}                         { name, pack, kind, org, orgType, date, place, params, skipRoles, addRoles, created }
events/{eventId}/checks/{taskId}         { done, na, by, role, at, note }
events/{eventId}/people/{personKey}      { name, roles, at }
events/{eventId}/msgs/{id}               { to, text, urgent, ask, closed, fromName, fromRole, fromKey, at }
events/{eventId}/answers/{msgId-personKey} { msg, key, name, answer, at }
events/{eventId}/log/{id}                { kind, text, byName, byRole, at }
events/{eventId}/aar/{personKey}         { name, role, rating, expected, happened, good, improve, at }
```

Varje arrangemang har eget `pack`, så ett klubbrum kan ha arrangemang från flera paket.

### Driftsätta på Cloudflare

1. `cd worker && cp wrangler.toml.example wrangler.toml`
2. `npx wrangler d1 create arrangera-klubbrum` och fyll i `database_id`.
3. `npx wrangler d1 execute arrangera-klubbrum --remote --file=schema.sql`
4. Sätt `ASSETS_BASE` till `https://raw.githubusercontent.com/<ägare>/arrangera-stod-foreningar/<commit>` så serveras klienten från en fast commit.
5. `npx wrangler deploy`

## Arbetssätt och bidrag

Små steg, Gherkin (BDD), TDD med `node:test` och trunk based med många små commits. Se [AGENTS.md](AGENTS.md). Vill du bygga en app för din idrott eller bidra tillbaka, läs [CONTRIBUTING.md](CONTRIBUTING.md).

## Licens

[MPL 2.0](LICENSE). Bygg gärna egna paket i egna filer; förbättringar av skalets filer delas tillbaka.
