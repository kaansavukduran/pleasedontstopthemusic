// All encoder assets are local, including the replaceable LAME library.
// See exports/NOTICE.md for the source archive, attribution and licence.
(() => {
  'use strict';
  let loading;
  const libraryUrl = typeof document === 'undefined' ? '' :
    new URL('exports/lamejs.js', document.currentScript?.src || document.baseURI).href;

  async function loadEncoder() {
    if (globalThis.lamejs?.Mp3Encoder) return globalThis.lamejs.Mp3Encoder;
    if (!loading) {
      loading = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = libraryUrl;
        script.onload = () => resolve(globalThis.lamejs.Mp3Encoder);
        script.onerror = () => {
          script.remove();
          loading = undefined;
          reject(new Error('Yerel MP3 kodlayıcısı yüklenemedi. WAV biçimini deneyebilirsin.'));
        };
        document.head.append(script);
      });
    }
    return loading;
  }

  async function mp3(project, {signal, onProgress} = {}) {
    const abort = () => {
      if (signal?.aborted) {
        throw typeof DOMException !== 'undefined'
          ? new DOMException('İndirme iptal edildi.', 'AbortError')
          : Object.assign(new Error('İndirme iptal edildi.'), {name: 'AbortError'});
      }
    };
    abort();
    const Encoder = await loadEncoder();
    abort();
    const wav = await Sound.wav(project, {signal});
    abort();
    // Sound.wav always returns a 44-byte header followed by stereo PCM16.
    const header = new DataView(await wav.slice(0, 44).arrayBuffer());
    if (header.byteLength !== 44 || header.getUint16(20,true) !== 1 ||
        header.getUint16(22,true) !== 2 || header.getUint16(34,true) !== 16) {
      throw new Error('MP3 için iki kanallı, 16 bit PCM ses gerekli.');
    }
    const encoder = new Encoder(2, header.getUint32(24,true), 192);
    // Keep the working set small, particularly on phones with long projects.
    const frames = 1152 * 16;
    const left = new Int16Array(frames);
    const right = new Int16Array(frames);
    const blocks = [];
    let lastYield = Date.now();
    for (let start=44; start<wav.size; start+=frames*4) {
      abort();
      onProgress?.(Math.min(start, wav.size), wav.size);
      abort();
      const pcm = new DataView(await wav.slice(start,start+frames*4).arrayBuffer());
      const count = pcm.byteLength/4;
      for (let i=0; i<count; i++) {
        left[i] = pcm.getInt16(i*4,true);
        right[i] = pcm.getInt16(i*4+2,true);
      }
      const bytes = encoder.encodeBuffer(left.subarray(0,count),right.subarray(0,count));
      if (bytes.length) blocks.push(bytes);
      if (Date.now()-lastYield>24) {
        await new Promise(done=>setTimeout(done,0));
        lastYield=Date.now();
      }
    }
    abort();
    onProgress?.(wav.size, wav.size);
    abort();
    blocks.push(encoder.flush());
    return new Blob(blocks,{type:'audio/mpeg'});
  }

  const PPQ = 480;
  const ticks = b => Math.round(b * PPQ);

  const printStyle = `
    #pdm-paper { display:none }
    @media print {
      @page { margin:14mm }
      html, body {
        display:block !important; height:auto !important; width:auto !important;
        min-height:0 !important; max-height:none !important; overflow:visible !important;
        padding:0 !important; margin:0 !important; color-scheme:light;
        background:white !important; color:#17191b !important;
      }
      body > :not(#pdm-paper) { display:none !important }
      #pdm-paper { display:block; font:10pt/1.45 Noto, sans-serif; overflow-wrap:anywhere }
      #pdm-paper h1 { font-size:19pt; line-height:1.2; margin:0 0 3mm; break-after:avoid }
      #pdm-paper h2 { font-size:11pt; margin:0; color:#252525; break-after:avoid }
      #pdm-paper p { font-size:10pt; margin:0 0 2mm }
      #pdm-paper figure { margin:4mm 0; padding-top:2mm; border-top:1px solid #aaa; break-inside:avoid }
      #pdm-paper svg.staff { display:block; width:100%; max-height:48mm; height:auto; color:#111 }
      #pdm-paper figcaption { font-size:9pt; color:#3b3b3b; margin-top:1mm }
    }`;

  function put(parent, tag, text) {
    const elem = document.createElement(tag);
    if (text !== undefined) elem.textContent = text;
    parent.append(elem);
    return elem;
  }

  // Group simultaneous notes of equal length. Independent note durations
  // occupy separate voices so sustained tones do not hide the next attack.
  function splitBar(notes, bar, meter) {
    const start = Math.round(bar * meter * PPQ);
    const stop = Math.round((bar + 1) * meter * PPQ);
    const chords = new Map();
    for (const {at, duration, pitch} of notes) {
      const nAt = ticks(at);
      const nEnd = ticks(at + duration);
      if (nAt >= stop || nEnd <= start) continue;
      const atTick = Math.max(start, nAt) - start;
      const endTick = Math.min(nEnd, stop) - start;
      if (endTick <= atTick) continue;
      const from = nAt < start;
      const to = nEnd > stop;
      const key = atTick + '/' + endTick + '/' + Number(from) + '/' + Number(to);
      if (!chords.has(key)) chords.set(key, {
        atTick, endTick, from, to, ps: []
      });
      chords.get(key).ps.push(pitch);
    }
    const lanes = [];
    const ordered = [...chords.values()].sort((a, b) => a.atTick - b.atTick || b.endTick - a.endTick);
    for (const event of ordered) {
      event.ps.sort((a, b) => a - b);
      let lane = lanes.find(list => list.at(-1).endTick <= event.atTick);
      if (!lane) lanes.push(lane = []);
      lane.push(event);
    }
    return lanes.map(lane => lane.map(({atTick, endTick, from, to, ps}) => ({
      at: atTick / PPQ, end: endTick / PPQ, from, to, ps
    })));
  }

  function fillVoice(lane, meter) {
    const stop = Math.round(meter * PPQ);
    const events = [];
    const standard = [1920, 1440, 960, 720, 480, 360, 240, 180, 120, 60];
    const triplet = [1440, 960, 720, 480, 320, 160, 80];
    function append(at, end, ps = [], from = false, to = false) {
      // Split nonstandard lengths. Arrows identify each continuation.
      while (end > at) {
        const rem = end - at;
        const allowWhole = ps.length > 0 || (at === 0 && end === stop && stop === 1920);
        const list = (rem % 80 === 0 && rem % 60 !== 0) ? triplet : standard;
        const step = list.find(n => n <= rem && (n !== 1920 || allowWhole)) ?? rem;
        events.push({at: at / PPQ, ps, d: step / PPQ, from, to: to || (ps.length > 0 && at + step < end)});
        at += step;
        from = ps.length > 0;
      }
    }
    let at = 0;
    for (const note of lane) {
      const nAt = Math.max(at, ticks(note.at));
      const nEnd = Math.min(stop, ticks(note.end));
      if (nAt > at) append(at, nAt);
      if (nEnd > nAt) append(nAt, nEnd, note.ps, note.from, note.to);
      at = Math.max(at, nEnd);
    }
    append(at, stop);
    return events;
  }

  function describe(event, drums) {
    const notes = event.ps.map(n=>drums?'MIDI '+n:Notation.name(n,true)).join('+') || 'Sus';
    const duration = event.d.toLocaleString('tr',{maximumFractionDigits:5});
    return (event.from?'← ':'') + notes + ' (' + duration + ')' + (event.to?' →':'');
  }

  function print(project) {
    const score = Score.validate(project,Sound.instruments);
    const solo = score.tracks.some(t=>t.solo);
    const parts = score.tracks.filter(t=>!t.mute && (!solo||t.solo) && t.volume>0);
    if (!parts.length) throw new Error('Yazdırmak için en az bir partinin sesini aç.');
    const barData = parts.map(part => {
      const sounding = part.notes.filter(n => n.velocity > 0);
      const allPartEvents = [];
      const bars = [];
      for (let bar = 0; bar < score.bars; bar++) {
        const lanes = splitBar(sounding, bar, score.meter).map(lane => {
          const events = fillVoice(lane, score.meter);
          allPartEvents.push(...events);
          return events;
        });
        bars.push(lanes);
      }
      return {bars, allPartEvents};
    });
    document.getElementById('pdm-paper')?.remove();
    const paper=document.createElement('article');
    paper.id='pdm-paper';
    put(paper,'style',printStyle);
    put(paper,'h1',score.title || 'İsimsiz beste');
    put(paper,'p',score.meter + '/4  ·  ' + score.bpm + ' BPM  ·  ' + score.bars +
      ' ölçü  ·  ' + parts.length + ' parti  ·  Duyulan sesler');
    put(paper,'p','Parantezdeki sayılar vuruş süresidir. Okları izleyerek bağlı sesleri yeniden çalmadan uzat.');
    for (let bar=0;bar<score.bars;bar++) {
      for (const [partIndex,part] of parts.entries()) {
        const instrument=Sound.instruments.find(i=>i.id===part.instrument);
        const drums=instrument.id==='drums';
        const name = (bar+1)+'. ölçü · '+(partIndex+1)+'. parti · '+instrument.name;
        const {bars, allPartEvents} = barData[partIndex];
        const lanes=bars[bar];
        if (!lanes.length) {
          put(paper,'p',name+' · Tam ölçü sus');
          continue;
        }
        lanes.forEach((events,index)=>{
          const voice=lanes.length>1?' · '+(index+1)+'. ses':'';
          for (let i=0;i<events.length;i+=8) {
            const group=events.slice(i,i+8);
            const block=put(paper,'figure');
            put(block,'h2',name+voice+(i?' · devam':''));
            if (!drums) {
              // Notation.staff sees only validated numeric pitches and durations.
              const staff=put(block,'div');
              staff.innerHTML=Notation.staff(group,-1,644,false,allPartEvents);
            }
            put(block,'figcaption',group.map(item=>describe(item,drums)).join('   /   '));
          }
        });
      }
    }
    const clean = () => paper.remove();
    window.addEventListener('afterprint',clean,{once:true});
    document.body.append(paper);
    try { window.print(); }
    catch (e) { clean(); throw e; }
  }

  globalThis.Exports={mp3,print,splitBar,fillVoice};
})();
