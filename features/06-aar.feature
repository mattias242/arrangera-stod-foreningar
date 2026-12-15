# language: sv
Egenskap: AAR efter arrangemanget
  Varje funktionär svarar kort och svaren summeras.

  Scenario: AAR summeras
    Givet tre AAR-svar med betygen 3, 4 och 5
    Så är snittbetyget 4
    Och fördelningen visar ett svar per betyg 3, 4 och 5
    Och behåll och förbättra listas med roll

  Scenario: AAR utan svar
    Givet inga AAR-svar
    Så finns inget snittbetyg
