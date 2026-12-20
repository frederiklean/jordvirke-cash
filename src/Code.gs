/**
 * @OnlyCurrentDoc
 *
 * Jordvirke Likviditetsskabelon – bundet Apps Script.
 * Import af bankudskrifter (CSV) til fanen Realiseret med automatisk formatgenkendelse.
 *
 * Copyright (C) 2026 Humu5 Sapien ApS og Jordvirke
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Licenseret under GNU GPL v3.0 eller senere. Se src/LICENSE.
 */

// ---------------------------------------------------------------------------
// Indstillinger
// ---------------------------------------------------------------------------

var FANE_REALISERET = 'Realiseret';
var FANE_RAADATA = 'Import (rådata)';

// Kolonner i Realiseret (1-baseret). H (Moms beløb) har formler og røres ikke.
// G (Tjek): ✨ = automatisk forslag, ✔ = valgt eller godkendt af brugeren.
var KOL = {
  DATO: 1, TEKST: 2, BELOEB: 3, SALDO: 4, KATEGORI: 5, MOMS: 6, TJEK: 7, MOMSBELOEB: 8,
  NOTE: 9, SPOERGSMAAL: 10, SVAR: 11, ID: 12, BANK: 13, IMPORTERET: 14
};
var ANTAL_KOL = 14;
var TJEK_FORSLAG = '✨';
var TJEK_GODKENDT = '✔';

// Kolonneroller og de overskrifter, der genkendes for hver rolle.
// Nye banker kræver typisk kun, at et ord tilføjes her.
var SYNONYMER = {
  dato:   ['dato', 'bogført', 'bogfort', 'bogføringsdato', 'bogforingsdato', 'bogført dato',
           'posteringsdato', 'transaktionsdato', 'date', 'booking date'],
  tekst:  ['tekst', 'titel', 'beskrivelse', 'posteringstekst', 'transaktionstekst', 'modtager',
           'modpart', 'meddelelse', 'navn', 'text', 'description'],
  beloeb: ['beløb', 'belob', 'beløb i dkk', 'beløb dkk', 'beløb (dkk)', 'bevægelse', 'amount'],
  ind:    ['ind', 'indbetaling', 'indsat', 'kredit', 'indgående', 'credit'],
  ud:     ['ud', 'udbetaling', 'hævet', 'debet', 'udgående', 'debit'],
  saldo:  ['saldo', 'balance', 'saldo dkk', 'saldo (dkk)', 'bogført saldo'],
  id:     ['transaktions-id', 'transaktionsid', 'transaktion id', 'id', 'reference',
           'referencenummer', 'transaction id'],
  tid:    ['tid', 'tidspunkt', 'klokkeslæt', 'time'],
  status: ['status']
};
var ROLLER = ['dato', 'tekst', 'beloeb', 'ind', 'ud', 'saldo', 'id', 'tid', 'status'];

// Statusværdier, der betyder at posten endnu ikke er gennemført.
var IKKE_GENNEMFOERT = /reserv|afvent|venter|pending|ikke udført/i;

// Kendte banker genkendt ud fra overskrifterne (kun som forslag til banknavn).
// Banker på samme platform (fx SDC) har identiske overskrifter. Står flere banker
// på samme format, foreslås intet navn, og brugeren skriver det selv i dialogen.
var KENDTE_BANKER = [
  { navne: ['Lunar'], overskrifter: ['dato', 'tid', 'titel', 'beløb', 'balance', 'transaktions-id'] },
  { navne: ['Danske Bank'], overskrifter: ['dato', 'kategori', 'underkategori', 'tekst', 'beløb', 'saldo', 'status', 'afstemt'] },
  { navne: ['Merkur Andelskasse', 'Arbejdernes Landsbank'], overskrifter: ['dato', 'tekst', 'rente fra', 'beløb', 'saldo'] }
];

var DATOFORMATER = [
  { navn: 'DD.MM.YYYY', re: /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/, d: 1, m: 2, y: 3 },
  { navn: 'DD-MM-YYYY', re: /^(\d{1,2})-(\d{1,2})-(\d{4})$/, d: 1, m: 2, y: 3 },
  { navn: 'DD/MM/YYYY', re: /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, d: 1, m: 2, y: 3 },
  { navn: 'YYYY-MM-DD', re: /^(\d{4})-(\d{1,2})-(\d{1,2})$/, d: 3, m: 2, y: 1 },
  { navn: 'YYYY.MM.DD', re: /^(\d{4})\.(\d{1,2})\.(\d{1,2})$/, d: 3, m: 2, y: 1 },
  { navn: 'DD.MM.YY', re: /^(\d{1,2})\.(\d{1,2})\.(\d{2})$/, d: 1, m: 2, y: 3 },
  { navn: 'DD-MM-YY', re: /^(\d{1,2})-(\d{1,2})-(\d{2})$/, d: 1, m: 2, y: 3 },
  { navn: 'DD/MM/YY', re: /^(\d{1,2})\/(\d{1,2})\/(\d{2})$/, d: 1, m: 2, y: 3 },
  { navn: 'MM/DD/YYYY', re: /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, d: 2, m: 1, y: 3 }
];

