const test = require('node:test')
const assert = require('node:assert/strict')
require('../web/audio.js')
require('../web/notation.js')
require('../web/project.js')
require('../web/stage/practice.js')

const instruments = Sound.instruments
const lesson = (id,changed=false) => OrchestraPractice.study(instruments.find(i=>i.id===id),instruments,changed)
const notes = project => project.tracks[0].notes
const pitches = project => notes(project).map(n=>n.pitch)

test('Her çalgının çalma tekniği ile dinleme örnekleri kendi ses aralığına uygun',()=>{
  const techniques = new Set()
  for(const instrument of instruments){
    const card=lesson(instrument.id)
    techniques.add(card.hands)
    for(const key of ['sound','hands','phrase','compare','prompt','feedback','edit']){
      assert.ok(card[key].length>8&&!card[key].includes('undefined'),instrument.name+' '+key)
    }
    for(const project of [card.main,card.slow,card.other,card.question]){
      Score.validate(project,instruments)
      const part=project.tracks[0]
      const actual=instruments.find(i=>i.id===part.instrument)
      assert.deepEqual(notes(project).map(n=>n.at),[0,1,2,3])
      assert.deepEqual(notes(project).map(n=>n.duration),[1,1,1,1])
      assert.ok(pitches(project).every(p=>p>=actual.low&&p<=actual.high))
    }
    assert.equal(card.main.tracks[0].instrument,instrument.id)
    assert.notEqual(card.other.tracks[0].instrument,instrument.id)
    assert.ok(card.slow.bpm<card.main.bpm)
    assert.deepEqual(pitches(card.slow),pitches(card.main))
    if(instrument.id!=='drums'){
      assert.deepEqual(pitches(card.main),pitches(card.other))
      assert.deepEqual(pitches(card.main).map(p=>p%12),[7,9,11,7])
    }
  }
  assert.equal(techniques.size,instruments.length)
})

test('Aktarımlı çalgılarda nota adı değişse de piyanoyla aynı yükseklik duyulur',()=>{
  const offsets={clarinet:2,trumpet:2,sax:9,horn:7,guitar:12,electricguitar:12,electricbass:12,bass:12,xylophone:-12,recorder:-12}
  for(const [id,offset] of Object.entries(offsets)){
    const card=lesson(id)
    assert.deepEqual(card.written,pitches(card.main).map(p=>p+offset))
    if(offset!==12 && offset!==-12)assert.ok(card.compare.includes(Notation.name(card.written[0])))
  }
  assert.deepEqual(lesson('sax').written,[64,66,68,64])
  assert.deepEqual(lesson('clarinet').written,[57,59,61,57])
})

test('Altı yeni çalgının el alıştırması duyulan Sol, La, Si, Sol ile uyuşur',()=>{
  const starts={electricguitar:55,ukulele:67,accordion:67,recorder:79,tuba:43,marimba:67}
  for(const [id,root] of Object.entries(starts)){
    const card=lesson(id)
    assert.deepEqual(pitches(card.main),[root,root+2,root+4,root])
    assert.equal(card.phrase,'Sol · La · Si · Sol')
    assert.match(card.hands,/Sol/)
    assert.match(card.edit,/Si/)
  }
  assert.deepEqual(lesson('recorder').written,[67,69,71,67])
  assert.match(lesson('ukulele').hands,/İnce Sol/)
})

test('Kulağını sına yalnız son vuruşu değiştirir, Sandbox özgün örneği alır',()=>{
  for(const {id} of instruments){
    const original=lesson(id), variant=lesson(id,true)
    const p=pitches(original.main)
    assert.equal(original.correct,0)
    assert.equal(variant.correct,1)
    assert.deepEqual(pitches(original.question),p)
    assert.deepEqual(pitches(variant.main),p)
    assert.deepEqual(pitches(variant.question),[p[0],p[1],p[2],p[2]])
    assert.notEqual(p[3],p[2])
  }
  assert.deepEqual(pitches(lesson('drums').main),[36,42,38,36])
})
