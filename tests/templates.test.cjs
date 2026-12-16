const { test } = require('node:test');
const assert = require('node:assert/strict');
require('../web/audio.js');
require('../web/project.js');
require('../web/studio/templates.js');
require('../web/studio/library.js');

const { instruments } = Sound;
const {
  categories,
  list,
  build,
  preview,
  progressions,
  applyProgression,
  scales,
  inScale
} = SandboxTemplates;

const ticks = v => Math.round(v * 480);

function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: key => (map.has(key) ? map.get(key) : null),
    setItem: (key, val) => { map.set(key, String(val)); },
    removeItem: key => { map.delete(key); },
    clear: () => { map.clear(); },
    _map: map
  };
}

function checkTrackIntegrity(track, project, { enforceMonophonic = true } = {}) {
  const inst = instruments.find(i => i.id === track.instrument);
  assert.ok(inst, 'Unknown instrument: ' + track.instrument);
  const endTicks = ticks(project.bars * project.meter);
  const seen = new Set();
  const drumsAt = new Map();
  let prevEnd = -1;
  const monophonic = enforceMonophonic && inst.id !== 'drums' && (
    inst.family.includes('üflemeli') ||
    ['violin', 'viola', 'cello', 'bass'].includes(inst.id)
  );

  for (const n of track.notes) {
    assert.ok(Number.isInteger(n.pitch) && n.pitch >= inst.low && n.pitch <= inst.high,
      `${project.title} ${inst.id} out of range pitch ${n.pitch} [${inst.low}..${inst.high}]`);
    assert.ok(Math.abs(n.at * 480 - ticks(n.at)) < 1e-7, `Unsnapped at ${n.at}`);
    assert.ok(Math.abs(n.duration * 480 - ticks(n.duration)) < 1e-7, `Unsnapped duration ${n.duration}`);
    const s = ticks(n.at);
    const e = ticks(n.at + n.duration);
    assert.ok(s >= 0 && e > s && e <= endTicks, `Out of bounds note ${n.at}+${n.duration}`);

    const key = `${s}:${n.pitch}`;
    assert.ok(!seen.has(key), `Duplicate (at, pitch) ${key} in ${project.title}/${inst.id}`);
    seen.add(key);

    if (monophonic) {
      assert.ok(s >= prevEnd, `Overlap in monophonic ${project.title}/${inst.id} at ${n.at}`);
      prevEnd = e;
    }

    if (inst.id === 'drums') {
      if (!drumsAt.has(s)) drumsAt.set(s, new Set());
      drumsAt.get(s).add(n.pitch);
    }
  }

  for (const [s, hits] of drumsAt) {
    assert.ok(!(hits.has(46) && (hits.has(42) || hits.has(44))),
      `Simultaneous open/closed hi-hat in ${project.title} at tick ${s}`);
    const hands = [...hits].filter(p => p !== 35 && p !== 36 && p !== 44).length;
    assert.ok(hands <= 2, `Too many simultaneous drum hits in ${project.title} at tick ${s}`);
  }
}

test('Kategoriler ve 12 şablon başlığı, süresi ve partileri eksiksiz tanımlıdır', () => {
  assert.deepEqual(categories, [
    ['pop', 'Pop ve akustik'],
    ['jazz', 'Caz ve Lo-Fi'],
    ['modal', 'Anadolu ve modal'],
    ['screen', 'Sinema ve oyun']
  ]);
  assert.equal(list.length, 12);
  assert.equal(new Set(list.map(t => t.id)).size, 12);
  assert.equal(new Set(list.map(t => t.title)).size, 12);

  for (const [catId] of categories) {
    assert.equal(list.filter(t => t.category === catId).length, 3, catId);
  }

  for (const item of list) {
    assert.ok(item.id && item.title && item.mood && item.summary);
    assert.ok(item.bars >= 4);
    assert.ok(item.bpm >= 40 && item.bpm <= 240);
    assert.ok(item.meter >= 2 && item.meter <= 7);
  }
});

