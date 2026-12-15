# Källregistret

Ett register över var förbundens regler, anvisningar, handböcker och mallar finns, och **vilken version som gäller**. Appar och paket hänvisar till en källa med `<förbund>/<dokument>`, till exempel `soft/anvisningar-ol`, och får alltid adressen till gällande utgåva.

Registret innehåller **inga dokument**. Texterna ägs av förbunden och kopieras inte hit (upphovsrätt, och kopior blir snabbt inaktuella). Vill ett förbund att dess regler görs om till checklistor krävs skriftligt medgivande, se AGENTS.md.

## Hämta registret

Det maskinläsbara registret är `kallor/index.json` (format `arrangera-kallregister/1`):

- **Alltid senaste:** `https://raw.githubusercontent.com/mattias242/arrangera-stod-foreningar/main/kallor/index.json`
- **Låst version:** byt `main` mot en commit, så ändras ingenting under fötterna på appen.
- **Som npm-paket:** `import index from "arrangera-stod-foreningar/kallor/index.json" with { type: "json" }` och funktionerna i `arrangera-stod-foreningar/sources`.

```js
import { resolveSource, outdatedSources } from "arrangera-stod-foreningar/sources";

const { federations } = await (await fetch(INDEX_URL)).json();
resolveSource("soft/anvisningar-ol", federations);
// { url, name, version, from, page, kind, federation }  eller  { error }
```

`page` är förbundets sida där nya utgåvor publiceras. Visa den bredvid dokumentlänken, så hittar funktionären rätt även om en fil flyttats.

## Format (`kallor/<förbund>.yaml`)

```yaml
id: soft
namn: Svenska Orienteringsförbundet
kortnamn: SOFT
webbplats: https://www.orientering.se/
idrotter: [orientering]
dokument:
  - id: anvisningar-ol              # stabilt, ändras aldrig
    titel: Anvisningar OL-tävlingar
    slag: anvisning                 # regler | anvisning | handbok | mall | stöd | api
    sida: https://www.orientering.se/utova-och-folj/tavla/dokument-stod/regelverket/
    versioner:
      - { version: "2025", från: 2025-04-01, url: "https://…pdf", kontrollerad: 2026-12-15 }
```

- **Gällande version** är den senaste vars `från` har passerats. En kommande utgåva kan alltså läggas in i förväg.
- **Ta aldrig bort en version.** Lägg en ny sist. Appar som byggts mot en äldre version ska kunna se vad som ändrats.
- `kontrollerad` är datumet då någon senast såg att länken och versionen stämde. Saknas den är uppgiften inte kontrollerad.
- `not` förklarar osäkerheter, till exempel att en fil saknar datum.

Kör `npm run kallor` efter ändringar. Det kontrollerar filerna och skriver `kallor/index.json`. Ett test stoppar om index.json inte är i takt med YAML-filerna.

## Paketen och registret

I ett paket kan `källa:` vara en hänvisning, direkt eller via ett kortnamn:

```yaml
källdatum: 2026-12-15        # bygg mot de versioner som gällde detta datum
källor:
  anv: soft/anvisningar-ol
uppgifter:
  tl:
    - { fas: före, dagar: -60, text: Läs anvisningarna, källa: anv }
```

Uppgiften får då `src`, `srcName`, `srcRef` och `srcVersion`. När förbundet ger ut en ny utgåva:

1. Lägg till versionen i `kallor/<förbund>.yaml` och kör `npm run kallor`.
2. `npm run kallor:oversyn` listar uppgifterna som byggts mot en äldre version.
3. Se över uppgifterna, höj `källdatum` i paketet och kör `npm run packs`.

## Status

| Förbund | Status |
|---|---|
| `soft` (orientering) | 9 dokument. Regelverket ligger numera i SOFT:s delade mappar per gren, så filnamnen där visar utgåvan. |

Nästa steg är att lägga in fler av RF:s specialförbund, ett i taget, med regler och arrangörsstöd. Förbund som vill underhålla sin egen fil är välkomna.
