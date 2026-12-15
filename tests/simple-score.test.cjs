'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
require('../web/project.js');
require('../web/audio.js');
require('../web/studio/groove.js');
require('../web/studio/simple-score.js');

const {inspect,write,rhythm,listenEnd} = SimpleScore;
const note = (at,pitch=60,duration=1,velocity=.8) => ({at,pitch,duration,velocity});
const tick = 1/480;

test('Basit görünüm 2–7 vuruşta ilk ve son ölçüde boş yeri gösterir',()=>{
  for (let meter=2;meter<=7;meter++) {
    let p = {...Score.create(),meter,bars:128};
    const slots = Array(meter).fill(null);
    assert.deepEqual(inspect(p,0,0),{slots,safe:true,used:0,next:0});
    for (let i=meter-1;i>=0;i--) {
      p = write(p,0,127,i,60+i);
      slots[i] = 60+i;
      assert.deepEqual(inspect(p,0,127),{slots,safe:true,used:meter-i,next:i?0:-1});
    }
    assert.equal(inspect(p,0,126).used,0);
    assert.deepEqual(p.tracks[0].notes,slots.map((pitch,i)=>note(127*meter+i,pitch)));
    assert.equal(listenEnd(p),128*meter);
    p = write(p,0,127,1,null);
    assert.equal(inspect(p,0,127).next,1);
  }
});

test('Yeni nota eklemek, değiştirmek ve silmek yalnızca seçili yeri etkiler',()=>{
  const p = Score.create();
  p.tracks.push({...Score.track('bass'),seat:{x:.5,z:.2},pizzicato:true,
    notes:[note(.25,45,.5),note(4,42,1,.37),note(6,39,1,0)]});
  const before = structuredClone(p);
  const a = write(p,1,1,0,47);
  assert.equal(a.tracks[1].notes[1].velocity,.37);
  assert.equal(a.tracks[1].notes[1].pitch,47);
  assert.equal(write(a,1,1,2,46).tracks[1].notes[2].velocity,0);
  const b = write(a,1,1,1,44);
  assert.deepEqual(b.tracks[1].notes,[note(.25,45,.5),note(4,47,1,.37),note(5,44),note(6,39,1,0)]);
  assert.deepEqual(write(b,1,1,1,null),a);
  assert.deepEqual(write(a,1,1,1,null),a);
  a.tracks[1].seat.x = .1;
  a.tracks[0].volume = 0;
  assert.deepEqual(p,before);
});

test('Akor, çift nota, alt vuruş ve komşu ölçüden uzayan sesler korunur',()=>{
  const p = Score.create();
  p.tracks.push(Score.track('drums'));
  for (const notes of [
    [note(4),note(4,67)], [note(4),note(4)], [note(4+tick)], [note(5,63,.5)],
    [note(4,65,2)], [note(4-tick,59,2*tick)], [note(2,55,3)]
  ]) {
    p.tracks[0].notes = notes;
    const before = structuredClone(p);
    assert.equal(inspect(p,0,1).safe,false);
    assert.equal(inspect(p,1,1).safe,true);
    assert.throws(()=>write(p,0,1,3,60),/korumak/);
    assert.throws(()=>write(p,0,1,0,null),/korumak/);
    assert.deepEqual(p,before);
  }
  p.tracks[0].notes = [note(4-tick,59,tick),note(4,62)];
  assert.deepEqual(inspect(p,0,1),{slots:[62,null,null,null],safe:true,used:1,next:1});
});

test('Davul dahil tüm çalgılar yalnızca çalabildikleri sesleri kabul eder',()=>{
  for (const {id,low,high} of Sound.instruments) {
    const p = {...Score.create(),tracks:[Score.track(id)]};
    for (const pitch of [low,high])
      assert.equal(inspect(write(p,0,0,0,pitch),0,0).slots[0],pitch);
    for (const pitch of [low-1,high+1,low+.5,undefined,'60',NaN])
      assert.throws(()=>write(p,0,0,0,pitch),/aralığı/);
    assert.deepEqual(p.tracks[0],Score.track(id));
  }
});

test('Geçersiz ölçü, çalgı, vuruş ve ritim besteyi değiştirmez',()=>{
  const p = Score.create();
  for (const bar of [-1,.2,2,NaN]) {
    assert.throws(()=>inspect(p,0,bar));
    assert.throws(()=>write(p,0,bar,0,65));
    assert.throws(()=>rhythm(p,bar,'disco'));
  }
  for (const index of [-1,1,'0']) assert.throws(()=>write(p,index,0,0,60));
  for (const beat of [-1,.25,4,'0']) assert.throws(()=>write(p,0,0,beat,60));
  assert.throws(()=>rhythm(p,0,'unknown'));
  assert.deepEqual(p,Score.create());
});

