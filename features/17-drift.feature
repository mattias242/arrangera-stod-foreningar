# language: sv
Egenskap: Drift var som helst
  Klubbrummet ska kunna köras på Cloudflare, på en egen server (Node eller Docker) och på ett vanligt
  webbhotell med PHP. Alla varianter följer samma API.

  Scenario: Node-servern serverar appen och klubbrum-API:t
    Givet att Node-servern körs
    När startsidan hämtas och ett dokument sparas och synkas
    Så får jag appen och dokumentet tillbaka

  Scenario: Node-servern lämnar inte ut filer utanför appen
    Givet att Node-servern körs
    Så nekas försök att hämta filer utanför appens mappar

  Scenario: PHP-varianten följer samma API
    Givet att PHP-varianten körs
    När ett dokument sparas, synkas och tas bort
    Så svarar den som klubbrum-API:t
    Och nekar ogiltiga nycklar och sökvägar

  Scenario: Appen kan byggas in i Cloudflare-workern
    När appens filer byggs in i workern
    Så serverar workern appen och paketen utan att hämta något utifrån
    Och serverfiler, tester och YAML följer inte med

  Scenario: Temats typsnitt och logga följer med i alla driftsätt
    När typsnitt och logga hämtas från Node-servern, PHP-varianten och den inbyggda workern
    Så kommer de fram byte för byte med rätt filtyp
