# language: sv
Egenskap: Checklistor
  Varje roll har en checklista uppdelad på före, under och efter.

  Scenario: Uppgifter har stabila id
    Givet tävlingsledarens uppgifter
    Så har den första uppgiften id "tl-0"
    Och en uppgift behåller sitt id även när tidigare uppgifter inte gäller

  Scenario: Uppgifter filtreras på parametrar
    Givet en uppgift som bara gäller nationella tävlingar
    Så syns den inte på en distriktstävling
    Och syns den på en nationell tävling

  Scenario: Utgångna uppgifter visas inte
    Givet en uppgift markerad som utgången
    Så syns den inte i checklistan

  Scenario: Uppgifter sorteras på fas och förfallodatum
    Givet alla uppgifter för ett arrangemang
    Så kommer före-uppgifter först, sedan under och sist efter
