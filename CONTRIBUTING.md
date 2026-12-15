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

1. **Skapa ett paket** i `packs/<ditt-paket>/index.js` med roller, uppgifter, parametrar, händelsetyper och dokument. Se `packs/orientering/` som exempel och formatet i [docs/GENERISKT-SKAL.md](docs/GENERISKT-SKAL.md), avsnitt 6.
2. **Registrera paketet** i `packs/index.js`.
3. **Beskriv paketets regler** som Gherkin i `packs/<ditt-paket>/features/` och skriv tester enligt [AGENTS.md](AGENTS.md).
4. **Ange källor.** Varje uppgift som bygger på en regel ska länka till källan (`src`). Det som är klubbens egna förslag märks `assumption: true`.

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
