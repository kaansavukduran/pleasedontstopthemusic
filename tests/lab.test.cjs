'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['project','studio/bass','studio/kit','audio','lab/arrange','lab/mind','lab/screen','lab/score','lab/harmony'])require('../web/'+file+'.js')
const {timeline,moment,experiment}=HarmonyStudy
const {fields,all,make,isolate}=LabScore
const catalogue=all()
const sample=id=>catalogue.find(l=>l.id===id)

test('Atölyedeki 62 uygulamanın konu, kaynak, soru ve görev bağlantıları eksiksiz',()=>{
 assert.equal(catalogue.length,62)
 assert.equal(new Set(catalogue.map(l=>l.id)).size,catalogue.length)
 for(const [,name] of fields){
  const units=catalogue.filter(l=>l.group===name).map(l=>l.unit)
  assert.ok(new Set(units).size>=2,name)
  for(const unit of units)assert.ok(units.filter(x=>x===unit).length>=2,unit)
 }
 for(const l of catalogue){
  assert.match(l.id,/^[a-z0-9-]+$/)
  assert.ok(fields.some(f=>f[1]===l.group))
  assert.equal(l.choices.length,2)
  assert.notEqual(...l.choices)
  assert.ok([0,1].includes(l.answer))
  for(const key of ['title','unit','why','listen','task','question','explain','ref'])assert.ok(l[key].trim(),l.id+' · '+key)
 }
})

test('124 özgün örnek geçerli, çalınabilir aralıkta ve projeye aktarılınca bağımsız',()=>{
 for(const lesson of catalogue){
  const [a,b]=['a','b'].map(v=>make(lesson,v))
  assert.notDeepEqual({...a,title:''},{...b,title:''},lesson.id)
  for(const p of [a,b]){
   assert.deepEqual(Score.validate(p,Sound.instruments),p)
   for(const part of p.tracks){
    const inst=Sound.instruments.find(i=>i.id===part.instrument)
    assert.ok(part.notes.some(n=>n.velocity>0),lesson.id+' '+part.instrument)
    for(const n of part.notes)assert.ok(n.pitch>=inst.low&&n.pitch<=inst.high,lesson.id)
    if(inst.family.includes('üflemeli'))assert.equal(Score.divide(part).length,1,lesson.id)
   }
  }
  a.tracks[0].notes.length=0
  assert.ok(make(lesson,'a').tracks[0].notes.length)
 }
})

test('Oyun ve film katmanları aynı saatle başlar ve sessiz girişi korur',()=>{
 for(const [id,seconds,late] of [['game-finale',16,'horn'],['film-finale',20,'vibes']]){
  const p=make(sample(id),'b'),t=p.tracks.findIndex(t=>t.instrument===late)
  const layer=isolate(p,t)
  assert.equal(layer.tracks.length,1)
  assert.equal(layer.bars*layer.meter*60/layer.bpm,seconds)
  assert.equal(layer.tracks[0].notes[0].at*60/layer.bpm,seconds/2)
  assert.deepEqual(Score.validate(layer,Sound.instruments),layer)
  assert.throws(()=>isolate(p,-1))
 }
})

const note=(pitch,at=0,duration=1,velocity=.8)=>({pitch,at,duration,velocity})
const part=(instrument,...notes)=>({...Score.track(instrument),notes})
test('Ses uyumu çalan notaları bir arada inceler, biten sesi, susan kanalı ve davulu dışarıda bırakır',()=>{
 const p={...Score.create(),tracks:[
  part('piano',note(60,0,2),note(64,0,1),note(63,1,1),note(67,.5,1.5),note(69,1,1,0)),
  {...part('viola',note(69,.25)),mute:true},part('drums',note(36,.75))
 ]}
 const before=structuredClone(p)
 const data=timeline(p)
 assert.deepEqual(data.times,[0,240,480])
 assert.equal(moment(data,0).interval,'büyük üçlü')
 const a=moment(data,1),b=moment(data,2)
 assert.equal(a.chord.name,'Do majör')
 assert.equal(b.chord.name,'Do minör')
 assert.deepEqual(experiment(a).notes,b.pitches)
 assert.deepEqual(experiment(b).notes,a.pitches)
 assert.deepEqual(before,p)
 p.tracks[2].solo=true
 assert.equal(timeline(p).times.length,0)
})
test('Çevrimlerde yalnız üçlü değişir, oktav katları korunur',()=>{
 for(const pitches of [[64,67,72,76],[55,60,64,67],[60,64,67]]){
  const p={...Score.create(),tracks:[part('piano',...pitches.map(n=>note(n)))]}
  const frame=moment(timeline(p),0)
  assert.deepEqual(experiment(frame).notes,pitches.map(n=>n%12===4?n-1:n))
 }
})
test('Tek sese akor örneği eklenir. Nota girişleri 1/480 vuruş hassasiyetinde ayrılır',()=>{
 const p={...Score.create(),tracks:[part('piano',note(60,0,1/480),note(62,1/480))]}
 const frames=timeline(p)
 assert.deepEqual(frames.times,[0,1])
 assert.deepEqual(experiment(moment(frames,0)).notes,[60,64,67])
 assert.deepEqual(moment(frames,1).pitches,[62])
})
