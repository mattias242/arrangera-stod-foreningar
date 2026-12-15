# language: sv
Egenskap: Sökvägar i dokumentlagret
  Bara kända sökvägar accepteras.

  Scenario: Giltiga sökvägar
    Så accepteras arrangemang, avbockningar, personer, meddelanden, svar, logg och AAR

  Scenario: Ogiltiga sökvägar nekas
    Så nekas okända samlingar, för djupa sökvägar och ".."
