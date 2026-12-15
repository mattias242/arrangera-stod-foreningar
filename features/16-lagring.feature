# language: sv
Egenskap: Utbytbar lagring
  Samma app ska kunna köras mot eget klubbrum-API (Cloudflare, Node, PHP) eller mot Supabase.

  Scenario: Datalagret synkar via Supabase
    Givet två enheter som använder Supabase med samma klubbrumsnyckel
    När den ena sparar ett arrangemang och båda synkar
    Så ser den andra enheten arrangemanget

  Scenario: Fel från Supabase gör att ändringen ligger kvar
    Givet att Supabase svarar med fel
    När jag sparar och synkar
    Så ligger ändringen kvar som ej skickad

  Scenario: Supabase-funktionerna anropas med klubbrumsnyckeln
    När ett dokument sparas och tas bort via Supabase
    Så anropas arr_put och arr_del med nyckel och sökväg

  Scenario: Supabase kan nås utan Supabase-biblioteket
    Givet adressen och den publika nyckeln till ett Supabase-projekt
    När en funktion anropas
    Så skickas ett POST-anrop till rest/v1/rpc med nyckeln i headers
