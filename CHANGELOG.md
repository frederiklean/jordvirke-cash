# Ændringslog

## [Ikke udgivet] – v1.0

- Terminologi: "Actuals" hedder nu "Realiseret", "Overhead" hedder "Faste udgifter", og Indtægter/Udgifter er på dansk
- Ens gul farve på alle inputfelter
- Ny Intro-fane
- Automatisk import af bankudskrifter (CSV): menuen Realiseret → Importér bankudskrift. Genkender separator, tegnsæt, overskrifter, dato- og talformat, springer dubletter og reserverede poster over, kontrollerer saldoen og gemmer rådata i en skjult fane
- Realiseret har nye skjulte kolonner: Transaktions-ID, Bank og Importeret
- Månedsmarkør flyttet til bundet script med `onOpen` (under udvikling)

## v0.9

- Prototype brugt i brugertest med tre markedshaver (efterår 2026)
