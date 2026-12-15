'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
require('../web/audio.js')
require('../web/project.js')
require('../web/stage/player.js')

const {defaults,plan,apply,preview}=PlayerEditor
const context=(id='piano',at=0)=>({
  project:{...Score.create(),tracks:[Score.track(id)]},index:0,at,instruments:Sound.instruments
})
const note=(pitch,at=0,duration=1,velocity=.8)=>({pitch,at,duration,velocity})

test('Her çalgıda başlangıç sesi çalınabilir, önizleme ve uygulama özgün projeyi korur',()=>{
  for(const instrument of Sound.instruments){
    const ctx=context(instrument.id,4.25), before=structuredClone(ctx.project)
    const cfg=defaults(ctx)
    if(instrument.id==='drums')cfg.sequence=[36,38]
    const next=apply(ctx,cfg)
    const first=next.tracks[0].notes[0]
    assert.ok(first.pitch>=instrument.low&&first.pitch<=instrument.high,instrument.name)
    assert.equal(first.at,4.25)
    assert.equal(preview(ctx,cfg).tracks[0].notes[0].at,0)
    assert.equal(preview(ctx,cfg,true).tracks[0].notes[0].at,.25)
    next.tracks[0].notes.push(note(60))
    assert.deepEqual(ctx.project,before)
  }
})

test('Çift ses yan yana iki tel ister, viyola üç ve dört sesi arpejle veya ayrı çalgıcılarla çalar',()=>{
  const ctx=context('viola')
  const cfg={...defaults(ctx),mode:'double',root:48,second:55}
  assert.deepEqual(apply(ctx,cfg).tracks[0].notes,[note(48),note(55)])
  assert.throws(()=>apply(ctx,{...cfg,second:52}),/iki tel/)
  for(const [quality,values] of [['major',[48,52,55]],['seventh',[48,52,55,58]]]){
    const chord={...cfg,mode:'chord',quality}
    assert.throws(()=>apply(ctx,{...chord,arrange:'together'}),/sırayla/)
    const arp=apply(ctx,{...chord,arrange:'arp'})
    assert.deepEqual(arp.tracks[0].notes,values.map((p,i)=>note(p,i)))
    const split=apply(ctx,{...chord,arrange:'split'})
    assert.deepEqual(split.tracks.map(t=>t.notes),values.map(p=>[note(p)]))
  }
})

test('Pizzicato tüm yaylılarda partiyi ve önizlemeyi etkiler, yay seçilince geri alınır',()=>{
  for(const id of ['violin','viola','cello','bass']){
    const ctx=context(id,2)
    ctx.project.tracks[0].notes=[note(57)]
    const cfg={...defaults(ctx),technique:'pizzicato'}
    assert.equal(preview(ctx,cfg).tracks[0].pizzicato,true)
    const project=apply(ctx,cfg)
    assert.equal(project.tracks[0].pizzicato,true)
    assert.equal(project.tracks[0].notes.length,2)
    const again={...ctx,project,at:3}
    assert.equal(defaults(again).technique,'pizzicato')
    assert.equal(apply(again,{...defaults(again),technique:'bow'}).tracks[0].pizzicato,undefined)
    assert.equal(ctx.project.tracks[0].pizzicato,undefined)
  }
})

test('Üflemelide kısa dil sesi kısaltır, adım yerleri ve sus korunur',()=>{
  const ctx=context('flute')
  const cfg={...defaults(ctx),bar:2,beat:3.5,mode:'melody',sequence:[60,null,62,60],
    technique:'short',duration:.75,velocity:.46}
  const next=apply(ctx,cfg)
  assert.deepEqual(next.tracks[0].notes,[note(60,6.5,.375,.46),note(62,8,.375,.46),note(60,8.75,.375,.46)])
  assert.equal(next.bars,3)
  assert.throws(()=>apply(ctx,{...cfg,mode:'chord',arrange:'together'}),/sırayla/)
  assert.throws(()=>apply(ctx,{...cfg,mode:'double'}),/iki tel/)
  assert.throws(()=>apply(ctx,{...cfg,sequence:[59]}),/sınırları/)
  assert.throws(()=>apply(ctx,{...cfg,technique:'pizzicato'}),/çalım/)
})

