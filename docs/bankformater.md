# Testede bankformater

Importen genkender CSV-formatet automatisk. Tabellen her dokumenterer de formater, der er testet.

| Felt | Lunar | Danske Bank | Merkur Andelskasse og Arbejdernes Landsbank |
|---|---|---|---|
| Header-linje | `Dato,Tid,Titel,Beløb,Balance,Transaktions-ID` | `"Dato";"Kategori";"Underkategori";"Tekst";"Beløb";"Saldo";"Status";"Afstemt"` | `Dato;Tekst;Rente fra;Beløb;Saldo` |
| Separator | Komma | Semikolon | Semikolon |
| Tegnsæt | UTF-8 | UTF-8 (uden BOM, CRLF) | Windows-1252 |
| Datoformat | DD.MM.YYYY | DD.MM.YYYY | DD.MM.YYYY |
| Dato / tekst / beløb / saldo | A / C / D / E | A / D / E / F | A / B / D / E |
| Tid | B (HH.MM) | – | – |
| Transaktions-ID | F | – | – |
| Beløb | Én kolonne, minus foran, decimalkomma, tusindtalspunktum | Samme | Samme (uden anførselstegn) |
| Sortering | Nyeste først | Ældste først | Nyeste først |
| Sidst testet | 14-12-2026 | 14-12-2026 | 15-12-2026 (begge) |

## Særlige forhold

- **Lunar:** Beløb står i anførselstegn. Transaktions-ID kan have et suffiks. Samme saldo kan gå igen ved transaktioner med samme tidspunkt.
- **Merkur Andelskasse og Arbejdernes Landsbank:** Identisk format (sandsynligvis fælles bankplatform, SDC). Banknavnet kan derfor ikke genkendes automatisk, så brugeren skriver det i dialogen. Windows-1252-tegnsæt (æ, ø og å skal dekodes korrekt). "Rente fra" er rentedato og bruges ikke. Intet transaktions-ID.
- **Danske Bank:** Intet transaktions-ID, så dublet-kontrol bruger dato + beløb + tekst + saldo. Bankens egne kategorier (B/C) har mellemrum til sidst og gemmes kun i rådata. Rækker med en anden status end "Udført" springes over. Testfilen er fra en privatkonto.

## Mangler

Eksempelfiler fra Nordea, Jyske Bank, Sydbank, Spar Nord, Nykredit og Fælleskassen. Andre SDC-banker forventes at bruge samme format som Merkur og Arbejdernes Landsbank.

## Sådan indsendes en eksempelfil

Eksempelfiler skal være præcis, som netbanken leverer dem. Regneark som Google Sheets, Excel og Numbers omformaterer datoer og tal, når en CSV-fil åbnes og gemmes igen, og så kan filen ikke bruges til test.

1. Eksportér kontoudskriften som CSV direkte fra netbanken.
2. Åbn **ikke** filen i et regneark. Brug i stedet Notesblok (Windows) eller TextEdit (Mac, under Format → Lav til ren tekst), hvis du vil redigere den.
3. Det er nok at beholde overskriftslinjen og 2–3 transaktionslinjer. Slet resten.
4. Tekster og beløb må gerne ændres af hensyn til fortrolighed, men bevar formatet: datoformat, minus, komma/punktum og anførselstegn.
5. Gem filen, og send den uden at åbne den igen.

Bemærk: Bankdata må aldrig lægges i dette repo. CSV-filer er udelukket via `.gitignore`.
