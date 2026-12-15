# Bygg din egen app i Lovable

Lovable bygger webbappar i React, Vite och Tailwind med Supabase som databas och synkar koden till GitHub. Skalets kärna kan användas direkt där. Du behöver inte skriva kod själv, men du behöver ett GitHub-konto och ett Supabase-projekt.

## Det du får från skalet

- **Kärnan** (`arrangera-stod-foreningar`): roller, checklistor, beredskap, meddelanden, Ja/Nej-frågor, AAR och rapporter. Ren logik utan gränssnitt, med typer för TypeScript.
- **Datalagret** (`arrangera-stod-foreningar/store`): lokal lagring först och synk mot Supabase när nät finns.
- **Idrottspaketen** (`arrangera-stod-foreningar/packs/<id>`), eller ditt eget paket i YAML.
- **Databasen** (`supabase/klubbrum.sql`).
- **Temat** (`arrangera-stod-foreningar/theme`): standardutseendet som färgvariabler, så att Lovable-appen kan se ut som skalet med föreningens färger och logga ([TEMA.md](TEMA.md)).
- **API-beskrivningen** i OpenAPI ([openapi.yaml](openapi.yaml)) om appen ska prata med ett eget klubbrum-API i stället för Supabase.

Lovable bygger bara gränssnittet. Reglerna och logiken ligger kvar i kärnan, så förbättringar kan delas tillbaka till alla (se [CONTRIBUTING.md](../CONTRIBUTING.md)).

## Steg för steg

1. **Supabase:** koppla Supabase i Lovable. Öppna Supabase SQL Editor och kör innehållet i [supabase/klubbrum.sql](../supabase/klubbrum.sql).
2. **Skapa projektet i Lovable** och klistra in startprompten nedan.
3. **Byt idrott:** be Lovable använda ett annat paket, t.ex. `arrangera-stod-foreningar/packs/allman`, eller ladda upp din egen `pack.yaml` och be den läsa in den med `packFromYaml`.
4. **Prova** med två webbläsare: skapa ett klubbrum, öppna inbjudningslänken i den andra, bocka av en uppgift och skicka ett meddelande.

## Startprompt att klistra in i Lovable

```text
Bygg en mobilanpassad webbapp på svenska för funktionärer i en förening som arrangerar
en tävling. Använd npm-paketet "arrangera-stod-foreningar" från
github:mattias242/arrangera-stod-foreningar för ALL logik, och skriv bara gränssnittet själv.

Paket och moduler:
- import * as core from "arrangera-stod-foreningar"
  (activeRoles, rolesForKind, allTasks, readiness, tallyAnswers, freezeResult, isForMe,
   unreadCount, summarizeAar, buildDocument, documentsFor, coerceParams, defaultParams, newId)
- import { createStore, localStorageBackend, supabaseTransport, keyFromUrl, newRoomKey, inviteLink }
  from "arrangera-stod-foreningar/store"
- import pack from "arrangera-stod-foreningar/packs/orientering"

Lagring: createStore({ backend: localStorageBackend(localStorage),
transport: supabaseTransport({ client: supabase, key: roomKey }) }), där supabase är projektets
Supabase-klient. Anropa store.sync() vid start, var 15:e sekund och efter varje ändring.
Lyssna med store.subscribe och rita om. Datamodellen och sökvägarna står i README.md
i paketet (events/{id}, events/{id}/checks/{taskId}, people, msgs, answers, log, aar).

Inga konton: ett "klubbrum" är en hemlig nyckel i inbjudningslänken (?k=…). Läs den med
keyFromUrl, spara i localStorage och ta bort den ur adressfältet. newRoomKey skapar ett nytt rum.

Vyer: Start (klubbrum och lista över arrangemang), Nytt arrangemang (typ, namn, datum,
plats, förening och paketets parametrar), och per arrangemang flikarna Översikt
(readiness: totalt, per fas, per roll, försenat, närmaste 14 dagarna), Checklista
(per roll och fas, knapparna Klar och Ej aktuell, visa Regelkrav/Förslag och länk till källan),
Meddelanden (till alla eller en roll, brådskande, Ja/Nej-frågor med tallyAnswers som låses med
freezeResult när alla svarat), Roller (mitt namn, mina roller, välj bort föreslagna roller),
Logg, Dokument (buildDocument, kopiera och ladda ner Markdown), AAR och Funktionärer.

Design för låg digital vana: minst 44 px tryckytor, 16 px text i fält, få steg, hög kontrast,
allt ska gå att skriva ut. Ingen förbundslogga eller förbundsnamn i appen.
Utseende: hämta färgerna med themeVars(resolveTheme({ name, logo, colors }).theme) från
"arrangera-stod-foreningar/theme" och använd dem som Tailwind-färger (brand, brand-deep, accent,
card, danger, ok). Mörkt sidhuvud med logga och föreningens namn, kort med mjuka hörn,
rundade knappar, menyn i nederkant på mobilen, rubriker i Archivo och brödtext i Inter.
```

## Bra att veta

- Lovable kan vilja skriva egen logik för t.ex. beredskap. Be den använda kärnans funktion i stället, så fungerar framtida rättelser i paketet automatiskt.
- Paketet installeras från GitHub (`npm install github:mattias242/arrangera-stod-foreningar`). Lås gärna till en commit eller tagg för att få samma version varje gång.
- Allt som är skrivet i Lovable och som bara gäller din förening får du licensiera som du vill. Ändringar i skalets egna filer delas under MPL 2.0.
