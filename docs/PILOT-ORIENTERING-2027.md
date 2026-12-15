# Pilot: Stenungsunds OK:s orienteringstävling, april 2027

Utkast. Datum, tävlingstyp och roller fylls i när klubbens underlag finns.

## Syfte

Pröva skalet och orienteringspaketet på en riktig tävling utan att tävlingen blir beroende av appen. Svara på tre frågor:

1. Hittar funktionärerna sina uppgifter snabbare i appen än på papper?
2. Ger beredskapsöversikten tävlingsledaren en bättre bild av läget veckorna före?
3. Fungerar meddelanden och händelselogg på tävlingsdagen, och blir rapporterna efteråt enklare att skriva?

## Grundprincip: papper och app parallellt

- **Papperet är facit.** Klubbens vanliga checklistor används som vanligt. Ingen uppgift får finnas bara i appen.
- **Appen speglar papperet.** Klubbens egna checklistor läggs in i orienteringspaketet med klubben som källa, så att samma uppgifter finns på båda ställena.
- **Utskrift ur appen** är tillåten som papperslista, men piloten jämför mot klubbens ordinarie listor.
- **Inga konton.** Funktionärer går med via klubbrummets inbjudningslänk.
- **Reserv på dagen:** telefon och radio som vanligt. Appens meddelanden är ett komplement, inte larmkedjan. Larmplanen för sjukvård och saknad löpare ligger kvar på papper.

## Klubbens system

Stenungsunds OK använder OCAD för karta och banläggning och MeOS för tävlingsadministration. Det väljs när tävlingen skapas i appen. Paketets standardval är fortsatt neutrala, eftersom paketet delas med andra klubbar.

## Vilka som kör appen

Alla funktionärer får länken, men piloten följer särskilt:

| Roll | Varför |
|---|---|
| Tävlingsledare | Beredskapsöversikt och meddelanden till roller |
| Sekretariat | Efteranmälningar och frågor under dagen |
| Mål och tidtagning | "Alla ute ur skogen" och ej startande från start |
| Start | Rapportera ej startande |
| Sjukvård | Händelselogg för olyckor och tillbud |
| Banläggare | Lång checklista före, kontroller in efteråt |

## Tidslinje (T = tävlingsdagen)

| När | Vad | Ansvar |
|---|---|---|
| December–januari | Klubbens checklistor in i paketet (`packs/orientering/`), med källa och stabila id | Mattias + Claude |
| T −12 veckor | Skapa klubbrummet och tävlingen i appen, bjud in TL och nyckelroller | TL |
| T −10 veckor | Kort genomgång (15 min) på klubbmöte: gå med via länken, bocka av, skriva ut | Mattias |
| T −8 till −2 veckor | Funktionärer bockar av i appen och på papper. TL följer beredskapen | Alla |
| T −4 veckor | Generalrepetition av dagen: meddelanden, Ja/Nej-fråga, logg, till exempel på en klubbträning | TL + Mattias |
| T −2 veckor | Frys paketet. Bara rättelser efter det | Mattias |
| T −1 dag | Skriv ut checklistor för dagen ur appen som extra reserv | TL |
| T | Tävling. Papper och app parallellt | Alla |
| T +1 till +14 dagar | Rapporter ur appen (tävlingsledarrapport, markägare), AAR från funktionärerna | TL |
| T +3 veckor | Utvärdering: vad behåller vi, vad ändrar vi i paketet och skalet | Mattias + styrelse |

## Vad vi mäter

- Hur många funktionärer gick med i klubbrummet, och hur många bockade av minst en uppgift.
- Uppgifter som fanns på papper men saknades i appen, och tvärtom (ska vara noll efter frysen).
- Antal meddelanden och Ja/Nej-frågor på tävlingsdagen och hur snabbt de besvarades.
- AAR: snittbetyg och fritextsvar om appen.
- TL:s bedömning: tog rapporterna kortare tid än förra året?

## Integrationer: medvetet utanför piloten

Klubben använder WeUnite som huvudverktyg. WeUnite synkar med Idrottsarenan (medlemmar) och Eventor (tävling, anmälan, resultat). Piloten bygger **ingen** integration:

- Funktionärer läggs in via inbjudningslänken, inte via medlemsregistret.
- Anmälan, startlistor och resultat sköts i Eventor och klubbens tävlingsprogram som vanligt. Appen har bara uppgifterna som påminner om dem.
- Efter piloten bedömer vi om en export av funktionärslista från WeUnite eller Idrottsarenan, eller Eventors API med klubbens egen API-nyckel, är värd att bygga. Inga anrop eller skrapning utan medgivande från respektive tjänst.

## Risker

| Risk | Hantering |
|---|---|
| Dålig täckning i skogen | Appen fungerar lokalt och synkar när nät finns. Papper som reserv |
| Låg digital vana | Kort genomgång, stora knappar, ingen inloggning. Ingen tvingas använda appen |
| Dubbelarbete stör funktionärerna | Bara nyckelrollerna följs. Övriga får välja |
| Appen ger fel bild av beredskapen | Papperet är facit. TL stämmer av vid funktionärsmötet |
| Driften av klubbrummet | Driftsätts senast T −12 veckor, testas vid generalrepetitionen |

## Öppna frågor till klubben

- Exakt datum, tävlingstyp och om det är när- eller distriktstävling.
- Vilka checklistor finns, och vem äger dem i dag?
- Vem är tävlingsledare och vill den vara med i piloten?
- Var ska klubbrummet köras (Cloudflare, webbhotell eller egen server)?
