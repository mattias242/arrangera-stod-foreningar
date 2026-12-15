# language: sv
Egenskap: Kärnan som paket
  Den som bygger en egen app (t.ex. i Lovable, med React) ska kunna använda kärnan, datalagret och
  idrottspaketen direkt, utan att kopiera kod.

  Scenario: Kärnan, datalagret och paketen kan importeras via paketnamnet
    När kärnan, datalagret och orienteringspaketet importeras via paketnamnet
    Så finns funktionerna och paketet tillgängliga

  Scenario: Typer finns för TypeScript
    Så pekar paketet ut typdefinitioner för kärnan
