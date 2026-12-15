# language: sv
Egenskap: Villkor utan kod
  Paket ska kunna skrivas utan programmering. Villkor för roller och uppgifter anges som data.

  Scenario: Villkor på en parameter
    Givet villkoret "tävlingsklass är inte närtävling"
    Så gäller det för en distriktstävling men inte för en närtävling

  Scenario: Villkor med gränsvärde
    Givet villkoret "minst 300 startande"
    Så gäller det vid 300 startande men inte vid 299

  Scenario: Villkor på arrangemangstyp
    Givet villkoret "typen är natt eller sprint"
    Så gäller det för natt och sprint men inte för medeldistans

  Scenario: Kombinerade villkor
    Givet villkoret "nationell och minst 500 startande"
    Så gäller det bara när båda är uppfyllda

  Scenario: Okända villkor upptäcks vid validering
    Givet ett paket med villkoret "storlek: stor"
    Så rapporterar valideringen ett okänt villkor
    Och villkoret gäller inte

  Scenario: Kod som villkor är tillåtet för specialfall
    Givet ett villkor skrivet som funktion
    Så används funktionen
