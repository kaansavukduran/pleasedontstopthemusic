'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

require('../web/glyphs.js');
require('../web/notation.js');
require('../web/studio/bass.js');
require('../web/studio/kit.js');
require('../web/audio.js');
require('../web/project.js');
require('../web/exports.js');

const sumDur = events => Math.round(events.reduce((s, e) => s + e.d * 480, 0));

test('Exports.splitBar ve fillVoice 1/8, 1/16, 1/3 üçleme, noktalı ve 1/480 tik notaları hatasız böler', () => {
  const cases = [
    // 1/8 (32nd), 1/16 (64th), 1/480 tick
    [
      {at: 0, duration: 1 / 8, pitch: 60},
      {at: 1 / 8, duration: 1 / 16, pitch: 62},
      {at: 3 / 16, duration: 1 / 480, pitch: 64}
    ],
    // 1/3 triplets + 2/3 triplet + 1/6 triplet
    [
      {at: 0, duration: 1 / 3, pitch: 60},
      {at: 1 / 3, duration: 1 / 3, pitch: 64},
      {at: 2 / 3, duration: 1 / 3, pitch: 67},
      {at: 1, duration: 2 / 3, pitch: 69},
      {at: 1 + 2 / 3, duration: 1 / 6, pitch: 71}
    ],
    // Dotted 1.5, 0.75, 0.375
    [
      {at: 0, duration: 1.5, pitch: 60},
      {at: 1.5, duration: 0.75, pitch: 64},
      {at: 2.25, duration: 0.375, pitch: 67}
    ],
    // Cross-bar tie + overlapping voice
    [
      {at: 0, duration: 5, pitch: 48},
      {at: 4, duration: 1, pitch: 60},
      {at: 4, duration: 1, pitch: 64}
    ]
  ];

  for (const notes of cases) {
    for (let bar = 0; bar < 2; bar++) {
      const lanes = Exports.splitBar(notes, bar, 4);
      for (const lane of lanes) {
        const events = Exports.fillVoice(lane, 4);
        assert.equal(sumDur(events), 4 * 480);
        assert.ok(events.every(e => e.d > 0 && Number.isFinite(e.at)));
      }
    }
  }

  // Verify 1/3 triplet keeps single 160-tick (1/3 beat) event instead of splitting into 120 + 40
  const tripletLanes = Exports.splitBar([
    {at: 0, duration: 1 / 3, pitch: 60},
    {at: 1 / 3, duration: 1 / 3, pitch: 64},
    {at: 2 / 3, duration: 1 / 3, pitch: 67}
  ], 0, 4);
  const tripletEvents = Exports.fillVoice(tripletLanes[0], 4);
  assert.equal(Math.round(tripletEvents[0].d * 480), 160);
  assert.equal(Math.round(tripletEvents[1].d * 480), 160);
  assert.equal(Math.round(tripletEvents[2].d * 480), 160);

  // Verify sub-60 tick note (1/480) emits cleanly without throwing
  const microLanes = Exports.splitBar([{at: 0, duration: 1 / 480, pitch: 60}], 0, 4);
  const microEvents = Exports.fillVoice(microLanes[0], 4);
  assert.equal(Math.round(microEvents[0].d * 480), 1);
  assert.equal(sumDur(microEvents), 4 * 480);

  // Backward compatibility: splitBar preserves {at, end, from, to, ps} shape
  const compat = Exports.splitBar([{at: 0, duration: 5, pitch: 60}, {at: 4, duration: 1, pitch: 64}], 1, 4);
  assert.equal(compat.length, 2);
  assert.deepEqual(compat[0][0], {at: 0, end: 1, from: true, to: false, ps: [60]});
  assert.deepEqual(compat[1][0], {at: 0, end: 1, from: false, to: false, ps: [64]});

  // Never crashes on any built-in example
  for (const example of Score.examples()) {
    for (let bar = 0; bar < example.bars; bar++) {
      for (const track of example.tracks) {
        const lanes = Exports.splitBar(track.notes.filter(n => n.velocity > 0), bar, example.meter);
        for (const lane of lanes) {
          assert.equal(sumDur(Exports.fillVoice(lane, example.meter)), example.meter * 480);
        }
      }
    }
  }
});

