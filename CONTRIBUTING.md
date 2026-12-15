# Bidra till skalet

Tanken är enkel: **bygg gärna en egen app för din idrott eller förening, och dela tillbaka det som är generellt.** Varje förening ska kunna få en app som passar dem, och varje förbättring av det gemensamma ska komma alla till del.

## Licensen i korthet (MPL 2.0)

Repot är licensierat under [Mozilla Public License 2.0](LICENSE). Den gäller **per fil**:

- **Ändrar du en befintlig fil** i skalet och sprider appen, ska de ändrade filerna publiceras under MPL 2.0. Förbättringar av kärnan kommer alltså tillbaka till alla.
- **Nya filer du lägger till själv**, till exempel ett eget paket för din idrott, ett eget tema eller egna moduler, får du licensiera hur du vill. De får vara öppna eller stängda.
- Koden får kombineras med kod under andra licenser, även kommersiella, och är kompatibel med GPL.
- Licenstexten och upphovsrättsnoteringar ska följa med.

Den som bara kör appen som webbtjänst behöver enligt licensen inte dela sina ändringar. Vi hoppas att du gör det ändå, eftersom det är så skalet blir bättre för alla.

Det här är en sammanfattning, inte juridisk rådgivning. Det är licenstexten som gäller.

## Så bygger du en egen app för din idrott

Skalet är byggt så att det idrottsspecifika ligger i egna filer:

1. **Skapa ett paket** i `packs/<ditt-paket>/pack.yaml`: roller, uppgifter före/under/efter, villkor, parametrar, händelsetyper och rapportmallar i Markdown. Ingen programmering behövs. Utgå från `packs/allman/pack.yaml` eller `packs/orientering/pack.yaml`.
2. **Kör `npm run packs`.** Paketet kontrolleras och översätts till `pack.js`. Felen visas med var de sitter.
3. **Registrera paketet** i `packs/index.js`.
4. **Hänvisa till förbundets dokument via källregistret** (`källa: soft/anvisningar-ol`). Saknas förbundet, lägg till `kallor/<förbund>.yaml` med länkar och versioner, aldrig dokumentens text. Se [docs/KALLREGISTER.md](docs/KALLREGISTER.md).
5. **Beskriv paketets regler** som Gherkin i `packs/<ditt-paket>/features/` och skriv tester enligt [AGENTS.md](AGENTS.md).
6. **Ange källor.** Uppgifter som bygger på en regel får `regelkrav: true` och en `källa`. Allt annat visas som klubbens förslag.

Behöver du ändra i `core/`, `ui/`, `store/` eller `worker/` för att ditt paket ska fungera är det ett tecken på att skalet saknar något generellt. Det är just sådana ändringar vi gärna tar emot.

## Vad vi gärna tar emot

- **Generella förbättringar av kärnan**: ny funktion som fler idrotter har nytta av, buggfixar, tillgänglighet, prestanda.
- **Nya paket** för fler idrotter och föreningar, om du vill dela dem.
- **Idéer** som issue: något du byggt för din idrott som borde bli en gemensam modul (till exempel deltagarkontroll eller rapportmallar).
- **Rättelser av regler och källor** i befintliga paket.

## Så skickar du ett bidrag

1. Följ arbetssättet i [AGENTS.md](AGENTS.md): små steg, ett scenario i Gherkin på svenska, ett test med samma namn som scenariot, minsta möjliga kod.
2. Kör `npm test`. Allt ska vara grönt.
3. Öppna en pull request med en kort beskrivning av beteendet och vilken förening eller idrott det kommer från. Små bidrag är lättare att ta emot än stora.

## Riktlinjer för innehåll

- **Ingen förbundsbranding.** Appen får aldrig ge sken av att vara ett förbunds officiella verktyg.
- **Respektera förbundens data och villkor.** Använd publika API:er eller import av egna exportfiler. Ingen skrapning eller anrop till interna tjänster utan skriftligt medgivande.
- **Inga personuppgifter i repot**, inte heller i testdata.
- Skriv för funktionären: enkelt språk, få steg, stora knappar.

Genom att skicka ett bidrag godkänner du att det licensieras under MPL 2.0.
