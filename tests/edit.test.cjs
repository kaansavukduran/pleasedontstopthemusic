const {test} = require('node:test');
const assert = require('node:assert/strict');
require('../web/project.js');
require('../web/studio/edit.js');

const {ticks,snap,seconds,clock,atSeconds,windowOf,put,copyBar,pasteBar,transform} = StudioEdit;
const piano = {id:'piano',low:21,high:108};
const drums = {id:'drums',low:35,high:81};
const tick = 1/480;
const note = (at,pitch,duration=1,velocity=.8) => ({at,pitch,duration,velocity});
function score(...notes) {
  const p = Score.create();
  p.tracks[0].notes = notes;
  return p;
}
function rejectsWithoutChange(target,operation,message) {
  const before = structuredClone(target);
  assert.throws(operation,message);
  assert.deepEqual(target,before);
}

test('Bir vuruş 480 adımdır, yarım adım yukarı yuvarlanır',()=>{
  assert.equal(ticks(1),480);
  assert.equal(ticks(1/3),160);
  assert.equal(snap(.49*tick),0);
  assert.equal(snap(.5*tick),tick);
  assert.equal(snap(1.51*tick),2*tick);
  assert.equal(snap(.1+.2),.3);
});

test('Saniye dönüşümü yalnızca en yakın zaman adımına yuvarlar',()=>{
  assert.equal(seconds(3.25,120),1.625);
  assert.equal(atSeconds(1.23456,120),1185/480);
  for(const bpm of [40,91,137,240]) {
    for(const beat of [0,tick,1/3,59+17*tick,128*7-tick]) {
      assert.equal(atSeconds(seconds(beat,bpm),bpm),snap(beat));
    }
    const time = 123.456789;
    assert.ok(Math.abs(seconds(atSeconds(time,bpm),bpm)-time)<=seconds(tick/2,bpm));
  }
  for(const time of [-.001,NaN,Infinity,-Infinity]) {
    assert.throws(()=>atSeconds(time,120),/Saniye/);
  }
});

test('Sayaç milisaniyeyi ve dakikaya taşan yuvarlamayı gösterir',()=>{
  assert.equal(clock(0,120),'00:00,000');
  assert.equal(clock(1,90),'00:00,667');
  assert.equal(clock(59.9996,60),'01:00,000');
  assert.equal(clock(180.25,90),'02:00,167');
});

test('Ölçü penceresi seçilen vuruş sayısını ve beste sınırlarını izler',()=>{
  const p = {meter:7,bars:4};
  assert.deepEqual(windowOf(p,-1),{start:0,end:7});
  assert.deepEqual(windowOf(p,1,2),{start:7,end:21});
  assert.deepEqual(windowOf(p,2,8),{start:14,end:28});
  assert.deepEqual(windowOf(p,99),{start:21,end:28});
});

test('Nota ekleme ve taşıma zamanı düzeltir, eşzamanlı sesleri perdeye göre sıralar',()=>{
  const t = Score.track();
  const input = note(1+.2*tick,67,.6*tick,.4);
  put(t,-1,input);
  put(t,-1,note(1,60));
  put(t,-1,note(3,72));
  assert.deepEqual(t.notes,[note(1,60),note(1,67,tick,.4),note(3,72)]);
  assert.deepEqual(input,note(1+.2*tick,67,.6*tick,.4));
  put(t,1,note(1,67,.5,.7));
  put(t,2,note(1/3,72));
  assert.deepEqual(t.notes,[note(1/3,72),note(1,60),note(1,67,.5,.7)]);
});

test('Aynı başlangıca yuvarlanan aynı ses eklenemez veya taşınamaz',()=>{
  const t = score(note(1,60),note(2,60)).tracks[0];
  for(const index of [-1,1]) {
    rejectsWithoutChange(t,()=>put(t,index,note(1+.4*tick,60,.5)),/zaten var/);
  }
  put(t,-1,note(1+tick,60));
  assert.equal(t.notes.length,3);
});

test('Ölçü kopyası önceki ölçüden uzayan sesi almaz, sonraki ölçüye uzayanı kesmez',()=>{
  const p = score(note(3.5,55,1),note(4,60),note(7.75,64,1.25),note(8,67));
  p.bars=3;
  const clip = copyBar(p,0,1);
  assert.deepEqual(clip,{meter:4,instrument:'piano',notes:[note(0,60),note(3.75,64,1.25)]});
  clip.notes[0].pitch=62;
  assert.equal(p.tracks[0].notes[1].pitch,60);
});

test('Yapıştırma yalnızca hedef ölçüde başlayan notaları değiştirir',()=>{
  const p = score(note(0,60),note(3.75,64,1.25));
  p.bars=3;
  p.tracks.push({...Score.track('violin'),notes:[note(3.5,57),note(4,72),note(7,75),note(8,77)]});
  const clip = copyBar(p,0,0);
  pasteBar(p,1,1,clip);
  assert.deepEqual(p.tracks[1].notes,[note(3.5,57),note(4,60),note(7.75,64,1.25),note(8,77)]);
  assert.equal(p.bars,3);
  p.tracks[1].notes[1].pitch=66;
  assert.equal(clip.notes[0].pitch,60);
  assert.equal(p.tracks[0].notes[0].pitch,60);
  pasteBar(p,1,1,{...clip,notes:[]});
  assert.deepEqual(p.tracks[1].notes,[note(3.5,57),note(8,77)]);
});