test('Akoru dağıtmak yeni koltuklar açar, seçilen çalgının dışındaki müzisyenlere dokunmaz',()=>{
  const ctx=context('clarinet',4.5)
  ctx.project.tracks[0].seat={x:.32,z:.5}
  ctx.project.tracks.unshift({...Score.track(),notes:[note(48,3,2),note(64,5),note(72,7.5,2)]})
  ctx.project.bars=3
  ctx.index=1
  const cfg={...defaults(ctx),mode:'chord',arrange:'split',quality:'minor'}
  const next=apply(ctx,cfg)
  assert.deepEqual(next.tracks.slice(1).map(t=>t.seat),[{x:.32,z:.5},undefined,undefined])
  assert.deepEqual(next.tracks[0],ctx.project.tracks[0])
  assert.deepEqual(preview(ctx,cfg).tracks.map(t=>t.notes),[[note(60)],[note(63)],[note(67)]])
  const band=preview(ctx,cfg,true)
  assert.deepEqual(band.tracks[0].notes,[note(48),note(64,1),note(72,3.5,.5)])
  assert.deepEqual(band.tracks[1].notes,[note(60,.5)])
  while(ctx.project.tracks.length<Score.MAX_TRACKS)ctx.project.tracks.push(Score.track())
  assert.throws(()=>apply(ctx,cfg),/yer kalmadı/)
})

test('Davul ritminde çift vuruş araya hafif bir darbe ekler',()=>{
  const ctx=context('drums')
  const cfg={...defaults(ctx),technique:'doubleHit',sequence:[36,null,38]}
  assert.deepEqual(apply(ctx,cfg).tracks[0].notes,[
    note(36,0,.25),note(36,.25,.25,.52),note(38,1,.25),note(38,1.25,.25,.52)
  ])
  assert.throws(()=>apply(ctx,{...cfg,sequence:[60]}),/sınırları/)
  assert.throws(()=>apply(ctx,{...cfg,mode:'note'}),/çalgıya/)
})

test('Çakışan notalar açık onay gerektirir. Sus ve adım sınırına denk gelen notalar korunur',()=>{
  const ctx=context('piano',1)
  const original=[note(48),note(52,.5,1),note(67,2),note(50,4)]
  ctx.project.tracks[0].notes=structuredClone(original)
  const cfg={...defaults(ctx),mode:'melody',sequence:[60,null,62]}
  assert.deepEqual(plan(ctx,cfg).conflicts,[original[1]])
  assert.throws(()=>apply(ctx,cfg),/onayla/)
  assert.throws(()=>apply(ctx,cfg,1),/onayla/)
  preview(ctx,cfg,true)
  const next=apply(ctx,cfg,true)
  assert.deepEqual(next.tracks[0].notes,[original[0],note(60,1),original[2],note(62,3),original[3]])
  assert.deepEqual(ctx.project.tracks[0].notes,original)
})

test('Piyano akoru eşzamanlı, ezgi sırayla yazılır. Kesirli başlangıç ve proje sınırı korunur',()=>{
  const ctx=context('piano',1/480)
  const cfg={...defaults(ctx),mode:'chord'}
  assert.deepEqual(apply(ctx,cfg).tracks[0].notes,[60,64,67].map(n=>note(n,1/480)))
  assert.throws(()=>apply(ctx,{...cfg,bar:128,beat:4,arrange:'arp'}),/128/)
  assert.throws(()=>apply(ctx,{...cfg,beat:5}),/vuruş/)
  assert.throws(()=>apply(ctx,{...cfg,velocity:0}),/Şiddet/)
  assert.throws(()=>apply(ctx,{...cfg,duration:0}),/Süre/)
  assert.throws(()=>apply(ctx,{...cfg,mode:'melody',sequence:[null]}),/ses seç/)
  assert.throws(()=>apply(ctx,{...cfg,mode:'melody',sequence:Array(9).fill(60)}),/sekiz/)
})

