# language: sv
Egenskap: Förfallodatum och ordval
  Uppgifter har förfallodatum räknat från arrangemangsdagen, och varje paket har egna ord.

  Scenario: Förfallodatum räknas från arrangemangsdagen
    Givet ett arrangemang den 2027-05-03
    När en uppgift ska göras 90 dagar före
    Så förfaller den 2027-02-02

  Scenario: Dagar kvar till arrangemanget
    Givet ett arrangemang den 2027-05-03
    När det är 2027-04-26
    Så är det 7 dagar kvar

  Scenario: Paketet bestämmer ordvalet
    Givet ett paket som kallar dagen för "tävlingsdagen"
    Så används "tävlingsdagen" i stället för skalets "arrangemangsdagen"
    Och ord som paketet inte anger får skalets standard
