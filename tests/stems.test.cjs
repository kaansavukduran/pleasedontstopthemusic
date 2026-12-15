'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {crc32} = require('node:zlib');
for (const file of ['project','audio','lab/score','exports/stems']) require('../web/'+file+'.js');

const note = (pitch,at=0) => ({pitch,at,duration:.5,velocity:.8});
const part = (instrument,pitch,at) => ({...Score.track(instrument),notes:[note(pitch,at)]});
const score = (...tracks) => ({...Score.create(),bpm:127.5,tracks});
const bytes = async blob => Buffer.from(await blob.arrayBuffer());

// Read the archive via its central directory, checking each referenced local
// record independently. The CRC implementation comes from Node, not the app.
async function unzip(blob) {
  assert.equal(blob.type,'application/zip');
  const data = await bytes(blob);
  const u16 = i => data.readUInt16LE(i);
  const u32 = i => data.readUInt32LE(i);
  const end = data.length-22;
  assert.equal(u32(end),0x06054b50);
  const count = u16(end+10), start = u32(end+16);
  assert.equal(u16(end+8),count);
  assert.equal(start+u32(end+12),end);
  const files = new Map();
  let pos = start, offset = 0;
  for (let i=0;i<count;i++) {
    assert.equal(u32(pos),0x02014b50);
    assert.equal(u32(pos+42),offset);
    assert.equal(u32(offset),0x04034b50);
    assert.equal(u16(pos+8),0x800);
    assert.equal(u16(pos+10),0);
    const size = u32(pos+24);
    assert.equal(u32(pos+20),size);
    assert.deepEqual(data.subarray(pos+6,pos+32),data.subarray(offset+4,offset+30));
    const length = u16(pos+28);
    const name = data.toString('utf8',pos+46,pos+46+length);
    assert.equal(data.toString('utf8',offset+30,offset+30+length),name);
    assert.ok(!files.has(name));
    const begin = offset+30+length+u16(offset+28);
    const content = data.subarray(begin,begin+size);
    assert.equal(crc32(content),u32(pos+16));
    files.set(name,content);
    pos += 46+length+u16(pos+30)+u16(pos+32);
    offset = begin+size;
  }
  assert.equal(pos,end);
  assert.equal(offset,start);
  return files;
}

test('Ayrı WAV kayıtları ZIP içinde de aynı anda başlar, pan ve sessizlik birebir korunur',async()=>{
  const project = score(
    {...part('cello',48,1),pan:-1,mute:true,pizzicato:true,volume:.35},
    Score.track('drums'),
    {...part('flute',72,4),pan:1,solo:true},
    part('cello',53,6),
    {...part('piano',64),volume:0},
    {...Score.track('viola'),notes:[{...note(55),velocity:0}]}
  );
  project.title = 'Çeşme / ../örnek';
  const before = structuredClone(project);
  const plan = Stems.plan(project);
  assert.deepEqual(plan.tracks,[0,2,3]);
  const progress = [];
  const zip = await Stems.render(project,{onProgress:(...args)=>progress.push(args)});
  assert.equal(zip.size,plan.bytes);
  const files = await unzip(zip);
  const names = ['01 - Çello.wav','03 - Flüt.wav','04 - Çello.wav'];
  assert.deepEqual([...files.keys()],[...names,'Bilgi.txt']);
  assert.deepEqual(progress,[[0,3,names[0]],[1,3,names[1]],[2,3,names[2]],[3,3,names[2]]]);
  for (const [i,index] of plan.tracks.entries()) {
    const expected = await bytes(await Sound.wav(LabScore.isolate(project,index)));
    assert.ok(expected.length>512*1024);
    assert.ok(files.get(names[i]).equals(expected));
    assert.equal(expected.length,files.get(names[0]).length);
  }
  const flute = files.get(names[1]);
  const entry = 44+4*Math.round(4*60*44100/project.bpm);
  assert.ok(flute.subarray(44,entry).every(v=>!v));
  assert.ok(flute.subarray(entry).some(v=>v));
  const info = files.get('Bilgi.txt').toString('utf8');
  assert.match(info,/127,5 vuruş\/dakika · 4\/4 · 2 ölçü/);
  assert.match(info,/03 - Flüt.wav · İlk nota 1,882 sn/);
  assert.deepEqual(project,before);
});

test('Büyük orkestrada özgün numaralar sıralanır, partiler aynı anda belleğe alınmaz',async t=>{
  const project = score(...Array.from({length:128},()=>Score.track('violin')));
  project.tracks[0] = part('violin',62);
  project.tracks[127] = part('violin',65);
  Object.assign(project,{bars:1,meter:2,bpm:240});
  let working = false;
  const pitches = [];
  t.mock.method(Sound,'wav',async p=>{
    assert.equal(working,false);
    working = true;
    assert.equal(p.tracks.length,1);
    pitches.push(p.tracks[0].notes[0].pitch);
    await new Promise(resolve=>setImmediate(resolve));
    working = false;
    return new Blob([new Uint8Array(44+44100*2)]);
  });
  const zip = await Stems.render(project,{onProgress:()=>{ project.tracks[127].notes[0].pitch=71; }});
  assert.deepEqual(pitches,[62,65]);
  assert.deepEqual([...(await unzip(zip)).keys()],['001 - Keman.wav','128 - Keman.wav','Bilgi.txt']);
});

test('Boş, geçersiz ve 256 MiB sınırını aşan bestelerde ses üretimi başlamaz',async t=>{
  const spy = t.mock.method(Sound,'wav');
  const large = {...score(part('piano',60),part('piano',61)),meter:7,bars:128,bpm:40};
  for (const [p,why] of [[Score.create(),/nota ekle/],[{...large,bars:0},/Ölçü/],[large,/256 MiB.*Tek çalgı/]]) {
    assert.throws(()=>Stems.plan(p),why);
    await assert.rejects(Stems.render(p),why);
  }
  assert.equal(spy.mock.callCount(),0);
});

test('İptal kayıt öncesinde, sırasında ve partiler arasında kalan işlemleri durdurur',async t=>{
  const project = score(part('piano',60),part('viola',64));
  const cancelled = {name:'AbortError'};
  const first = new AbortController();
  first.abort();
  await assert.rejects(Stems.render(project,{signal:first.signal}),cancelled);
  const second = new AbortController();
  const third = new AbortController();
  const spy = t.mock.method(Sound,'wav',async (p,{signal})=>{
    if (signal===second.signal) second.abort();
    return new Blob([new Uint8Array(44+4*Math.round(44100*p.meter*p.bars*60/p.bpm))]);
  });
  await assert.rejects(Stems.render(project,{signal:second.signal}),cancelled);
  assert.equal(spy.mock.callCount(),1);
  await assert.rejects(Stems.render(project,{signal:third.signal,onProgress:done=>{
    if (done===1) third.abort();
  }}),cancelled);
  assert.equal(spy.mock.callCount(),2);
});

test('Bir çalgının ses dosyası eksikse kusurlu arşiv teslim edilmez',async t=>{
  const p = score(part('accordion',60));
  t.mock.method(Sound,'wav',async()=>new Blob());
  await assert.rejects(Stems.render(p),/süresi/);
});
