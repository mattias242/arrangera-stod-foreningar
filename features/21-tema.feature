# language: sv
Egenskap: Tema som föreningen kan byta
  Skalets standardtema är grundlayouten från utställningsappen: mörkblått sidhuvud, kort,
  rundade knappar, Archivo i rubriker och Inter i brödtext. Färger, typsnitt, namn och logga
  är variabler som föreningen sätter i ui/config.js, utan att röra CSS eller kod.

  Scenario: Standardtemat har namn, logga, färger och typsnitt
    Givet att föreningen inte har angett något tema
    Så heter appen "Arrangera" och visar skalets logga
    Och sidhuvudet är mörkblått med vit text
    Och rubriker sätts i Archivo och brödtext i Inter

  Scenario: Föreningen byter namn, logga och färger
    Givet att föreningen anger namnet "Stenungsunds OK", loggan "sok.svg" och en grön huvudfärg
    Så används föreningens namn, logga och huvudfärg
    Och övriga färger kommer från standardtemat

  Scenario: Färger kan ha ett ljust och ett mörkt läge
    Givet att en färg anges med ett ljust och ett mörkt värde
    Så följer färgen telefonens mörka läge
    Och i en webbläsare utan stöd för mörkt läge används det ljusa värdet

  Scenario: Felaktiga temavärden stoppas och standardvärdet används
    Givet att temat har en färg som inte är en färgkod, ett typsnitt med specialtecken och en logga på en annan webbplats
    Så används standardtemats värden i stället
    Och varje fel beskrivs på svenska

  Scenario: Delar av gränssnittet kan bytas ut
    Givet att föreningen anger ett eget sidhuvud i ui/config.js
    Så används föreningens sidhuvud och skalets övriga delar

  Scenario: Okända delar avvisas
    Givet att föreningen anger en del som skalet inte har
    Så avvisas den med ett felmeddelande som räknar upp de delar som går att byta
