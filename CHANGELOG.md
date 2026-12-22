# Ændringslog

## [Ikke udgivet] – v1.0

- Rettet: Indtægter/Udgifter Total (række 7–8) manglede lån (udbetaling, renter, bidrag, afdrag) i budgetmåneder; nu giver de altid Netto Pengestrøm
- B-skat: vejledning i noter, "Skat af overskud", "Passer B-skat? (total)" afrundet til 100 kr.; Intro-tekster forkortet og flettet B:I/B:J
- Terminologi: "Actuals" hedder nu "Realiseret", "Overhead" hedder "Fællesudgifter", og Indtægter/Udgifter er på dansk
- Ens gul farve på alle inputfelter
- Guide til godkendelse af scriptet (docs/godkend-script.md) og henvisning fra Intro
- Virksomhedsordningen (enkeltmandsvirksomhed og I/S): den skønnede skat deles i skat af hævninger (pr. ejer: hævninger − indskud + B-skat fra firmakonto, op til ejerens andel af overskuddet) og 22 % virksomhedsskat af opsparet overskud. "Passer din B-skat?" sammenligner med summen
- Rettet: grå tekst på "Skønnet skat", "Passer din B-skat?" m.fl. ved enkeltmandsvirksomhed
- Budget: nye gule linjer "Betaling af skyldig moms fra før budgetstart" (under Moms) og "Betaling af skyldig skat fra før budgetstart" (under Skat) med noter om typiske betalingsdatoer
- Indstillinger: advarsel (med mulighed for at fortryde), hvis regnskabsår eller første budgetår ændres, efter at måneder er sat til Realiseret
- Beskyttelse med advarsel er fjernet igen: Sheets viste advarslen, hver gang man foldede grupper ud eller sammen. Grå felter = formler (forklaret i Intro); fejl kan fortrydes eller hentes via Versionshistorik
- Ny Intro-fane
- Fanen Kategorier har en ny kolonne "Bogføringskonto nr." (G). Nøgleord til auto-forslag står nu i kolonne H
- Lånene under Finans har særskilte rækker for Renter og Bidrag, hver med en dropdown for tilskrivning (Månedlig, Kvartalsvis, Årlig) og en sats
- Rettet: moms fra realiserede måneder tælles nu med i momsbetalingen. Budget regner selv momsen ud fra Beløb og DK Moms i Realiseret, så sortering og indsatte rækker ikke kan ødelægge den
- Realiseret: "Moms beløb" (H) er nu faste tal, som scriptet skriver ved import, auto-forslag, ændring af beløb/kategori/moms og når arket åbnes. Feltet er lyseblåt, mens det opdateres
- Renter på lån (undtagen kassekredit) betales nu fra bankkontoen hvert kvartal og trækkes fra i likviditeten; lånets saldo falder kun med afdrag
- Skat for enkeltmandsvirksomhed og I/S: ny indstilling "Skønnet skatteprocent" (40 % som skøn), tjekket "Passer din B-skat?" pr. år, forslag til frivillig indbetaling i december (trækkes fra firmakontoen, hvis B-skat betales derfra) og en kort skatteguide i Intro
- Fanen Kategorier er ryddet op: ingen tomme rækker mellem kategorier, og underkategorier er rykket ind med en smal kolonne B ligesom i Budget. Underkategorinavne står nu i kolonne C, type i D, moms i E og nøgleord i G
- Automatisk import af bankudskrifter (CSV): menuen 🏦 Importér bankudskrift. Genkender separator, tegnsæt, overskrifter, dato- og talformat, springer dubletter og reserverede poster over, kontrollerer saldoen og gemmer rådata i en skjult fane
- Realiseret har nye skjulte kolonner: Transaktions-ID, Bank og Importeret
- Realiseret har ny kolonne Tjek (G): tom = ikke tjekket, ✨ = automatisk forslag fra Foreslå kategorier, ✔ = tjekket (vælges altid af brugeren selv)
- Moms (F) udfyldes automatisk med kategoriens standardmoms fra fanen Kategorier. Satsen står med grå kursiv, indtil linjen er tjekket (✔ i Tjek). En moms, brugeren selv har valgt, overskrives ikke
- Importdialogen er forenklet: kun antal, periode og eksempler vises. Bank (valgfrit) og kolonnevalg ligger under knappen Ret
- Aktuel måned markeres i Budget, når arket åbnes (sort ramme om hele månedens kolonne og "I dag" med hvid skrift på sort i række 1).
- Ny menu ✨ Foreslå kategorier: nøgleord i fanen Kategorier kategoriserer banktransaktioner automatisk, både efter import og via menuen. Rører aldrig allerede kategoriserede poster
- Ny fane Indstillinger: navn, virksomhedsform, regnskabsår, primo saldo, moms og skat styrer Budget
- Fanen Kategorier er bygget om: underkategorier kan omdøbes, og navnene følger med i Budget. Moms, bogføringskonto og nøgleord pr. underkategori
- Budget: regnskabsår markeres med lodrette linjer, og årstotaler bliver grønne, når hele året er realiseret
- Budget: salgs- og købsmoms hentes fra Realiseret for realiserede måneder
- Budget: Personale hedder nu Løn (momsfri, én linje pr. fastansat), ny gruppe Rådgivere under Fællesudgifter, Salgsudgifter under Afgrøder, plads til to lån under Finans

## v0.9

- Prototype brugt i brugertest med tre markedshaver (efterår 2026)
