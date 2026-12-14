/**
 * @OnlyCurrentDoc
 *
 * Jordvirke Likviditetsskabelon – bundet Apps Script.
 * Under udvikling: månedsmarkør (onOpen) og import af bankudskrifter (CSV).
 *
 * Copyright (C) 2026 Humu5 Sapien ApS og Jordvirke
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Licenseret under GNU GPL v3.0 eller senere. Se src/LICENSE.
 */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Realiseret')
    .addItem('Importér bankudskrift (CSV)', 'visImportDialog')
    .addToUi();
}

function visImportDialog() {
  SpreadsheetApp.getUi().alert('Importfunktionen er under udvikling.');
}
