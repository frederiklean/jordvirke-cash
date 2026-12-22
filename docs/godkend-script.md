# Første gang du bruger 🏦 og ✨ – godkend scriptet

Skabelonen har to menuer, som et lille script står bag:

- **🏦 Importér bankudskrift** – henter din kontoudskrift (.CSV) ind i fanen Realiseret
- **✨ Foreslå kategorier** – foreslår kategorier ud fra dine nøgleord

Første gang du klikker på en af dem i din egen kopi, beder Google dig om at godkende scriptet. Det er helt normalt og sker kun én gang.

## Sådan gør du

1. Klik på **🏦 Importér bankudskrift** eller **✨ Foreslå kategorier**. Google viser *"Godkendelse påkrævet"*. Klik **OK**.
2. Vælg din Google-konto.
3. Google viser *"Google har ikke bekræftet denne app"*. Det er normalt for skabeloner, der deles som kopi. Klik **Avanceret** og derefter **Gå til Jordvirke-cash (usikker)**.
4. Sæt flueben ved **alle** punkterne, og klik **Fortsæt** (eller **Tillad**). Scriptet virker kun, hvis alle punkter er valgt.
5. Klik på menupunktet igen. Nu virker det, og du skal ikke godkende igen.

Knappernes tekst kan være på engelsk, hvis din Google-konto er sat til engelsk (*OK*, *Advanced*, *Go to Jordvirke-cash (unsafe)*, *Continue*/*Allow*).

## Hvorfor er det sikkert?

- Scriptet har **kun adgang til netop dette ark** (`@OnlyCurrentDoc`) – ikke til dine andre filer, din e-mail eller din bank.
- Advarslen om en "ikke-bekræftet app" vises, fordi scriptet ikke er indsendt til Googles godkendelse. Det gælder for de fleste skabeloner med scripts.
- Koden er åben. Du kan læse den i arket under **Udvidelser → Apps Script** eller her på GitHub i mappen `src/`.

Resten af skabelonen (Budget, Kategorier, Indstillinger) virker også uden at godkende scriptet. Du skal blot indsætte banktallene i Realiseret manuelt.
