/**
 * @OnlyCurrentDoc
 *
 * Jordvirke Likviditetsskabelon – bundet Apps Script.
 * Under udvikling: månedsmarkør (onOpen) og import af bankudskrifter (CSV).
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
