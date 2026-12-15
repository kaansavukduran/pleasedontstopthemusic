const test = require('node:test')
const assert = require('node:assert/strict')
require('../web/studio/bass.js')
require('../web/studio/kit.js')
require('../web/audio.js')
require('../web/project.js')
require('../web/studio/groove.js')

const {instruments}=Sound
const {styles,band,pattern}=Groove

function checkPerformance(inst,notes) {
  const keys=['piano','organ','harp','guitar','electricguitar','ukulele','accordion'].includes(inst.id)
  let end=0
  const simultaneous=new Map()
  for(const note of notes){
    const {pitch,velocity,at,duration}=note
    assert.ok(pitch>=inst.low&&pitch<=inst.high,inst.id+' '+pitch)
    assert.ok(velocity>0&&velocity<=1)
    if(!keys&&inst.id!=='drums')assert.ok(at>=end,inst.id+' aynı anda iki ses')
    end=at+duration
    if(!simultaneous.has(at))simultaneous.set(at,new Set())
    const pitches=simultaneous.get(at)
    assert.ok(!pitches.has(pitch),'Yinelenen ses')
    pitches.add(pitch)
    if(inst.id==='drums'){
      assert.ok([36,37,38,41,42,45,46,48,49,51].includes(pitch))
      assert.ok(pitches.size-(pitches.has(36)?1:0)<=2,'İki el ve bir pedal')
    }
  }
}

test('Altı özgün dans düzeni ayrı ritimler, hızlar, geçiş ve bitişler içerir',()=>{
  assert.equal(styles.length,6)
  const rhythms=new Set(), titles=new Set()
  for(const style of styles){
    assert.ok(style.description.length>25&&style.name)
    const project=band(style.id)
    assert.deepEqual(Score.validate(project,instruments),project)
    assert.equal(project.meter,4)
    assert.equal(project.bpm,style.bpm)
    assert.equal(project.bars,16)
    titles.add(project.title)
    assert.equal(project.tracks.length,6)
    assert.equal(new Set(project.tracks.map(t=>t.instrument)).size,6)
    for(const track of project.tracks){
      const inst=instruments.find(i=>i.id===track.instrument)
      assert.ok(track.notes.length>12&&!track.solo&&!track.mute&&track.volume>0)
      assert.ok(new Set(track.notes.map(n=>n.velocity)).size>=3)
      assert.ok(track.notes.some(n=>n.at===60),'Birlikte bitir')
      checkPerformance(inst,track.notes)
    }
    const get=id=>project.tracks.find(t=>t.instrument===id)
    const drums=get('drums').notes
    rhythms.add(drums.filter(n=>n.at<4&&n.pitch===36).map(n=>n.at).join(','))
    assert.ok(drums.some(n=>n.at===15.75&&n.pitch===41))
    assert.ok(drums.some(n=>n.at===16&&n.pitch===49))
    assert.ok(drums.some(n=>n.at>=32&&n.at<48&&n.pitch===51))
    assert.ok(get('bass').pizzicato)
    const roots=get('bass').notes.filter(n=>n.at%4===0).map(n=>n.pitch)
    assert.equal(roots[0],roots.at(-1))
    assert.notDeepEqual(roots.slice(0,4),roots.slice(8,12))
    assert.ok(get('piano').notes.some(n=>n.at%1!==0))
    assert.ok(Score.analyze(project,instruments).some(h=>h.includes('akorunda')))
  }
  assert.equal(titles.size,6)
  assert.equal(rhythms.size,6)
  assert.equal(new Set(styles.map(s=>s.bpm)).size,6)
})

test('26 çalgı, 2–7 vuruş ve tüm ölçülerde kalıp kendi sınırları içinde çalınır',()=>{
  for(const {id,bpm} of styles){
    for(const inst of instruments){
      for(let meter=2;meter<=7;meter++){
        for(let bar=0;bar<16;bar++){
          const notes=pattern(id,inst.id,meter,bar)
          assert.ok(notes.length)
          Score.validate({title:id,bpm,meter,bars:1,tracks:[{...Score.track(inst.id),notes}]},instruments)
          checkPerformance(inst,notes)
        }
      }
    }
  }
})