test('Tüm 12 şablon geçerli, ses alanı içinde, tekrarsız ve derin kopyalı üretilir', () => {
  const examplesBefore = JSON.stringify(Score.examples());

  for (const item of list) {
    const project = build(item.id);
    assert.deepEqual(Score.validate(project, instruments), project);
    assert.equal(project.title, item.title);
    assert.equal(project.bpm, item.bpm);
    assert.equal(project.meter, item.meter);
    assert.equal(project.bars, item.bars);
    assert.ok(project.bars >= 4);
    assert.ok(project.tracks.length >= 3, item.id);

    for (const track of project.tracks) {
      assert.ok(track.notes.length > 0, `${item.id}/${track.instrument} has notes`);
      checkTrackIntegrity(track, project);
    }

    const hints = Score.analyze(project, instruments);
    assert.ok(!hints.some(h => h.includes('ses alanının dışında')), `${item.id} range hint: ${hints.join(' | ')}`);
    assert.ok(!hints.some(h => h.includes('Akoru dağıt')), `${item.id} wind polyphony hint: ${hints.join(' | ')}`);

    // Mutating returned project must not affect future builds.
    project.tracks[0].notes.length = 0;
    assert.ok(build(item.id).tracks[0].notes.length > 0);
  }

  for (const id of ['gece-kahvesi', 'mavi-sokak', 'yagmurlu-pencere', 'bozkir-yolu']) {
    const p = build(id);
    const bass = p.tracks.find(t => t.instrument === 'bass');
    assert.equal(bass?.pizzicato, true, `${id} bass pizzicato`);
  }

  // Modal pitch-class fidelity checks.
  for (const t of build('ege-ruzgari').tracks) {
    if (t.instrument === 'drums') continue;
    for (const n of t.notes) assert.ok(inScale('hicaz', n.pitch), `Ege rüzgârı pitch ${n.pitch}`);
  }
  for (const t of build('doryen-dans').tracks) {
    if (t.instrument === 'drums') continue;
    for (const n of t.notes) assert.ok(inScale('dorian', n.pitch), `Doryen dans pitch ${n.pitch}`);
  }

  assert.equal(JSON.stringify(Score.examples()), examplesBefore);
  assert.throws(() => build('olmayan-sablon'), /Şablon/);
  assert.throws(() => build('__proto__'), /Şablon/);
});

test('Önizleme fonksiyonu her şablondan geçerli 2 ölçülük kesit üretir', () => {
  for (const item of list) {
    const excerpt = preview(item.id);
    assert.equal(excerpt.bars, 2);
    assert.equal(excerpt.meter, item.meter);
    assert.deepEqual(Score.validate(excerpt, instruments), excerpt);
    const end = 2 * excerpt.meter;
    for (const track of excerpt.tracks) {
      for (const n of track.notes) {
        assert.ok(n.at < end && n.at + n.duration <= end + 1e-10);
      }
      checkTrackIntegrity(track, excerpt);
    }
  }
  assert.throws(() => preview('bilinmeyen'), /Şablon/);
});

