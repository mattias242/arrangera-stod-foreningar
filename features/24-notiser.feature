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

  Scenario: Notisen visar arrangemanget, avsändaren och texten
    Givet ett brådskande meddelande från tävlingsledaren i arrangemanget "KM"
    När notisen skapas
    Så har den rubriken "Brådskande – KM", avsändaren och texten
    Och öppnar den meddelandena i arrangemanget

  Scenario: På iPhone måste appen läggas till på hemskärmen först
    Givet en iPhone där appen är öppnad i Safari
    Så uppmanas funktionären att lägga till appen på hemskärmen
    Men när appen öppnas från hemskärmen kan notiser slås på

  Scenario: Utan VAPID-nycklar på servern finns inga notiser
    Givet en server utan VAPID-nycklar
    När appen frågar efter serverns notisnyckel
    Så svarar servern 404 och appen visar inget notisval

  Scenario: En funktionär slår på notiser på sin enhet
    Givet en server med VAPID-nycklar
    När en funktionär sparar sin prenumeration i klubbrummet
    Så sparas den, men bara för kända push-tjänster

  Scenario: Nytt meddelande skickar notis till mottagarna men inte avsändaren
    Givet tre funktionärer med notiser påslagna
    När en av dem skickar ett meddelande till alla
    Så får de två andra en notis
    Och avsändaren får ingen

  Scenario: Meddelande till en roll skickar notis bara till dem med rollen
    Givet två funktionärer med notiser påslagna och olika roller
    När ett meddelande skickas till den ena rollen
    Så får bara den med rollen en notis

  Scenario: Ändring av ett meddelande skickar ingen ny notis
    Givet ett meddelande som redan har skickats
    När det sparas igen
    Så skickas ingen ny notis

  Scenario: Utgångna prenumerationer tas bort
    Givet en prenumeration som push-tjänsten inte längre känner till
    När en notis skickas till den
    Så tas prenumerationen bort

  Scenario: Avstängda notiser skickas inte längre
    Givet en funktionär som har stängt av notiserna
    När ett meddelande skickas till alla
    Så får den funktionären ingen notis

  Scenario: Appen kan läggas till på hemskärmen
    Så har appen ett manifest med namn, ikoner och fristående visning
    Och startsidan pekar ut manifestet, hemskärmsikonen och service workern

  Scenario: Appen på hemskärmen öppnar samma klubbrum och samma funktionär
    Givet att en iPhone-app på hemskärmen inte delar lagring med Safari
    När adressen förbereds för att läggas till på hemskärmen
    Så innehåller den klubbrummets nyckel och funktionärens nyckel
    Och appen tar över båda när den öppnas därifrån

  Scenario: Service workern visar notisen och öppnar meddelandena vid tryck
    När en notis kommer till enheten
    Så visas den med rubrik och text
    Och ett tryck öppnar meddelandena i arrangemanget
