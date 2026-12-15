# language: sv
Egenskap: Källregister för förbundens regler
  Appar och paket ska alltid peka på rätt version av förbundens regler, anvisningar och handböcker.
  Registret innehåller inte själva dokumenten, bara var de finns, vilken version som gäller
  och från när. Ett paket hänvisar till en källa med `<förbund>/<dokument>` och får då adress
  och version från registret. När förbundet ger ut en ny version ser varje app vad som ska ses över.

  Scenario: Källregistret är giltigt
    Så har varje förbund i källregistret id och namn
    Och varje inventerat förbund har dokument med minst en version

  Scenario: Förbund som inte är inventerade saknar dokument men är markerade
    Givet ett förbund utan dokument
    Så är registret giltigt bara om förbundet har status "ej inventerat"

  Scenario: Alla idrotter i RF:s förteckning finns i källregistret
    Givet listan över idrotter i RF:s förteckning (kallor/rf-idrotter.txt)
    Så finns varje idrott hos precis ett förbund i källregistret

  Scenario: Gällande version är den senaste som börjat gälla
    Givet ett dokument med en version från 2025 och en som börjar gälla 2027
    Så gäller 2025 års version i december 2026
    Och 2027 års version från dess startdatum

  Scenario: En hänvisning slås upp till gällande version
    Givet en hänvisning "soft/anvisningar-ol"
    Så får appen dokumentets adress, namn, version och förbundets sida där nya versioner publiceras

  Scenario: Okänd hänvisning ger ett begripligt fel
    Givet en hänvisning till ett dokument som inte finns i registret
    Så säger felet vilket förbund eller dokument som saknas

  Scenario: Fel i källregistret listas med var det sitter
    Givet ett register med okänt dokumentslag, felaktigt datum, saknad adress och dubbla id
    Så listas varje fel med var det sitter

  Scenario: Paket kan hänvisa till källregistret
    Givet en uppgift i ett YAML-paket med källa "soft/anvisningar-ol"
    Så får uppgiften adress, namn, hänvisning och version från registret

  Scenario: Uppgifter byggda mot en äldre version flaggas för översyn
    Givet ett paket byggt mot en version som har ersatts i registret
    Så listas uppgiften med byggd version och gällande version

  Scenario: Det maskinläsbara registret är i takt med YAML-filerna
    Så motsvarar kallor/index.json filerna kallor/*.yaml
