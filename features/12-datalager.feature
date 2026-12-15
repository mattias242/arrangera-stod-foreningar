# language: sv
Egenskap: Datalager och synk
  Lokal lagring först, synk när nät finns.

  Scenario: Ändringar sparas lokalt först
    När jag bockar av en uppgift utan klubbrum
    Så finns avbockningen lokalt direkt

  Scenario: Ändringar skickas och andras ändringar hämtas vid synk
    Givet två enheter i samma klubbrum
    När den ena sparar ett meddelande och båda synkar
    Så ser den andra enheten meddelandet

  Scenario: Ändringar ligger kvar när nätet saknas
    Givet att nätet saknas
    När jag sparar och synkar
    Så ligger ändringen kvar som ej skickad
    Och skickas när nätet kommer tillbaka

  Scenario: Borttagningar synkas
    Givet ett meddelande som finns på två enheter
    När den ena tar bort det och båda synkar
    Så är det borta på båda

  Scenario: Listning av en samling
    Givet flera dokument under ett arrangemang
    Så listas bara de direkta dokumenten i samlingen med sina id

  Scenario: Klubbrumsnyckel från inbjudningslänk
    Givet en inbjudningslänk med nyckel
    Så läses nyckeln ut och tas bort ur adressen

  Scenario: Ny klubbrumsnyckel är slumpad och lång
    Så är en ny nyckel minst 22 tecken och olika varje gång
