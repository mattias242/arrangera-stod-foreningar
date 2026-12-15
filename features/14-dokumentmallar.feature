# language: sv
Egenskap: Dokumentmallar i Markdown
  Paketets rapporter skrivs som Markdown-mallar, utan kod.

  Scenario: Fält från arrangemanget fylls i
    Givet mallen "# Rapport: {{ev.name}} ({{ev.params.starters}} {{word.participants}})"
    Så blir dokumentet "# Rapport: Klubbmästerskap (100 startande)"

  Scenario: Händelser för en rapport listas
    Givet en protest i loggen
    Och en mall som listar händelserna i tävlingsledarrapporten
    Så listas protesten med sin typ

  Scenario: Text när en lista är tom
    Givet en tom logg
    Så visas mallens text för tom lista

  Scenario: Användartext i mallen escapas
    Givet en händelse med texten "*fet* [länk](x)"
    Så escapas specialtecknen

  Scenario: Mottagare väljs med villkor
    Givet mottagare "Förbundet" för nationella tävlingar och annars "Distriktet"
    Så går rapporten till förbundet vid nationell tävling och annars till distriktet

  Scenario: Rader med bara sektionstaggar lämnar inga tomrader
    Givet en mall där listans taggar står på egna rader
    Så innehåller dokumentet bara listans rader
