# Ændringslog

## [Ikke udgivet] – v1.0

- Terminologi: "Actuals" hedder nu "Realiseret", "Overhead" hedder "Fællesudgifter", og Indtægter/Udgifter er på dansk
- Ens gul farve på alle inputfelter
- Ny Intro-fane
- Automatisk import af bankudskrifter (CSV): menuen 🏦 Importér bankudskrift. Genkender separator, tegnsæt, overskrifter, dato- og talformat, springer dubletter og reserverede poster over, kontrollerer saldoen og gemmer rådata i en skjult fane
- Realiseret har nye skjulte kolonner: Transaktions-ID, Bank og Importeret
- Realiseret har ny kolonne Tjek (G): tom = ubehandlet, ✨ = kategori eller moms er automatisk, ✔ = brugeren har selv valgt eller bekræftet både kategori og moms (ved at vælge momsen eller ✔ direkte)
- Moms (F) udfyldes automatisk med kategoriens standardmoms fra fanen Kategorier og vises med grå kursiv, så længe den er automatisk. En moms, brugeren selv har valgt, overskrives ikke
- Importdialogen er forenklet: kun antal, periode og eksempler vises. Bank (valgfrit) og kolonnevalg ligger under knappen Ret
- Aktuel måned markeres i Budget, når arket åbnes (sort ramme om hele månedens kolonne).
- Ny menu ✨ Foreslå kategorier: nøgleord i fanen Kategorier kategoriserer banktransaktioner automatisk, både efter import og via menuen. Rører aldrig allerede kategoriserede poster
- Ny fane Indstillinger: navn, virksomhedsform, regnskabsår, primo saldo, moms og skat styrer Budget
- Fanen Kategorier er bygget om: underkategorier kan omdøbes, og navnene følger med i Budget. Moms, bogføringskonto og nøgleord pr. underkategori
- Budget: regnskabsår markeres med lodrette linjer, og årstotaler bliver grønne, når hele året er realiseret
- Budget: salgs- og købsmoms hentes fra Realiseret for realiserede måneder
- Budget: Personale hedder nu Løn (momsfri, én linje pr. fastansat), ny gruppe Rådgivere under Fællesudgifter, Salgsudgifter under Afgrøder, plads til to lån under Finans

## v0.9

- Prototype brugt i brugertest med tre markedshaver (efterår 2026)
