# language: sv
Egenskap: API-dokumentation (OpenAPI)
  Klubbrum-API:t beskrivs i en OpenAPI-specifikation så att andra kan bygga mot det.

  Scenario: Specifikationen beskriver alla anrop
    Så beskriver docs/openapi.yaml GET /api/sync, PUT /api/doc och DELETE /api/doc
    Och nyckeln X-Room-Key som behörighet

  Scenario: Specifikationen och koden har samma regel för sökvägar
    Så är sökvägsmönstret i specifikationen detsamma som i kärnan

  Scenario: Specifikationen går att hämta från servern
    När /api/openapi.yaml efterfrågas utan nyckel
    Så svarar servern med specifikationen