// ---------------------------------------------------------------------------
// Menu og dialog
// ---------------------------------------------------------------------------

function onOpen() {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('🏦 Importér bankudskrift')
    .addItem('Vælg .csv fil til import', 'visImportDialog')
    .addToUi();
  ui.createMenu('✨ Foreslå kategorier')
    .addItem('Auto-forslag i "Realiseret" fanen', 'foreslaaKategorier')
    .addToUi();
  markerAktuelMaaned_();
}

/**
 * Simpel trigger for Realiseret. Tjek (G) viser, hvad brugeren har bekræftet:
 *   tom = ubehandlet, ✨ = kategori eller moms er automatisk, ✔ = brugeren har valgt begge.
 * - Kategori (E) vælges: Moms udfyldes med standardmoms, hvis den var tom eller automatisk.
 *   Tjek bliver ✨, hvis momsen blev udfyldt automatisk, ellers ✔.
 * - Moms (F) vælges (også samme sats igen): Tjek bliver ✔, når der er en kategori.
 * - Brugeren kan også selv vælge ✔ i Tjek.
 * Scriptets egne skrivninger (import, forslag) udløser ikke onEdit.
 */
function onEdit(e) {
  try {
    if (!e || !e.range) return;
    var ark = e.range.getSheet();
    if (ark.getName() !== FANE_REALISERET) return;
    var r = e.range;
    var forsteKol = r.getColumn(), sidsteKol = forsteKol + r.getNumColumns() - 1;
    var kategoriRoert = forsteKol <= KOL.KATEGORI && KOL.KATEGORI <= sidsteKol;
    var momsRoert = forsteKol <= KOL.MOMS && KOL.MOMS <= sidsteKol;
    if (!kategoriRoert && !momsRoert) return;
    var forsteRaekke = Math.max(r.getRow(), 2);
    var sidsteRaekke = r.getRow() + r.getNumRows() - 1;
    if (sidsteRaekke < forsteRaekke) return;
    var antal = sidsteRaekke - forsteRaekke + 1;
    var enkeltKategori = kategoriRoert && !momsRoert && r.getNumRows() === 1 && r.getNumColumns() === 1;
    var std = standardMoms_(e.source || SpreadsheetApp.getActiveSpreadsheet());
    var gammelStd = enkeltKategori && e.oldValue !== undefined ? std[String(e.oldValue).trim()] : undefined;

    // Kategori (E), Moms (F), Tjek (G) ligger side om side.
    var omr = ark.getRange(forsteRaekke, KOL.KATEGORI, antal, 3);
    var v = omr.getValues();
    v.forEach(function (raekke) {
      var kat = String(raekke[0]).trim();
      var moms = raekke[1];
      if (momsRoert) {
        // Brugeren har selv valgt moms (evt. sammen med kategori).
        raekke[2] = kat && moms !== '' ? TJEK_GODKENDT : (kat ? TJEK_FORSLAG : '');
        return;
      }
      var momsVarAuto = moms === '' || (gammelStd !== undefined && moms === gammelStd);
      if (kat) {
        if (momsVarAuto && std[kat] !== undefined) {
          raekke[1] = momsTekst_(std[kat]);
          raekke[2] = TJEK_FORSLAG;
        } else {
          raekke[2] = TJEK_GODKENDT;
        }
      } else {
        raekke[2] = '';
        if (momsVarAuto) raekke[1] = '';
      }
    });
    omr.setValues(v);
  } catch (err) {
    console.warn('onEdit fejlede: ' + err);
  }
}

/** Sats som tekst ("25%"), så Sheets gemmer den som procent og dropdownen genkender den. */
function momsTekst_(sats) {
  return Math.round(sats * 100) + '%';
}

