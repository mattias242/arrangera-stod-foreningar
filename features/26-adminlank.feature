# language: sv
Egenskap: Adminlänk
  Klubbinfo gäller alla i klubbrummet och ska bara ändras av klubbens administratör.
  Inga konton: administratören har en egen hemlig adminnyckel i en adminlänk.
  Servern lagrar bara SHA-256 av nyckeln. Alla i klubbrummet kan läsa klubbinfo.

  Scenario: Den som skapar klubbrummet blir administratör
    Givet ett klubbrum utan administratör
    När någon gör anspråk med en adminnyckel
    Så är klubbrummet tilldelat och den nyckeln är administratör

  Scenario: Bara en kan göra anspråk på administratörsrollen
    Givet ett klubbrum som redan har en administratör
    När någon annan gör anspråk med en annan adminnyckel
    Så svarar servern 403

  Scenario: Klubbinfo kan bara ändras med adminnyckeln
    Givet ett klubbrum med administratör
    Så nekas ändring av klubbinfo utan adminnyckel eller med fel nyckel
    Men tillåts med rätt adminnyckel

  Scenario: Andra dokument kräver ingen adminnyckel
    Så kan ett arrangemang sparas utan adminnyckel

  Scenario: Alla i klubbrummet kan läsa klubbinfo
    Givet att administratören har sparat klubbinfo
    Så får den som saknar adminnyckel klubbinfo vid synk

  Scenario: Klubbinfo är en adminsökväg
    Så kräver sökvägen club adminnyckel men inte ett arrangemang

  Scenario: Adminnyckeln skickas med när den finns
    Givet en transport med adminnyckel
    Så skickas den i headern X-Admin-Key

  Scenario: En ändring som servern nekar blockerar inte synken
    Givet en lokal ändring som servern nekar med 403
    När datalagret synkar
    Så tas den nekade ändringen bort ur kön och övriga ändringar skickas

  Scenario: Adminlänken bär både klubbrumsnyckel och adminnyckel
    Givet en klubbrumsnyckel och en adminnyckel
    När adminlänken skapas och sedan läses
    Så fås båda nycklarna tillbaka och den rensade adressen saknar dem
