// Starter templates, chord progressions, and scale guides for the studio.
(() => {
  'use strict';

  const PPQ = 480;
  const snap = v => Math.round(v * PPQ) / PPQ;
  const ticks = v => Math.round(v * PPQ);
  const clone = obj => JSON.parse(JSON.stringify(obj));

  const categories = [
    ['pop', 'Pop ve akustik'],
    ['jazz', 'Caz ve Lo-Fi'],
    ['modal', 'Anadolu ve modal'],
    ['screen', 'Sinema ve oyun']
  ];

  function add(track, at, duration, pitches, velocity = 0.8) {
    const tAt = snap(at);
    const tDur = snap(duration);
    for (const pitch of [].concat(pitches)) {
      track.notes.push({ at: tAt, duration: tDur, pitch, velocity });
    }
  }

  function makeTrack(instrument, volume, pan, opts = {}) {
    const t = Score.track(instrument);
    t.volume = volume;
    t.pan = pan;
    if (opts.pizzicato) t.pizzicato = true;
    return t;
  }

  function fitOctave(pitch, low, high) {
    let p = pitch;
    while (p < low) p += 12;
    while (p > high) p -= 12;
    return Math.max(low, Math.min(high, p));
  }

  // Standard 4/4 pop/rock groove helper with bar-4 fill.
  function addPopDrums(drums, bars, { rim = false, cowbell = false } = {}) {
    const snarePitch = rim ? 37 : 38;
    for (let bar = 0; bar < bars; bar++) {
      const b = bar * 4;
      if (bar === 0) add(drums, b, 0.5, 49, 0.72);
      for (const k of [0, 1.5, 2.5]) add(drums, b + k, 0.5, 36, k === 0 ? 0.88 : 0.76);
      for (const s of [1, 3]) add(drums, b + s, 0.4, snarePitch, 0.76);
      for (let step = 0; step < 8; step++) {
        const at = b + step * 0.5;
        if (bar === 0 && step === 0) continue;
        if (bar === bars - 1 && step >= 6) {
          add(drums, at, 0.25, step === 6 ? 48 : 45, step === 6 ? 0.74 : 0.82);
          continue;
        }
        if (cowbell && (bar === 1 || bar === 3) && step === 5) {
          add(drums, at, 0.25, 56, 0.62);
          continue;
        }
        const open = (bar === 1 || bar === 3) && step === 7;
        add(drums, at, open ? 0.5 : 0.25, open ? 46 : 42, open ? 0.56 : (step % 2 ? 0.42 : 0.54));
      }
    }
  }

  // 1. Sabah yürüyüşü (Pop: I-V-vi-IV, C-G-Am-F, 108 BPM, 4/4)
  function buildSabahYuruyusu() {
    const piano = makeTrack('piano', 0.66, -0.22);
    const guitar = makeTrack('guitar', 0.54, 0.28);
    const bass = makeTrack('electricbass', 0.86, 0);
    const drums = makeTrack('drums', 0.80, 0);

    const bars = [
      {
        lh: [[0, [48, 55], 2], [2, [48, 55], 2]],
        mel: [[0, 72, 1], [1, 76, 0.5], [1.5, 79, 1], [2.5, 76, 0.5], [3, 74, 0.5], [3.5, 72, 0.5]],
        gtrBass: [48, 55], gtrChord: [60, 64, 67],
        bassLine: [[0, 36, 1.5], [1.5, 36, 0.5], [2, 43, 1], [3, 36, 0.5], [3.5, 40, 0.5]]
      },
      {
        lh: [[0, [43, 55], 2], [2, [47, 55], 2]],
        mel: [[0, 74, 1], [1, 79, 0.5], [1.5, 74, 1], [2.5, 71, 0.5], [3, 72, 0.5], [3.5, 74, 0.5]],
        gtrBass: [43, 50], gtrChord: [59, 62, 67],
        bassLine: [[0, 43, 1.5], [1.5, 43, 0.5], [2, 38, 1], [3, 43, 0.5], [3.5, 47, 0.5]]
      },
      {
        lh: [[0, [45, 52], 2], [2, [45, 57], 2]],
        mel: [[0, 76, 1], [1, 81, 0.5], [1.5, 79, 1], [2.5, 76, 0.5], [3, 74, 0.5], [3.5, 72, 0.5]],
        gtrBass: [45, 52], gtrChord: [60, 64, 69],
        bassLine: [[0, 45, 1.5], [1.5, 45, 0.5], [2, 40, 1], [3, 45, 0.5], [3.5, 43, 0.5]]
      },
      {
        lh: [[0, [41, 48], 2], [2, [41, 53], 2]],
        mel: [[0, 77, 1], [1, 76, 0.5], [1.5, 74, 1], [2.5, 72, 0.5], [3, 74, 0.5], [3.5, 76, 0.5]],
        gtrBass: [41, 48], gtrChord: [60, 65, 69],
        bassLine: [[0, 41, 1.5], [1.5, 41, 0.5], [2, 48, 1], [3, 41, 0.5], [3.5, 43, 0.5]]
      }
    ];

    bars.forEach((bar, i) => {
      const b = i * 4;
      for (const [off, ps, dur] of bar.lh) add(piano, b + off, dur, ps, 0.56);
      bar.mel.forEach(([off, p, dur], k) => add(piano, b + off, dur, p, k === 0 ? 0.84 : 0.72));
      add(guitar, b, 1, [bar.gtrBass[0], ...bar.gtrChord], 0.64);
      add(guitar, b + 1.5, 0.5, bar.gtrChord, 0.52);
      add(guitar, b + 2, 0.5, bar.gtrBass[1], 0.58);
      add(guitar, b + 2.5, 1, bar.gtrChord, 0.60);
      add(guitar, b + 3.5, 0.5, bar.gtrChord, 0.50);
      bar.bassLine.forEach(([off, p, dur], k) => add(bass, b + off, dur, p, k === 0 ? 0.88 : 0.76));
    });
    addPopDrums(drums, 4);

    return { title: 'Sabah yürüyüşü', bpm: 108, meter: 4, bars: 4, tracks: [piano, guitar, bass, drums] };
  }

  // 2. Yağmur sonrası (Pop & acoustic: folk arpeggio Am-F-C-G, 92 BPM, 4/4)
  function buildYagmurSonrasi() {
    const guitar = makeTrack('guitar', 0.64, -0.22);
    const flute = makeTrack('flute', 0.72, 0.14);
    const cello = makeTrack('cello', 0.68, 0.28);

    const arps = [
      [45, 57, 60, 64, 52, 60, 64, 69],
      [41, 53, 57, 60, 48, 57, 60, 65],
      [48, 55, 60, 64, 43, 60, 64, 67],
      [43, 55, 59, 62, 47, 59, 62, 67]
    ];
    arps.forEach((notes, i) => {
      const b = i * 4;
      notes.forEach((p, step) => {
        const isBass = step === 0 || step === 4;
        add(guitar, b + step * 0.5, isBass ? 2 : 0.5, p, isBass ? 0.76 : 0.56);
      });
    });

    const fluteLine = [
      [0.5, 76, 1.5, 0.78], [2, 74, 0.5, 0.70], [2.5, 72, 1, 0.74], [3.5, 69, 0.5, 0.64],
      [4, 72, 1.5, 0.80], [5.5, 69, 0.5, 0.66], [6, 65, 1.5, 0.70],
      [8, 67, 1, 0.74], [9, 72, 1, 0.78], [10, 76, 1.5, 0.84], [11.5, 74, 0.5, 0.70],
      [12, 71, 1.5, 0.78], [13.5, 72, 0.5, 0.72], [14, 74, 1.5, 0.74]
    ];
    for (const [at, p, dur, vel] of fluteLine) add(flute, at, dur, p, vel);

    const celloLine = [
      [0, 45, 3.5, 0.76], [3.5, 43, 0.5, 0.64],
      [4, 41, 2, 0.78], [6, 48, 2, 0.72],
      [8, 48, 2, 0.78], [10, 52, 1.5, 0.74], [11.5, 50, 0.5, 0.66],
      [12, 43, 2, 0.78], [14, 47, 2, 0.72]
    ];
    for (const [at, p, dur, vel] of celloLine) add(cello, at, dur, p, vel);

    return { title: 'Yağmur sonrası', bpm: 92, meter: 4, bars: 4, tracks: [guitar, flute, cello] };
  }

  // 3. Sahil akşamı (Pop & acoustic: C-Am-F-G, 104 BPM, 4/4)
  function buildSahilAksami() {
    const ukulele = makeTrack('ukulele', 0.62, -0.25);
    const marimba = makeTrack('marimba', 0.72, 0.22);
    const bass = makeTrack('electricbass', 0.84, 0);
    const drums = makeTrack('drums', 0.76, 0);

    const chords = [
      [60, 64, 67, 72],
      [60, 64, 69, 72],
      [60, 65, 69, 72],
      [62, 67, 71, 74]
    ];
    const strum = [[0, 0.75, 0.72], [1, 0.5, 0.60], [1.5, 0.75, 0.68], [2.5, 0.5, 0.58], [3, 0.5, 0.64], [3.5, 0.5, 0.54]];
    chords.forEach((ps, i) => {
      const b = i * 4;
      for (const [off, dur, vel] of strum) add(ukulele, b + off, dur, ps, vel);
    });

    const marimbaNotes = [
      [0, 72, 0.5], [0.5, 76, 0.5], [1, 79, 1], [2, 76, 0.5], [2.5, 74, 0.5], [3, 72, 1],
      [4, 69, 0.5], [4.5, 72, 0.5], [5, 76, 1], [6, 72, 0.5], [6.5, 74, 0.5], [7, 76, 1],
      [8, 77, 0.5], [8.5, 76, 0.5], [9, 72, 1], [10, 69, 0.5], [10.5, 72, 0.5], [11, 77, 1],
      [12, 74, 0.5], [12.5, 79, 0.5], [13, 76, 1], [14, 74, 0.5], [14.5, 71, 0.5], [15, 74, 1]
    ];
    marimbaNotes.forEach(([at, p, dur], k) => add(marimba, at, dur, p, k % 6 === 0 ? 0.84 : 0.72));

    const bassBars = [[36, 43], [45, 40], [41, 48], [43, 38]];
    bassBars.forEach(([r, f], i) => {
      const b = i * 4;
      add(bass, b, 1.5, r, 0.86);
      add(bass, b + 1.5, 0.5, r, 0.70);
      add(bass, b + 2, 1, f, 0.78);
      add(bass, b + 3, 1, r, 0.74);
    });
    addPopDrums(drums, 4, { rim: true });

    return { title: 'Sahil akşamı', bpm: 104, meter: 4, bars: 4, tracks: [ukulele, marimba, bass, drums] };
  }

  // 4. Gece kahvesi (Jazz & Lo-Fi: ii-V-I, 82 BPM, 4/4)
  function buildGeceKahvesi() {
    const piano = makeTrack('piano', 0.62, -0.25);
    const bass = makeTrack('bass', 0.90, 0, { pizzicato: true });
    const vibes = makeTrack('vibes', 0.64, 0.28);
    const drums = makeTrack('drums', 0.70, 0);

    const voicings = [
      [[0, [50, 60, 64, 65, 69]], [2, [50, 60, 65, 69]]],
      [[0, [43, 59, 62, 65, 69]], [2, [43, 59, 62, 65]]],
      [[0, [48, 59, 62, 64, 67]], [2, [48, 59, 64, 67]]],
      [[0, [45, 55, 60, 64, 67]], [2, [45, 57, 60, 64]]]
    ];
    voicings.forEach((pairs, i) => {
      const b = i * 4;
      for (const [off, ps] of pairs) add(piano, b + off, 1.5, ps, off === 0 ? 0.64 : 0.54);
    });

    const bassBars = [
      [38, 45, 41, 40],
      [43, 47, 50, 47],
      [36, 43, 40, 43],
      [45, 43, 41, 40]
    ];
    bassBars.forEach(([a, b2, c, d], i) => {
      const b = i * 4;
      add(bass, b, 1.5, a, 0.86);
      add(bass, b + 1.5, 0.5, b2, 0.72);
      add(bass, b + 2, 1, c, 0.78);
      add(bass, b + 3, 1, d, 0.74);
    });

    const swing = 2 / 3;
    const vibesLine = [
      [0, 77, swing], [swing, 76, 1 - swing], [1, 72, 1.5], [2.5, 69, 0.5], [3, 72, 1],
      [4, 74, swing], [4 + swing, 71, 1 - swing], [5, 69, 1], [6, 67, 1.5], [7.5, 71, 0.5],
      [8, 76, 1], [9, 74, swing], [9 + swing, 72, 1 - swing], [10, 71, 1], [11, 67, 1],
      [12, 72, 1.5], [13.5, 69, 0.5], [14, 67, 1], [15, 69, 1]
    ];
    vibesLine.forEach(([at, p, dur], k) => add(vibes, at, dur, p, k % 3 === 0 ? 0.76 : 0.64));

    for (let bar = 0; bar < 4; bar++) {
      const b = bar * 4;
      add(drums, b, 0.5, 36, 0.82);
      add(drums, b + 1 + swing, 0.3, 36, 0.62);
      add(drums, b + 2.5, 0.5, 36, 0.74);
      add(drums, b + 1, 0.4, 38, 0.64);
      add(drums, b + 3, 0.4, 38, 0.64);
      if (bar === 1 || bar === 3) add(drums, b + 3 + swing, 0.25, 38, 0.34);
      for (let beat = 0; beat < 4; beat++) {
        add(drums, b + beat, 0.25, 42, beat % 2 ? 0.38 : 0.48);
        add(drums, b + beat + swing, 0.25, 42, 0.34);
      }
    }

    return { title: 'Gece kahvesi', bpm: 82, meter: 4, bars: 4, tracks: [piano, bass, vibes, drums] };
  }

  // 5. Mavi sokak (Jazz: Fmaj7-D7-Gm7-C7, 96 BPM, 4/4)
  function buildMaviSokak() {
    const sax = makeTrack('sax', 0.74, 0.12);
    const piano = makeTrack('piano', 0.54, -0.30);
    const bass = makeTrack('bass', 0.90, 0, { pizzicato: true });
    const drums = makeTrack('drums', 0.74, 0);

    const sw = 2 / 3;
    const saxLine = [
      [0, 69, sw, 0.82], [sw, 72, 1 - sw, 0.72], [1, 74, 1, 0.80],
      [2, 72, sw, 0.76], [2 + sw, 69, 1 - sw, 0.68], [3, 65, 0.75, 0.72],
      [4, 66, 1, 0.80], [5, 69, sw, 0.74], [5 + sw, 72, 1 - sw, 0.70], [6, 74, 1.5, 0.84],
      [8, 75, sw, 0.82], [8 + sw, 74, 1 - sw, 0.72], [9, 70, 1, 0.78],
      [10, 67, sw, 0.74], [10 + sw, 70, 1 - sw, 0.70], [11, 72, 0.75, 0.76],
      [12, 70, sw, 0.80], [12 + sw, 69, 1 - sw, 0.72], [13, 67, 1, 0.76], [14, 64, 1, 0.72], [15, 67, 0.75, 0.74]
    ];
    for (const [at, p, dur, vel] of saxLine) add(sax, at, dur, p, vel);

    const comp = [
      [sw, [53, 57, 60, 64], 1], [2 + sw, [53, 57, 60, 64], 0.75],
      [5, [50, 54, 60, 64], 1], [6 + sw, [50, 54, 60, 64], 1],
      [8 + sw, [55, 58, 62, 65], 1], [10 + sw, [55, 58, 62, 65], 0.75],
      [13, [48, 55, 58, 64], 1], [14 + sw, [48, 55, 58, 64], 1]
    ];
    for (const [at, ps, dur] of comp) add(piano, at, dur, ps, 0.58);

    const walk = [
      41, 45, 48, 51,
      50, 48, 45, 42,
      43, 46, 50, 49,
      48, 46, 43, 40
    ];
    walk.forEach((p, beat) => add(bass, beat, 0.9, p, beat % 4 === 0 ? 0.88 : 0.78));

    for (let bar = 0; bar < 4; bar++) {
      const b = bar * 4;
      for (const beat of [0, 1, 2, 3]) add(drums, b + beat, 0.5, 51, beat % 2 === 0 ? 0.64 : 0.52);
      for (const skip of [1 + sw, 3 + sw]) add(drums, b + skip, 0.3, 51, 0.44);
      add(drums, b + 1, 0.25, 44, 0.52);
      add(drums, b + 3, 0.25, 44, 0.52);
      if (bar === 0 || bar === 2) add(drums, b, 0.4, 36, 0.64);
      if (bar === 1 || bar === 3) add(drums, b + 2 + sw, 0.25, 38, 0.44);
    }

    return { title: 'Mavi sokak', bpm: 96, meter: 4, bars: 4, tracks: [sax, piano, bass, drums] };
  }

  // 6. Yağmurlu pencere (Jazz waltz: 3/4, Cmaj7-Fmaj7-Dm7-G7, 112 BPM)
  function buildYagmurluPencere() {
    const piano = makeTrack('piano', 0.62, -0.25);
    const vibes = makeTrack('vibes', 0.68, 0.25);
    const bass = makeTrack('bass', 0.88, 0, { pizzicato: true });

    const bars = [
      { root: [48, 55], chord: [59, 64, 67], bass: [36, 40, 43], mel: [[0, 76, 1.5], [1.5, 74, 0.5], [2, 72, 1]] },
      { root: [41, 48], chord: [57, 60, 64], bass: [41, 45, 48], mel: [[0, 71, 1.5], [1.5, 69, 0.5], [2, 67, 1]] },
      { root: [50, 57], chord: [60, 65, 69], bass: [50, 45, 41], mel: [[0, 69, 1], [1, 72, 1], [2, 77, 1]] },
      { root: [43, 50], chord: [59, 62, 65], bass: [43, 47, 50], mel: [[0, 74, 1.5], [1.5, 71, 0.5], [2, 72, 1]] }
    ];
    bars.forEach((bar, i) => {
      const b = i * 3;
      add(piano, b, 1, bar.root, 0.58);
      add(piano, b + 1, 0.9, bar.chord, 0.54);
      add(piano, b + 2, 0.75, bar.chord, 0.46);
      bar.bass.forEach((p, beat) => add(bass, b + beat, 0.9, p, beat === 0 ? 0.86 : 0.74));
      bar.mel.forEach(([off, p, dur], k) => add(vibes, b + off, dur, p, k === 0 ? 0.80 : 0.68));
    });

    return { title: 'Yağmurlu pencere', bpm: 112, meter: 3, bars: 4, tracks: [piano, vibes, bass] };
  }

  // 7. Ege rüzgârı (Modal: D Hicaz 12-TET D-Eb-F#-G-A-Bb-C, 100 BPM, 4/4)
  function buildEgeRuzgari() {
    const violin = makeTrack('violin', 0.72, -0.18);
    const guitar = makeTrack('guitar', 0.56, 0.25);
    const cello = makeTrack('cello', 0.72, 0.12);
    const drums = makeTrack('drums', 0.76, 0);

    const violinLine = [
      [0, 69, 1, 0.84], [1, 67, 0.5, 0.74], [1.5, 66, 1, 0.80], [2.5, 63, 0.5, 0.72], [3, 62, 1, 0.76],
      [4, 66, 0.5, 0.76], [4.5, 67, 0.5, 0.74], [5, 69, 1, 0.82], [6, 70, 0.5, 0.78], [6.5, 69, 0.5, 0.74], [7, 67, 0.5, 0.72], [7.5, 66, 0.5, 0.70],
      [8, 67, 1, 0.80], [9, 70, 0.5, 0.76], [9.5, 72, 0.5, 0.78], [10, 74, 1, 0.86], [11, 72, 0.5, 0.76], [11.5, 70, 0.5, 0.74],
      [12, 69, 1, 0.82], [13, 66, 0.5, 0.74], [13.5, 67, 0.5, 0.72], [14, 63, 1, 0.76], [15, 62, 1, 0.74]
    ];
    for (const [at, p, dur, vel] of violinLine) add(violin, at, dur, p, vel);

    const gtrBars = [
      [[0, [50, 57, 62, 66]], [1.5, [57, 62, 66]], [2.5, [50, 57, 62, 66]], [3.5, [57, 62, 66]]],
      [[0, [51, 58, 63, 67]], [1.5, [58, 63, 67]], [2.5, [51, 58, 63, 67]], [3.5, [58, 63, 67]]],
      [[0, [43, 55, 58, 62]], [1.5, [55, 58, 62]], [2.5, [48, 55, 60, 63]], [3.5, [55, 60, 63]]],
      [[0, [51, 58, 63, 67]], [1.5, [58, 63, 67]], [2.5, [50, 57, 62, 66]], [3.5, [57, 62, 66]]]
    ];
    gtrBars.forEach((events, i) => {
      const b = i * 4;
      for (const [off, ps] of events) add(guitar, b + off, off === 0 || off === 2.5 ? 1 : 0.5, ps, off === 0 ? 0.70 : 0.56);
    });

    const celloLine = [
      [0, 38, 2], [2, 45, 1.5], [3.5, 43, 0.5],
      [4, 39, 2], [6, 46, 1.5], [7.5, 45, 0.5],
      [8, 43, 2], [10, 48, 1.5], [11.5, 46, 0.5],
      [12, 39, 2], [14, 38, 2]
    ];
    celloLine.forEach(([at, p, dur], k) => add(cello, at, dur, p, k % 3 === 0 ? 0.80 : 0.70));

    for (let bar = 0; bar < 4; bar++) {
      const b = bar * 4;
      for (const k of [0, 1.5, 2.5]) add(drums, b + k, 0.5, 36, k === 0 ? 0.86 : 0.74);
      for (const t of [1, 2, 3, 3.5]) add(drums, b + t, 0.25, t === 2 ? 45 : 37, t === 1 || t === 3 ? 0.74 : 0.56);
      for (const h of [0.5, 1.5, 2.5]) add(drums, b + h, 0.25, 42, 0.44);
      if (bar === 3) {
        add(drums, b + 3.5, 0.25, 48, 0.74);
        add(drums, b + 3.75, 0.25, 45, 0.82);
      }
    }

    return { title: 'Ege rüzgârı', bpm: 100, meter: 4, bars: 4, tracks: [violin, guitar, cello, drums] };
  }

  // 8. Bozkır yolu (Modal: Aksak 7/4 = 2+2+3, 132 BPM, 7/4)
  function buildBozkirYolu() {
    const recorder = makeTrack('recorder', 0.62, -0.15);
    const accordion = makeTrack('accordion', 0.58, 0.25);
    const bass = makeTrack('bass', 0.88, 0, { pizzicato: true });
    const drums = makeTrack('drums', 0.78, 0);

    // Recorder range is [72, 98]. Keep every pitch >= 72.
    const melody = [
      [0, 74, 1], [1, 77, 1], [2, 79, 1], [3, 81, 1], [4, 79, 1], [5, 77, 1], [6, 76, 1],
      [7, 74, 1], [8, 76, 1], [9, 77, 1], [10, 74, 1], [11, 72, 1], [12, 74, 1.5],
      [14, 81, 1], [15, 84, 1], [16, 81, 1], [17, 79, 1], [18, 77, 1], [19, 79, 1], [20, 76, 1],
      [21, 77, 1], [22, 76, 1], [23, 74, 1], [24, 72, 1], [25, 74, 2.5]
    ];
    melody.forEach(([at, p, dur], k) => add(recorder, at, dur, p, k % 7 === 0 ? 0.82 : 0.70));

    const dm = [53, 57, 62], cm = [55, 60, 64], fa = [53, 57, 60];
    const accBars = [
      [[0, dm, 1.5], [2, dm, 1.5], [4, dm, 1.25], [5.5, dm, 1]],
      [[0, cm, 1.5], [2, cm, 1.5], [4, dm, 1.25], [5.5, dm, 1]],
      [[0, fa, 1.5], [2, fa, 1.5], [4, cm, 1.25], [5.5, cm, 1]],
      [[0, cm, 1.5], [2, cm, 1.5], [4, dm, 2.5]]
    ];
    accBars.forEach((events, i) => {
      const b = i * 7;
      for (const [off, ps, dur] of events) add(accordion, b + off, dur, ps, off === 0 || off === 4 ? 0.68 : 0.56);
    });

    const bassBars = [
      [[0, 38, 1.5], [2, 45, 1.5], [4, 38, 1], [5.5, 45, 1]],
      [[0, 36, 1.5], [2, 43, 1.5], [4, 38, 1], [5.5, 45, 1]],
      [[0, 41, 1.5], [2, 48, 1.5], [4, 36, 1], [5.5, 43, 1]],
      [[0, 36, 1.5], [2, 40, 1.5], [4, 38, 2]]
    ];
    bassBars.forEach((events, i) => {
      const b = i * 7;
      for (const [off, p, dur] of events) add(bass, b + off, dur, p, off === 0 ? 0.88 : 0.76);
    });

    for (let bar = 0; bar < 4; bar++) {
      const b = bar * 7;
      if (bar === 0) add(drums, b, 0.5, 49, 0.70);
      for (const k of [0, 2, 4]) add(drums, b + k, 0.5, 36, k === 0 ? 0.88 : 0.78);
      for (const s of [1, 3, 5, 6]) add(drums, b + s, 0.4, 38, s === 5 ? 0.80 : 0.64);
      for (let step = 0; step < 14; step++) {
        if (bar === 0 && step === 0) continue;
        if (step % 2 === 1) add(drums, b + step * 0.5, 0.25, 42, 0.44);
      }
    }

    return { title: 'Bozkır yolu', bpm: 132, meter: 7, bars: 4, tracks: [recorder, accordion, bass, drums] };
  }

  // 9. Doryen dans (Modal: D Dorian D-E-F-G-A-B-C, 116 BPM, 4/4)
  function buildDoryenDans() {
    const flute = makeTrack('flute', 0.70, 0.16);
    const viola = makeTrack('viola', 0.64, -0.24);
    const harp = makeTrack('harp', 0.60, 0.30);
    const drums = makeTrack('drums', 0.72, 0);

    const fluteLine = [
      [0, 74, 0.5, 0.80], [0.5, 76, 0.5, 0.72], [1, 77, 1, 0.82], [2, 81, 0.5, 0.80], [2.5, 79, 0.5, 0.74], [3, 77, 0.5, 0.72], [3.5, 76, 0.5, 0.68],
      [4, 74, 1, 0.80], [5, 72, 0.5, 0.70], [5.5, 74, 0.5, 0.74], [6, 79, 1, 0.82], [7, 83, 1, 0.86],
      [8, 81, 0.5, 0.82], [8.5, 83, 0.5, 0.78], [9, 84, 1, 0.86], [10, 81, 0.5, 0.78], [10.5, 79, 0.5, 0.74], [11, 77, 0.5, 0.72], [11.5, 76, 0.5, 0.68],
      [12, 79, 1, 0.82], [13, 77, 0.5, 0.74], [13.5, 76, 0.5, 0.70], [14, 74, 1.5, 0.76]
    ];
    for (const [at, p, dur, vel] of fluteLine) add(flute, at, dur, p, vel);

    const violaLine = [
      [0, 50, 1.5], [1.5, 57, 0.5], [2, 53, 1], [3, 57, 1],
      [4, 55, 1.5], [5.5, 59, 0.5], [6, 62, 1], [7, 59, 1],
      [8, 57, 1.5], [9.5, 60, 0.5], [10, 64, 1], [11, 60, 1],
      [12, 55, 1], [13, 59, 1], [14, 57, 1], [15, 50, 1]
    ];
    violaLine.forEach(([at, p, dur], k) => add(viola, at, dur, p, k % 4 === 0 ? 0.78 : 0.68));

    const harpBars = [
      [38, 50, 57, 62, 65, 69, 65, 62],
      [43, 55, 59, 62, 67, 71, 67, 62],
      [48, 55, 60, 64, 67, 72, 67, 64],
      [43, 55, 59, 62, 38, 57, 62, 65]
    ];
    harpBars.forEach((notes, i) => {
      const b = i * 4;
      notes.forEach((p, step) => {
        const at = b + step * 0.5;
        const isRoot = step === 0 || (i === 3 && step === 4);
        const dur = Math.min(isRoot ? 2 : 0.75, 16 - at);
        add(harp, at, dur, p, isRoot ? 0.74 : 0.56);
      });
    });

    addPopDrums(drums, 4, { rim: true });

    return { title: 'Doryen dans', bpm: 116, meter: 4, bars: 4, tracks: [flute, viola, harp, drums] };
  }

  // 10. Kale kapısı (Screen: epic orchestra Dm-C-Bb-A, 118 BPM, 4/4)
  function buildKaleKapisi() {
    const horn = makeTrack('horn', 0.66, -0.18);
    const trumpet = makeTrack('trumpet', 0.62, 0.22);
    const tuba = makeTrack('tuba', 0.80, -0.06);
    const violin = makeTrack('violin', 0.64, -0.34);
    const cello = makeTrack('cello', 0.72, 0.32);
    const drums = makeTrack('drums', 0.84, 0);

    const tubaLine = [
      [0, 38, 3.5], [3.5, 38, 0.5],
      [4, 36, 3.5], [7.5, 36, 0.5],
      [8, 34, 3.5], [11.5, 34, 0.5],
      [12, 33, 2], [14, 45, 2]
    ];
    for (const [at, p, dur] of tubaLine) add(tuba, at, dur, p, 0.84);

    const hornLine = [
      [0, 50, 1.5], [1.5, 57, 0.5], [2, 62, 2],
      [4, 60, 1.5], [5.5, 55, 0.5], [6, 60, 2],
      [8, 58, 1.5], [9.5, 62, 0.5], [10, 65, 2],
      [12, 64, 2], [14, 61, 1.5]
    ];
    hornLine.forEach(([at, p, dur], k) => add(horn, at, dur, p, k % 3 === 0 ? 0.84 : 0.74));

    const trumpetLine = [
      [0, 69, 1], [1, 69, 0.5], [1.5, 74, 1.5], [3, 72, 1],
      [4, 72, 1], [5, 72, 0.5], [5.5, 76, 1.5], [7, 74, 1],
      [8, 74, 1], [9, 77, 1], [10, 79, 1], [11, 77, 1],
      [12, 76, 1.5], [13.5, 74, 0.5], [14, 73, 1.5]
    ];
    trumpetLine.forEach(([at, p, dur], k) => add(trumpet, at, dur, p, k % 4 === 0 ? 0.86 : 0.76));

    const vOst = [
      [62, 69, 74, 69, 77, 69, 74, 69],
      [60, 67, 72, 67, 76, 67, 72, 67],
      [58, 65, 70, 65, 74, 65, 70, 65],
      [57, 64, 69, 64, 73, 64, 69, 64]
    ];
    const cOst = [
      [50, 45, 53, 45, 50, 45, 53, 45],
      [48, 43, 52, 43, 48, 43, 52, 43],
      [46, 41, 50, 41, 46, 41, 50, 41],
      [45, 40, 49, 40, 45, 40, 49, 40]
    ];
    for (let bar = 0; bar < 4; bar++) {
      const b = bar * 4;
      for (let step = 0; step < 8; step++) {
        add(violin, b + step * 0.5, 0.45, vOst[bar][step], step % 2 === 0 ? 0.70 : 0.54);
        add(cello, b + step * 0.5, 0.45, cOst[bar][step], step % 2 === 0 ? 0.76 : 0.60);
      }
      if (bar === 0 || bar === 2) add(drums, b, 0.75, 49, 0.78);
      for (const k of [0, 1.5, 2, 3]) add(drums, b + k, 0.5, 36, k === 0 ? 0.90 : 0.78);
      add(drums, b + 1, 0.4, 41, 0.74);
      add(drums, b + 2.5, 0.4, 38, 0.76);
      if (bar < 3) {
        add(drums, b + 3.5, 0.4, 38, 0.70);
      } else {
        add(drums, b + 3, 0.25, 45, 0.80);
        add(drums, b + 3.25, 0.25, 45, 0.74);
        add(drums, b + 3.5, 0.25, 38, 0.86);
        add(drums, b + 3.75, 0.25, 48, 0.88);
      }
    }

    return { title: 'Kale kapısı', bpm: 118, meter: 4, bars: 4, tracks: [horn, trumpet, tuba, violin, cello, drums] };
  }

  // 11. Yıldızlı gökyüzü (Screen: ambient film cue, 74 BPM, 4/4)
  function buildYildizliGokyuzu() {
    const piano = makeTrack('piano', 0.58, -0.14);
    const violin = makeTrack('violin', 0.64, -0.28);
    const viola = makeTrack('viola', 0.56, 0.14);
    const cello = makeTrack('cello', 0.66, 0.30);
    const harp = makeTrack('harp', 0.56, -0.34);

    const pianoChords = [
      [45, 52, 60, 64],
      [41, 48, 57, 64],
      [48, 55, 64, 71],
      [43, 50, 59, 64]
    ];
    pianoChords.forEach((ps, i) => {
      const b = i * 4;
      add(piano, b, 2, ps, 0.58);
      add(piano, b + 2, 2, ps.slice(0, 3), 0.48);
    });

    const harpArps = [
      [57, 64, 69, 72, 76, 72, 69, 64],
      [53, 60, 65, 69, 76, 69, 65, 60],
      [60, 67, 71, 76, 79, 76, 71, 67],
      [55, 62, 67, 71, 74, 71, 67, 62]
    ];
    harpArps.forEach((notes, i) => {
      const b = i * 4;
      notes.forEach((p, step) => {
        const at = b + step * 0.5;
        add(harp, at, Math.min(1, 16 - at), p, step === 0 || step === 4 ? 0.62 : 0.48);
      });
    });

    const vLine = [
      [0, 76, 2], [2, 74, 1], [3, 72, 1],
      [4, 76, 2.5], [6.5, 72, 1.5],
      [8, 79, 2], [10, 76, 1.5], [11.5, 74, 0.5],
      [12, 71, 3.5]
    ];
    vLine.forEach(([at, p, dur], k) => add(violin, at, dur, p, k % 2 === 0 ? 0.78 : 0.68));

    const vaLine = [
      [0, 60, 4], [4, 60, 2], [6, 57, 2], [8, 64, 2], [10, 62, 2], [12, 59, 4]
    ];
    for (const [at, p, dur] of vaLine) add(viola, at, dur, p, 0.62);

    const cLine = [[0, 45, 4], [4, 41, 4], [8, 48, 4], [12, 43, 4]];
    for (const [at, p, dur] of cLine) add(cello, at, dur, p, 0.74);

    return { title: 'Yıldızlı gökyüzü', bpm: 74, meter: 4, bars: 4, tracks: [piano, violin, viola, cello, harp] };
  }

  // 12. Piksel macera (Screen: playful game loop C-Bb-F-G, 136 BPM, 4/4)
  function buildPikselMacera() {
    const xylo = makeTrack('xylophone', 0.68, 0.16);
    const marimba = makeTrack('marimba', 0.60, -0.24);
    const bass = makeTrack('electricbass', 0.84, 0);
    const drums = makeTrack('drums', 0.78, 0);

    // Xylophone range is [65, 108]. Keep every pitch >= 65.
    const xyloLine = [
      [0, 72, 0.5], [0.5, 76, 0.5], [1, 79, 0.5], [1.5, 84, 1], [2.5, 79, 0.5], [3, 76, 0.5], [3.5, 72, 0.5],
      [4, 70, 0.5], [4.5, 74, 0.5], [5, 77, 0.5], [5.5, 82, 1], [6.5, 77, 0.5], [7, 74, 0.5], [7.5, 70, 0.5],
      [8, 69, 0.5], [8.5, 72, 0.5], [9, 77, 0.5], [9.5, 81, 1], [10.5, 77, 0.5], [11, 72, 0.5], [11.5, 69, 0.5],
      [12, 67, 0.5], [12.5, 71, 0.5], [13, 74, 0.5], [13.5, 79, 1], [14.5, 76, 0.5], [15, 74, 0.5], [15.5, 71, 0.5]
    ];
    xyloLine.forEach(([at, p, dur], k) => add(xylo, at, dur, p, k % 7 === 3 ? 0.86 : 0.74));

    const marBars = [
      [48, 55, [60, 64, 67]],
      [46, 53, [58, 62, 65]],
      [53, 48, [57, 60, 65]],
      [55, 50, [59, 62, 67]]
    ];
    marBars.forEach(([lo, hi, chord], i) => {
      const b = i * 4;
      add(marimba, b, 0.5, lo, 0.72);
      add(marimba, b + 0.5, 0.5, chord, 0.58);
      add(marimba, b + 1, 0.5, hi, 0.66);
      add(marimba, b + 1.5, 0.5, chord, 0.58);
      add(marimba, b + 2, 0.5, lo, 0.72);
      add(marimba, b + 2.5, 0.5, chord, 0.58);
      add(marimba, b + 3, 0.5, hi, 0.66);
      add(marimba, b + 3.5, 0.5, chord, 0.54);
    });

    const bassRoots = [36, 34, 41, 43];
    bassRoots.forEach((r, i) => {
      const b = i * 4;
      add(bass, b, 0.5, r, 0.88);
      add(bass, b + 0.5, 0.5, r + 12, 0.76);
      add(bass, b + 1, 0.5, r, 0.82);
      add(bass, b + 1.5, 0.5, r + 7, 0.74);
      add(bass, b + 2, 0.5, r, 0.86);
      add(bass, b + 2.5, 0.5, r + 12, 0.76);
      add(bass, b + 3, 0.5, r + 7, 0.74);
      add(bass, b + 3.5, 0.5, r + 12, 0.72);
    });

    addPopDrums(drums, 4, { cowbell: true });

    return { title: 'Piksel macera', bpm: 136, meter: 4, bars: 4, tracks: [xylo, marimba, bass, drums] };
  }

  const catalog = [
    {
      id: 'sabah-yuruyusu',
      category: 'pop',
      title: 'Sabah yürüyüşü',
      mood: 'Aydınlık ve enerjik',
      summary: 'I–V–vi–IV akorlarıyla piyanoda parlak ezgi, gitar ve canlı bas-davul.',
      bpm: 108,
      meter: 4,
      bars: 4,
      create: buildSabahYuruyusu
    },
    {
      id: 'yagmur-sonrasi',
      category: 'pop',
      title: 'Yağmur sonrası',
      mood: 'Sakin ve duygusal',
      summary: 'Klasik gitarın kırık arpejleri üstünde flüt ezgisi ve sıcak çello.',
      bpm: 92,
      meter: 4,
      bars: 4,
      create: buildYagmurSonrasi
    },
    {
      id: 'sahil-aksami',
      category: 'pop',
      title: 'Sahil akşamı',
      mood: 'Ilık ve neşeli',
      summary: 'Ukulele ritmi, marimba ezgisi ve hafif baslarla yaz akşamı havası.',
      bpm: 104,
      meter: 4,
      bars: 4,
      create: buildSahilAksami
    },
    {
      id: 'gece-kahvesi',
      category: 'jazz',
      title: 'Gece kahvesi',
      mood: 'Yumuşak ve lo-fi',
      summary: 'Yedili akorlarla ii–V–I yürüyüşü, pizzicato kontrbas ve vibrafon.',
      bpm: 82,
      meter: 4,
      bars: 4,
      create: buildGeceKahvesi
    },
    {
      id: 'mavi-sokak',
      category: 'jazz',
      title: 'Mavi sokak',
      mood: 'Gece kulübü cazı',
      summary: 'Alto saksofon teması, piyano eşliği ve yürüyen pizzicato kontrbas.',
      bpm: 96,
      meter: 4,
      bars: 4,
      create: buildMaviSokak
    },
    {
      id: 'yagmurlu-pencere',
      category: 'jazz',
      title: 'Yağmurlu pencere',
      mood: 'Akıcı ve zarif',
      summary: 'Üç dörtlük caz valsinde vibrafon ezgisi, piyano akorları ve kontrbas.',
      bpm: 112,
      meter: 3,
      bars: 4,
      create: buildYagmurluPencere
    },
    {
      id: 'ege-ruzgari',
      category: 'modal',
      title: 'Ege rüzgârı',
      mood: 'Akdeniz esintili',
      summary: 'Re Hicaz dizisinde keman ezgisi, gitar dokusu, çello demi ve ritim.',
      bpm: 100,
      meter: 4,
      bars: 4,
      create: buildEgeRuzgari
    },
    {
      id: 'bozkir-yolu',
      category: 'modal',
      title: 'Bozkır yolu',
      mood: 'Aksak ve coşkulu',
      summary: '2+2+3 aksak 7/4 ölçüde blok flüt ezgisi, akordeon ve yürük davul.',
      bpm: 132,
      meter: 7,
      bars: 4,
      create: buildBozkirYolu
    },
    {
      id: 'doryen-dans',
      category: 'modal',
      title: 'Doryen dans',
      mood: 'Masalsı ve kıvrak',
      summary: 'Re Doryen modunda kıvrak flüt oyunu, arp arpejleri ve viyola.',
      bpm: 116,
      meter: 4,
      bars: 4,
      create: buildDoryenDans
    },
    {
      id: 'kale-kapisi',
      category: 'screen',
      title: 'Kale kapısı',
      mood: 'Görkemli ve destansı',
      summary: 'Bakır nefesli fanfarı, yaylı ostinatosu ve davul darbeleriyle açılış.',
      bpm: 118,
      meter: 4,
      bars: 4,
      create: buildKaleKapisi
    },
    {
      id: 'yildizli-gokyuzu',
      category: 'screen',
      title: 'Yıldızlı gökyüzü',
      mood: 'Huzurlu ve sinematik',
      summary: 'Piyanoda açık beşliler, arp parıltıları ve yaylıların uzun ezgisi.',
      bpm: 74,
      meter: 4,
      bars: 4,
      create: buildYildizliGokyuzu
    },
    {
      id: 'piksel-macera',
      category: 'screen',
      title: 'Piksel macera',
      mood: 'Oyuncu ve kıpır kıpır',
      summary: 'Ksilofonun neşeli oyun teması, marimba akorları ve enerjik bas-davul.',
      bpm: 136,
      meter: 4,
      bars: 4,
      create: buildPikselMacera
    }
  ];

  const list = catalog.map(({ id, category, title, mood, summary, bpm, meter, bars }) => ({
    id, category, title, mood, summary, bpm, meter, bars
  }));

  const byId = new Map(catalog.map(entry => [entry.id, entry]));

  function build(id) {
    const entry = byId.get(id);
    if (!entry) throw new Error('Şablon bulunamadı: ' + id);
    return clone(Score.validate(entry.create(), Sound.instruments));
  }

  function preview(id) {
    const full = build(id);
    const end = 2 * full.meter;
    const tracks = full.tracks.map(t => ({
      ...t,
      notes: t.notes
        .filter(n => n.at < end)
        .map(n => ({ ...n, duration: snap(Math.min(n.duration, end - n.at)) }))
        .filter(n => n.duration >= 1 / PPQ)
    }));
    return clone(Score.validate({ ...full, bars: 2, tracks }, Sound.instruments));
  }

  const progressions = [
    {
      id: 'pop',
      name: 'Pop (I–V–vi–IV)',
      mood: 'Parlak ve tanıdık',
      detail: 'Do – Sol – La m – Fa · Pop ve akustik şarkıların sevilen dörtlüsü.',
      chords: [
        { label: 'Do', bass: 48, notes: [60, 64, 67] },
        { label: 'Sol', bass: 43, notes: [55, 59, 62] },
        { label: 'La m', bass: 45, notes: [57, 60, 64] },
        { label: 'Fa', bass: 41, notes: [53, 57, 60] }
      ]
    },
    {
      id: 'duygusal',
      name: 'Duygusal (vi–IV–I–V)',
      mood: 'Sıcak ve içten',
      detail: 'La m – Fa – Do – Sol · Minörle başlayıp umutlu bir kadansa açılır.',
      chords: [
        { label: 'La m', bass: 45, notes: [57, 60, 64] },
        { label: 'Fa', bass: 41, notes: [53, 57, 60] },
        { label: 'Do', bass: 48, notes: [60, 64, 67] },
        { label: 'Sol', bass: 43, notes: [55, 59, 62] }
      ]
    },
    {
      id: 'caz',
      name: 'Caz (ii–V–I–vi)',
      mood: 'Yumuşak ve renkli',
      detail: 'Re m7 – Sol7 – Do maj7 – La m7 · Yedili akorlarla klasik caz yürüyüşü.',
      chords: [
        { label: 'Re m7', bass: 50, notes: [62, 65, 69, 72] },
        { label: 'Sol7', bass: 43, notes: [59, 62, 65, 67] },
        { label: 'Do maj7', bass: 48, notes: [60, 64, 67, 71] },
        { label: 'La m7', bass: 45, notes: [57, 60, 64, 67] }
      ]
    },
    {
      id: 'hicaz',
      name: 'Hicaz (Re–Mi♭–Fa♯°–Re)',
      mood: 'Anadolu ve Akdeniz',
      detail: 'Re – Mi♭ – Fa♯° – Re · Hicaz dizisinin karakteristik yarım ses geçişi.',
      chords: [
        { label: 'Re', bass: 50, notes: [62, 66, 69] },
        { label: 'Mi♭', bass: 51, notes: [63, 67, 70] },
        { label: 'Fa♯°', bass: 54, notes: [66, 69, 72] },
        { label: 'Re', bass: 50, notes: [62, 66, 69] }
      ]
    },
    {
      id: 'sinema',
      name: 'Sinema (i–♭VI–♭III–♭VII)',
      mood: 'Geniş ve sinematik',
      detail: 'Re m – Si♭ – Fa – Do · Film müziklerinde sık duyulan görkemli dizi.',
      chords: [
        { label: 'Re m', bass: 50, notes: [62, 65, 69] },
        { label: 'Si♭', bass: 46, notes: [58, 62, 65] },
        { label: 'Fa', bass: 41, notes: [53, 57, 60] },
        { label: 'Do', bass: 48, notes: [60, 64, 67] }
      ]
    },
    {
      id: 'vals',
      name: 'Vals (I–IV–V–I)',
      mood: 'Klasik ve dengeli',
      detail: 'Do – Fa – Sol – Do · Üçlü ve dörtlü ölçüde klasik armoni temeli.',
      chords: [
        { label: 'Do', bass: 48, notes: [60, 64, 67] },
        { label: 'Fa', bass: 41, notes: [53, 57, 60] },
        { label: 'Sol', bass: 43, notes: [55, 59, 62] },
        { label: 'Do', bass: 48, notes: [60, 64, 67] }
      ]
    },
    {
      id: 'pentatonik',
      name: 'Pentatonik (I–ii–IV–V)',
      mood: 'Açık ve folklorik',
      detail: 'Do – Re m – Fa – Sol · Halk ezgilerine ve doğaçlamaya yatkın yürüyüş.',
      chords: [
        { label: 'Do', bass: 48, notes: [60, 64, 67] },
        { label: 'Re m', bass: 50, notes: [62, 65, 69] },
        { label: 'Fa', bass: 41, notes: [53, 57, 60] },
        { label: 'Sol', bass: 43, notes: [55, 59, 62] }
      ]
    },
    {
      id: 'destansi',
      name: 'Destansı (i–♭VII–♭VI–V)',
      mood: 'Dramatik ve güçlü',
      detail: 'La m – Sol – Fa – Mi · Endülüs kadansı; gerilimi adım adım artırır.',
      chords: [
        { label: 'La m', bass: 45, notes: [57, 60, 64] },
        { label: 'Sol', bass: 43, notes: [55, 59, 62] },
        { label: 'Fa', bass: 41, notes: [53, 57, 60] },
        { label: 'Mi', bass: 40, notes: [52, 56, 59] }
      ]
    }
  ];

  function applyProgression(project, trackIndex, startBar, progId, style = 'chord') {
    const next = Score.validate(project, Sound.instruments);
    if (!Number.isInteger(trackIndex) || trackIndex < 0 || trackIndex >= next.tracks.length) {
      throw new Error('Geçerli bir parti seç.');
    }
    const track = next.tracks[trackIndex];
    if (track.instrument === 'drums') {
      throw new Error('Davul partisine akor yürüyüşü yazılamaz. Perdeli bir çalgı seç.');
    }
    const inst = Sound.instruments.find(i => i.id === track.instrument);
    if (!inst) throw new Error('Çalgı bulunamadı.');
    if (!Number.isInteger(startBar) || startBar < 0) {
      throw new Error('Geçerli bir başlangıç ölçüsü seç.');
    }
    if (startBar + 4 > 128) {
      throw new Error('Akor yürüyüşü 128 ölçü sınırını aşar.');
    }
    const prog = progressions.find(p => p.id === progId);
    if (!prog) throw new Error('Geçerli bir akor yürüyüşü seç.');
    if (style !== 'chord' && style !== 'arp') {
      throw new Error('Akor yazım biçimi geçersiz.');
    }

    next.bars = Math.max(next.bars, startBar + 4);
    const rangeStart = ticks(startBar * next.meter);
    const rangeEnd = ticks((startBar + 4) * next.meter);
    track.notes = track.notes.filter(n => {
      const t = ticks(n.at);
      return t < rangeStart || t >= rangeEnd;
    });

    prog.chords.forEach((chord, barOffset) => {
      const barAt = (startBar + barOffset) * next.meter;
      const pitches = [...new Set(chord.notes.map(p => fitOctave(p, inst.low, inst.high)))].sort((a, b) => a - b);
      if (style === 'chord') {
        const at = snap(barAt);
        const dur = snap(next.meter);
        for (const pitch of pitches) {
          track.notes.push({ at, duration: dur, pitch, velocity: 0.72 });
        }
      } else {
        const seq = pitches.length >= 4
          ? [pitches[0], pitches[1], pitches[2], pitches[3], pitches[2], pitches[1]]
          : pitches[0] + 12 <= inst.high
            ? [pitches[0], pitches[1], pitches[2], pitches[0] + 12, pitches[2], pitches[1]]
            : pitches.length === 3
              ? [pitches[0], pitches[1], pitches[2], pitches[1]]
              : pitches;
        const steps = next.meter * 2;
        for (let step = 0; step < steps; step++) {
          const at = snap(barAt + step * 0.5);
          const dur = snap(0.5);
          const pitch = seq[step % seq.length];
          const velocity = step === 0 ? 0.78 : step % 2 === 0 ? 0.68 : 0.60;
          track.notes.push({ at, duration: dur, pitch, velocity });
        }
      }
    });

    track.notes.sort((a, b) => a.at - b.at || a.pitch - b.pitch);
    return Score.validate(next, Sound.instruments);
  }

  const scales = [
    { id: 'off', name: 'Kapalı (tüm tuşlar)', notes: null, tip: 'Tüm tuşlar serbestçe çalınır.' },
    { id: 'major', name: 'Do Majör', notes: [0, 2, 4, 5, 7, 9, 11], tip: 'Piyanonun yalnız beyaz tuşları.' },
    { id: 'minor', name: 'La Minör', notes: [9, 11, 0, 2, 4, 5, 7], tip: 'Doğal minör dizisi.' },
    { id: 'pentatonic', name: 'Pentatonik (Do)', notes: [0, 2, 4, 7, 9], tip: 'Beş uyumlu ses; doğaçlaması kolay.' },
    { id: 'dorian', name: 'Doryen (Re)', notes: [2, 4, 5, 7, 9, 11, 0], tip: 'Halk ve caz müziğinde sık duyulan mod.' },
    { id: 'hicaz', name: 'Hicaz rengi (Re)', notes: [2, 3, 6, 7, 9, 10, 0], tip: 'İkiliyle üçlü arasındaki karakteristik aralık.' },
    { id: 'blues', name: 'Blues (La)', notes: [9, 0, 2, 3, 4, 7], tip: 'Beşli geçişiyle sıcak blues rengi.' }
  ];

  function inScale(scaleId, pitch) {
    if (!scaleId || scaleId === 'off') return true;
    const scale = scales.find(s => s.id === scaleId);
    if (!scale || !scale.notes) return true;
    if (!Number.isInteger(pitch)) return false;
    return scale.notes.includes(((pitch % 12) + 12) % 12);
  }

  globalThis.SandboxTemplates = {
    categories,
    list,
    build,
    preview,
    progressions,
    applyProgression,
    scales,
    inScale
  };
})();