test('Notation.staff tam sus (𝄻), noktalı notalar, 32lik bayrak ve kromatik ünison [60, 61] çizer', () => {
  // Whole rest glyph
  const restSvg = Notation.staff([{ps: [], d: 4}]);
  assert.ok(restSvg.includes(MusicGlyphs['𝄻']));
  assert.ok(!/NaN|undefined/.test(restSvg));

  // Dotted 1.5, 0.75 (with 1 flag), 0.375 (with 2 flags), 3
  const dotted15 = Notation.staff([{ps: [60], d: 1.5}]);
  assert.ok(dotted15.includes('<circle '));
  const dotted075 = Notation.staff([{ps: [60], d: 0.75}]);
  assert.ok(dotted075.includes('<circle '));
  assert.equal((dotted075.match(/q24 /g) || []).length, 1);
  const dotted0375 = Notation.staff([{ps: [60], d: 0.375}]);
  assert.ok(dotted0375.includes('<circle '));
  assert.equal((dotted0375.match(/q24 /g) || []).length, 2);

  // 32nd note (0.125): 3 flags
  const thirtySecond = Notation.staff([{ps: [60], d: 0.125}]);
  assert.equal((thirtySecond.match(/q24 /g) || []).length, 3);

  // Chromatic unison [60, 61]: two distinct x positions on ellipses + sharp glyph
  const unisonSvg = Notation.staff([{ps: [60, 61], d: 1}]);
  const transforms = [...unisonSvg.matchAll(/<ellipse transform="translate\(([^)]+)\)/g)].map(m => m[1]);
  assert.equal(transforms.length, 2);
  const [x1, y1] = transforms[0].split(' ').map(Number);
  const [x2, y2] = transforms[1].split(' ').map(Number);
  assert.equal(y1, y2);
  assert.equal(Math.abs(x2 - x1), 19);
  assert.ok(unisonSvg.includes(MusicGlyphs['♯']));
});

test('Exports.print parti boyunca tüm 8li gruplarda aynı anahtarı korur', () => {
  const created = [];
  const makeNode = tag => {
    const node = {
      tag,
      children: [],
      textContent: '',
      _innerHTML: '',
      append(...items) { this.children.push(...items); },
      remove() {}
    };
    Object.defineProperty(node, 'innerHTML', {
      get() { return this._innerHTML; },
      set(v) { this._innerHTML = v; created.push(v); }
    });
    return node;
  };
  const oldDoc = globalThis.document;
  const oldWin = globalThis.window;
  globalThis.document = {
    getElementById: () => null,
    createElement: makeNode,
    body: {append() {}}
  };
  globalThis.window = {
    addEventListener() {},
    print() {}
  };
  try {
    // 8 low notes (48 -> avg < 59) + 2 high notes (72) in same bar; overall part avg < 59
    const notes = [
      ...Array.from({length: 8}, (_, i) => ({at: i * 0.25, duration: 0.25, pitch: 48, velocity: 0.8})),
      {at: 2, duration: 1, pitch: 72, velocity: 0.8},
      {at: 3, duration: 1, pitch: 72, velocity: 0.8}
    ];
    const score = {title: 'Anahtar testi', bpm: 90, meter: 4, bars: 1, tracks: [{...Score.track('piano'), notes}]};
    Exports.print(score);
    assert.equal(created.length, 2);
    assert.ok(created[0].includes('Fa anahtarı'));
    assert.ok(created[1].includes('Fa anahtarı'));
  } finally {
    globalThis.document = oldDoc;
    globalThis.window = oldWin;
  }
});

test('Exports.mp3 AbortSignal ile iptal edilir ve onProgress ilerleme bildirir', async () => {
  const vm = require('node:vm');
  const lib = {Sound, Blob, setTimeout, DOMException};
  vm.createContext(lib);
  vm.runInContext(fs.readFileSync(__dirname + '/../web/exports/lamejs.js', 'utf8'), lib);
  vm.runInContext(fs.readFileSync(__dirname + '/../web/exports.js', 'utf8'), lib);

  const project = Score.fromLesson({title: 'İlerleme', bpm: 120, notes: [60, 64]});

  const controller = new AbortController();
  controller.abort();
  await assert.rejects(lib.Exports.mp3(project, {signal: controller.signal}), {name: 'AbortError'});

  const progress = [];
  const mp3 = await lib.Exports.mp3(project, {
    onProgress: (done, total) => progress.push([done, total])
  });
  assert.equal(mp3.type, 'audio/mpeg');
  assert.ok(progress.length >= 2);
  assert.ok(progress.every(([done, total]) => done > 0 && done <= total));
  assert.equal(progress.at(-1)[0], progress.at(-1)[1]);

  const midAbort = new AbortController();
  await assert.rejects(lib.Exports.mp3(project, {
    signal: midAbort.signal,
    onProgress: () => midAbort.abort()
  }), {name: 'AbortError'});
});

test('Score.identify sus2, sus4, artmış, eksilmiş yedili ve sırasız çevrimleri tanır', () => {
  assert.equal(Score.identify([60, 62, 67]).name, 'Do sus2');
  assert.deepEqual(Score.identify([60, 62, 67]).labels, ['Do', 'Re', 'Sol']);
  assert.equal(Score.identify([60, 65, 67]).name, 'Do sus4');
  assert.deepEqual(Score.identify([60, 65, 67]).labels, ['Do', 'Fa', 'Sol']);
  assert.equal(Score.identify([60, 64, 68]).name, 'Do artmış');
  assert.deepEqual(Score.identify([60, 64, 68]).labels, ['Do', 'Mi', 'Sol♯']);
  assert.equal(Score.identify([60, 63, 66, 69]).name, 'Do eksilmiş yedili');

  // Unsorted input preserves accurate inversion bass
  const firstInv = Score.identify([72, 64, 67]);
  assert.equal(firstInv.name, 'Do majör');
  assert.equal(firstInv.bass, 1);

  const secondInv = Score.identify([76, 67, 72]);
  assert.equal(secondInv.name, 'Do majör');
  assert.equal(secondInv.bass, 2);

  // Existing priorities preserved
  assert.equal(Score.identify([60, 64, 67]).name, 'Do majör');
  assert.equal(Score.identify([60, 63, 67]).name, 'Do minör');
  assert.equal(Score.identify([60, 63, 66]).name, 'Do eksilmiş');
  assert.equal(Score.identify([67, 71, 74, 77]).name, 'Sol dominant yedili');
});

test('Score.analyze 128. klarnet partisinde <= 130 karakter uyarısı üretir ve nota giriş tiklerini hizalar', () => {
  const tracks = Array.from({length: 128}, () => Score.track('piano'));
  tracks[127] = {
    ...Score.track('clarinet'),
    notes: [
      {at: 0, duration: 1, pitch: 60, velocity: 0.8},
      {at: 0, duration: 1, pitch: 64, velocity: 0.8}
    ]
  };
  const project = {title: 'Orkestra', bpm: 90, meter: 4, bars: 1, tracks};
  const hints = Score.analyze(project, Sound.instruments);
  assert.ok(hints.some(h => h.includes('128. parti') && h.includes('Akoru dağıt')));
  assert.ok(hints.every(h => h.length <= 130), hints.join('\n'));

  // Note-on tick rounding matches note-off rounding (0.1 + 0.2 -> 144/480 === 0.3)
  const driftScore = {
    title: 'Tik',
    bpm: 90,
    meter: 4,
    bars: 1,
    tracks: [{
      ...Score.track('piano'),
      notes: [
        {at: 0, duration: 0.1 + 0.2, pitch: 60, velocity: 0.8},
        {at: 144 / 480, duration: 1, pitch: 64, velocity: 0.8},
        {at: 0.1 + 0.2, duration: 1, pitch: 67, velocity: 0.8}
      ]
    }]
  };
  // At 0.3 beats: 60 ends at 144/480, while 64 and 67 start at 144/480 -> only 2 sounding notes (no Do major!)
  assert.doesNotMatch(Score.analyze(driftScore, Sound.instruments).join('\n'), /Do majör/);
});

test('MusicXML 64lük nota türünü üretir ve hiçbir JS dosyası kapanış script etiketi içermez', async () => {
  const piece = {
    title: 'Hızlı nota',
    bpm: 120,
    meter: 4,
    bars: 1,
    tracks: [{...Score.track('piano'), notes: [{at: 0, duration: 1 / 16, pitch: 60, velocity: 0.8}]}]
  };
  const xml = await Sound.musicxml(piece).text();
  assert.match(xml, /<type>64th<\/type>/);

  const forbidden = '</' + 'script';
  for (const file of ['web/exports.js', 'web/notation.js', 'web/project.js', 'web/audio.js', 'web/studio/midi-import.js']) {
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(!content.toLowerCase().includes(forbidden), file);
  }
});
