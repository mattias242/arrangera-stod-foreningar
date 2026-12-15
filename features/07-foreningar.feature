# language: sv
Egenskap: Föreningsval
  Föreningar väljs ur paketets lista eller tidigare arrangemang, med rättstavning. Fritext tillåten.

  Scenario: Förslag på föreningar
    Givet paketets föreningslista och ett tidigare arrangemang
    När jag skriver "skog"
    Så föreslås "OK Skogsmården"

  Scenario: Stavning rättas och typ sätts
    När jag skriver "  ok   skogsmården "
    Så blir föreningen "OK Skogsmården" av typen klubb

  Scenario: Okänd förening som fritext
    När jag skriver "Nya IK"
    Så blir föreningen "Nya IK" utan typ
