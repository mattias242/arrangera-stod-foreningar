# Tema: färger, typsnitt, namn och logga

Skalets standardtema är grundlayouten från utställningsappen: mörkblått sidhuvud med logga,
kort med mjuka hörn, rundade knappar, en meny i nederkant på mobilen (under sidhuvudet på datorn),
en beredskapsring på översikten, Archivo i rubriker och Inter i brödtext. Den följer telefonens
mörka läge.

Allt som syns som "föreningens" är variabler. Du byter dem i `ui/config.js` utan att röra CSS
eller kod, och det som du inte anger kommer från standardtemat.

## Byt namn, logga och färger

Lägg loggan bredvid appen, t.ex. `ui/sok.svg`, och skriv i `ui/config.js`:

```js
export default {
  api: "",
  theme: {
    name: "Stenungsunds OK",
    logo: "sok.svg",
    colors: {
      brand: { light: "#1f6f43", dark: "#4fd18b" },  // knappar, länkar, aktiv flik
      "brand-deep": "#0f3d24",                       // sidhuvud och beredskapsrutan
      accent: "#e8a317",                             // markering, ring, tips-rutor
    },
  },
};
```

En färg är en färgkod (`"#1f6f43"`) eller ett ljust och ett mörkt värde (`{ light, dark }`).
Med ett värde ser färgen likadan ut i ljust och mörkt läge.

| Färg | Används till |
| --- | --- |
| `bg`, `ink`, `muted`, `line` | bakgrund, text, dämpad text, linjer och fältkanter |
| `card`, `mine` | kort och rutor, egna meddelanden |
| `brand`, `on-brand` | knappar, länkar och aktiv flik, text på huvudfärgen |
| `brand-deep` | sidhuvud och beredskapsrutan |
| `accent`, `on-accent` | fokusram, beredskapsringen, tips-rutor, text på accentfärgen |
| `danger`, `ok` | försenat, brådskande och regelkrav, avbockat |

Övrigt: `fonts: { body, heading }` (typsnittsnamn, t.ex. `"Georgia, serif"`), `radius` (hörnens
rundning i pixlar, 0–32) och `logo: false` för ingen logga. Archivo och Inter följer med i
`ui/fonts/` (SIL Open Font License), så appen laddar inga typsnitt från Google eller andra.

Felaktiga värden stoppas: en färg som inte är en färgkod, ett typsnitt med specialtecken eller en
logga på en annan webbplats ersätts med standardvärdet, och felet skrivs i webbläsarens konsol.
Loggan måste ligga bredvid appen eftersom appens säkerhetsregler bara tillåter egna bilder.

## Byt ut delar av gränssnittet

Fyra delar går att byta mot egna funktioner: `brand` (logga och namn), `header` (sidhuvudet),
`hero` (beredskapsrutan på översikten) och `footer` (sidfoten på startsidan).

```js
export default {
  api: "",
  components: {
    footer: ({ h }) => h("footer", { class: "foot muted" }, "Stenungsunds OK · Vi ses i skogen!"),
    brand: ({ h, theme }) => h("a", { class: "brand", href: "#/" }, h("img", { src: "sok.svg", alt: "" }), theme.name),
  },
};
```

Varje del får `h` (skapar element, all text blir text och aldrig HTML), `s` (SVG), `icon`,
`theme` och det som just den delen behöver. Se standardversionerna i
[ui/components.js](../ui/components.js). En okänd del stoppas med ett felmeddelande som räknar upp
de delar som går att byta.

## I Lovable eller React

Temat finns som modul: `import { resolveTheme, themeVars } from "arrangera-stod-foreningar/theme"`.
`themeVars(resolveTheme(mitt).theme)` ger CSS-variablerna (`--brand`, `--brand-deep`, …) att sätta
på `:root` eller översätta till Tailwind-färger, så att en Lovable-app får samma utseende.

## Skillnad mot paket

Temat är föreningens utseende och ligger i `ui/config.js`. Paketen (`packs/`) är idrottens innehåll
och har aldrig eget utseende, så samma orienteringspaket kan användas med olika klubbars tema.
