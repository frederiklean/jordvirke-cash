# Jordvirke Likviditetsskabelon (jordvirke-cash)

Likviditetsbudget i Google Sheets for små og mellemstore markedshaver i Danmark. Udviklet af Frederik Lean Hansen (Humu5 Sapien ApS) med støtte fra [Jordvirke](https://www.jordvirke.dk).

Skabelonen hjælper jordbrugere med at:

- se måned for måned, om der er penge nok på kontoen
- opdele indtægter og udgifter i kategorier
- lægge et budget og sammenligne det med de faktiske banktal (Realiseret)
- importere kontoudskrifter (CSV) automatisk fra deres bank

## Kom i gang

Skabelonen kopieres via et `/copy`-link fra [humus-sapien.com](https://www.humus-sapien.com). Link følger ved udgivelsen af v1.0.

## Indhold i dette repo

| Mappe/fil | Indhold |
|---|---|
| `src/` | Apps Script-kode, der er bundet til skabelonen (import af bankudskrifter, månedsmarkør) |
| `docs/` | Teknisk dokumentation og testede bankformater |
| `CHANGELOG.md` | Ændringer pr. version |

## Udvikling

Koden synkroniseres med det bundne Apps Script-projekt via [clasp](https://github.com/google/clasp):

```bash
npm install -g @google/clasp
clasp login
cp .clasp.json.example .clasp.json   # indsæt scriptId fra Apps Script-projektet
clasp push
```

Rettelser i koden når ikke ud til brugernes eksisterende kopier. Nye versioner udgives som en ny skabelon.

## Licens

[Creative Commons Navngivelse-DelPåSammeVilkår 4.0 International (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/deed.da). Du må frit bruge, kopiere og tilpasse skabelonen, også kommercielt, så længe du krediterer Jordvirke og Humu5 Sapien og deler dine ændringer under samme licens. Se [LICENSE](LICENSE).
