# language: sv
Egenskap: Gränssnittet tappar inte det man skriver
  Synk i bakgrunden får aldrig tömma ett formulär som funktionären håller på att fylla i.

  Scenario: Nytt arrangemang skapas trots synk i bakgrunden
    Givet att jag är i ett klubbrum
    Och fyller i formuläret för nytt arrangemang
    När appen synkar medan jag skriver
    Och jag trycker på Skapa
    Så skapas arrangemanget

  Scenario: Sidhuvudet följer standardtemat
    När jag öppnar appen
    Så är sidhuvudet mörkblått med appens namn och logga
    Och rubrikerna sätts i Archivo
    Och webbläsaren rapporterar inga fel, inte heller från säkerhetsreglerna

  Scenario: Menyn ligger i nederkant på mobilen och överst på datorn
    Givet ett arrangemang
    När jag öppnar det på en mobil
    Så ligger menyn i nederkant med fyra flikar och Mer
    När jag öppnar det på en dator
    Så ligger menyn under sidhuvudet med alla flikar och utan Mer

  Scenario: Det som inte ryms i mobilmenyn finns under Mer
    Givet ett arrangemang som jag har öppnat på en mobil
    När jag trycker på Mer
    Så ser jag Logg, Dokument, Efteråt och Funktionärer
    Och när jag öppnar Logg är Mer markerad i menyn

  Scenario: Föreningens tema och egna delar används i appen
    Givet att ui/config.js anger namnet "Stenungsunds OK", en grön huvudfärg och en egen sidfot
    När jag öppnar appen
    Så visar sidhuvudet "Stenungsunds OK"
    Och knapparna har den gröna färgen
    Och sidfoten är föreningens egen
