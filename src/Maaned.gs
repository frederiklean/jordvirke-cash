/**
 * Jordvirke Likviditetsskabelon – markering af aktuel måned i fanen Budget.
 *
 * Når arket åbnes, får den aktuelle måneds overskrift (række 2) en tyk mørk
 * understregning, og markeringen fjernes fra de øvrige måneder. Står brugeren
 * i fanen Budget, rulles der hen til måneden.
 *
 * Copyright (C) 2026 Humu5 Sapien ApS og Jordvirke
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

var FANE_BUDGET = 'Budget';
var MAANED_RAEKKE = 2;          // Række med månedsdatoer (P2 = første måned)
var FOERSTE_MAANED_KOL = 16;    // Kolonne P
var ANTAL_MAANEDER = 60;        // P til BW
var MARKOER_FARVE = '#434343';

/** Kaldes fra onOpen. Fejl må ikke stoppe menuen. */
function markerAktuelMaaned_() {
  try {
    markerAktuelMaaned(false);
  } catch (e) {
    console.warn('Månedsmarkør fejlede: ' + e);
  }
}

/** Menupunkt: markér og gå til aktuel måned. */
function gaaTilAktuelMaaned() {
  var kol = markerAktuelMaaned(true);
  if (!kol) {
    SpreadsheetApp.getActive().toast('Den aktuelle måned ligger uden for budgettets 60 måneder.', 'Aktuel måned');
  }
}

/**
 * Sætter markøren på den aktuelle måned og fjerner den fra de andre.
 * @param {boolean} gaaTil  Aktivér fanen Budget og gå til måneden.
 * @return {number|null} Kolonnenummer for aktuel måned, eller null.
 */
function markerAktuelMaaned(gaaTil) {
  var ss = SpreadsheetApp.getActive();
  var ark = ss.getSheetByName(FANE_BUDGET);
  if (!ark) return null;

  var omraade = ark.getRange(MAANED_RAEKKE, FOERSTE_MAANED_KOL, 1, ANTAL_MAANEDER);
  var datoer = omraade.getValues()[0];
  var idag = new Date();
  var kol = null;
  for (var i = 0; i < datoer.length; i++) {
    var d = datoer[i];
    if (d instanceof Date && d.getFullYear() === idag.getFullYear() && d.getMonth() === idag.getMonth()) {
      kol = FOERSTE_MAANED_KOL + i;
      break;
    }
  }

  // Fjern kun understregningen; øvrige kanter (regnskabsårs-linjer) røres ikke.
  omraade.setBorder(null, null, false, null, null, null);
  if (kol) {
    ark.getRange(MAANED_RAEKKE, kol).setBorder(null, null, true, null, null, null,
      MARKOER_FARVE, SpreadsheetApp.BorderStyle.SOLID_THICK);
    var aktiv = ss.getActiveSheet();
    if (gaaTil || (aktiv && aktiv.getName() === FANE_BUDGET)) {
      if (gaaTil) ark.activate();
      ark.getRange(MAANED_RAEKKE + 1, kol).activate();
    }
  }
  return kol;
}