/** Standardmoms pr. hovedkategori fra fanen Kategorier: { 'Afgrøder': 0.25, ... }. */
function standardMoms_(ss) {
  var kat = ss.getSheetByName('Kategorier');
  var res = {};
  if (!kat || kat.getLastRow() < 6) return res;
  kat.getRange(6, 2, kat.getLastRow() - 5, 3).getValues().forEach(function (r) {
    if (String(r[1]).trim() === 'Standardmoms' && typeof r[2] === 'number') res[String(r[0]).trim()] = r[2];
  });
  return res;
}

function visImportDialog() {
  var html = HtmlService.createHtmlOutputFromFile('Dialog')
    .setWidth(960)
    .setHeight(780);
  SpreadsheetApp.getUi().showModalDialog(html, 'Importér bankudskrift');
}

// ---------------------------------------------------------------------------
// Kaldes fra dialogen
// ---------------------------------------------------------------------------

/**
 * Analyserer CSV-teksten og returnerer genkendt format og eksempelrækker.
 * @param {string} tekst CSV-indhold (allerede dekodet i dialogen)
 * @param {Object=} rettelser Valgfri rolle -> kolonneindeks (-1 = ingen)
 */
function analyserCsv(tekst, rettelser) {
  var a = analyser_(tekst, rettelser);
  if (a.fejl) {
    return {
      fejl: a.fejl, overskrifter: a.overskrifter || [], mapping: a.mapping || null,
      raaEksempel: raaEksempel_(a.data, a.overskrifter)
    };
  }
  var rk = a.raekker;
  var eksempel = rk.slice(0, 5).concat(rk.length > 8 ? rk.slice(-3) : rk.slice(5));
  return {
    separator: a.separatorNavn,
    overskrifter: a.overskrifter,
    mapping: a.mapping,
    datoformat: a.datoformat,
    decimal: a.decimal === ',' ? 'Komma' : 'Punktum',
    bank: a.bank,
    bankMuligheder: bankerMedFormat_(a.overskrifter),
    bankListe: bankListe_(a.overskrifter),
    antal: rk.length,
    sprunget: a.sprunget,
    periode: rk.length ? [fmtDato_(rk[0].dato), fmtDato_(rk[rk.length - 1].dato)] : null,
    eksempel: eksempel.map(function (r) {
      return { dato: fmtDato_(r.dato), tekst: r.tekst, beloeb: r.beloeb, saldo: r.saldo };
    }),
    advarsler: a.advarsler,
    raaEksempel: raaEksempel_(a.data, a.overskrifter, rk.slice(0, 2).map(function (r) { return r.linje - a.foersteDataLinje; }))
  };
}

/**
 * Rækker fra filen, som de står, til kolonnevalget i dialogen.
 * Med indeks vises de samme transaktioner som i eksempeltabellen, ellers de to første rækker.
 */
function raaEksempel_(data, overskrifter, indeks) {
  if (!data || !overskrifter) return [];
  var raekker = indeks && indeks.length ? indeks.map(function (i) { return data[i]; }) : data.slice(0, 2);
  return raekker.filter(Boolean).map(function (r) { return padRaekke_(r, overskrifter.length); });
}

/**
 * Importerer rækkerne til Realiseret og gemmer rådata.
 */
