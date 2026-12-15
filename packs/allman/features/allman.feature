# language: sv
Egenskap: Allmänt paket för föreningsevenemang
  Visar att skalet inte är bundet till idrott: marknad, fest eller turnering.

  Scenario: Det allmänna paketet är giltigt
    Så har det allmänna paketet inga valideringsfel

  Scenario: Säkerhetsansvarig föreslås vid stora evenemang
    Givet ett evenemang med 50 besökare
    Så föreslås inte säkerhetsansvarig
    Men vid 500 besökare föreslås säkerhetsansvarig

  Scenario: Tillstånd för offentlig tillställning när allmänheten bjuds in
    Givet ett evenemang öppet för allmänheten
    Så finns en uppgift om att söka tillstånd hos Polisen
