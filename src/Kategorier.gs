/**
 * @OnlyCurrentDoc
 *
 * Jordvirke Likviditetsskabelon – automatisk kategorisering ud fra nøgleord.
 * Reglerne skrives i fanen Kategorier (kolonne H "Nøgleord").
 *
 * Copyright (C) 2026 Humu5 Sapien ApS og Jordvirke
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Licenseret under GNU GPL v3.0 eller senere. Se src/LICENSE.
 */

var FANE_KATEGORIER = 'Kategorier';
var KAT_FOERSTE_RAEKKE = 6;   // første datarække i fanen Kategorier
// Kolonner i Kategorier (1-baseret)
var KKOL = { HOVED: 1, NAVN: 3, TYPE: 4, MOMS: 5, NOEGLEORD: 8 };  // B = smal indrykningskolonne, F = konto, G = konto nr.

/** Menupunkt: kører reglerne på alle poster i Realiseret uden kategori. */
function foreslaaKategorier() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var res = anvendRegler_(ss);
  if (!res.fejl) opdaterMomsbeloeb_(ss);
  var ui = SpreadsheetApp.getUi();
  if (res.fejl) { ui.alert(res.fejl); return; }
  var tekst = res.kategoriseret + ' poster fik en kategori.';
  if (res.flere) tekst += '\n' + res.flere + ' poster matcher flere kategorier – se kolonnen "Spørgsmål".';
  if (!res.regler) tekst = 'Der er ingen nøgleord i fanen Kategorier endnu.';
  tekst += '\n\nKun linjer uden kategori i Realiseret er medtaget. Kategorier, der allerede er angivet, ændres ikke.';
  tekst += '\n\nHusk at "Foreslå kategorier" afhænger af, at der er udfyldt "Nøgleord" i fanen Kategorier, som kan genkendes.';
  ui.alert('Foreslå kategorier', tekst, ui.ButtonSet.OK);
}

/**
 * Læser nøgleord fra Kategorier og udfylder Kategori, Moms og Tjek (✨) i Realiseret
 * for poster, der endnu ikke har en kategori. Overskriver aldrig et valg.
 * @return {{kategoriseret:number, flere:number, regler:number, fejl:(string|undefined)}}
 */
function anvendRegler_(ss) {
  var kat = ss.getSheetByName(FANE_KATEGORIER);
  var fane = ss.getSheetByName(FANE_REALISERET);
  if (!kat || !fane) return { fejl: 'Fanen Kategorier eller Realiseret mangler.' };

  var regler = laesRegler_(kat);
  if (!regler.length) return { kategoriseret: 0, flere: 0, regler: 0 };

  var sidste = sidsteRaekke_(fane);
  if (sidste < 2) return { kategoriseret: 0, flere: 0, regler: regler.length };
  var n = sidste - 1;
  var data = fane.getRange(2, 1, n, ANTAL_KOL).getValues();

  var kolEG = fane.getRange(2, KOL.KATEGORI, n, 3).getValues();     // Kategori, Moms, Tjek
  var std = standardMoms_(ss);
  var kolIJ = fane.getRange(2, KOL.NOTE, n, 2).getValues();         // Note, Spørgsmål
  var kategoriseret = 0, flere = 0;

  data.forEach(function (r, i) {
    var beloeb = r[KOL.BELOEB - 1];
    if (typeof beloeb !== 'number' || beloeb === 0) return;
    if (String(r[KOL.KATEGORI - 1] || '').trim() !== '') return;   // allerede valgt
    var tekst = normaliserTekst_(r[KOL.TEKST - 1]);
    if (!tekst) return;

    var traef = regler.filter(function (g) {
      if (g.type === 'Indtægt' && beloeb < 0) return false;
      if (g.type === 'Udgift' && beloeb > 0) return false;
      return indeholderOrd_(tekst, g.ord);
    });
    if (!traef.length) return;
    // Mere præcise nøgleord vinder: "google ads" slår "google".
    traef = traef.filter(function (g) {
      return !traef.some(function (h) { return h.ord.length > g.ord.length && h.ord.indexOf(g.ord) >= 0; });
    });

    var hoved = unikke_(traef.map(function (g) { return g.hoved; }));
    if (hoved.length === 1) {
      kolEG[i][0] = hoved[0];
      kolEG[i][2] = TJEK_FORSLAG;
      var alleMomsfri = traef.every(function (g) { return g.moms === 0; });
      if (kolEG[i][1] === '') {
        if (alleMomsfri) kolEG[i][1] = momsTekst_(0);
        else if (std[hoved[0]] !== undefined) kolEG[i][1] = momsTekst_(std[hoved[0]]);
      }
      var forklaring = 'Auto: "' + traef[0].ord + '" → ' + traef[0].navn;
      kolIJ[i][0] = kolIJ[i][0] ? kolIJ[i][0] + ' | ' + forklaring : forklaring;
      if (String(kolIJ[i][1]).indexOf('Matcher flere') === 0) kolIJ[i][1] = '';
      kategoriseret++;
    } else {
      var spm = 'Matcher flere kategorier: ' + hoved.join(', ');
      if (!kolIJ[i][1] || String(kolIJ[i][1]).indexOf('Matcher flere') === 0) kolIJ[i][1] = spm;
      flere++;
    }
  });

  fane.getRange(2, KOL.KATEGORI, n, 3).setValues(kolEG);
  fane.getRange(2, KOL.NOTE, n, 2).setValues(kolIJ);
  return { kategoriseret: kategoriseret, flere: flere, regler: regler.length };
}

/** Én regel pr. nøgleord: {ord, hoved, navn, type, moms}. Længste ord først. */
function laesRegler_(kat) {
  var sidste = kat.getLastRow();
  if (sidste < KAT_FOERSTE_RAEKKE) return [];
  var v = kat.getRange(KAT_FOERSTE_RAEKKE, 1, sidste - KAT_FOERSTE_RAEKKE + 1, KKOL.NOEGLEORD).getValues();
  var regler = [];
  v.forEach(function (r) {
    var hoved = String(r[KKOL.HOVED - 1] || '').trim();
    var navn = String(r[KKOL.NAVN - 1] || '').trim();
    var type = String(r[KKOL.TYPE - 1] || '').trim();
    if (!hoved || !navn || type === 'Standardmoms') return;                  // tom række eller overskrift
    var moms = typeof r[KKOL.MOMS - 1] === 'number' ? r[KKOL.MOMS - 1] : null;
    String(r[KKOL.NOEGLEORD - 1] || '').split(/[,;\n]/).forEach(function (o) {
      o = normaliserTekst_(o);
      if (o.length >= 2) regler.push({ ord: o, hoved: hoved, navn: navn, type: type, moms: moms });
    });
  });
  regler.sort(function (a, b) { return b.ord.length - a.ord.length; });
  return regler;
}

function normaliserTekst_(s) {
  return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Sandt hvis ordet står i teksten som helt ord (ikke midt i et andet ord). */
function indeholderOrd_(tekst, ord) {
  var bogstav = /[a-z0-9æøåäöüé]/;
  var start = 0;
  while (true) {
    var i = tekst.indexOf(ord, start);
    if (i < 0) return false;
    var foer = i === 0 ? '' : tekst.charAt(i - 1);
    var efter = tekst.charAt(i + ord.length);
    if (!bogstav.test(foer) && !bogstav.test(efter)) return true;
    start = i + 1;
  }
}

function unikke_(liste) {
  var set = {};
  return liste.filter(function (x) { if (set[x]) return false; set[x] = true; return true; });
}
