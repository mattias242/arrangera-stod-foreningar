# language: sv
Egenskap: Klubbinfo
  Klubbens grundinfo anges en gång i klubbrummet och gäller för alla som är med där.
  Nya arrangemang fylls i från den, så att ingen behöver skriva klubbens namn, hemort
  eller klubbens vanliga val varje gång.

  Scenario: Klubbinfo sparas på en egen sökväg i klubbrummet
    Så accepteras sökvägen för klubbinfo

  Scenario: Nytt arrangemang fylls i från klubbinfo
    Givet att klubben heter Stenungsunds OK, har hemort Stenungsund och oftast ordnar nationella tävlingar i stadsmiljö
    När ett nytt orienteringsarrangemang skapas
    Så är arrangör, plats och klubbens standardval förifyllda från klubbinfo

  Scenario: Standardval som paketet inte känner till används inte
    Givet att klubbinfo anger ett val som paketet saknar
    Så används paketets eget standardval

  Scenario: Utan klubbinfo används paketets standardval
    Så är arrangör och plats tomma och parametrarna paketets standard