function importerCsv(tekst, filnavn, rettelser, bankNavn) {
  var a = analyser_(tekst, rettelser);
  if (a.fejl) return { fejl: a.fejl };
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var fane = ss.getSheetByName(FANE_REALISERET);
  if (!fane) return { fejl: 'Fanen "' + FANE_REALISERET + '" findes ikke.' };

  var bank = String(bankNavn || a.bank || 'Ukendt bank').trim();
  var nu = new Date();

  // Eksisterende rækker
  var sidste = sidsteRaekke_(fane);
  var eksisterende = [];
  if (sidste >= 2) {
    eksisterende = fane.getRange(2, 1, sidste - 1, ANTAL_KOL).getValues();
  }
  var kendteId = {};
  eksisterende.forEach(function (r) {
    var id = String(r[KOL.ID - 1] || '');
    if (id) kendteId[id] = true;
    else if (r[KOL.DATO - 1] instanceof Date) {
      kendteId[noegle_(r[KOL.DATO - 1], r[KOL.BELOEB - 1], r[KOL.TEKST - 1], r[KOL.SALDO - 1])] = true;
    }
  });

  // Nye rækker
  var nye = [];
  var dubletter = 0;
  a.raekker.forEach(function (r) {
    if (kendteId[r.id]) { dubletter++; return; }
    kendteId[r.id] = true;
    var raekke = [];
    for (var i = 0; i < ANTAL_KOL; i++) raekke.push('');
    raekke[KOL.DATO - 1] = r.dato;
    raekke[KOL.TEKST - 1] = r.tekst;
    raekke[KOL.BELOEB - 1] = r.beloeb;
    raekke[KOL.SALDO - 1] = r.saldo === null ? '' : r.saldo;
    raekke[KOL.ID - 1] = r.id;
    raekke[KOL.BANK - 1] = bank;
    raekke[KOL.IMPORTERET - 1] = nu;
    nye.push(raekke);
  });

  if (nye.length) {
    // Saml og sortér efter dato. Sorteringen er stabil, så rækkefølgen inden for en dag bevares.
    var alle = sorterRaekker_(eksisterende.concat(nye));
    var plads = fane.getMaxRows() - 1;
    if (alle.length > plads) {
      fane.insertRowsAfter(fane.getMaxRows(), alle.length - plads);
    }
    // Skriv A–F og H–M. Kolonne G (Moms beløb) har formler og skrives ikke.
    var venstre = alle.map(function (r) { return r.slice(0, KOL.MOMSBELOEB - 1); });
    var hoejre = alle.map(function (r) { return r.slice(KOL.NOTE - 1, ANTAL_KOL); });
    fane.getRange(2, 1, alle.length, venstre[0].length).setValues(venstre);
    fane.getRange(2, KOL.NOTE, alle.length, hoejre[0].length).setValues(hoejre);
  }

  gemRaadata_(ss, a, filnavn, bank, nu);

  // Foreslå kategorier ud fra nøgleordene i fanen Kategorier (overskriver aldrig et valg).
  var auto = nye.length ? anvendRegler_(ss) : { kategoriseret: 0, flere: 0 };

  return {
    importeret: nye.length,
    autoKategoriseret: auto.kategoriseret || 0,
    autoFlere: auto.flere || 0,
    dubletter: dubletter,
    sprunget: a.sprunget,
    saldoTjek: saldoTjek_(a.raekker),
    bank: bank
  };
}

// ---------------------------------------------------------------------------
// Analyse
// ---------------------------------------------------------------------------

