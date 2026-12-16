# language: sv
Egenskap: Webbnotiser
  Funktionärer får en notis i telefonen (iPhone och Android) när ett meddelande når dem,
  även när appen är stängd. Bygger på Web Push med VAPID, utan konton och utan app-butik.

  Scenario: Notisinnehållet krypteras så att bara mottagarens enhet kan läsa det
    Givet en prenumeration från en webbläsare
    När ett notisinnehåll krypteras för den
    Så kan bara mottagarens nycklar dekryptera det

  Scenario: Push-tjänsten får en signerad VAPID-token för sin adress
    Givet serverns VAPID-nycklar
    När en notis skickas till en push-tjänst
    Så är förfrågan signerad för push-tjänstens adress med serverns nyckel
