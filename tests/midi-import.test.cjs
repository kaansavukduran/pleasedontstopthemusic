'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');

require('../web/studio/bass.js');
require('../web/studio/kit.js');
require('../web/audio.js');
require('../web/project.js');
require('../web/studio/midi-import.js');

const instruments = Sound.instruments;

function vlq(n) {
  const bytes = [n & 0x7f];
  while ((n >>>= 7)) bytes.unshift(0x80 | (n & 0x7f));
  return bytes;
}

function buildMidi({format = 1, division = 480, tracks = []}) {
  const u16 = n => [(n >> 8) & 255, n & 255];
  const u32 = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >> 8) & 255, n & 255];
  const chunks = [Uint8Array.from([0x4d, 0x54, 0x68, 0x64, ...u32(6), ...u16(format), ...u16(tracks.length), ...u16(division)])];
  for (const body of tracks) {
    chunks.push(Uint8Array.from([0x4d, 0x54, 0x72, 0x6b, ...u32(body.length), ...body]));
  }
  const total = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out.buffer;
}

test('Sound.midi -> MidiImport.parse tam döngü: çoklu çalgı, davul (ch 9), pizzicato, tempo, ölçü ve başlık', async () => {
  const score = {
    title: 'Gece provası',
    bpm: 112.5,
    meter: 3,
    bars: 2,
    tracks: [
      {
        ...Score.track('piano'),
        notes: [
          {at: 0, duration: 1, pitch: 60, velocity: 0.8},
          {at: 0, duration: 1, pitch: 64, velocity: 0.8},
          {at: 1, duration: 2, pitch: 67, velocity: 0.75}
        ]
      },
      {
        ...Score.track('violin'),
        pizzicato: true,
        notes: [{at: 0.5, duration: 0.5, pitch: 72, velocity: 0.9}]
      },
      {
        ...Score.track('cello'),
        pizzicato: true,
        notes: [{at: 0, duration: 1.5, pitch: 55, velocity: 0.7}]
      },
      {
        ...Score.track('bass'),
        pizzicato: true,
        notes: [{at: 3, duration: 3, pitch: 40, velocity: 0.85}]
      },
      {
        ...Score.track('drums'),
        notes: [
          {at: 0, duration: 0.25, pitch: 36, velocity: 0.95},
          {at: 1, duration: 0.25, pitch: 38, velocity: 0.8},
          {at: 2, duration: 0.25, pitch: 42, velocity: 0.6}
        ]
      }
    ]
  };

  const blob = Sound.midi(score);
  const parsed = MidiImport.parse(await blob.arrayBuffer());
  assert.deepEqual(Score.validate(parsed, instruments), parsed);
  assert.equal(parsed.title, 'Gece provası');
  assert.equal(parsed.bpm, 112.5);
  assert.equal(parsed.meter, 3);
  assert.equal(parsed.bars, 2);
  assert.equal(parsed.tracks.length, 5);

  assert.equal(parsed.tracks[0].instrument, 'piano');
  assert.equal(parsed.tracks[1].instrument, 'violin');
  assert.equal(parsed.tracks[1].pizzicato, true);
  assert.equal(parsed.tracks[2].instrument, 'cello');
  assert.equal(parsed.tracks[2].pizzicato, true);
  assert.equal(parsed.tracks[3].instrument, 'bass');
  assert.equal(parsed.tracks[3].pizzicato, true);
  assert.equal(parsed.tracks[4].instrument, 'drums');

  for (let i = 0; i < score.tracks.length; i++) {
    assert.deepEqual(
      parsed.tracks[i].notes.map(n => [n.at, n.duration, n.pitch]),
      score.tracks[i].notes.map(n => [n.at, n.duration, n.pitch])
    );
  }
});

test('Format 0 çok kanallı MIDI dosyası ayrı partilere bölünür ve başlık dosya adından alınır', () => {
  const bytes = [
    // Meta track name "Yok sayılacak", Tempo 120 BPM (500000 = 0x07A120), TimeSig 5/4
    0x00, 0xff, 0x03, 0x05, 0x44, 0x65, 0x6e, 0x65, 0x6d,
    0x00, 0xff, 0x51, 0x03, 0x07, 0xa1, 0x20,
    0x00, 0xff, 0x58, 0x04, 0x05, 0x02, 0x18, 0x08,
    // Ch 0: Piano (GM 0), C4 for 1 beat
    0x00, 0xc0, 0x00,
    0x00, 0x90, 0x3c, 0x64,
    // Ch 1: Electric bass (GM 33), E2 at tick 0 for 2 beats
    0x00, 0xc1, 0x21,
    0x00, 0x91, 0x28, 0x5a,
    // Ch 9: Drums kick 36 at tick 0 for 0.5 beat
    0x00, 0x99, 0x24, 0x70,
    ...vlq(240), 0x89, 0x24, 0x00,
    ...vlq(240), 0x80, 0x3c, 0x00,
    ...vlq(480), 0x81, 0x28, 0x00,
    0x00, 0xff, 0x2f, 0x00
  ];
  const buf = buildMidi({format: 0, division: 480, tracks: [bytes]});
  const project = MidiImport.parse(buf, 'Bahar Dansı.mid');
  assert.equal(project.title, 'Bahar Dansı');
  assert.equal(project.bpm, 120);
  assert.equal(project.meter, 5);
  assert.equal(project.bars, 1);
  assert.deepEqual(project.tracks.map(t => t.instrument), ['piano', 'electricbass', 'drums']);
  assert.deepEqual(project.tracks[0].notes.map(n => [n.at, n.duration, n.pitch]), [[0, 1, 60]]);
  assert.deepEqual(project.tracks[1].notes.map(n => [n.at, n.duration, n.pitch]), [[0, 2, 40]]);
  assert.deepEqual(project.tracks[2].notes.map(n => [n.at, n.duration, n.pitch]), [[0, 0.5, 36]]);
});

