# language: sv
Egenskap: Paket som YAML-filer
  En förening ska kunna skriva sitt paket utan att programmera: roller, uppgifter, villkor och
  mallar i en YAML-fil med svenska nycklar. Filen översätts till skalets format med `npm run packs`.

  Scenario: YAML med svenska nycklar översätts till skalets format
    Givet ett paket i YAML med en roll, en uppgift och ett villkor
    Så får paketet roll, uppgift med fas och dagar och villkoret som data

  Scenario: Uppgifter utan regelkrav märks som förslag
    Givet en uppgift utan regelkrav
    Så märks den som förslag

  Scenario: Källor anges en gång och återanvänds
    Givet en källa med kortnamn
    Så får uppgiften källans adress och namn

  Scenario: Fel i YAML-paket ger begripliga meddelanden
    Givet ett paket med okänd fas, okänt villkor och okänd källa
    Så listas varje fel med var det sitter

  Scenario: Genererade paketfiler är i takt med YAML-filerna
    Så motsvarar varje pack.js sin pack.yaml
