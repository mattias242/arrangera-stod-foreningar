# language: sv
Egenskap: Paket för orientering
  Utkast. Alla uppgifter är märkta som antaganden tills de verifierats mot SOFT:s dokument.

  Scenario: Orienteringspaketet är giltigt
    Så har orienteringspaketet inga valideringsfel

  Scenario: Bankontrollant föreslås inte vid närtävling
    Givet en närtävling i orientering
    Så föreslås inte bankontrollant
    Men vid en distriktstävling föreslås bankontrollant

  Scenario: Nattuppgifter gäller bara nattorientering
    Givet en tävling som inte är natt
    Så finns inga uppgifter om nattkontroller

  Scenario: Växlingsansvarig finns bara vid stafett
    Så finns växlingsansvarig vid stafett men inte vid medeldistans

  Scenario: Varje uppgift har en källa och märks som antagande
    Så har varje uppgift i orienteringspaketet en källa
    Och uppgifter som inte är verifierade är märkta som antaganden

  Scenario: Alla ute ur skogen
    Givet en tävling i orientering
    Så har mål och tidtagning en uppgift att kontrollera att alla löpare är i mål

  Scenario: Arrangören anger system för karta, banläggning och tävlingsadministration
    Så kan arrangören välja kartprogram, banläggningsprogram och tävlingsadministration
    Och MeOS och OLA finns att välja för tävlingsadministration

  Scenario: Uppgifter för tävlingsadministrationen följer valt system
    Givet en tävling som administreras i MeOS
    Så finns en uppgift att lägga upp tävlingen i MeOS
    Och ingen uppgift om OLA
