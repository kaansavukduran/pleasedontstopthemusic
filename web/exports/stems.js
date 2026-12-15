// One aligned WAV per musician. ZIP method 0 (store) lets us reuse the WAV
// Blobs directly, without keeping a second full copy in JavaScript memory.
;(() => {
  'use strict';
  const MAX_BYTES = 256 * 1024 * 1024; // Stay within a mobile Blob budget and ZIP32.
  const encoder = new TextEncoder();
  const localSize = 30, centralSize = 46, endSize = 22;

  function layout(p) {
    const files = [];
    const seconds = beats => (beats*60/p.bpm).toLocaleString('tr', {maximumFractionDigits:3})+' sn';
    // Same PCM16 stereo frame rounding as Sound.wav, also for fractional tempos.
    const frames = Math.round(p.bars*p.meter*480*44100*60/(p.bpm*480));
    const width = Math.max(2,String(p.tracks.length).length);
    const lines = [
      p.title.replace(/[\x00-\x1f]/g,' '),
      String(p.bpm).replace('.',',')+' vuruş/dakika · '+p.meter+'/4 · '+p.bars+' ölçü',
      'Her dosya '+seconds(p.bars*p.meter)+' · Stereo WAV · 44.100 Hz · 16 bit',
      'Her dosyayı ayrı bir kanala koy. Hepsini sıfırdan başlat ve baştaki sessizliği koru.',
      'Ses düzeyi ve sağ-sol dengesi kayıtta var. Solo ve susturma seçimleri uygulanmadı.',
      ''
    ];
    p.tracks.forEach((part,index) => {
      if (!part.volume) return;
      let first = Infinity;
      for (const n of part.notes) if (n.velocity>0) first = Math.min(first,n.at);
      if (!Number.isFinite(first)) return;
      const name = Sound.instruments.find(i => i.id===part.instrument).name;
      const filename = String(index+1).padStart(width,'0')+' - '+name+'.wav';
      files.push({index,filename,name:encoder.encode(filename),size:44+frames*4});
      lines.push(filename+' · İlk nota '+seconds(first));
    });
    if (!files.length) throw Error('En az bir çalgıya nota ekle ve ses düzeyini yükselt.');
    const info = new Blob([lines.join('\r\n')+'\r\n']);
    const manifest = {name:encoder.encode('Bilgi.txt'),size:info.size};
    const bytes = [...files,manifest].reduce((sum,f) =>
      sum + localSize + centralSize + 2*f.name.length + f.size, endSize);
    if (bytes>MAX_BYTES) {
      throw Error('ZIP dosyası 256 MiB sınırını aşıyor. Tek çalgı · WAV ile partileri ayrı ayrı indir.');
    }
    return {files,manifest,info,bytes};
  }

  function plan(project) {
    const {files,bytes} = layout(Score.validate(project,Sound.instruments));
    return {tracks:files.map(f=>f.index),bytes};
  }

  function check(signal) {
    if (signal?.aborted) throw new DOMException('İndirme iptal edildi.','AbortError');
  }

  const table = Uint32Array.from({length:256},(_,n) => {
    for (let bit=0;bit<8;bit++) n = (n>>>1) ^ ((n&1) ? 0xedb88320 : 0);
    return n;
  });
  async function checksum(blob,signal) {
    let crc = 0xffffffff;
    const step = 512*1024;
    for (let start=0;start<blob.size;start+=step) {
      check(signal);
      const chunk = new Uint8Array(await blob.slice(start,start+step).arrayBuffer());
      for (let i=0;i<chunk.length;i++) crc = table[(crc^chunk[i])&255] ^ (crc>>>8);
    }
    return (crc^0xffffffff)>>>0;
  }

  // A directory record repeats most of its local header after a two-byte
  // "made by" field. Offsets and both name lengths count UTF-8 bytes.
  function header(file,crc,offset) {
    const central = offset!==undefined;
    const v = new DataView(new ArrayBuffer(central ? centralSize : localSize));
    v.setUint32(0,central ? 0x02014b50 : 0x04034b50,true);
    if (central) {
      v.setUint16(4,20,true);
      v.setUint32(42,offset,true);
    }
    const base = central ? 6 : 4;
    v.setUint16(base,20,true);
    v.setUint16(base+2,0x0800,true); // UTF-8
    v.setUint16(base+8,0x21,true); // 1980-01-01 (earliest valid DOS date)
    v.setUint32(base+10,crc,true);
    v.setUint32(base+14,file.size,true);
    v.setUint32(base+18,file.size,true);
    v.setUint16(base+22,file.name.length,true);
    return v.buffer;
  }

  function end(count,size,offset) {
    const v = new DataView(new ArrayBuffer(endSize));
    v.setUint32(0,0x06054b50,true);
    v.setUint16(8,count,true);
    v.setUint16(10,count,true);
    v.setUint32(12,size,true);
    v.setUint32(16,offset,true);
    return v.buffer;
  }

  async function render(project,{onProgress,signal}={}) {
    check(signal);
    const p = Score.validate(project,Sound.instruments);
    const {files,manifest,info} = layout(p);
    const entries = [], directory = [];
    let offset = 0, size = 0;
    async function add(file,blob) {
      check(signal);
      if (blob.size!==file.size) throw Error('Ses dosyasının süresi besteyle eşleşmedi.');
      const crc = await checksum(blob,signal);
      entries.push(header(file,crc),file.name,blob);
      directory.push(header(file,crc,offset),file.name);
      offset += localSize + file.name.length + blob.size;
      size += centralSize + file.name.length;
    }
    for (const [i,file] of files.entries()) {
      check(signal);
      onProgress?.(i,files.length,file.filename);
      check(signal);
      const wav = await Sound.wav(LabScore.isolate(p,file.index),{signal});
      await add(file,wav);
    }
    await add(manifest,info);
    check(signal);
    const zip = new Blob([...entries,...directory,end(files.length+1,size,offset)],{type:'application/zip'});
    onProgress?.(files.length,files.length,files.at(-1).filename);
    check(signal);
    return zip;
  }

  globalThis.Stems = {plan,render};
})();
