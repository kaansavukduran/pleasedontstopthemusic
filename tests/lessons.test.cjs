const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const file = path.join(__dirname, '../web/lessons.js');
const context = {};
if (fs.existsSync(file)) vm.runInNewContext(fs.readFileSync(file, 'utf8'), context);
const lessons = context.lessons || [];

test('Dersler klasik betikten sıralı ve kesintisiz üniteler halinde yüklenir', () => {
  assert.ok(Array.isArray(context.lessons), 'globalThis.lessons dizisi bulunamadı');
  assert.ok(lessons.length >= 36 && lessons.length <= 50);
  const units = lessons.map(l => l.unit);
  const sections = units.filter((u, i) => u !== units[i - 1]);
  assert.ok(sections.length >= 8 && sections.length <= 12);
  assert.equal(new Set(sections).size, sections.length);
  assert.equal(new Set(lessons.map(l => l.title)).size, lessons.length);
});

test('Ders ve sınav alanları ekrana sığar, her soru geçerli bir seçeneğe işaret eder', () => {
  const limits = {title: 26, body: 135, detail: 150, task: 80, why: 120};
  const keys = [...Object.keys(limits), 'unit', 'choices', 'answer', 'notes', 'bpm'].sort();
  for (const l of lessons) {
    assert.deepEqual(Object.keys(l).filter(k => k !== 'meter').sort(), keys, l.title);
    if ('meter' in l) assert.ok(Number.isInteger(l.meter) && l.meter >= 2 && l.meter <= 7, l.title);
    assert.ok(l.unit.trim());
    for (const [field, limit] of Object.entries(limits)) {
      const str = l[field];
      assert.ok(str.trim() && str.length <= limit, `${l.title} / ${field} (${str.length})`);
    }
    assert.equal(l.choices.length, 3, l.title);
    assert.equal(new Set(l.choices).size, 3, l.title);
    assert.ok(l.choices.every(c => c.trim() && c.length <= 23), l.title);
    assert.ok([0, 1, 2].includes(l.answer), l.title);
  }
  assert.equal(new Set(lessons.map(l => l.answer)).size, 3);
});

test('Üçlü örnek iki ölçü sürer, iki aksak kalıp yedi dörtlük süreye sığar', () => {
  const triple = lessons.find(l => l.title.includes('Üçlü ölçü'));
  const irregular = lessons.find(l => l.title.includes('Aksak'));
  assert.equal(triple.meter, 3);
  assert.deepEqual(Array.from(triple.notes, event => event.d ?? 1), [1, 1, 1, 3],
    'İlk ölçü üç dörtlük, ikinci ölçü tek noktalı ikilik olmalı');
  assert.equal(irregular.meter, 7);
  assert.equal(irregular.notes.length, 14);
  assert.ok(irregular.notes.every(event => event.d === 0.5));
  const starts = irregular.notes.flatMap(({n}, i) => n === 60 ? [i + 1] : []);
  assert.deepEqual([...starts], [1, 3, 5, 8, 11, 13]);
});

test('Dinleme örnekleri çalınabilir nota, akor ve suslarla 1–8 vuruş sürer', () => {
  assert.ok(lessons.length, 'Dinleme örnekleri bulunamadı');
  for (const {title, notes, bpm} of lessons) {
    assert.ok(Number.isFinite(bpm) && bpm > 0, title);
    let beats = 0;
    let audible = false;
    for (const event of notes) {
      const {n, d} = typeof event === 'number' || Array.isArray(event) ? {n: event, d: 1} : event;
      assert.ok([0.5, 1, 2, 3].includes(d), title);
      beats += d;
      if (n === 0) continue;
      const pitches = Array.isArray(n) ? n : [n];
      assert.ok(pitches.length && pitches.every(p => Number.isInteger(p) && p > 0 && p <= 127), title);
      assert.equal(new Set(pitches).size, pitches.length, title);
      audible = true;
    }
    assert.ok(audible && beats >= 1 && beats <= 8, title);
  }
});

test('Sekans sorusunun yanıtı örnekte duyulan küçük üçlülerle eşleşir', () => {
  const {notes, choices, answer} = lessons.find(l => l.title === 'Sekans');
  const names = {60: 'Do', 62: 'Re', 64: 'Mi', 65: 'Fa', 67: 'Sol', 69: 'La'};
  const minor = [];
  for (let i = 0; i < notes.length; i += 2) {
    const [low, high] = notes.slice(i, i + 2);
    if (high - low === 3) minor.push(names[low] + '–' + names[high]);
  }
  assert.deepEqual(minor, ['Re–Fa', 'Mi–Sol']);
  assert.equal(choices[answer], minor.join(' ve '));
});

test('Heksatonik döngüde her geçiş tek bir sesi yarım ses kaydırır ve ilk akora döner', () => {
  const lesson = lessons.find(l => l.title.includes('Heksatonik'));
  assert.ok(lesson);
  const chords = lesson.notes;
  assert.equal(chords.length, 7);
  assert.deepEqual(chords.at(-1), chords[0]);
  assert.equal(new Set(chords.flat().map(p => p % 12)).size, 6);
  for (let i = 1; i < chords.length; i++) {
    const movement = chords[i].map((p, voice) => Math.abs(p - chords[i - 1][voice]));
    assert.equal(movement.reduce((sum, delta) => sum + delta, 0), 1);
  }
});
