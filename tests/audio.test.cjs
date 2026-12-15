const test = require('node:test');
const assert = require('node:assert/strict');
require('../web/audio.js');
const snd = globalThis.Sound;
const note = (pitch, at = 0, duration = 1, velocity = 0.8) => ({ pitch, at, duration, velocity });
const part = (instrument = 'piano', notes = [note(60)], attrs = {}) =>
  ({ instrument, volume: 0.8, pan: 0, mute: false, solo: false, notes, ...attrs });
const score = (...tracks) => ({ title: 'A&B <İlk>', bpm: 120, meter: 4, bars: 1, tracks });
const bytes = async blob => Buffer.from(await blob.arrayBuffer());

test('Çalgılar konser sesi aralığı, kısa açıklama ve 0 tabanlı GM numarası taşır', () => {
  const ids = new Set(snd.instruments.map(i => i.id));
  assert.equal(ids.size, snd.instruments.length);
  for (const id of 'piano violin viola cello bass flute clarinet oboe bassoon trumpet horn trombone harp guitar xylophone drums'.split(' ')) assert.ok(ids.has(id), id);
  for (const i of snd.instruments) {
    assert.match(i.id, /^[a-z]+$/);
    assert.ok(0 <= i.low && i.low < i.high && i.high <= 127);
    assert.ok(Number.isInteger(i.gm) && i.gm >= 0 && i.gm <= 127);
    for (const key of ['name','family','info','technique','role','parts']) {
      assert.ok(i[key] && i[key].length <= 135, i.id + ' ' + key);
    }
  }
});

test('WAV stereo PCM, vuruş zamanlaması, pan ve solo', async () => {
  const src = score(part(), part('violin', [note(69, 0.5, 1)], { pan: 1, solo: true }));
  const wav = await bytes(await snd.wav(src));
  assert.equal(wav.toString('ascii',0,4), 'RIFF');
  assert.equal(wav.toString('ascii',8,12), 'WAVE');
  assert.equal(wav.readUInt32LE(4), wav.length-8);
  assert.equal(wav.readUInt16LE(20), 1);
  assert.equal(wav.readUInt16LE(22), 2);
  assert.equal(wav.readUInt16LE(34), 16);
  const rate = wav.readUInt32LE(24);
  assert.ok(rate >= 44100);
  assert.equal(wav.length, 44 + rate*2*4);
  assert.equal(wav.readUInt32LE(40), wav.length-44);
  assert.ok(wav.subarray(44, 44+rate).every(n => n === 0));
  let peak = 0;
  for (let p=44; p<wav.length; p+=4) {
    assert.equal(wav.readInt16LE(p), 0);
    peak = Math.max(peak, Math.abs(wav.readInt16LE(p+2)));
  }
  assert.ok(peak > 1000 && peak < 32767);
});

test('Susturulan kanallar sessizdir, farklı çalgılar farklı ses çıkarır', async () => {
  const quiet = score(part('piano', [note(60)], { mute:true, solo:true }), part('violin'));
  assert.ok((await bytes(await snd.wav(quiet))).subarray(44).every(v => !v));
  const fingerprints = new Set();
  for (const i of snd.instruments) {
    const piece = score(part(i.id, [note(i.id === 'drums' ? 36 : 67)]));
    piece.bpm = 240; piece.meter = 2;
    const data = (await bytes(await snd.wav(piece))).subarray(44);
    assert.ok(data.some(n => n !== 0), i.id);
    fingerprints.add(data.subarray(1024,1088).toString('hex'));
  }
  assert.equal(fingerprints.size, snd.instruments.length);
});

test('Konsere göre La4 440 Hz, belirgin vuruş sınırları ve tekrarlanabilir ses', async () => {
  const piece = score(part('organ', [note(69,0,2)]));
  const wav = await bytes(await snd.wav(piece));
  assert.ok(wav.equals(await bytes(await snd.wav(piece))));
  const rate = wav.readUInt32LE(24);
  // Half a second contains exactly 220 periods of La4. Its two
  // semitone neighbours should have very little energy by comparison.
  function strength(hz) {
    let x = 0, y = 0;
    for (let i=0; i<rate/2; i++) {
      const v = wav.readInt16LE(44+4*(Math.floor(rate/4)+i));
      const a = 2*Math.PI*i*hz/rate;
      x+=v*Math.cos(a); y+=v*Math.sin(a);
    }
    return Math.hypot(x,y);
  }
  assert.ok(strength(440) > 20*Math.max(strength(415.3),strength(466.16)));
});

