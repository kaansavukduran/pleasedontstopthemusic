'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')

for(const file of ['audio','project','lab/ear-score','lab/ear-practice'])require('../web/'+file+'.js')

function lcg(seed){
 let s=seed>>>0
 return()=>{
  s=(Math.imul(1664525,s)+1013904223)>>>0
  return s/4294967296
 }
}

test('EarScore.lessons 18 çalışma olarak değişmeden kalır ve EarPractice türleri tamdır',()=>{
 assert.equal(EarScore.lessons.length,18)
 assert.deepEqual(EarPractice.kinds,[
  ['interval','Aralık tanı'],
  ['chord','Akor rengi'],
  ['melody','Sonsuz ezgi'],
  ['rhythm','Sonsuz ritim']
 ])
})

test('Dört çalışma türünün tamamı geçerli, benzersiz seçenekli ve deterministik sorular üretir',()=>{
 const before=structuredClone(EarScore.lessons)
 for(const [kind] of EarPractice.kinds){
  const rngs=[lcg(42),lcg(1337),()=>0,()=>0.999999]
  for(const rng of rngs){
   for(let k=0;k<8;k++){
    const item=EarPractice.generate(kind,rng)
    assert.equal(item.kind,kind)
    assert.ok(typeof item.id==='string'&&item.id.length>0)
    assert.ok(typeof item.title==='string'&&item.title.length>0)
    assert.ok(typeof item.prompt==='string'&&item.prompt.length>0)
    assert.ok(typeof item.explain==='string'&&item.explain.length>0)
    assert.equal(item.choices.length,4)
    assert.equal(new Set(item.choices).size,4,kind+' choices must be unique')
    assert.ok(Number.isInteger(item.answerIndex)&&item.answerIndex>=0&&item.answerIndex<4)
    assert.deepEqual(Score.validate(item.score,Sound.instruments),item.score)
    if(item.altScore){
     assert.deepEqual(Score.validate(item.altScore,Sound.instruments),item.altScore)
    }
    if(item.canStudio){
     assert.ok(item.studioScore)
     assert.deepEqual(Score.validate(item.studioScore,Sound.instruments),item.studioScore)
    }else{
     assert.equal(item.studioScore,undefined)
    }
   }
  }
  const a=EarPractice.generate(kind,lcg(2026))
  const b=EarPractice.generate(kind,lcg(2026))
  assert.deepEqual(a,b)
 }
 assert.equal(EarScore.lessons.length,18)
 assert.deepEqual(EarScore.lessons,before)
})

test('Aralık ve akor soruları beklenen nota aralıklarını, tempolarını ve alternatif çalımlarını üretir',()=>{
 const interval=EarPractice.generate('interval',lcg(7))
 assert.equal(interval.score.bpm,84)
 assert.equal(interval.score.tracks[0].instrument,'piano')
 assert.equal(interval.score.tracks[0].notes.length,2)
 const [n0,n1]=interval.score.tracks[0].notes
 assert.ok(n0.pitch>=60&&n0.pitch<=67)
 assert.ok([1,2,3,4,5,7,8,12].includes(n1.pitch-n0.pitch))
 assert.equal(interval.altScore.bpm,84)
 assert.equal(interval.altScore.tracks[0].notes.length,2)
 assert.equal(interval.altScore.tracks[0].notes[0].at,interval.altScore.tracks[0].notes[1].at)
 assert.match(interval.explain,/yarım ses/)
 assert.equal(interval.canStudio,false)

 const chord=EarPractice.generate('chord',lcg(9))
 assert.equal(chord.score.bpm,84)
 assert.equal(chord.score.tracks[0].instrument,'piano')
 const chordNotes=chord.score.tracks[0].notes
 assert.ok(chordNotes.length===3||chordNotes.length===4)
 assert.ok(chordNotes[0].pitch>=60&&chordNotes[0].pitch<=65)
 assert.ok(chordNotes.every(n=>n.at===0))
 assert.equal(chord.altScore.tracks[0].notes.length,chordNotes.length)
 assert.ok(chord.altScore.tracks[0].notes.every((n,i)=>i===0||n.at>chord.altScore.tracks[0].notes[i-1].at))
 assert.equal(chord.canStudio,false)
})

test('Sonsuz ezgi ve sonsuz ritim Stüdyo’ya aktarılabilir geçerli 1 ölçülük partiler üretir',()=>{
 const scale=new Set([60,62,64,65,67,69,71,72])
 for(let i=0;i<15;i++){
  const melody=EarPractice.generate('melody',lcg(100+i))
  assert.equal(melody.canStudio,true)
  assert.equal(melody.score.title,'Sonsuz ezgi')
  assert.equal(melody.score.bpm,84)
  assert.equal(melody.score.bars,1)
  assert.equal(melody.score.tracks[0].instrument,'piano')
  assert.equal(melody.score.tracks[0].notes.length,4)
  for(const n of melody.score.tracks[0].notes)assert.ok(scale.has(n.pitch))
  assert.ok(melody.choices.every(c=>c.split(' – ').length===4))
  assert.deepEqual(melody.studioScore,melody.score)

  const rhythm=EarPractice.generate('rhythm',lcg(200+i))
  assert.equal(rhythm.canStudio,true)
  assert.equal(rhythm.score.bpm,84)
  assert.equal(rhythm.score.bars,1)
  assert.equal(rhythm.score.tracks[0].instrument,'drums')
  const hits=rhythm.score.tracks[0].notes
  assert.ok(hits.length>=2)
  assert.ok(hits.every(n=>n.pitch===38))
  const activeBeats=new Set(hits.map(n=>Math.floor(n.at)))
  assert.ok(activeBeats.size>=2)
  assert.ok(rhythm.choices.every(c=>c.split(' · ').every(t=>['Tek','İki','Sus'].includes(t))))
  assert.deepEqual(rhythm.studioScore,rhythm.score)
 }
})
