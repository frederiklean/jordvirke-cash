// Test af CSV-genkendelsen med syntetiske data. Kør: node tests/genkendelse.test.js
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const ctx = { console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/Code.gs'), 'utf8'), ctx);

function tjek(navn, csv, forventet) {
  const r = ctx.analyserCsv(csv);
  assert.ok(!r.fejl, navn + ': ' + r.fejl);
  const m = Object.fromEntries(Object.entries(r.mapping).filter(([, v]) => v >= 0).map(([k, v]) => [k, r.overskrifter[v]]));
  for (const [k, v] of Object.entries(forventet.mapping || {})) assert.strictEqual(m[k], v, navn + ' rolle ' + k);
  if (forventet.antal !== undefined) assert.strictEqual(r.antal, forventet.antal, navn + ' antal');
  if (forventet.beloeb) assert.strictEqual(JSON.stringify(r.eksempel.map(e => e.beloeb)), JSON.stringify(forventet.beloeb), navn + ' beløb');
  if (forventet.bank !== undefined) assert.strictEqual(r.bank, forventet.bank, navn + ' bank');
  console.log('✓', navn);
}

tjek('Lunar-format', 'Dato,Tid,Titel,Beløb,Balance,Transaktions-ID\n' +
  '02.12.2026,10.00,B,"-1.000,50","8.999,50",id2\n01.12.2026,09.00,A,"10.000,00","10.000,00",id1\n',
  { mapping: { dato: 'Dato', tekst: 'Titel', beloeb: 'Beløb', saldo: 'Balance', id: 'Transaktions-ID' },
    antal: 2, beloeb: [10000, -1000.5], bank: 'Lunar' });

tjek('Danske Bank-format', '"Dato";"Kategori";"Underkategori";"Tekst";"Beløb";"Saldo";"Status";"Afstemt"\r\n' +
  '"01.12.2026";"X  ";"Y  ";"A";"-175,00";"825,00";"Udført";"Nej"\r\n"01.12.2026";"X";"Y";"B";"-25,00";"800,00";"Reserveret";"Nej"',
  { mapping: { dato: 'Dato', tekst: 'Tekst', beloeb: 'Beløb', saldo: 'Saldo' }, antal: 1, beloeb: [-175], bank: 'Danske Bank' });

tjek('Ind/Ud, linjer før overskrift og sumlinje', 'Kontoudtog\n\nBogført;Posteringstekst;Ind;Ud;Saldo\n' +
  '2026-11-02;Salg;1.500,00;;11.500,00\n2026-11-05;Frø;;250,50;11.249,50\nSaldo ultimo;;;;11.249,50\n',
  { mapping: { dato: 'Bogført', tekst: 'Posteringstekst', ind: 'Ind', ud: 'Ud', saldo: 'Saldo' }, antal: 2, beloeb: [1500, -250.5] });

tjek('Uden overskrift, decimalpunktum, minus bagved', '03/11/2026,Seeds,125.50-,9874.50\n15/11/2026,Rent,2500.00-,7374.50\n',
  { mapping: { dato: 'Kolonne 1', tekst: 'Kolonne 2', beloeb: 'Kolonne 3', saldo: 'Kolonne 4' }, antal: 2, beloeb: [-125.5, -2500] });

tjek('Merkur/Arbejdernes Landsbank-format (rentedato ignoreres)', 'Dato;Tekst;Rente fra;Beløb;Saldo\r\n' +
  '15.12.2026;MC debit køb;15.12.2026;-150,00;135.601,00\r\n14.12.2026;Elektriker;14.12.2026;-27.000,00;135.751,00\r\n',
  { mapping: { dato: 'Dato', tekst: 'Tekst', beloeb: 'Beløb', saldo: 'Saldo' }, antal: 2, beloeb: [-27000, -150], bank: '' });  // Samme format som Arbejdernes Landsbank, så intet navnegæt

console.log('Alle tests bestået');
