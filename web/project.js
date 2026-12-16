/* Durations and positions are measured in beats. MIDI pitch 0 means a rest
   only in lesson shorthand. Projects represent rests as gaps between notes. */
(() => {
  'use strict';

  const MAX_TRACKS = 128;
  function track(instrument = 'piano') {
    return {instrument, volume:0.8, pan:0, mute:false, solo:false, notes:[]};
  }

  function create() {
    return {title:'İlk bestem', bpm:90, meter:4, bars:2, tracks:[track()]};
  }

  function add(part, at, duration, pitches, velocity = 0.8) {
    for (const pitch of [].concat(pitches)) {
      if (pitch !== 0) part.notes.push({at, duration, pitch, velocity});
    }
  }

  function fromLesson(lesson, instrument = 'piano') {
    const part = track(instrument);
    const {title='Ders örneği', bpm=90, meter=4} = lesson;
    let at = 0;
    for (const cell of lesson.notes) {
      const {n, d=1} = cell && typeof cell === 'object' && !Array.isArray(cell)
        ? cell : {n:cell};
      add(part, at, d, n);
      at += d;
    }
    return {title, bpm, meter, bars:Math.max(1, Math.ceil(at / meter)), tracks:[part]};
  }

  function validate(project, instruments) {
    const check = (b, message) => { if (!b) throw new Error(message); };
    const record = o => o !== null && typeof o === 'object' && !Array.isArray(o);
    const inRange = (v, min, max) => Number.isFinite(v) && v >= min && v <= max;
    const beat = v => Math.abs(v*480-Math.round(v*480))<1e-7;
    check(record(project) && typeof project.title === 'string', 'Beste adı eksik veya geçersiz.');
    const {title, bpm, meter, bars, tracks} = project;
    check(inRange(bpm, 40, 240), 'Tempo 40 ile 240 arasında olmalı.');
    check(Number.isInteger(meter) && inRange(meter, 2, 7), 'Bir ölçüde 2 ile 7 arasında vuruş olmalı.');
    check(Number.isInteger(bars) && inRange(bars, 1, 128), 'Ölçü sayısı 1 ile 128 arasında olmalı.');
    check(Array.isArray(tracks) && inRange(tracks.length, 1, MAX_TRACKS), '1 ile '+MAX_TRACKS+' arasında çalgı gerekli.');
    const ids = new Set(instruments.map(i => i.id));
    const end = meter * bars;
    // Select only supported properties. An out-of-range concert pitch can
    // still be valid MIDI, so flag it in analyze() instead of deleting it.
    const parts = Array.from(tracks, (part, i) => {
      const label = (i+1) + '. parti';
      check(record(part) && ids.has(part.instrument), label + ' için geçerli bir çalgı seç.');
      const {instrument, volume, pan, mute, solo, notes} = part;
      check(inRange(volume, 0, 1) && inRange(pan, -1, 1) &&
        typeof mute === 'boolean' && typeof solo === 'boolean', label + ' ses ayarları geçersiz.');
      check(Array.isArray(notes), label + ' için nota listesi eksik.');
      const events = Array.from(notes, (note, j) => {
        const msg = label + ', ' + (j+1) + '. nota';
        check(record(note), msg + ' geçersiz.');
        const {at, duration, pitch, velocity} = note;
        check(Number.isInteger(pitch) && inRange(pitch, 0, 127), msg + ' için MIDI numarası geçersiz.');
        check(inRange(velocity, 0, 1), msg + ' için şiddet 0 ile 1 arasında olmalı.');
        check(inRange(at, 0, end) && beat(at) && inRange(duration, 1/480, end - at + 1e-10) && beat(duration),
          msg + ' için zamanlama geçersiz. En küçük zaman adımı 1/480 vuruştur. Ölçü sınırlarını kontrol et.');
        return {at:Math.round(at*480)/480, duration:Math.round(duration*480)/480, pitch, velocity};
      });
      const clean = {instrument, volume, pan, mute, solo, notes:events};
      if (['violin','viola','cello','bass'].includes(instrument) && part.pizzicato===true) clean.pizzicato=true;
      if (instrument==='drums' && part.simpleRhythm===true) clean.simpleRhythm=true;
      if (part.seat !== undefined) {
        const seat = part.seat;
        check(record(seat) && inRange(seat.x,0,1) && inRange(seat.z,0,1), label + ' sahne konumu geçersiz.');
        clean.seat = {x:seat.x, z:seat.z};
      }
      return clean;
    });
    const clean = {title, bpm, meter, bars, tracks:parts};
    const source = project.study;
    if (record(source) && typeof source.id==='string' && /^[a-z0-9-]{1,60}$/.test(source.id) &&
        (source.version==='a' || source.version==='b')) clean.study={id:source.id,version:source.version};
    return clean;
  }

  const names = ['Do','Do♯','Re','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'];
  const pitchName = n => names[n%12] + (Math.floor(n/12)-1);
  const qualities = [
    ['majör', [0,4,7]], ['minör', [0,3,7]], ['eksilmiş', [0,3,6]],
    ['dominant yedili', [0,4,7,10]], ['majör yedili', [0,4,7,11]],
    ['minör yedili', [0,3,7,10]], ['yarı eksilmiş yedili', [0,3,6,10]],
    ['artmış', [0,4,8]], ['sus2', [0,2,7]], ['sus4', [0,5,7]],
    ['eksilmiş yedili', [0,3,6,9]]
  ];

  // Spell stacked thirds by letter as well as pitch class. Re majör needs
  // Fa♯, and the same piano key in La♭ dominant yedili is Sol♭.
  function chordSpelling(root, offsets) {
    const natural = [0,2,4,5,7,9,11];
    const first = natural.findIndex(n => names[root].startsWith(names[n]));
    const steps = offsets[1] === 2 ? [0,1,4] : offsets[1] === 5 ? [0,3,4] : [0,2,4,6];
    return offsets.map((d, i) => {
      const key = natural[(first + steps[i]) % 7];
      const shift = ((root + d - key + 18) % 12) - 6;
      return names[key] + (shift < 0 ? '♭' : '♯').repeat(Math.abs(shift));
    });
  }

  function identify(sounding) {
    if (!sounding.length) return;
    const sorted = [...sounding].sort((a, b) => a - b);
    const classes = new Set(sorted.map(p => p % 12));
    if (classes.size !== 3 && classes.size !== 4) return;
    for (const root of classes) {
      for (const [type, offsets] of qualities) {
        if (offsets.length !== classes.size || !offsets.every(d => classes.has((root + d) % 12))) continue;
        const bass = offsets.indexOf((sorted[0] - root + 12) % 12);
        const labels = chordSpelling(root, offsets);
        return {name:names[root] + ' ' + type, type, bass, labels};
      }
    }
  }

  // Apply starts and ends together, so a note finishing at a bar line
  // cannot become part of the next chord. Hold counts include unisons.
  function findChords(events, meter) {
    const found = new Map();
    const held = new Int32Array(128);
    for (const at of [...events.keys()].sort((a,b) => a-b)) {
      const pitches = [];
      const change = events.get(at);
      for (let p=0; p<128; p++) {
        held[p] += change[p];
        if (held[p] > 0) pitches.push(p);
      }
      const chord = identify(pitches);
      if (!chord) continue;
      const key = chord.name + '/' + chord.bass;
      if (found.has(key)) continue;
      const fraction = ['', ' + ¼', ' + ½', ' + ¾'][4*(at%1)] ?? (' + '+(at%1).toLocaleString('tr',{maximumFractionDigits:4}));
      const location = (Math.floor(at/meter)+1) + '. ölçü, ' +
        (Math.floor(at%meter)+1) + '. vuruş' + fraction;
      found.set(key, {...chord, location});
      if (found.size === 3) break;
    }
    return [...found.values()];
  }

  function rangeHint(instrument, note, meter, i) {
    const label = instrument.name || (i + 1) + '. çalgı';
    const bar = Math.floor(note.at / meter) + 1;
    const {low, high} = instrument;
    if (instrument.id === 'drums') {
      return bar + '. ölçüdeki ' + note.pitch + ' numaralı vuruş için ' + low + '–' + high + ' aralığından bir davul sesi seç.';
    }
    let pitch = note.pitch;
    while (pitch < low) pitch += 12;
    while (pitch > high) pitch -= 12;
    const tip = pitch >= low ? pitchName(pitch) + ' sesini dene.' : 'Başka bir çalgıya aktar.';
    return bar + '. ölçüde ' + pitchName(note.pitch) + ', ' + label + ' ses alanının dışında (' +
      pitchName(low) + '–' + pitchName(high) + '). ' + tip;
  }

  // Interval partitioning. Give each note to an available voice and
  // prefer a short melodic step. Releases exactly on the attack are free.
  function divide(part) {
    const lines = [];
    const events = [...part.notes].sort((a,b) => a.at-b.at || a.pitch-b.pitch);
    for (const note of events) {
      let closest, distance=Infinity;
      for (const line of lines) {
        const prev = line.at(-1);
        const step = Math.abs(prev.pitch-note.pitch);
        if (prev.at+prev.duration<=note.at+1e-10 && step<distance) {
          closest=line;
          distance=step;
        }
      }
      if (!closest) { closest=[]; lines.push(closest); }
      closest.push({...note});
    }
    return lines;
  }

  function analyze(project, instruments) {
    const hints = [];
    const events = new Map();
    const anySolo = project.tracks.some(p => p.solo);
    let melodic, hasRhythm = false;
    function change(at, pitch, direction) {
      if (!events.has(at)) events.set(at, new Int32Array(128));
      events.get(at)[pitch] += direction;
    }
    for (const [i, part] of project.tracks.entries()) {
      if (part.mute || part.volume === 0 || (anySolo && !part.solo)) continue;
      const info = instruments.find(inst => inst.id === part.instrument);
      let warned = false;
      const tones = [];
      for (const note of part.notes) {
        if (note.velocity === 0) continue;
        const {at, pitch, duration} = note;
        if (!warned && info && (pitch < info.low || pitch > info.high)) {
          hints.push(rangeHint(info, note, project.meter, i));
          warned = true;
        }
        if (part.instrument === 'drums') {
          hasRhythm = true;
          continue;
        }
        tones.push(note);
        change(Math.round(at * 480) / 480, pitch, 1);
        change(Math.round((at + duration)*480)/480, pitch, -1);
      }
      if (info?.family?.includes('üflemeli') && divide({notes:tones}).length>1) {
        hints.push((i+1)+'. parti · '+info.name+' genelde tek ses çalar. Dağıtmak için 3B Sahne → Akoru dağıt seç.');
      }
      if (!melodic && tones.length > 1) {
        tones.sort((a,b) => a.at - b.at || a.pitch - b.pitch);
        const a = tones[0], b = tones.find(n => n.at > a.at && a.pitch !== n.pitch);
        if (b) melodic = [a.pitch, b.pitch];
      }
    }

    const chords = findChords(events, project.meter);
    for (const {name, labels, bass, location} of chords) {
      const position = ['kök durumda','birinci çevrimde','ikinci çevrimde','üçüncü çevrimde'][bass];
      hints.push(location + ' · ' + name + ' (' + labels.join('–') + '). En pes ses ' +
        labels[bass] + '. Akor ' + position + '.');
    }
    const triad = chords.find(c => c.type==='majör' || c.type==='minör');
    if (triad) {
      const major = triad.type === 'majör';
      hints.push(triad.name + ' akorunda ' + triad.labels[1] + ' sesini yarım ses ' +
        (major ? 'indir' : 'yükselt') + '. Diğer sesleri koruyunca akor ' + (major ? 'minör' : 'majör') + ' olur.');
    } else if (melodic) {
      const [a,b] = melodic;
      hints.push(pitchName(a) + ' ile ' + pitchName(b) + ' arasında ' + Math.abs(b-a) +
        ' yarım ses var. Aynı uzaklığı başka bir başlangıç sesiyle dene.');
    } else if (!chords.length) {
      if (events.size) hints.push('Bir notanın altına bir oktav pesini ekle. İki sesi birlikte ve ayrı ayrı dinle.');
      else if (hasRhythm) hints.push('Vuruşlardan birini yarım vuruş geciktir. Ritmin nasıl değiştiğini dinle.');
      else hints.push('Duyulur bir nota yok. Ses ayarlarını kontrol et ya da ilk vuruşa bir nota ekle.');
    }
    return hints;
  }

  function waltz() {
    const piano = track();
    // Re minör. The left hand marks the first beat in the bass.
    const bars = [
      [50,[53,57],[65,69,74]], [46,[50,53],[72,70,65]],
      [43,[46,50],[67,70,74]], [45,[49,55],[73,69,64]],
      [50,[53,57],[65,69,74]], [43,[46,50],[77,76,74]],
      [45,[49,55],[73,71,69]]
    ];
    bars.forEach(([bass, chord, melody], i) => {
      add(piano, i*3, 1, bass, 0.68);
      for (const beat of [1,2]) add(piano, i*3+beat, 0.75, chord, 0.5);
      melody.forEach((n,j) => add(piano, i*3+j, 1, n, j===0?0.86:0.77));
    });
    add(piano, 21, 3, [50,57,65,74], 0.7);
    piano.notes.sort((a,b)=>a.at-b.at);
    return {title:'Pencere önü', bpm:104, meter:3, bars:8, tracks:[piano]};
  }

  function chamber() {
    const violin = track('violin'), flute = track('flute'), viola = track('viola');
    const cello = track('cello'), harp = track('harp');
    violin.pan = -0.3; flute.pan = 0.2; viola.pan = -0.1; cello.pan = 0.28; harp.pan = -0.4;
    // The opening motif passes from violin to flute, then the parts meet.
    const chords = [[48,64,67],[45,60,64],[41,60,65],[43,59,62],
      [48,64,67],[45,60,64],[43,59,65],[48,64,67]];
    const phrases = [[67,64,62,60],[64,67,69,72],[81,79,77,76],[74,76,77,74],
      [67,64,62,60],[64,69,72,76],[77,76,74,71]];
    chords.forEach(([low, mid, high], i) => {
      const at = 4*i;
      add(cello, at, 4, low, 0.58);
      add(viola, at, 4, mid, 0.48);
      if (i >= 2) [low,low+12,mid+12,high+12].forEach((n,j) => add(harp, at+j*0.5, 2, n, 0.46));
      if (i === 7) {
        add(violin, at, 4, 67, 0.65);
        add(flute, at, 4, 72, 0.65);
        return;
      }
      const lead = [2,3,6].includes(i) ? flute : violin;
      phrases[i].forEach((n,j) => add(lead, at+j, 1, n, j===0 ? 0.8 : 0.7));
      if (i===4 || i===5) add(flute, at, 4, high+12, 0.5);
      if (i===6) add(violin, at, 4, 62, 0.58);
    });
    return {title:'Kıyıda yankı', bpm:88, meter:4, bars:8, tracks:[violin,flute,viola,cello,harp]};
  }

  function groove() {
    const drums = track('drums'), bass = track('bass');
    const guitar = track('guitar'), xylo = track('xylophone');
    guitar.pan = -0.22; xylo.pan = 0.22;
    const bars = [
      [31,[55,58,62],[79,77,74,70]], [39,[55,58,63],[75,79,82,79]],
      [41,[53,57,60],[81,79,77,72]], [38,[53,57,62],[74,77,81,77]],
      [31,[55,58,62],[79,77,74,70]], [39,[55,58,63],[75,79,82,79]],
      [41,[53,57,60],[81,79,77,72]], [31,[55,58,62],[74,70,67,0]]
    ];
    bars.forEach(([root, chord, melody], i) => {
      const at = 4*i;
      for (let j=0;j<8;j++) {
        const beat = at+j/2;
        add(drums, beat, 0.25, 42, j%2 ? 0.4 : 0.6);
        if (j===0 || j===5) add(drums, beat, 0.5, 36, 0.92);
        if (j===2 || j===6) add(drums, beat, 0.5, 38, 0.74);
        if (j===1 || j===3 || j===7) add(guitar, beat, 0.5, chord, 0.54);
      }
      add(bass, at, 1.5, root, 0.84);
      add(bass, at+2.5, 1, root+7, 0.7);
      [0,1.5,2,3].forEach((beat,j) => add(xylo,at+beat,j===1 ? 0.5 : 1,melody[j],0.64));
    });
    return {title:'Gece vapuru', bpm:112, meter:4, bars:8, tracks:[drums,bass,guitar,xylo]};
  }

  function examples() {
    return [waltz(), chamber(), groove()];
  }

  globalThis.Score = {MAX_TRACKS,create, fromLesson, track, examples, validate, divide, identify, analyze};
})();