function analyser_(tekst, rettelser) {
  tekst = String(tekst || '').replace(/^﻿/, '');
  if (!tekst.trim()) return { fejl: 'Filen er tom.' };

  var sep = findSeparator_(tekst);
  var rows = parseCsv_(tekst, sep.tegn).filter(function (r) {
    return r.some(function (c) { return String(c).trim() !== ''; });
  });
  if (rows.length < 2) return { fejl: 'Filen kunne ikke læses som en CSV-fil med flere rækker.' };

  var hIdx = findHeader_(rows);
  var overskrifter, data, foersteDataLinje;
  if (hIdx >= 0) {
    overskrifter = rows[hIdx].map(function (c) { return String(c).trim(); });
    data = rows.slice(hIdx + 1);
    foersteDataLinje = hIdx + 2;
  } else {
    var n = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    overskrifter = [];
    for (var i = 0; i < n; i++) overskrifter.push('Kolonne ' + (i + 1));
    data = rows;
    foersteDataLinje = 1;
  }

  var mapping = findRoller_(overskrifter);
  udfyldFraIndhold_(mapping, data, overskrifter.length);
  if (rettelser) {
    Object.keys(rettelser).forEach(function (k) {
      if (ROLLER.indexOf(k) >= 0) mapping[k] = Number(rettelser[k]);
    });
  }

  if (mapping.dato < 0) {
    return { fejl: 'Ingen dato-kolonne fundet. Vælg den manuelt.', overskrifter: overskrifter, mapping: mapping, data: data };
  }
  if (mapping.beloeb < 0 && (mapping.ind < 0 || mapping.ud < 0)) {
    return { fejl: 'Ingen beløb-kolonne fundet. Vælg den manuelt.', overskrifter: overskrifter, mapping: mapping, data: data };
  }

  var datoVaerdier = data.map(function (r) { return celle_(r, mapping.dato); });
  var datoformat = findDatoformat_(datoVaerdier);
  if (!datoformat) {
    return { fejl: 'Datoformatet kunne ikke genkendes.', overskrifter: overskrifter, mapping: mapping, data: data };
  }

  var beloebKol = mapping.beloeb >= 0 ? [mapping.beloeb] : [mapping.ind, mapping.ud];
  if (mapping.saldo >= 0) beloebKol.push(mapping.saldo);
  var talVaerdier = [];
  data.forEach(function (r) { beloebKol.forEach(function (k) { talVaerdier.push(celle_(r, k)); }); });
  var decimal = findDecimal_(talVaerdier);

  var raekker = [];
  var sprunget = 0;
  data.forEach(function (r, i) {
    var dato = parseDato_(celle_(r, mapping.dato), datoformat);
    if (!dato) { sprunget++; return; }
    if (mapping.status >= 0 && IKKE_GENNEMFOERT.test(celle_(r, mapping.status))) { sprunget++; return; }
    var beloeb;
    if (mapping.beloeb >= 0) {
      beloeb = parseTal_(celle_(r, mapping.beloeb), decimal);
    } else {
      var ind = parseTal_(celle_(r, mapping.ind), decimal) || 0;
      var ud = parseTal_(celle_(r, mapping.ud), decimal) || 0;
      beloeb = Math.abs(ind) - Math.abs(ud);
    }
    if (beloeb === null || isNaN(beloeb)) { sprunget++; return; }
    var saldo = mapping.saldo >= 0 ? parseTal_(celle_(r, mapping.saldo), decimal) : null;
    var tekstFelt = mapping.tekst >= 0 ? celle_(r, mapping.tekst).replace(/\s+/g, ' ').trim() : '';
    var id = mapping.id >= 0 ? celle_(r, mapping.id).trim() : '';
    raekker.push({
      dato: dato,
      tid: mapping.tid >= 0 ? celle_(r, mapping.tid).trim() : '',
      tekst: tekstFelt,
      beloeb: rund_(beloeb),
      saldo: saldo === null ? null : rund_(saldo),
      id: id || noegle_(dato, beloeb, tekstFelt, saldo),
      linje: foersteDataLinje + i
    });
  });

  // Sortering: dato, derefter tid, derefter filens rækkefølge (vendt hvis nyeste først).
  var nyesteFoerst = raekker.length > 1 && raekker[0].dato > raekker[raekker.length - 1].dato;
  raekker.forEach(function (r, i) { r.orden = nyesteFoerst ? raekker.length - i : i; });
  raekker.sort(function (x, y) {
    return (x.dato - y.dato) || cmp_(x.tid, y.tid) || (x.orden - y.orden);
  });

  var advarsler = [];
  if (hIdx < 0) advarsler.push('Filen har ingen genkendelige overskrifter. Tjek kolonnerne.');
  if (mapping.tekst < 0) advarsler.push('Ingen tekst-kolonne fundet.');
  if (mapping.saldo < 0) advarsler.push('Ingen saldo-kolonne fundet, så saldoen kan ikke kontrolleres.');
  if (datoformat.tvetydig) {
    advarsler.push('Datoformatet er tvetydigt. Dag først (' + datoformat.navn + ') er valgt. Tjek datoerne i eksemplet.');
  }

  return {
    separatorNavn: sep.navn,
    overskrifter: overskrifter,
    mapping: mapping,
    datoformat: datoformat.navn,
    decimal: decimal,
    bank: gaetBank_(overskrifter),
    raekker: raekker,
    sprunget: sprunget,
    advarsler: advarsler,
    data: data,
    foersteDataLinje: foersteDataLinje
  };
}

// ---------------------------------------------------------------------------
// CSV-parsing og genkendelse
// ---------------------------------------------------------------------------

function parseCsv_(tekst, sep) {
  var rows = [], row = [], felt = '', iCitat = false;
  for (var i = 0; i < tekst.length; i++) {
    var c = tekst[i];
    if (iCitat) {
      if (c === '"') {
        if (tekst[i + 1] === '"') { felt += '"'; i++; }
        else iCitat = false;
      } else felt += c;
    } else if (c === '"') {
      iCitat = true;
    } else if (c === sep) {
      row.push(felt); felt = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && tekst[i + 1] === '\n') i++;
      row.push(felt); rows.push(row); row = []; felt = '';
    } else felt += c;
  }
  if (felt !== '' || row.length) { row.push(felt); rows.push(row); }
  return rows;
}

function findSeparator_(tekst) {
  var kandidater = [{ tegn: ';', navn: 'Semikolon' }, { tegn: ',', navn: 'Komma' }, { tegn: '\t', navn: 'Tab' }];
  var bedst = kandidater[0], bedstScore = -1;
  kandidater.forEach(function (k) {
    var rows = parseCsv_(tekst.slice(0, 20000), k.tegn).filter(function (r) {
      return r.join('').trim() !== '';
    }).slice(0, 30);
    var taelling = {};
    rows.forEach(function (r) { taelling[r.length] = (taelling[r.length] || 0) + 1; });
    var mode = 0, antal = 0;
    Object.keys(taelling).forEach(function (n) {
      if (Number(n) > 1 && taelling[n] > antal) { mode = Number(n); antal = taelling[n]; }
    });
    var score = rows.length ? (antal / rows.length) * 100 + Math.min(mode, 20) : 0;
    if (mode > 1 && score > bedstScore) { bedst = k; bedstScore = score; }
  });
  return bedst;
}