test('Ritmi değiştirmek diğer kopyalara geçmez, sıra 16 ölçüde başa sarar',()=>{
  for(const {id} of styles){
    const first=pattern(id,'drums',4)
    const again=pattern(id,'drums',4,16)
    assert.deepEqual(first,again)
    first[0].velocity=0
    assert.notEqual(first[0].velocity,again[0].velocity)
    const a=band(id),b=band(id)
    a.tracks[0].notes.length=0
    assert.ok(b.tracks[0].notes.length>0)
  }
})

test('Uygun olmayan ritim, çalgı ve ölçü reddedilir',()=>{
  assert.throws(()=>band('__proto__'),/ritmi/)
  assert.throws(()=>pattern('disco','?',4),/Çalgı/)
  assert.throws(()=>pattern('funk','bass',3.5),/vuruş/)
  assert.throws(()=>pattern('latin','flute',7,-1),/ölçü/)
})

test('Dans parçalarındaki davul ve pizzicato kontrbas sesleri çevrimdışı kayıtlara karşılık gelir',()=>{
  for(const [id,bank] of [['drums',StudioKit],['bass',StudioBass]]){
    const pitches=new Set()
    for(const style of styles){
      const track=band(style.id).tracks.find(t=>t.instrument===id)
      for(const n of track.notes)pitches.add(n.pitch)
    }
    for(const pitch of pitches){
      const signal=bank.get(pitch)
      assert.ok(signal instanceof Float32Array,id+' '+pitch)
      assert.ok(signal.length>=4410&&signal.subarray(0,4410).some(v=>Math.abs(v)>.1))
      assert.ok(signal.every(v=>Number.isFinite(v)&&Math.abs(v)<=1))
      assert.equal(bank.get(pitch),signal)
    }
    assert.equal(bank.get(-1),null)
    assert.equal(bank.get(36.5),null)
  }
})

// Compare the recorded attack before the room reflections arrive. A
// synthesized fallback can be audible while still using the wrong voice.
test('WAV ilk vuruşu kayıttan alır, aynı proje yeniden açılınca aynı sesi verir',async()=>{
  const source=band('disco')
  for(const [id,bank] of [['drums',StudioKit],['bass',StudioBass]]){
    const track=source.tracks.find(t=>t.instrument===id)
    const note=track.notes[0]
    const p={...source,meter:2,bars:1,tracks:[{...track,notes:[note]}]}
    const render=async project=>Buffer.from(await (await Sound.wav(project)).arrayBuffer())
    const wav=await render(p)
    assert.ok(wav.equals(await render(Score.validate(JSON.parse(JSON.stringify(p)),instruments))))
    const signal=bank.get(note.pitch)
    let xy=0,xx=0,yy=0
    for(let i=0;i<660;i++){
      const x=signal[i],y=wav.readInt16LE(44+4*i)
      xy+=x*y;xx+=x*x;yy+=y*y
    }
    assert.ok(xy/Math.sqrt(xx*yy)>.98,id)
    if(id==='bass'){
      const bowed={...p,tracks:[{...p.tracks[0],pizzicato:false}]}
      assert.ok(!wav.equals(await render(bowed)))
      assert.match(await Sound.musicxml(p).text(),/<midi-program>46<\/midi-program>/)
      assert.ok(Buffer.from(await Sound.midi(p).arrayBuffer()).includes(Buffer.from([192,45])))
    }
  }
})

test('Altı ikilide her nota gerçek davul veya kontrbas kaydından çalınabilir',()=>{
  for(const {id} of styles){
    const p=band(id,true)
    assert.deepEqual(Score.validate(p,instruments),p)
    assert.deepEqual(p.tracks.map(t=>t.instrument),['drums','bass'])
    assert.equal(p.tracks[1].pizzicato,true)
    for(const t of p.tracks){
      const bank=t.instrument==='drums'?StudioKit:StudioBass
      assert.ok(t.notes.length)
      for(const n of t.notes)assert.ok(bank.get(n.pitch)?.length)
    }
  }
})