test('8 akor yürüyüşü chord ve arp biçimlerinde tüm test çalgılarına uyum sağlar', () => {
  assert.equal(progressions.length, 8);
  for (const prog of progressions) {
    assert.ok(prog.id && prog.name && prog.mood && prog.detail);
    assert.equal(prog.chords.length, 4);
    for (const c of prog.chords) {
      assert.ok(c.label && Number.isInteger(c.bass) && Array.isArray(c.notes) && c.notes.length >= 3);
    }
  }

  const testInstruments = ['piano', 'guitar', 'cello', 'flute', 'recorder', 'tuba'];
  for (const prog of progressions) {
    for (const instId of testInstruments) {
      const inst = instruments.find(i => i.id === instId);
      for (const style of ['chord', 'arp']) {
        const base = Score.create(); // 2 bars, 4/4
        base.tracks = [Score.track(instId)];
        base.tracks[0].notes = [
          { at: 0, duration: 1, pitch: inst.low, velocity: 0.7 },
          { at: 4, duration: 1, pitch: inst.high, velocity: 0.7 }
        ];
        const snapBefore = JSON.stringify(base);

        // Apply starting at bar 1 (must expand bars from 2 -> 5 and remove notes in bars 1..4).
        const updated = applyProgression(base, 0, 1, prog.id, style);
        assert.equal(JSON.stringify(base), snapBefore, 'Input project mutated');
        assert.equal(updated.bars, 5);
        assert.deepEqual(Score.validate(updated, instruments), updated);

        const notes = updated.tracks[0].notes;
        // Bar 0 original note preserved, bar 1..4 original note at 4 replaced.
        assert.equal(notes.filter(n => n.at === 0).length, 1);
        assert.ok(notes.some(n => n.at >= 4 && n.at < 20));
        checkTrackIntegrity(updated.tracks[0], updated, { enforceMonophonic: style === 'arp' });
      }
    }
  }
});

test('Akor yürüyüşü davul partisini, sınır aşımını ve geçersiz girdileri reddeder', () => {
  const base = Score.create();
  base.tracks.push(Score.track('drums'));
  assert.throws(() => applyProgression(base, 1, 0, 'pop', 'chord'), /Davul/);
  assert.throws(() => applyProgression(base, 0, 125, 'pop', 'chord'), /128/);
  assert.throws(() => applyProgression(base, 0, -1, 'pop', 'chord'), /ölçü/);
  assert.throws(() => applyProgression(base, 5, 0, 'pop', 'chord'), /parti/);
  assert.throws(() => applyProgression(base, 0, 0, 'yok', 'chord'), /yürüyüşü/);
  assert.throws(() => applyProgression(base, 0, 0, 'pop', 'invalid'), /biçimi/);
});

test('7 dizi tanımı ve inScale yardımcısı doğru ses sınıflarını ayırır', () => {
  assert.equal(scales.length, 7);
  assert.equal(scales[0].id, 'off');
  assert.equal(scales[0].notes, null);

  for (const p of [60, 61, 66, 70, 75]) {
    assert.equal(inScale('off', p), true);
    assert.equal(inScale('olmayan-dizi', p), true);
  }

  const expected = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 4, 5, 7, 9, 11], // A natural minor shares pitch classes with C major
    pentatonic: [0, 2, 4, 7, 9],
    dorian: [0, 2, 4, 5, 7, 9, 11], // D Dorian uses natural notes
    hicaz: [0, 2, 3, 6, 7, 9, 10],
    blues: [0, 2, 3, 4, 7, 9]
  };

  for (const [id, pcs] of Object.entries(expected)) {
    const scale = scales.find(s => s.id === id);
    assert.ok(scale && scale.name && scale.tip);
    for (let pitch = 48; pitch < 72; pitch++) {
      assert.equal(inScale(id, pitch), pcs.includes(pitch % 12), `${id} pitch ${pitch}`);
    }
  }
});

