# language: sv
Egenskap: Klubbrum-API
  Delning utan konton: den som har klubbrummets hemliga nyckel är med.

  Scenario: Dokument sparas och hämtas i samma klubbrum
    Givet ett klubbrum med en giltig nyckel
    När ett arrangemang sparas
    Så finns det med vid nästa synk

  Scenario: Synk ger bara ändringar sedan senaste hämtningen
    Givet att jag har synkat en gång
    När ett nytt dokument sparas
    Så får jag bara det nya dokumentet vid nästa synk

  Scenario: Rummen är åtskilda
    Givet två klubbrum med olika nycklar
    Så ser det ena rummet inte det andras dokument

  Scenario: Ogiltiga sökvägar nekas av servern
    När ett dokument sparas på en okänd sökväg
    Så svarar servern 400

  Scenario: Saknad eller för kort nyckel nekas
    När en förfrågan saknar giltig nyckel
    Så svarar servern 401

  Scenario: Borttagna dokument synkas som borttagna
    Givet ett sparat dokument
    När det tas bort
    Så kommer det som borttaget vid nästa synk

  Scenario: Statiska filer hämtas vid fast commit
    När startsidan efterfrågas
    Så hämtas ui/index.html från ASSETS_BASE med rätt innehållstyp
