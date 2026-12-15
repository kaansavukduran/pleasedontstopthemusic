const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const browser = vm.createContext({});
for (const name of ['lessons', 'glossary', 'audio']) {
  const file = path.join(__dirname, '../web', name + '.js');
  if (fs.existsSync(file)) vm.runInContext(fs.readFileSync(file, 'utf8'), browser);
}
const entries = browser.Glossary ?? [];
const byTerm = new Map(entries.map(item => [item.term, item]));

test('Sözlük klasik betik olarak yüklenir ve Türkçe sıralanmış benzersiz terimler sunar', () => {
  assert.ok(Array.isArray(browser.Glossary), 'globalThis.Glossary dizisi bulunamadı');
  assert.ok(entries.length >= 250);
  const collator = new Intl.Collator('tr', {sensitivity: 'base'});
  for (const [i, item] of entries.entries()) {
    assert.deepEqual(Object.keys(item).sort(), ['lesson', 'term', 'text']);
    assert.ok(item.term.trim() && item.term === item.term.trim());
    assert.ok(item.text.trim() && item.text === item.text.trim() && item.text.length <= 145, item.term);
    if (i > 0) assert.ok(collator.compare(entries[i - 1].term, item.term) < 0, item.term);
  }
});

test('İlk ezginin terimleri, nota adları ve çalgı tekniği sözlükte bulunur', () => {
  for (const term of [
    'Ses', 'Tuş', 'Piyano', 'Beste', 'Çalgı', 'Nota', 'Nota adı', 'Porte', 'Sol anahtarı',
    'Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Oktav', 'Perde', 'Süre', 'Ses şiddeti',
    'Dörtlük nota', 'Vuruş', 'Ölçü', 'Sus', 'Metronom', 'BPM', 'Ritim', 'Tempo',
    'Ezgi', 'Melodi', 'Ezgisel çizgi', 'Akor', 'Parti', 'Eşlik', 'Solo', 'Orkestra',
    'Nefes', 'Yay', 'Tel', 'Akort', 'Tını', 'Pizzicato', 'Kamış', 'Tokmak', 'Metalofon'
  ]) assert.ok(byTerm.has(term), term);
});

test('Temel tanımlar başka teknik terimler öğrenmeyi gerektirmez ve bir örnek verir', () => {
  for (const term of ['Ses', 'Ezgi', 'Nota', 'Ritim', 'Vuruş', 'Porte', 'Akor', 'Melodi', 'Tuş']) {
    assert.ok(byTerm.has(term), term);
    const {text} = byTerm.get(term);
    assert.ok(text.split(/[.!?] +/u).length >= 2, term);
    assert.doesNotMatch(text, /armon[iı]|tonalite|frekans|perde|ezgisel|ritmik|dizek/iu, term);
    assert.ok(!text.toLocaleLowerCase('tr').startsWith(term.toLocaleLowerCase('tr') + ' '), term);
  }
});

test('Çalgı ekranındaki her çalgı ve aile kendi adıyla aranabilir', () => {
  for (const {name, family} of browser.Sound.instruments) {
    assert.ok(byTerm.has(name), name);
    assert.ok(byTerm.has(family), family);
  }
});

test('Sandbox kontrolleri, akor incelemesi ve çıktı türleri açıklanır', () => {
  for (const term of [
    'Sandbox', 'Çeyrek vuruş', 'Yarım vuruş', 'Akor modu', 'Sustur', 'Döngü', 'Ses seviyesi',
    'Eksilmiş akor', 'Majör yedili', 'Minör yedili', 'Yarı eksilmiş yedili',
    'Proje dosyası', 'MP3', 'WAV', 'MIDI', 'MusicXML', 'PDF', 'Partisyon'
  ]) assert.ok(byTerm.has(term), term);
});

test('Terim bağlantıları birden başlar ve başlangıçtan ileri düzeye her derse ulaşır', () => {
  const linked = new Set();
  for (const {lesson, term} of entries) {
    assert.ok(Number.isInteger(lesson) && browser.lessons[lesson - 1], term);
    linked.add(lesson);
  }
  assert.equal(linked.size, browser.lessons.length);
  for (const [term, lesson] of Object.entries({
    'Ses': 1, 'Nota': 2, 'Porte': 3, 'Sol anahtarı': 4, 'Vuruş': 6,
    'Ritim': 7, 'Ölçü': 8, 'Akor': 21, 'Ezgi': 31, 'Parti': 42, 'Eşlik': 50
  })) assert.equal(byTerm.get(term)?.lesson, lesson, term);
});