test('Velocity 0 NoteOn bitiş sayılır, running status, SysEx atlama ve PPQ ölçekleme çalışır', () => {
  // division = 96 PPQ -> 96 ticks = 1 beat, 48 ticks = 0.5 beat
  const track = [
    // SysEx chunk safely skipped (clears running status)
    0x00, 0xf0, 0x03, 0x7e, 0x7f, 0x06,
    // Program change 73 (flute) on ch 0
    0x00, 0xc0, 73,
    // NoteOn C5 (72) vel 100
    0x00, 0x90, 72, 100,
    // Running status NoteOn C5 vel 0 at +48 ticks (acts as NoteOff, duration 0.5 beat)
    48, 72, 0,
    // Running status NoteOn E5 (76) vel 90 at +48 ticks (at=1 beat)
    48, 76, 90,
    // Running status NoteOn E5 vel 0 at +96 ticks (duration 1 beat)
    96, 76, 0,
    0x00, 0xff, 0x2f, 0x00
  ];
  const project = MidiImport.parse(new Uint8Array(buildMidi({format: 1, division: 96, tracks: [track]})));
  assert.equal(project.title, 'MIDI bestesi');
  assert.equal(project.bpm, 90);
  assert.equal(project.meter, 4);
  assert.equal(project.tracks[0].instrument, 'flute');
  assert.deepEqual(
    project.tracks[0].notes.map(n => [n.at, n.duration, n.pitch]),
    [[0, 0.5, 72], [1, 1, 76]]
  );
});

test('GM aile eşlemeleri, başlık kırpma ve yinelenen notaları tekilleştirme', () => {
  const track = [
    // Title with whitespace
    0x00, 0xff, 0x03, 0x09, ...Buffer.from('  Koro   '),
    // GM 59 (Muted Trumpet -> brass fallback 'trumpet')
    0x00, 0xc0, 59,
    // Duplicate notes at tick 0 pitch 67 (one short, one longer)
    0x00, 0x90, 67, 80,
    0x00, 0x90, 67, 95,
    ...vlq(240), 0x80, 67, 0,
    ...vlq(240), 0x80, 67, 0,
    0x00, 0xff, 0x2f, 0x00
  ];
  const project = MidiImport.parse(buildMidi({format: 1, division: 480, tracks: [track]}));
  assert.equal(project.title, 'Koro');
  assert.equal(project.tracks[0].instrument, 'trumpet');
  assert.equal(project.tracks[0].notes.length, 1);
});

test('Geçersiz başlık, SMPTE zaman kodu, Format 2 ve notasız MIDI dosyaları Türkçe hata verir', () => {
  assert.throws(() => MidiImport.parse(null), /MIDI/);
  assert.throws(() => MidiImport.parse(new Uint8Array([1, 2, 3])), /kısa|eksik/);
  assert.throws(() => MidiImport.parse(Buffer.from('RIFF0000WAVEfmt ')), /MThd/);

  // Format 2
  const format2 = buildMidi({format: 2, division: 480, tracks: [[0x00, 0xff, 0x2f, 0x00]]});
  assert.throws(() => MidiImport.parse(format2), /Format 0.*Format 1/);

  // SMPTE negative division (bit 15 set: 0xe728)
  const smpte = buildMidi({format: 0, division: 0xe728, tracks: [[0x00, 0xff, 0x2f, 0x00]]});
  assert.throws(() => MidiImport.parse(smpte), /SMPTE/);

  // Valid header, 0 notes
  const empty = buildMidi({format: 1, division: 480, tracks: [[0x00, 0xff, 0x2f, 0x00]]});
  assert.throws(() => MidiImport.parse(empty), /nota bulunamadı/);
});

test('Yerleşik örnek besteler Sound.midi -> MidiImport.parse dönüşümünden geçer', async () => {
  for (const ex of Score.examples()) {
    const parsed = MidiImport.parse(await Sound.midi(ex).arrayBuffer());
    assert.equal(parsed.title, ex.title);
    assert.equal(parsed.bpm, ex.bpm);
    assert.equal(parsed.meter, ex.meter);
    assert.equal(parsed.bars, ex.bars);
    assert.deepEqual(parsed.tracks.map(t => t.instrument), ex.tracks.map(t => t.instrument));
  }
});