test('Ritim seçilen ölçüye tek bir yeni davul kanalı ekler',()=>{
  for (let meter=2;meter<=7;meter++) {
    const p = {...Score.create(),meter,bars:128};
    p.tracks[0].notes = [note(0),note(0,64)];
    p.tracks.push({...Score.track('drums'),notes:[note(127*meter,36)]});
    const before = structuredClone(p);
    for (const {id} of Groove.styles) {
      const next = rhythm(p,127,id);
      assert.equal(next.tracks.length,3);
      assert.deepEqual(next.tracks[2],{...Score.track('drums'),simpleRhythm:true,
        notes:Groove.pattern(id,'drums',meter,127).map(n=>({...n,at:127*meter+n.at}))});
      assert.deepEqual(Score.validate(next,Sound.instruments),next);
      assert.deepEqual({...next,tracks:next.tracks.slice(0,2)},before);
      next.tracks[1].notes[0].pitch = 45;
      assert.deepEqual(p,before);
    }
  }
});

test('Son boş kanala ritim eklenir, 128 çalgı sınırı aşılamaz',()=>{
  const p = Score.create();
  p.tracks = Array.from({length:Score.MAX_TRACKS-1},()=>Score.track());
  const full = rhythm(p,0,'funk');
  assert.equal(full.tracks.length,128);
  assert.equal(rhythm(full,1,'latin').tracks.length,128);
  delete full.tracks.at(-1).simpleRhythm;
  assert.throws(()=>rhythm(full,1,'latin'),/128/);
  assert.equal(p.tracks.length,127);
});

test('Dinleme sessiz ölçüleri atlar, duyulan en son sesin bittiği ölçüyü tamamlar',()=>{
  const p = {...Score.create(),meter:3,bars:8};
  assert.equal(listenEnd(p),3);
  const a = p.tracks[0];
  a.notes = [note(2,60,1+tick),note(23,65,1,0)];
  assert.equal(listenEnd(p),6);
  const b = {...Score.track('guitar'),notes:[note(8+tick,68,1-tick)]};
  p.tracks.push(b);
  assert.equal(listenEnd(p),9);
  b.mute = true;
  assert.equal(listenEnd(p),6);
  b.solo = true;
  assert.equal(listenEnd(p),3);
  b.mute = false;
  b.volume = 0;
  assert.equal(listenEnd(p),3);
  b.volume = .4;
  assert.equal(listenEnd(p),9);
  a.solo = true;
  a.notes.push(note(7,67,4));
  assert.equal(listenEnd(p),12);
});

test('Sonraki ölçü aynı davulcuya eklenir, seçilen ölçü bağımsız değişir ve silinir',()=>{
  for (let meter=2;meter<=7;meter++) {
    const original = {...Score.create(),meter,bars:5};
    const first = rhythm(original,0,'disco');
    for (const style of Groove.styles) {
      const second = rhythm(first,1,style.id);
      assert.equal(second.tracks.length,2);
      assert.equal(SimpleScore.patternTrack(second,1).style.id,style.id);
      assert.deepEqual(rhythm(second,1,null),first);
      const changed = rhythm(second,1,'funk');
      assert.equal(SimpleScore.patternTrack(changed,1).style.id,'funk');
      assert.deepEqual(rhythm(changed,1,null),first);
    }
    assert.deepEqual(rhythm(first,0,null),original);
  }
});

test('Elle değiştirilmiş ritmin veya önceki ölçüden taşan sesin üstüne yazılmaz',()=>{
  for (const edit of [part=>part.notes[0].velocity=.013,part=>part.notes.unshift(note(3,36,2))]) {
    const p = rhythm(Score.create(),1,'disco');
    edit(p.tracks[1]);
    const before = structuredClone(p);
    assert.equal(SimpleScore.patternTrack(p,1),null);
    assert.deepEqual(rhythm(p,1,null),before);
    const next = rhythm(p,1,'funk');
    assert.equal(next.tracks.length,3);
    assert.deepEqual(next.tracks[1],before.tracks[1]);
    assert.deepEqual(rhythm(next,1,null),before);
    assert.deepEqual(p,before);
  }
});