test('Ölçü çoğaltılırken son notanın bir adımlık kuyruğu için bile yer açılır',()=>{
  const p = score(note(3.75,64,.25+tick));
  pasteBar(p,0,1,copyBar(p,0,0));
  assert.equal(p.bars,3);
  assert.deepEqual(p.tracks[0].notes,[note(3.75,64,.25+tick),note(7.75,64,.25+tick)]);
  assert.deepEqual(Score.validate(p,[piano]),p);
});

test('Farklı ölçüler ve davul ile perdeli çalgı arasında yapıştırma reddedilir',()=>{
  const p = score(note(0,60));
  p.tracks.push({...Score.track('drums'),notes:[note(0,36)]});
  const keys=copyBar(p,0,0), kit=copyBar(p,1,0);
  rejectsWithoutChange(p,()=>pasteBar(p,0,0,{...keys,meter:3}),/vuruş sayıları/);
  rejectsWithoutChange(p,()=>pasteBar(p,0,0,kit),/Davul/);
  rejectsWithoutChange(p,()=>pasteBar(p,1,0,keys),/Davul/);
  pasteBar(p,1,1,kit);
  assert.deepEqual(p.tracks[1].notes,[note(0,36),note(4,36)]);
});

test('128. ölçünün son adımı geçerlidir, aşan kopya mevcut notaları silmez',()=>{
  const p = score(note(0,60));
  const clip = {instrument:'piano',meter:4,notes:[note(4-tick,61,tick)]};
  pasteBar(p,0,127,clip);
  assert.equal(p.bars,128);
  assert.equal(ticks(p.tracks[0].notes[1].at),512*480-1);
  assert.deepEqual(Score.validate(p,[piano]),p);
  clip.notes[0].duration=2*tick;
  for(const bar of [-1,127,128]) {
    rejectsWithoutChange(p,()=>pasteBar(p,0,bar,clip),/128/);
  }
});

test('Aktarım yalnızca seçili ölçü ve partideki sesleri çalgının sınırları içinde değiştirir',()=>{
  const p = score(note(0,22),note(1,107),note(4,65));
  p.tracks.push({...Score.track('piano'),notes:[note(0,70)]});
  transform(p,0,0,'transpose',1,piano);
  assert.deepEqual(p.tracks[0].notes,[note(0,23),note(1,108),note(4,65)]);
  rejectsWithoutChange(p,()=>transform(p,0,0,'transpose',1,piano),/ses aralığı/);
  transform(p,0,0,'transpose',-2,piano);
  assert.equal(p.tracks[0].notes[0].pitch,21);
  rejectsWithoutChange(p,()=>transform(p,0,0,'transpose',-1,piano),/ses aralığı/);
  assert.deepEqual(p.tracks[1].notes,[note(0,70)]);
  p.tracks.push({...Score.track('drums'),notes:[note(0,36)]});
  rejectsWithoutChange(p,()=>transform(p,2,0,'transpose',1,drums),/ses aralığı/);
});

test('Hizalama akorları korur, başlangıcı ölçüde tutar ve yalnızca beste sonunda süreyi kısaltır',()=>{
  const p = score(note(3.875,55,.75),note(4.125,67),note(4.25,60),note(7.15,64,.85),note(7.95,72,.05));
  transform(p,0,0,'align',.25);
  transform(p,0,1,'align',.25);
  assert.deepEqual(p.tracks[0].notes,[
    note(3.75,55,.75),note(4.25,60),note(4.25,67),note(7.25,64,.75),note(7.75,72,.05)
  ]);
  assert.deepEqual(Score.validate(p,[piano]),p);
});

test('Hizalama çakışırsa önceki notaların konumu ve süresi de korunur',()=>{
  const p = score(note(0.1,55),note(.95,64,.25),note(1.05,64,.5));
  rejectsWithoutChange(p,()=>transform(p,0,0,'align',.25,piano),/üst üste/);
  rejectsWithoutChange(p,()=>transform(p,0,1,'align',.25,piano),/nota ekle/);
});

test('Şiddet çarpanı seçili ölçüyü etkiler ve sonucu 0,01 ile 1 arasında tutar',()=>{
  const p = score(note(0,60,1,.01),note(1,62,1,.4),note(2,64),note(4,65,1,.5));
  const levels = () => p.tracks[0].notes.map(n=>n.velocity);
  transform(p,0,0,'level',2);
  assert.deepEqual(levels(),[.02,.8,1,.5]);
  transform(p,0,0,'level',.25);
  assert.deepEqual(levels(),[.01,.2,.25,.5]);
  assert.equal(p.tracks[0].volume,.8);
  rejectsWithoutChange(p,()=>transform(p,0,0,'unknown',1),/İşlem/);
});