test('MIDI başlık, metronom, ölçü, çok seslilik ve vurmalı kanal', async () => {
  const midi = await bytes(snd.midi(score(part('violin', [note(60),note(64)]), part('drums', [note(36)]))));
  assert.equal(midi.toString('ascii',0,4), 'MThd');
  assert.equal(midi.readUInt16BE(8), 1);
  assert.equal(midi.readUInt16BE(10), 3);
  assert.equal(midi.readUInt16BE(12), 480);
  assert.ok(midi.includes(Buffer.from([255,81,3,7,161,32])));
  assert.ok(midi.includes(Buffer.from([255,88,4,4,2,24,8])));
  for (const chunk of [[192,40],[144,60],[144,64],[153,36]]) assert.ok(midi.includes(Buffer.from(chunk)));
  let p=14;
  for (let i=0; i<3; i++){
    assert.equal(midi.toString('ascii',p,p+4), 'MTrk');
    p+=8+midi.readUInt32BE(p+4);
    assert.equal(midi.subarray(p-3,p).toString('hex'), 'ff2f00');
  }
  assert.equal(p,midi.length);
});

test('48 çalgıda melodik MIDI kanalları portlara ayrılır, kanal 10 davul içindir', async () => {
  const piece = score(...Array.from({length:48}, () => part('horn', [note(60,.25,.5)])));
  const midi = await bytes(snd.midi(piece));
  assert.equal(midi.readUInt16BE(10), 49);
  let start = 22 + midi.readUInt32BE(18);
  const addresses = new Set();
  for (let i=0; i<48; i++) {
    const end = start+8+midi.readUInt32BE(start+4);
    const data = midi.subarray(start+8,end);
    const meta = data.indexOf(Buffer.from([255,33,1]));
    assert.ok(meta >= 0);
    const port = data[meta+3], ch = data[meta+5] - 192;
    assert.ok(ch>=0 && ch<16 && ch!==9);
    // 120 ticks before note-on, then 240 ticks before note-off.
    assert.ok(data.includes(Buffer.from([120,144+ch,60,102,129,112,128+ch,60,0])));
    addresses.add(port+':'+ch);
    start = end;
  }
  assert.equal(addresses.size,48);
});

test('MusicXML kaçış, konser perdesi, akor, bağımsız ses ve ölçü bağı', async () => {
  const piece = score(part('clarinet',[note(60,3,2),note(64,3,2),note(67,3.5,0.5)]));
  piece.bars=2;
  const xml=await snd.musicxml(piece).text();
  assert.match(xml, /A&amp;B &lt;İlk&gt;/);
  assert.match(xml, /<step>C<\/step><octave>4<\/octave>/);
  assert.match(xml, /<chord\s*\/>/);
  assert.match(xml, /<backup>/);
  assert.match(xml, /<tie type="start"/);
  assert.match(xml, /<tie type="stop"/);
  assert.equal((xml.match(/<measure number=/g)||[]).length, 2);
  assert.ok(!xml.includes('<transpose>'));
});

test('MusicXML’de her ses ölçüyü tam doldurur, suslar ve bağlar süreyi korur', async () => {
  const piece=score(part('piano', [note(63,0,3.25),note(65,1,1.25),note(68,1,1.25),note(77,6,3)]));
  piece.bars=3; piece.meter=3;
  const xml=await snd.musicxml(piece).text();
  assert.match(xml, /<step>E<\/step><alter>-1<\/alter><octave>4<\/octave>/);
  for (const [,measure] of xml.matchAll(/<measure number="\d+">(.+?)<\/measure>/g)) {
    const totals = new Map();
    for (const [,event] of measure.matchAll(/<note(?: [^>]*)?>(.+?)<\/note>/g)) {
      if (event.includes('<chord/>')) continue;
      const v=event.match(/<voice>(\d+)<\/voice>/)[1];
      const dur=Number(event.match(/<duration>(\d+)<\/duration>/)[1]);
      totals.set(v,(totals.get(v)||0)+dur);
    }
    assert.deepEqual([...totals.values()],[1440,1440]);
  }
});
