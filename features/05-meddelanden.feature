# language: sv
Egenskap: Meddelanden under dagen
  Nå alla, eller bara de med en viss roll, snabbt.

  Scenario: Meddelande till alla når alla utom avsändaren
    Givet tre funktionärer
    När en av dem skickar till alla
    Så når meddelandet de två andra

  Scenario: Meddelande till en roll når alla med rollen
    Givet en person med flera roller
    När ett meddelande skickas till en av rollerna
    Så når det personen

  Scenario: Olästa meddelanden räknas
    Givet två meddelanden till mig efter att jag senast läste
    Så har jag två olästa

  Scenario: Ja/Nej-fråga räknar svar mot mottagarna
    Givet en Ja/Nej-fråga till alla
    När en av två mottagare svarat ja
    Så är frågan inte klar
    Och den som inte svarat listas

  Scenario: Ja/Nej-frågan låses när alla svarat
    Givet att alla mottagare har svarat
    När resultatet fryses
    Så ändras utfallet inte av nya funktionärer

  Scenario: Senaste svaret från en person gäller
    Givet att en mottagare först svarat nej och sedan ja
    Så räknas svaret som ja
