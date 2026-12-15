# language: sv
Egenskap: Beredskapsöversikt
  Är vi redo? Vad är försenat?

  Scenario: Beredskap räknas på avbockade uppgifter
    Givet ett arrangemang där en av fem uppgifter är avbockad
    Så är beredskapen 20 procent

  Scenario: Ej aktuella uppgifter räknas inte
    Givet ett arrangemang med fem uppgifter
    När en uppgift markeras som ej aktuell
    Så är beredskapen räknad på fyra uppgifter

  Scenario: Försenade och kommande uppgifter
    Givet att det är 2027-04-20
    Så är uppgifter med förfallodatum före idag försenade
    Och uppgifter som förfaller inom 14 dagar kommande

  Scenario: Beredskap per fas och per roll
    Givet ett arrangemang med avbockade uppgifter
    Så finns beredskap per fas och per aktiv roll
