# language: sv
Egenskap: Roller
  Skalet föreslår roller utifrån arrangemangets typ och parametrar. Förslag, inte krav.

  Scenario: Roller föreslås utifrån parametrar
    Givet ett paket där bankontrollant bara behövs utanför närtävling
    När arrangemanget är en närtävling
    Så föreslås inte bankontrollant
    Men den finns med som möjlig roll

  Scenario: Roller kan höra till en viss arrangemangstyp
    Givet en roll som bara finns vid stafett
    Så saknas den vid medeldistans
    Och finns den vid stafett

  Scenario: Föreningen väljer bort en roll
    Givet ett arrangemang där tävlingsledare valts bort
    Så är tävlingsledare inte aktiv
    Och rollens uppgifter syns inte

  Scenario: Föreningen lägger till en roll som inte föreslogs
    Givet en närtävling där bankontrollant lagts till
    Så är bankontrollant aktiv
