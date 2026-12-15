'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../web/project.js');
require('../web/audio.js');
require('../web/studio/event.js');

const {Draft,kit,drumName} = StudioEvent;
const entry = (at,duration,pitch=60,velocity=.8) => ({at,duration,pitch,velocity});
function setup(id='piano',notes=[],noteIndex=-1,bpm=90,at=0) {
  const project = Score.create();
  const track = Score.track(id);
  project.tracks.push(track);
  track.notes = notes;
  project.bpm = bpm;
  return new Draft({project,index:1,noteIndex,at});
}

test('Davul satırı temel altılıyla başlar, tüm GM vurmalılarının bir adı vardır',()=>{
  assert.deepEqual(kit.slice(0,6),[36,38,42,46,45,49]);
  assert.deepEqual([...kit].sort((a,b)=>a-b),Array.from({length:47},(_,i)=>35+i));
  assert.equal(new Set(kit.map(drumName)).size,47);
  assert.equal(drumName(36),'Bas davul');
  assert.equal(drumName(38),'Trampet');
  assert.match(drumName(46),/Açık/);
  assert.match(drumName(81),/üçgen/);
});

test('Saniye girişleri Türkçe ondalığı okuyup en yakın 1/480 vuruşa oturur',()=>{
  const d = setup('piano',[],-1,120);
  d.setTime('at','1,125');
  d.setTime('duration','0.123');
  assert.deepEqual(d.note(),entry(2.25,118/480));
  assert.equal(d.equivalent('at'),'2 + 1/4 vuruş');
  assert.equal(d.equivalent('duration'),'59/240 vuruş');
  assert.equal(d.display('duration'),'0.123');
  d.seconds = false;
  d.setTime('duration','0,5');
  assert.equal(d.note().duration,.5);
  assert.equal(d.equivalent('duration'),'0,25 sn');
});

test('Birim görünümü tekrarlanınca tek adım ve kayıttaki ses şiddeti değişmez',()=>{
  for (const bpm of [40,83,96.25,240]) {
    const n = entry(1/480,317/480,62,.777);
    const d = setup('piano',[n],0,bpm);
    for (let i=0;i<20;i++) {
      d.seconds = !d.seconds;
      d.display('at'); d.display('duration');
      assert.deepEqual(d.note(),n);
    }
    d.pitch = 66;
    assert.equal(n.pitch,62);
    assert.equal(d.note().pitch,66);
  }
});

test('Bitiş, ilk ve son zaman adımları, boş, eksik ve geçersiz girişler',()=>{
  const d = setup('piano',[],-1,120,8-1/480);
  assert.deepEqual(d.note(),entry(8-1/480,1/480));
  d.seconds = false;
  d.setTime('duration','.25');
  assert.throws(()=>d.note(),/kısalt/);
  d.setTime('at','7.75');
  assert.deepEqual(d.note(),entry(7.75,.25));
  for (const text of ['', ' ','.','1,2,3','-1','1e3','abc']) {
    d.setTime('at',text);
    assert.throws(()=>d.note(),/Başlangıç/);
  }
  d.setTime('at','0');
  for (const text of ['0','0.00001','-2','.x']) {
    d.setTime('duration',text);
    assert.throws(()=>d.note(),/Süre/);
  }
});

test('Yeni notalar çalgı aralığında başlar. Geçersiz sesler ve aynı notanın tekrarı kaydedilmez',()=>{
  for (const inst of Sound.instruments) {
    const d = setup(inst.id);
    assert.ok(d.note().pitch>=inst.low && d.note().pitch<=inst.high);
    d.pitch = inst.low-1;
    assert.throws(()=>d.note(),/aralığı/);
    d.pitch = inst.high+1;
    assert.throws(()=>d.note(),/aralığı/);
  }
  const d = setup('piano',[entry(0,1)]);
  assert.notEqual(d.note().pitch,60);
  d.pitch = 60;
  assert.throws(()=>d.note(),/aynı anda/);
  const old = setup('piano',[entry(0,1)],0);
  assert.equal(old.error(),'');
});

test('Üflemelilerde gerçek çakışmayı uyarır. Uç uca gelen notalara veya sessiz sese takılmaz',()=>{
  const d = setup('flute',[entry(0,1),entry(2,1,62),entry(1,.5,66,0)],-1,120,1);
  assert.equal(d.warning(),'');
  d.seconds = false;
  d.setTime('at','0.998');
  assert.match(d.warning(),/Çakışan/);
  assert.equal(d.note().at,479/480);
  d.setTime('at','1.002');
  assert.match(d.warning(),/Çakışan/);
  assert.equal(setup('flute',[entry(1,1)],0).warning(),'');
  assert.equal(setup('piano',[entry(0,2,64)]).warning(),'');
});

test('Davul uyarıları pedal ve el ayrımını, açık ve kapalı hi-hat durumlarını gözetir',()=>{
  const d = setup('drums',[entry(0,.25,42),entry(0,.25,38)]);
  assert.equal(d.note().pitch,36);
  assert.equal(d.warning(),'');
  d.pitch = 46;
  assert.match(d.warning(),/hi-hat/);
  d.pitch = 45;
  assert.match(d.warning(),/İki elle/);
  d.setTime('at','0.125');
  assert.equal(d.warning(),'');
  d.velocity = 0;
  assert.match(d.warning(),/sıfır/);
});