test('ProjectLibrary kaydetme, listeleme, çoğaltma, ad değiştirme ve silmeyi yönetir', () => {
  const storage = makeStorage({ 'pdm.project': '{"title":"Aktif taslak"}' });
  assert.equal(ProjectLibrary.count(storage), 0);
  assert.deepEqual(ProjectLibrary.list(storage), []);

  const p1 = build('sabah-yuruyusu');
  const p2 = build('gece-kahvesi');
  const e1 = ProjectLibrary.save(p1, undefined, storage);
  const e2 = ProjectLibrary.save(p2, undefined, storage);

  assert.equal(ProjectLibrary.count(storage), 2);
  assert.ok(e1.id && e2.id && e1.id !== e2.id);
  assert.equal(e1.tracksCount, p1.tracks.length);

  // List is sorted newest first.
  const listed = ProjectLibrary.list(storage);
  assert.deepEqual(listed.map(e => e.id), [e2.id, e1.id]);

  // get returns deep-cloned validated Score.
  const loaded = ProjectLibrary.get(e1.id, storage);
  assert.deepEqual(loaded, p1);
  loaded.tracks[0].notes.length = 0;
  assert.ok(ProjectLibrary.get(e1.id, storage).tracks[0].notes.length > 0);

  // duplicate appends (kopya).
  const dup = ProjectLibrary.duplicate(e1.id, storage);
  assert.equal(dup.title, 'Sabah yürüyüşü (kopya)');
  assert.equal(ProjectLibrary.count(storage), 3);

  // rename updates title and project.title in place without increasing count.
  const renamed = ProjectLibrary.rename(dup.id, 'Yeni sabah', storage);
  assert.equal(renamed.id, dup.id);
  assert.equal(renamed.title, 'Yeni sabah');
  assert.equal(ProjectLibrary.get(dup.id, storage).title, 'Yeni sabah');
  assert.equal(ProjectLibrary.count(storage), 3);
  assert.throws(() => ProjectLibrary.rename(dup.id, '   ', storage), /boş olamaz/);

  // remove deletes entry.
  assert.equal(ProjectLibrary.remove(e1.id, storage), true);
  assert.equal(ProjectLibrary.remove('yok', storage), false);
  assert.equal(ProjectLibrary.count(storage), 2);
  assert.throws(() => ProjectLibrary.get(e1.id, storage), /bulunamadı/);

  // Never touches pdm.project.
  assert.equal(storage.getItem('pdm.project'), '{"title":"Aktif taslak"}');
});

test('ProjectLibrary 24 proje sınırını ve tarayıcı kota hatasını doğru yönetir', () => {
  const storage = makeStorage();
  const sample = Score.create();
  const saved = [];
  for (let i = 0; i < 24; i++) {
    saved.push(ProjectLibrary.save({ ...sample, title: `Beste ${i + 1}` }, undefined, storage));
  }
  assert.equal(ProjectLibrary.count(storage), 24);

  // Updating an existing entry at capacity succeeds.
  const updated = ProjectLibrary.save({ ...sample, title: 'Güncel beste' }, saved[0].id, storage);
  assert.equal(updated.id, saved[0].id);
  assert.equal(ProjectLibrary.count(storage), 24);

  // Adding a 25th or duplicating throws clear Turkish limit message.
  assert.throws(
    () => ProjectLibrary.save({ ...sample, title: 'Beste 25' }, undefined, storage),
    /En fazla 24 kayıtlı beste saklanabilir\. Eski bir taslağı sil\./
  );
  assert.throws(
    () => ProjectLibrary.duplicate(saved[0].id, storage),
    /En fazla 24 kayıtlı beste saklanabilir/
  );

  // Removing one frees space for a new save.
  ProjectLibrary.remove(saved[1].id, storage);
  assert.equal(ProjectLibrary.count(storage), 23);
  ProjectLibrary.save({ ...sample, title: 'Beste 25' }, undefined, storage);
  assert.equal(ProjectLibrary.count(storage), 24);

  // Quota error is translated cleanly.
  const fullStorage = {
    getItem: () => null,
    setItem: () => {
      const err = new Error('QuotaExceededError');
      err.name = 'QuotaExceededError';
      throw err;
    }
  };
  assert.throws(
    () => ProjectLibrary.save(sample, undefined, fullStorage),
    /Tarayıcı kayıt alanı dolu\. Eski bir taslağı sil veya proje dosyası olarak indir\./
  );

  // Corrupted storage degrades safely to empty list.
  const corruptStorage = makeStorage({ 'pdm.projects': '{bozuk json' });
  assert.deepEqual(ProjectLibrary.list(corruptStorage), []);
  assert.equal(ProjectLibrary.count(corruptStorage), 0);
});