function normaliser_(s) {
  return String(s || '').toLowerCase().replace(/["']/g, '').replace(/\s+/g, ' ').trim();
}

function rolleFor_(overskrift) {
  var h = normaliser_(overskrift);
  if (!h) return null;
  for (var i = 0; i < ROLLER.length; i++) {
    if (SYNONYMER[ROLLER[i]].indexOf(h) >= 0) return { rolle: ROLLER[i], score: 3 };
  }
  for (var j = 0; j < ROLLER.length; j++) {
    var liste = SYNONYMER[ROLLER[j]];
    for (var k = 0; k < liste.length; k++) {
      var s = liste[k];
      if (s.length > 3 && h.indexOf(s) >= 0) {
        return { rolle: ROLLER[j], score: h.indexOf(s) === 0 ? 2 : 1 };
      }
    }
  }
  return null;
}

function findHeader_(rows) {
  for (var i = 0; i < Math.min(rows.length, 15); i++) {
    var traef = 0;
    rows[i].forEach(function (c) { if (rolleFor_(c)) traef++; });
    if (traef >= 2) return i;
  }
  return -1;
}

function findRoller_(overskrifter) {
  var mapping = {}, score = {};
  ROLLER.forEach(function (r) { mapping[r] = -1; score[r] = 0; });
  overskrifter.forEach(function (h, i) {
    var t = rolleFor_(h);
    if (t && t.score > score[t.rolle]) { mapping[t.rolle] = i; score[t.rolle] = t.score; }
  });
  if (mapping.beloeb >= 0) { mapping.ind = -1; mapping.ud = -1; }
  return mapping;
}

/** Finder dato-, beløb- og saldokolonne ud fra indholdet, hvis overskrifterne ikke gav svar. */
function udfyldFraIndhold_(mapping, data, antalKol) {
  var proeve = data.slice(0, 50);
  var brugt = {};
  ROLLER.forEach(function (r) { if (mapping[r] >= 0) brugt[mapping[r]] = true; });

  if (mapping.dato < 0) {
    for (var k = 0; k < antalKol; k++) {
      if (brugt[k]) continue;
      var v = proeve.map(function (r) { return celle_(r, k); }).filter(Boolean);
      if (v.length && findDatoformat_(v)) { mapping.dato = k; brugt[k] = true; break; }
    }
  }
  var talKol = [];
  for (var j = 0; j < antalKol; j++) {
    if (brugt[j]) continue;
    var vals = proeve.map(function (r) { return celle_(r, j); }).filter(function (x) { return x.trim() !== ''; });
    if (vals.length && vals.every(function (x) { return /^[\s(+-]*[\d.,\s]+-?\)?\s*(kr\.?|dkk)?$/i.test(x.trim()); })) {
      talKol.push(j);
    }
  }
  if (mapping.beloeb < 0 && (mapping.ind < 0 || mapping.ud < 0)) {
    var medFortegn = talKol.filter(function (j) {
      return proeve.some(function (r) { return /-/.test(celle_(r, j)); });
    });
    if (medFortegn.length) { mapping.beloeb = medFortegn[0]; brugt[medFortegn[0]] = true; }
  }
  if (mapping.saldo < 0) {
    var rest = talKol.filter(function (j) { return !brugt[j]; });
    if (rest.length) { mapping.saldo = rest[rest.length - 1]; brugt[mapping.saldo] = true; }
  }
  if (mapping.tekst < 0) {
    // Tekst: den kolonne med længst gennemsnitlig tekst, som hverken er tal eller dato
    var bedst = -1, bedstLaengde = 0;
    for (var t = 0; t < antalKol; t++) {
      if (brugt[t] || talKol.indexOf(t) >= 0) continue;
      var tv = proeve.map(function (r) { return celle_(r, t).trim(); }).filter(Boolean);
      if (!tv.length || findDatoformat_(tv)) continue;
      var laengde = tv.reduce(function (sum, x) { return sum + x.length; }, 0) / tv.length;
      if (laengde > bedstLaengde) { bedst = t; bedstLaengde = laengde; }
    }
    if (bedst >= 0) mapping.tekst = bedst;
  }
}

/** Banker hvis kendte format matcher filens overskrifter. */
function bankerMedFormat_(overskrifter) {
  var h = overskrifter.map(normaliser_);
  for (var i = 0; i < KENDTE_BANKER.length; i++) {
    var b = KENDTE_BANKER[i];
    if (b.overskrifter.length === h.length && b.overskrifter.every(function (x, j) { return x === h[j]; })) {
      return b.navne.slice();
    }
  }
  return [];
}

function gaetBank_(overskrifter) {
  var navne = bankerMedFormat_(overskrifter);
  return navne.length === 1 ? navne[0] : '';
}

/**
 * Liste til bankvalget i dialogen: banker med samme format som filen først,
 * derefter øvrige testede banker og banknavne, der allerede er brugt i Realiseret.
 */
function bankListe_(overskrifter) {
  var liste = [];
  function tilfoej(n) {
    n = String(n || '').trim();
    if (n && liste.indexOf(n) < 0) liste.push(n);
  }
  bankerMedFormat_(overskrifter).forEach(tilfoej);
  KENDTE_BANKER.forEach(function (b) { b.navne.forEach(tilfoej); });
  try {
    var fane = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FANE_REALISERET);
    var sidste = fane ? sidsteRaekke_(fane) : 1;
    if (sidste >= 2) fane.getRange(2, KOL.BANK, sidste - 1, 1).getValues().forEach(function (r) { tilfoej(r[0]); });
  } catch (e) {
    // Uden adgang til arket (fx i tests) bruges kun de kendte banker
  }
  return liste;
}

// ---------------------------------------------------------------------------
// Datoer og tal
// ---------------------------------------------------------------------------

function findDatoformat_(vaerdier) {
  var v = vaerdier.map(function (x) { return String(x || '').trim().split(/[ T]/)[0]; }).filter(Boolean);
  if (!v.length) return null;
  var min = Math.max(1, Math.floor(v.length * 0.8));
  var gyldige = DATOFORMATER.map(function (f) {
    return { f: f, ok: v.filter(function (x) { return parseDatoMed_(x, f) !== null; }).length };
  }).filter(function (g) { return g.ok >= min; });
  if (!gyldige.length) return null;
  // Flest gyldige datoer vinder. Ved lighed vinder den første i listen (dag først).
  var valgtG = gyldige.reduce(function (a, b) { return b.ok > a.ok ? b : a; });
  var valgt = valgtG.f;
  // Tvetydigt, hvis både dag-først og måned-først passer lige godt på samme mønster
  var tvetydig = gyldige.some(function (g) {
    return g.f.d !== valgt.d && g.f.re.source === valgt.re.source && g.ok === valgtG.ok;
  });
  return { navn: valgt.navn, format: valgt, tvetydig: tvetydig };
}

function parseDato_(s, datoformat) {
  s = String(s || '').trim().split(/[ T]/)[0];
  return s ? parseDatoMed_(s, datoformat.format) : null;
}

function parseDatoMed_(s, f) {
  var m = f.re.exec(s);
  if (!m) return null;
  var d = Number(m[f.d]), mo = Number(m[f.m]), y = Number(m[f.y]);
  if (y < 100) y += 2000;
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  var dato = new Date(y, mo - 1, d);
  if (dato.getMonth() !== mo - 1) return null;
  return dato;
}

/** Afgør decimaltegnet ud fra alle talværdier i filen. */
function findDecimal_(vaerdier) {
  var komma = 0, punktum = 0;
  vaerdier.forEach(function (x) {
    var s = String(x || '').replace(/[^\d.,]/g, '');
    if (/,\d{1,2}$/.test(s)) komma++;
    else if (/\.\d{1,2}$/.test(s)) punktum++;
  });
  return punktum > komma ? '.' : ',';
}

function parseTal_(s, decimal) {
  s = String(s || '').trim();
  if (!s) return null;
  var udenValuta = s.replace(/\s*(kr\.?|dkk)\s*$/i, '').trim();
  var negativ = /^-/.test(udenValuta) || /-$/.test(udenValuta) || /^\(.*\)$/.test(udenValuta);
  s = udenValuta.replace(/[^\d.,]/g, '');
  if (!s) return null;
  var tusind = decimal === ',' ? '.' : ',';
  s = s.split(tusind).join('');
  if (decimal === ',') s = s.replace(',', '.');
  var n = parseFloat(s);
  if (isNaN(n)) return null;
  return negativ ? -n : n;
}

// ---------------------------------------------------------------------------
// Hjælpere
// ---------------------------------------------------------------------------

function celle_(r, k) {
  return k >= 0 && k < r.length ? String(r[k]) : '';
}

function cmp_(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function rund_(n) {
  return Math.round(n * 100) / 100;
}

function fmtDato_(d) {
  return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear();
}

/** Nøgle til dublet-kontrol, når banken ikke leverer et transaktions-ID. */
function noegle_(dato, beloeb, tekst, saldo) {
  var d = dato instanceof Date ? fmtDato_(dato) : String(dato);
  var b = Number(beloeb);
  var s = saldo === null || saldo === '' || saldo === undefined ? '' : Number(saldo).toFixed(2);
  return 'K|' + d + '|' + (isNaN(b) ? '' : b.toFixed(2)) + '|' + String(tekst || '').replace(/\s+/g, ' ').trim() + '|' + s;
}

/** Sorterer rækker efter dato (stabilt). Rækker uden dato lægges sidst. */
function sorterRaekker_(alle) {
  var medIndeks = alle.map(function (r, i) { return { r: r, i: i }; });
  medIndeks.sort(function (x, y) {
    var dx = x.r[KOL.DATO - 1] instanceof Date ? x.r[KOL.DATO - 1].getTime() : Infinity;
    var dy = y.r[KOL.DATO - 1] instanceof Date ? y.r[KOL.DATO - 1].getTime() : Infinity;
    if (dx === dy) return x.i - y.i;
    return dx < dy ? -1 : 1;
  });
  return medIndeks.map(function (o) { return o.r; });
}

function sidsteRaekke_(fane) {
  var n = fane.getMaxRows() - 1;
  if (n < 1) return 1;
  var v = fane.getRange(2, 1, n, 3).getValues();
  for (var i = v.length - 1; i >= 0; i--) {
    if (v[i][0] !== '' || v[i][1] !== '' || v[i][2] !== '') return i + 2;
  }
  return 1;
}

/** Kontrollerer, at saldo[i] = saldo[i-1] + beløb[i]. */
function saldoTjek_(raekker) {
  var medSaldo = raekker.filter(function (r) { return r.saldo !== null; });
  if (!medSaldo.length) return { muligt: false };
  var afvigelser = 0;
  for (var i = 1; i < medSaldo.length; i++) {
    if (Math.abs(rund_(medSaldo[i - 1].saldo + medSaldo[i].beloeb) - medSaldo[i].saldo) > 0.01) afvigelser++;
  }
  var sidste = medSaldo[medSaldo.length - 1];
  return { muligt: true, afvigelser: afvigelser, slutsaldo: sidste.saldo, slutdato: fmtDato_(sidste.dato) };
}

function gemRaadata_(ss, a, filnavn, bank, nu) {
  var fane = ss.getSheetByName(FANE_RAADATA);
  if (!fane) {
    fane = ss.insertSheet(FANE_RAADATA);
    fane.getRange(1, 1, 1, 5).setValues([['Importeret', 'Filnavn', 'Bank', 'Række i fil', 'Rådata (CSV-kolonner fra her og frem)']]);
    fane.setFrozenRows(1);
    fane.hideSheet();
  }
  var bredde = Math.max(a.overskrifter.length, Math.max.apply(null, a.data.map(function (r) { return r.length; })));
  var raekker = [[nu, filnavn || '', bank, 'Overskrift'].concat(padRaekke_(a.overskrifter, bredde))];
  a.data.forEach(function (r, i) {
    raekker.push([nu, filnavn || '', bank, a.foersteDataLinje + i].concat(padRaekke_(r, bredde)));
  });
  var kolonner = 4 + bredde;
  if (fane.getMaxColumns() < kolonner) fane.insertColumnsAfter(fane.getMaxColumns(), kolonner - fane.getMaxColumns());
  var start = fane.getLastRow() + 1;
  if (fane.getMaxRows() < start + raekker.length - 1) {
    fane.insertRowsAfter(fane.getMaxRows(), start + raekker.length - 1 - fane.getMaxRows());
  }
  fane.getRange(start, 5, raekker.length, bredde).setNumberFormat('@');
  fane.getRange(start, 1, raekker.length, kolonner).setValues(raekker);
}

function padRaekke_(r, bredde) {
  var ud = r.map(function (c) { return String(c); });
  while (ud.length < bredde) ud.push('');
  return ud.slice(0, bredde);
}
