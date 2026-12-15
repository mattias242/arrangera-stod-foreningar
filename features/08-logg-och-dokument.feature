# language: sv
Egenskap: Händelselogg och dokument
  Typade händelser hamnar i rätt rapport. Dokument byggs som Markdown.

  Scenario: Händelser grupperas per rapport
    Givet en protest och en skadad löpare i loggen
    Så hamnar protesten i tävlingsledarrapporten
    Och skadan i olycksrapporten

  Scenario: Checklisterapport finns för alla paket
    Givet ett arrangemang med en avbockad uppgift
    När checklisterapporten byggs
    Så är uppgiften markerad som klar med vem som gjorde den

  Scenario: Mottagare beror på parametrar
    Givet en nationell tävling
    Så går tävlingsledarrapporten till förbundet

  Scenario: Text från användare escapas i Markdown
    Givet ett arrangemang med namnet "**Fet** #1"
    Så escapas specialtecknen i dokumentet
