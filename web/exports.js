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

  async function mp3(project) {
    const Encoder = await loadEncoder();
    const wav = await Sound.wav(project);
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
    blocks.push(encoder.flush());
    return new Blob(blocks,{type:'audio/mpeg'});
  }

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
    const start = bar * meter;
    const stop = start + meter;
    const chords = new Map();
    for (const {at,duration,pitch} of notes) {
      const end = at + duration;
      if (at >= stop || end <= start) continue;
      const key = at + '/' + duration;
      if (!chords.has(key)) chords.set(key, {
        at:Math.max(start,at)-start, end:Math.min(end,stop)-start,
        from:at<start, to:end>stop, ps:[]
      });
      chords.get(key).ps.push(pitch);
    }
    const lanes = [];
    const ordered = [...chords.values()].sort((a,b)=>a.at-b.at || b.end-a.end);
    for (const event of ordered) {
      event.ps.sort((a,b)=>a-b);
      let lane = lanes.find(list => list.at(-1).end<=event.at);
      if (!lane) lanes.push(lane=[]);
      lane.push(event);
    }
    return lanes;
  }

  function fillVoice(lane, meter) {
    const events=[];
    function append(at, end, ps=[], from=false, to=false) {
      // Split nonstandard lengths. Arrows identify each continuation.
      while (end>at) {
        const d = [4,2,1,0.5,0.25].find(n=>n<=end-at && (ps.length || n!==4));
        if (!d) throw new Error('Notaları çeyrek vuruş aralıklarıyla düzenle.');
        events.push({at,ps,d,from,to:to || (ps.length>0 && at+d<end)});
        at+=d;
        from=ps.length>0;
      }
    }
    let at=0;
    for (const note of lane) {
      append(at,note.at);
      append(note.at,note.end,note.ps,note.from,note.to);
      at=note.end;
    }
    append(at,meter);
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
        const lanes=splitBar(part.notes.filter(n=>n.velocity>0),bar,score.meter);
        if (!lanes.length) {
          put(paper,'p',name+' · Tam ölçü sus');
          continue;
        }
        lanes.forEach((lane,index)=>{
          const events=fillVoice(lane,score.meter);
          const voice=lanes.length>1?' · '+(index+1)+'. ses':'';
          for (let i=0;i<events.length;i+=8) {
            const group=events.slice(i,i+8);
            const block=put(paper,'figure');
            put(block,'h2',name+voice+(i?' · devam':''));
            if (!drums) {
              // Notation.staff sees only validated numeric pitches and durations.
              const staff=put(block,'div');
              staff.innerHTML=Notation.staff(group);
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

  globalThis.Exports={mp3,print};
})();
