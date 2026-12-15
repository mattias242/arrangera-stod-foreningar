# language: sv
Egenskap: Paketformat
  Ett paket är data plus små funktioner. Skalet kontrollerar att det är giltigt.

  Scenario: Giltigt paket ger inga fel
    Givet testpaketet
    Så har det inga valideringsfel

  Scenario: Fel i paket upptäcks
    Givet ett paket med okänd roll, ogiltig fas och dubbla roller
    Så rapporteras varje fel

  Scenario: Parametrar får standardvärden och rätt typ
    Givet paketets parametrar
    När formulärvärden kommer som text
    Så omvandlas de till tal, sanningsvärden och text
