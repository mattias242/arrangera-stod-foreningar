# Bygg din egen app i Lovable

Lovable bygger webbappar i React åt dig. Den här guiden är gjord för att räcka långt på Lovables
gratisnivå, som ger ungefär 5 credits per dag (högst 30 i månaden). En stor förfrågning som "bygg
hela appen" kan ta en hel dags credits och ändå behöva rättas, så vi gör tvärtom:

1. Du **importerar ett färdigt startpaket**. Första importen kostar inga credits.
2. Du bygger vidare med **korta steg, ett steg per meddelande**. Ett litet steg kostar ungefär en
   halv till en credit.

Du behöver inget eget Supabase-konto. Lovables inbyggda backend, **Lovable Cloud**, räcker. Ett eget
Supabase-projekt är ett tillval för den som vill äga databasen själv och kunna flytta från Lovable
senare (se sist).

## Varför startpaketet sparar credits

- Kärnan (roller, checklistor, beredskap, meddelanden, rapporter och orienteringspaketet) ligger
  färdig i `src/arrangera/`. Lovable behöver inte skriva den logiken, bara gränssnittet.
- Inget installeras från GitHub, så Lovable fastnar inte i felsökning av beroenden.
- En kort API-beskrivning (`src/arrangera/README.md`) gör att Lovable inte behöver läsa kärnans kod.

## Steg 0: importera startpaketet (gratis)

1. Hämta **arrangera-lovable-start.zip**. Den byggs med `npm run lovable` i skalets repo och skrivs
   till `dist/`.
2. I Lovable: tryck **+** i promptfältet, välj **Import project to Lovable → Upload code** och
   släpp zip-filen där. Vänta tills importen är klar.
3. Öppna **Project settings → Knowledge** och klistra in:

```text
src/arrangera/ är en färdig kärna (MPL 2.0). Läs den inte och ändra den aldrig.
Funktionerna och datamodellen står i src/arrangera/README.md. Skriv bara gränssnittet.
Gör små ändringar, en vy i taget. Svenska texter, minst 44 px tryckytor, hög kontrast.
```

Nu har du en app som skapar arrangemang, visar beredskapen och bockar av orienteringens checklista.
Allt sparas i webbläsaren tills du kopplar på synk i steg 3.

## Steg 1–7: ett steg per meddelande

Klistra in ett steg, prova resultatet och gå vidare först när det fungerar. Använd **Chat mode**
(billigare) för frågor och **Build mode** för ändringar.

**Steg 1. Flikar**

```text
Lägg till flikar i arrangemangsvyn: Översikt (beredskapen som finns nu), Checklista (listan som
finns nu) och Roller. Fliken Roller listar activeRoles(pack, ev) med namn och antal uppgifter
från tasksForRole. Ändra inget i src/arrangera.
```

**Steg 2. Jag och mina roller**

```text
I fliken Roller: ett fält för mitt namn och kryssrutor för mina roller. Spara i
events/{id}/people/{personKey} som { name, roles }, där personKey är ett newId() som sparas i
localStorage. I Checklista: ett val "Mina roller / Alla roller" som filtrerar uppgifterna på
t.role. Sätt by till mitt namn när jag bockar av.
```

**Steg 3. Dela med funktionärerna via Lovable Cloud**

```text
Aktivera Lovable Cloud. Kör innehållet i src/arrangera/supabase/klubbrum.sql som en migration.
Skapa sedan lagret med createStore({ backend, transport: supabaseTransport({ client: supabase,
key: roomKey }) }) från src/arrangera/store/store.js. roomKey läses med keyFromUrl(location.href)
eller skapas med newRoomKey() och sparas i localStorage. Anropa store.sync() vid start, var
15:e sekund och efter varje ändring.
```

**Steg 4. Inbjudningslänk**

```text
På startsidan: en ruta "Klubbrum" som visar inviteLink(location.href, roomKey) med en knapp
"Kopiera länken" och texten "Dela länken bara med funktionärer. Den som har länken kan se och
ändra allt." Visa också om synken fungerar och när den senast lyckades.
```

**Steg 5. Meddelanden**

```text
Ny flik Meddelanden. Formulär: Till (Alla eller en roll), text, Brådskande, Ja/Nej-fråga. Spara i
events/{id}/msgs/{newId()}. Visa listan nyast först; brådskande med röd kant. Ja/Nej-svar sparas i
events/{id}/answers/{msgId}-{personKey} och räknas med tallyAnswers. Antal olästa (unreadCount)
som en röd siffra på fliken.
```

**Steg 6. Dokument och efteråt**

```text
Ny flik Dokument: lista documentsFor(pack), och när man trycker visas buildDocument(pack, docId,
{ ev, checks, log, aar, people, msgs }).markdown med knapparna Kopiera och Ladda ner. Ny flik
Efteråt: betyg 1–5 och fritextfrågorna i pack.aarQuestions, sparas i events/{id}/aar/{personKey}.
Visa summarizeAar för alla svar.
```

**Steg 7. Föreningens utseende**

```text
Byt temat i App.tsx: resolveTheme({ name: "Stenungsunds OK", colors: { brand: "#1f6f43",
"brand-deep": "#0f3d24" } }). Lägg till en meny i nederkant på mobilen med ikoner för flikarna och
låt den ligga under sidhuvudet på breda skärmar.
```

Byt namn och färger till din förenings. Vill du ha en logga: ladda upp bilden i chatten och be
Lovable lägga den i sidhuvudet.

## Spara credits

- Ett steg per meddelande. Hellre tre små än ett stort.
- Ställ frågor i **Chat mode**; det kostar en bråkdel av en credit.
- Blir det fel: klistra in bara felmeddelandet och skriv "rätta bara det här felet".
- Be aldrig Lovable "läsa igenom projektet" eller ändra i `src/arrangera/`.
- Under **More options → Credits used** på varje svar ser du vad det kostade.

## Tillval: eget Supabase

Vill föreningen äga databasen själv och kunna flytta appen från Lovable senare, koppla ett eget
Supabase-projekt i stället för Lovable Cloud. Det går inte att flytta från Lovable Cloud till eget
Supabase i ett steg, så bestäm dig gärna innan ni har riktig data.

1. Skapa ett gratis projekt på supabase.com och kör `src/arrangera/supabase/klubbrum.sql` i SQL Editor.
2. Koppla projektet i Lovable (**Integrations → Supabase**).
3. Använd steg 3 ovan, men byt första meningen mot:

```text
Använd det kopplade Supabase-projektet (inte Lovable Cloud). Tabellen och funktionerna finns redan.
```

Samma databas fungerar också med skalets egen webbapp (se [DRIFT.md](DRIFT.md)), så föreningen kan
byta mellan Lovable-appen och skalets app utan att flytta data.

## Bra att veta

- Kärnan i `src/arrangera/` är en kopia av skalet vid en viss version. Hämta ett nytt startpaket och
  byt ut mappen för att få rättelser, eller installera skalet som npm-paket
  (`npm install github:mattias242/arrangera-stod-foreningar`) när du har fler credits.
- Temat finns även som modul (`arrangera-stod-foreningar/theme`), se [TEMA.md](TEMA.md).
- Allt som är skrivet i Lovable och som bara gäller din förening får du licensiera som du vill.
  Ändringar i skalets egna filer delas under MPL 2.0.
