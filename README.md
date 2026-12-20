# Jordvirke Likviditetsskabelon (jordvirke-cash)

**Formål:** Apps Script-koden i dette repo tilføjer følgende funktioner til Likviditetsskabelonen:

- **Automatisk import af realiserede banktal** via kontoudskrift (CSV) til fanen Realiseret
- **Automatisk markering af aktuel måned** i fanen Budget, når arket åbnes

## Om skabelonen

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
| `tests/` | Test af CSV-genkendelsen med syntetiske data (`node tests/genkendelse.test.js`) |
| `CHANGELOG.md` | Ændringer pr. version |

## Installér koden i et ark

Brugere af skabelonen skal ikke gøre noget: Koden følger automatisk med, når skabelonen kopieres.

Vil du selv lægge koden ind i et ark, så kopiér filerne manuelt:

1. Åbn arket, og vælg **Udvidelser → Apps Script**.
2. Erstat indholdet af `Code.gs` med [`src/Code.gs`](src/Code.gs), og tilføj scriptfilerne `Kategorier` og `Maaned` med indholdet af [`src/Kategorier.gs`](src/Kategorier.gs) og [`src/Maaned.gs`](src/Maaned.gs).
3. Tilføj en HTML-fil med navnet `Dialog`, og indsæt [`src/Dialog.html`](src/Dialog.html).
4. Slå "Vis manifestfilen appsscript.json" til under ⚙️ Projektindstillinger, og indsæt [`src/appsscript.json`](src/appsscript.json).
5. Gem, og genindlæs arket. Menuerne **🏦 Importér bankudskrift** og **✨ Foreslå kategorier** vises.

## For udviklere (valgfrit): synkronisering med clasp

Hvis du ændrer koden ofte, kan du bruge Googles kommandolinjeværktøj [clasp](https://github.com/google/clasp) til at sende filerne i `src/` direkte til Apps Script-projektet i stedet for at kopiere dem manuelt. Det kræver Node.js.

```bash
npm install -g @google/clasp      # installér clasp
clasp login                       # log ind med din Google-konto
cp .clasp.json.example .clasp.json # indsæt projektets Script-id (Projektindstillinger i Apps Script)
clasp push                        # send filerne i src/ til Apps Script
```

Bemærk: Rettelser i koden når ikke ud til brugernes eksisterende kopier. Nye versioner udgives som en ny version af skabelonen.

## Licens

Repoet har to licenser:

| Del | Licens |
|---|---|
| Skabelonen og dokumentationen (`docs/`, README m.m.) | [Creative Commons Navngivelse-DelPåSammeVilkår 4.0 (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/deed.da). Se [LICENSE](LICENSE). |
| Koden i `src/` | [GNU General Public License v3.0 eller senere (GPL-3.0-or-later)](https://www.gnu.org/licenses/gpl-3.0.html). Se [src/LICENSE](src/LICENSE). |

Kort fortalt: Du må frit bruge, kopiere og tilpasse både skabelon og kode, også kommercielt, så længe du krediterer Jordvirke og Humu5 Sapien og deler dine ændringer under samme licens.
