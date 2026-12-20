/**
 * Jordvirke Likviditetsskabelon – markering af aktuel måned i fanen Budget.
 *
 * Når arket åbnes, får hele kolonnen for den aktuelle måned en tydelig sort
 * ramme, og cellen i række 1 viser "Denne måned". Markeringen fjernes fra de
 * øvrige måneder, og de hvide regnskabsårs-linjer sættes på igen.
 * Sort baggrund og hvid skrift i række 1 kommer fra betinget formatering.
 *
 * Copyright (C) 2026 Humu5 Sapien ApS og Jordvirke
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

var FANE_BUDGET = 'Budget';
var MAANED_RAEKKE = 2;          // Række med månedsdatoer (P2 = første måned)
var FOERSTE_MAANED_KOL = 16;    // Kolonne P
var ANTAL_MAANEDER = 60;        // P til BW
var MARKOER_FARVE = '#000000';
var VALG_RAEKKE = 1;            // Række med Budget/Realiseret-dropdown
// Talformat, der viser "Denne måned" i stedet for værdien. Værdien (Budget/Realiseret) bevares.
var DENNE_MAANED_FORMAT = '"Denne måned";"Denne måned";"Denne måned";"Denne måned"';
var AARSLINJE_FARVE = '#ffffff';

/** Kaldes fra onOpen. Fejl må ikke stoppe menuerne. */
function markerAktuelMaaned_() {
  try {
    markerAktuelMaaned();
  } catch (e) {
    console.warn('Månedsmarkør fejlede: ' + e);
  }
}

/**
 * Sætter en sort ramme om hele kolonnen for den aktuelle måned og
 * nulstiller de lodrette kanter i de øvrige måneder.
 * @return {number|null} Kolonnenummer for aktuel måned, eller null.
 */
function markerAktuelMaaned() {
  var ark = SpreadsheetApp.getActive().getSheetByName(FANE_BUDGET);
  if (!ark) return null;
  var S = SpreadsheetApp.BorderStyle;
  var hoejde = ark.getLastRow();
  if (hoejde < MAANED_RAEKKE) return null;

  var datoer = ark.getRange(MAANED_RAEKKE, FOERSTE_MAANED_KOL, 1, ANTAL_MAANEDER).getValues()[0];
  var idag = new Date();
  var kol = null;
  for (var i = 0; i < datoer.length; i++) {
    var d = datoer[i];
    if (d instanceof Date && d.getFullYear() === idag.getFullYear() && d.getMonth() === idag.getMonth()) {
      kol = FOERSTE_MAANED_KOL + i;
      break;
    }
  }

  // 1. Fjern lodrette kanter i månedsområdet 
  //    samt tidligere rammers top og bund og den gamle understregning i række 2.
  ark.getRange(1, FOERSTE_MAANED_KOL, hoejde, ANTAL_MAANEDER).setBorder(null, null, null, false, false, null);
  ark.getRange(1, FOERSTE_MAANED_KOL, 1, ANTAL_MAANEDER).setBorder(false, null, null, null, null, null);
  ark.getRange(MAANED_RAEKKE, FOERSTE_MAANED_KOL, 1, ANTAL_MAANEDER).setBorder(null, null, false, null, null, null);
  ark.getRange(hoejde, FOERSTE_MAANED_KOL, 1, ANTAL_MAANEDER).setBorder(null, null, false, null, null, null);

  // 2. Sæt de hvide linjer på igen: før første måned og ved hvert nyt regnskabsår.
  ark.getRange(1, FOERSTE_MAANED_KOL, hoejde, 1)
    .setBorder(null, true, null, null, null, null, AARSLINJE_FARVE, S.SOLID_MEDIUM);
  for (var k = FOERSTE_MAANED_KOL + 12; k < FOERSTE_MAANED_KOL + ANTAL_MAANEDER; k += 12) {
    ark.getRange(1, k, hoejde, 1).setBorder(null, true, null, null, null, null, AARSLINJE_FARVE, S.SOLID_THICK);
  }

  // 3. "Denne måned" i række 1: nulstil alle måneder, og sæt etiketten på den aktuelle.
  ark.getRange(VALG_RAEKKE, FOERSTE_MAANED_KOL, 1, ANTAL_MAANEDER).setNumberFormat('@');
  if (kol) ark.getRange(VALG_RAEKKE, kol).setNumberFormat(DENNE_MAANED_FORMAT);

  // 4. Sort ramme om hele kolonnen for den aktuelle måned.
  if (kol) {
    ark.getRange(1, kol, hoejde, 1).setBorder(true, true, true, true, null, null, MARKOER_FARVE, S.SOLID_THICK);
  }
  return kol;
}
