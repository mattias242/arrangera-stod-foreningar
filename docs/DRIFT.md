# Driftguide

Skalet är leverantörsneutralt. Webbappen är statiska filer (ren HTML/CSS/JS), och klubbrummet är ett litet API med tre anrop. Välj den nivå som passar föreningen. Alla varianter följer samma API, så appen och datan ser likadana ut.

| Nivå | Passar | Lagring | Kostnad |
|---|---|---|---|
| 1. Gratis och enkelt | En förening som vill komma igång | Cloudflare Worker + D1, eller Supabase | 0 kr inom gratisnivåerna |
| 2. Föreningens webbhotell | Föreningen har redan ett webbhotell (t.ex. HostUp, Loopia, One.com) | PHP + SQLite | Ingår i webbhotellet |
| 3. Egen server eller större skala | Distrikt, förbund eller en plattform som driftar åt många | Docker (Node + SQLite) eller Supabase/Postgres | Från ett par tior i månaden |

## API:t som alla varianter har

```
GET    /api/sync?since=<cursor>   ändringar sedan cursor (sidor om 500)
PUT    /api/doc   { path, data }  spara ett dokument
DELETE /api/doc?path=<path>       ta bort ett dokument
```

Valfritt: webbnotiser (`/api/push/key`, `/api/push`) i Cloudflare- och Node-varianterna när servern har VAPID-nycklar. Se [NOTISER.md](NOTISER.md).

Fullständig beskrivning i OpenAPI 3.1: [openapi.yaml](openapi.yaml) (lämnas också ut på `/api/openapi.yaml` av Cloudflare- och Node-varianterna). Rummet anges med headern `X-Room-Key` (nyckeln från inbjudningslänken). Servern sparar bara SHA-256 av nyckeln. Bara kända sökvägar accepteras (`validPath` i `core/core.js`). Testerna i `test/klubbrum-api.test.js` och `test/drift.test.js` kör samma scenarier mot Cloudflare-koden, Node-servern och PHP-varianten.

## Nivå 1a: Cloudflare (Worker + D1)

Appens filer byggs in i workern, så inget annat behövs.

```sh
npm install
npm run build:cloudflare                 # bygger in ui/, core/, store/, packs/ i workern
cd worker
cp wrangler.toml.example wrangler.toml
npx wrangler d1 create arrangera-klubbrum       # klistra in database_id i wrangler.toml
npx wrangler d1 execute arrangera-klubbrum --remote --file=schema.sql
npx wrangler deploy
# Notiser (valfritt): npm run vapid, sedan wrangler secret put för de tre värdena (NOTISER.md)
```

**Uppdatering:** `schema.sql` och `supabase/klubbrum.sql` går att köra igen utan att data försvinner. Kör dem efter en uppdatering som ändrar databasen (till exempel adminlänken, som behöver tabellen `admins`).

Appen finns sedan på `https://arrangera-klubbrum.<ditt-konto>.workers.dev/`. Egen domän läggs till under Workers > Settings > Domains.

## Nivå 1b: Supabase + valfri statisk hosting

1. Skapa ett projekt på supabase.com. Öppna SQL Editor, klistra in [supabase/klubbrum.sql](../supabase/klubbrum.sql) och kör.
2. Skriv i `ui/config.js`:
   ```js
   export default { supabase: { url: "https://<projekt>.supabase.co", anonKey: "<anon public key>" } };
   ```
   Anon-nyckeln är publik. Tabellerna är stängda; appen kan bara anropa funktionerna `arr_put`, `arr_del`, `arr_sync`, `arr_admin` och `arr_admin_claim`, och de kräver klubbrumsnyckeln. Klubbinfo kräver dessutom adminnyckeln.
3. Lägg upp mapparna `ui/`, `core/`, `store/` och `packs/` på valfri statisk hosting (Cloudflare Pages, Netlify, GitHub Pages, webbhotell). Appen öppnas på `<adress>/ui/`.

## Nivå 2: Webbhotell med PHP (t.ex. HostUp)

De flesta svenska webbhotell har PHP 8 med SQLite. Ingen Node behövs.

1. Ladda upp mapparna `ui/`, `core/`, `store/`, `packs/` och `server/php/` till webbroten (eller en undermapp) med FTP eller filhanteraren.
2. Kopiera `server/php/.htaccess.webbrot` till `.htaccess` i samma mapp. Den skickar `api/sync` och `api/doc` till PHP och stänger allt annat.
3. Lägg helst databasen utanför webbroten: skapa `server/php/config.php` med
   ```php
   <?php return ['data' => '/home/<konto>/arrangera-data'];
   ```
   Utan config hamnar den i `server/php/data/`, som får en egen `.htaccess` som nekar åtkomst.
4. Öppna `https://<er-domän>/ui/` och skapa ett klubbrum.

Kontrollera med webbhotellet att `mod_rewrite` och PHP-tillägget `pdo_sqlite` är på. Har webbhotellet Node.js-stöd (ofta "Setup Node.js App" i cPanel) går det också att köra Node-servern enligt nivå 3.

Provkör lokalt: `php -S 127.0.0.1:8080 -t . server/php/router.php`.

## Nivå 3: Egen server, VPS eller Fly.io (Docker)

```sh
docker build -t arrangera .
docker run -d -p 8787:8787 -v arrangera-data:/data --restart unless-stopped arrangera
```

Lägg en omvänd proxy med HTTPS framför (Caddy, nginx eller värdens egen). Utan Docker: `npm start` (Node 22.5 eller senare), med `PORT` och `DB_FILE` som miljövariabler.

För större skala, eller när en plattform driftar åt många föreningar, passar Supabase eller egen Postgres med samma SQL som i nivå 1b.

## Pilotmiljön

Pilotversionen körs på **https://arrangera-klubbrum.mattias-wahlberg.workers.dev/** (Cloudflare Worker `arrangera-klubbrum` med D1-databasen `arrangera-klubbrum`, västra Europa). Workern serverar appens filer från en fast commit på GitHub via `ASSETS_BASE`, så en ny version av appen kräver en ny driftsättning med uppdaterad commit.

## Säkerhetskopior

- **Cloudflare D1:** Time Travel ger återställning 30 dagar bakåt. Export: `npx wrangler d1 export arrangera-klubbrum --remote --output=backup.sql`.
- **SQLite (PHP, Node, Docker):** kopiera databasfilen när servern står still, eller `sqlite3 klubbrum.sqlite ".backup backup.sqlite"`.
- **Supabase:** dagliga säkerhetskopior ingår i betalnivåerna; annars `pg_dump`.

## Att tänka på

- Inbjudningslänken är behörigheten. Dela den bara med funktionärer. Ett nytt klubbrum (ny länk) är i dag sättet att stänga ute någon.
- Spara inga känsliga personuppgifter i fritextfälten. Appen behöver bara namn och roll.
