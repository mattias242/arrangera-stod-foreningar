# language: sv
Egenskap: Billig start i Lovable
  Lovables gratisnivå ger några få credits per dag, och stora förfrågningar kostar mest. Därför får
  föreningen ett färdigt startpaket som importeras gratis, och sedan korta steg, ett per meddelande.

  Scenario: Startpaketet för Lovable har kärnan oförändrad
    När startpaketet byggs
    Så innehåller det skalets kärna, datalager, paket och databas-SQL byte för byte
    Och en kort API-beskrivning och licensen
    Men inga node_modules, byggfiler eller hemligheter

  Scenario: Startpaketet är en giltig zip-fil
    När startpaketet packas som zip
    Så går varje fil att packa upp med samma innehåll

  Scenario: Startpaketet hänvisar bara till filer som finns i paketet
    När appens och kärnans importer följs
    Så finns varje importerad fil i startpaketet

  Scenario: Stegen i Lovable-guiden är korta
    Givet guiden docs/LOVABLE.md
    Så är varje prompt att klistra in högst 700 tecken
    Och det finns ett steg för Lovable Cloud och ett för eget Supabase
