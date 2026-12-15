# Bygg själv med en AI-agent (Claude Code, Codex m.fl.)

Repot är förberett för kodagenter. [AGENTS.md](../AGENTS.md) beskriver arbetssättet och läses automatiskt av Codex och flera andra agenter; [CLAUDE.md](../CLAUDE.md) pekar Claude Code till samma fil.

## Kom igång

```sh
git clone https://github.com/mattias242/arrangera-stod-foreningar.git
cd arrangera-stod-foreningar
npm install
npm test
npm run dev      # http://localhost:8787
```

Starta sedan din agent i mappen och beskriv vad du vill ha, till exempel:

- "Lägg till ett paket för friidrott i packs/friidrott/pack.yaml med roller för tävlingsledare, sekretariat, tidtagning och domare. Utgå från packs/orientering/pack.yaml. Kör npm run packs och npm test."
- "Lägg in våra egna checklistor från checklistor.docx som uppgifter i orienteringspaketet. Markera det som står i SOFT:s regler som regelkrav med källa, och resten som förslag."
- "Lägg till ett scenario: när en uppgift är försenad mer än 7 dagar ska den visas överst i översikten. Följ AGENTS.md."

Agenten ska då arbeta i små steg: först ett scenario i Gherkin, sedan ett test med samma namn som blir rött, sedan minsta möjliga kod, och en commit per steg med `npm test` grönt.

## Vad som är vad

| Du vill … | Ändra i |
|---|---|
| Lägga till eller ändra roller, uppgifter, rapporter för en idrott | `packs/<id>/pack.yaml` (ingen kod) |
| Ändra hur appen ser ut | `ui/` |
| Ändra logik som gäller alla idrotter | `core/` (dela gärna tillbaka) |
| Byta lagring eller drift | `store/transports.js`, `server/`, `worker/`, `supabase/`, se [DRIFT.md](DRIFT.md) |

## Tips

- Be agenten att inte röra `packs/*/pack.js` för hand; de genereras av `npm run packs`.
- Be agenten ange källa för varje uppgift som bygger på ett regelverk. Det som inte går att belägga ska bli ett förslag.
- Låt agenten köra `npm test` före varje commit. Testerna kontrollerar också att varje scenario i Gherkin har ett test.
