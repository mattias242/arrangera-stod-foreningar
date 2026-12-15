# language: sv
Egenskap: Gränssnittet tappar inte det man skriver
  Synk i bakgrunden får aldrig tömma ett formulär som funktionären håller på att fylla i.

  Scenario: Nytt arrangemang skapas trots synk i bakgrunden
    Givet att jag är i ett klubbrum
    Och fyller i formuläret för nytt arrangemang
    När appen synkar medan jag skriver
    Och jag trycker på Skapa
    Så skapas arrangemanget
