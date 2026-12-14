# Testede bankformater

Importen genkender CSV-formatet automatisk. Tabellen her dokumenterer de formater, der er testet.

| Felt | Lunar | Danske Bank |
|---|---|---|
| Header-linje | `Dato,Tid,Titel,Beløb,Balance,Transaktions-ID` | `"Dato";"Kategori";"Underkategori";"Tekst";"Beløb";"Saldo";"Status";"Afstemt"` |
| Separator | Komma | Semikolon |
| Tegnsæt | UTF-8 | UTF-8 (uden BOM, CRLF) |
| Datoformat | DD.MM.YYYY | DD.MM.YYYY |
| Dato / tekst / beløb / saldo | A / C / D / E | A / D / E / F |
| Tid | B (HH.MM) | – |
| Transaktions-ID | F | – |
| Beløb | Én kolonne, minus foran, decimalkomma, tusindtalspunktum | Samme |
| Sortering | Nyeste først | Ældste først |
| Sidst testet | 14-12-2026 | 14-12-2026 |

## Særlige forhold

- **Lunar:** Beløb står i anførselstegn. Transaktions-ID kan have et suffiks. Samme saldo kan gå igen ved transaktioner med samme tidspunkt.
- **Danske Bank:** Intet transaktions-ID, så dublet-kontrol bruger dato + beløb + tekst + saldo. Bankens egne kategorier (B/C) har mellemrum til sidst og gemmes kun i rådata. Rækker med en anden status end "Udført" springes over. Testfilen er fra en privatkonto.

## Mangler

Eksempelfiler fra Nordea, Jyske Bank, Sydbank, Arbejdernes Landsbank, Spar Nord, Nykredit, Merkur Andelskasse og Fælleskassen.