test('Birlikte dinle sessiz müzisyeni geçici açar, özgün mikseri ve ritim kaynağını korur',()=>{
  const ctx=context('drums',4)
  const t=ctx.project.tracks[0]
  Object.assign(t,{volume:0,mute:true,simpleRhythm:true,notes:[note(42,0,.5)]})
  ctx.project.tracks.push({...Score.track('piano'),solo:true,notes:[note(60,4)]})
  const before=structuredClone(ctx.project)
  const cfg={...defaults(ctx),sequence:[36,42]}
  const band=preview(ctx,cfg,true)
  assert.equal(band.tracks[0].mute,false)
  assert.ok(band.tracks[0].volume>0&&band.tracks[0].solo)
  assert.deepEqual(band.tracks[1].notes,[note(60)])
  const next=apply(ctx,cfg)
  assert.deepEqual(next.tracks[0],{...t,notes:[...t.notes,note(36,4,.5),note(42,4.5,.5)]})
  assert.deepEqual(ctx.project,before)
})

test('Standart gitarlar her sesi ayrı telde ve tek el konumunda çalar. Açık teller erişimi sınırlamaz',()=>{
  for(const id of ['guitar','electricguitar']){
    assert.deepEqual(PlayerEditor.fingering(id,[48,52,55]),[
      {string:5,fret:3},{string:4,fret:2},{string:3,fret:0}
    ])
    assert.equal(PlayerEditor.fingering(id,[40,44,47]),null) // Mi ve Sol♯ yalnız 6. telde
    assert.equal(PlayerEditor.fingering(id,[50,54,57,60]),null) // Dört ayrı tel var ama erişim yetmiyor
    assert.ok(PlayerEditor.fingering(id,[45,49,52,55]))
    const ctx=context(id), cfg={...defaults(ctx),mode:'chord',root:40}
    assert.throws(()=>apply(ctx,cfg),/Arpej/)
    assert.deepEqual(apply(ctx,{...cfg,arrange:'arp'}).tracks[0].notes,[note(40),note(44,1),note(47,2)])
    assert.deepEqual(apply(ctx,{...cfg,arrange:'split'}).tracks.map(t=>t.notes),[[note(40)],[note(44)],[note(47)]])
    const inverted={...cfg,arrange:'inversion'}
    assert.deepEqual(apply(ctx,inverted).tracks[0].notes,[note(44),note(47),note(52)])
    assert.deepEqual(preview(ctx,inverted).tracks[0].notes,apply(ctx,inverted).tracks[0].notes)
    assert.throws(()=>apply(ctx,{...inverted,quality:'seventh',root:41}),/Arpej/)
    assert.throws(()=>apply(ctx,{...inverted,root:39}),/sınırları/)
  }
})

test('Ukulelenin yüksek Sol teli dördüncüdür. Do majör için üç açık tel yeter',()=>{
  assert.deepEqual(PlayerEditor.fingering('ukulele',[60,64,67,69]),[
    {string:3,fret:0},{string:2,fret:0},{string:4,fret:0},{string:1,fret:0}
  ])
  assert.equal(PlayerEditor.fingering('ukulele',[55,60,64]),null)
  const ctx=context('ukulele')
  assert.deepEqual(apply(ctx,{...defaults(ctx),mode:'chord'}).tracks[0].notes,[note(60),note(64),note(67)])
})

test('Gitar ve ukulele akorlarında her tel önerisi tam perde yüksekliğini verir',()=>{
  for(const [id,open] of [['ukulele',[69,64,60,67]],['guitar',[64,59,55,50,45,40]],['electricguitar',[64,59,55,50,45,40]]]){
    const ctx=context(id), inst=ctx.instruments.find(i=>i.id===id)
    for(const intervals of [[0,4,7],[0,3,7],[0,4,7,10],[0,4,7,11],[0,3,7,10]]){
      for(let root=inst.low;root<=inst.high-intervals.at(-1);root++){
        const pitches=intervals.map(n=>n+root)
        const grip=PlayerEditor.fingering(id,pitches)
        if(!grip)continue
        assert.equal(new Set(grip.map(n=>n.string)).size,pitches.length)
        assert.deepEqual(grip.map(n=>open[n.string-1]+n.fret),pitches)
        const frets=grip.map(n=>n.fret).filter(Boolean)
        assert.ok(frets.every(n=>n>=1&&n<=(id==='ukulele'?15:24)))
        assert.ok(Math.max(...frets)-Math.min(...frets)<=3)
      }
    }
  }
})
