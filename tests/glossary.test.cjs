const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const browser = vm.createContext({});
for (const name of ['lessons', 'glossary']) {
  const file = path.join(__dirname, '../web', name + '.js');
  if (fs.existsSync(file)) vm.runInContext(fs.readFileSync(file, 'utf8'), browser);
}
const entries = browser.Glossary ?? [];

test('Sözlük klasik betik olarak yüklenir ve Türkçe sıralanmış benzersiz terimler sunar', () => {
  assert.ok(Array.isArray(browser.Glossary), 'globalThis.Glossary dizisi bulunamadı');
  assert.ok(entries.length >= 60);
  const collator = new Intl.Collator('tr', {sensitivity: 'base'});
  for (const [i, item] of entries.entries()) {
    assert.deepEqual(Object.keys(item).sort(), ['lesson', 'term', 'text']);
    assert.ok(item.term.trim() && item.term === item.term.trim());
    assert.ok(item.text.trim() && item.text.length <= 145, item.term);
    if (i > 0) assert.ok(collator.compare(entries[i - 1].term, item.term) < 0, item.term);
  }
});

test('Terim bağlantıları birden başlar ve başlangıçtan ileri düzeye her derse ulaşır', () => {
  const linked = new Set();
  for (const {lesson, term} of entries) {
    assert.ok(Number.isInteger(lesson) && browser.lessons[lesson - 1], term);
    linked.add(lesson);
  }
  assert.equal(linked.size, browser.lessons.length);
});
