'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['project','studio/kit','audio','lab/ear-score'])require('../web/'+file+'.js')
const {lessons,make,difference,label}=EarScore
const sample=id=>lessons.find(l=>l.id===id)

test('Kulak çalışmalarında üç konu, her konuda altı kısa ve farklı örnek var',()=>{
 const [first]=lessons
 assert.deepEqual(first.options,[60,62])
 assert.equal(first.answer[0],60)
 for(const kind of ['melody','rhythm','mixed']){
  const group=lessons.filter(l=>l.kind===kind)
  assert.equal(group.length,6)
  assert.equal(new Set(group.map(l=>l.answer.join())).size,group.length)
 }
 assert.equal(lessons.length,18)
 for(const key of ['id','title'])assert.equal(new Set(lessons.map(l=>l[key])).size,lessons.length)
 for(const l of lessons){
  assert.match(l.id,/^[a-z0-9-]+$/)
  for(const [key,limit] of Object.entries({title:26,why:114,listen:89,task:99})){
   assert.ok(l[key].trim()&&l[key].length<=limit,l.id+' '+key)
  }
  assert.equal(l.answer.length,4)
  assert.ok(l.options.length>=2&&l.options.length<=8)
  assert.ok(l.answer.every(n=>l.options.includes(n)))
  assert.ok(l.answer.some(n=>n>0))
  if(l.kind==='melody')assert.ok(!l.options.includes(0))
  if(l.kind==='mixed')assert.ok(l.answer.includes(0))
  const labels=l.options.map(n=>label(l,n))
  assert.equal(new Set(labels).size,l.options.length)
  assert.ok(labels.every(s=>s&&s!=='Boş'))
  if(l.kind==='rhythm')assert.ok(l.options.every(n=>[0,1,2].includes(n)))
  else assert.ok(l.options.every(n=>[0,60,62,64,65,67,69,71,72].includes(n)))
 }
})

test('Piyano ve davul örnekleri Stüdyo’ya bağımsız birer ölçü olarak aktarılır',()=>{
 for(const lesson of lessons){
  const original=structuredClone(lesson)
  const project=make(lesson)
  assert.deepEqual(Score.validate(project,Sound.instruments),project)
  assert.deepEqual([project.bars,project.meter,project.bpm],[1,4,lesson.bpm])
  assert.equal(project.tracks.length,1)
  const part=project.tracks[0],drums=lesson.kind==='rhythm'
  assert.equal(part.instrument,drums?'drums':'piano')
  for(const [beat,value] of lesson.answer.entries()){
   const found=part.notes.filter(n=>Math.floor(n.at)===beat)
   const count=drums?value:Number(value>0)
   assert.equal(found.length,count)
   found.forEach((n,i)=>{
    assert.deepEqual([n.pitch,n.at,n.duration],[drums?38:value,beat+i/count,1/count])
    assert.ok(n.velocity>0)
   })
  }
  part.notes.length=0
  assert.ok(make(lesson).tracks[0].notes.length>0)
  assert.deepEqual(lesson,original)
 }
})

test('Boş cevap ile bilinçli sus aynı süreyi korur ama ayrı değerlendirilir',()=>{
 const l=sample('ear-nefes')
 const blank=[60,null,62,60]
 assert.equal(label(l,null),'Boş')
 assert.equal(label(l,0),'Sus')
 assert.deepEqual(make(l,blank),make(l))
 assert.deepEqual(difference(l,blank).map(r=>r.ok),[true,false,true,true])
 assert.match(difference(l,blank)[1].hint,/boş/)
 assert.equal(difference(l,l.answer)[1].ok,true)
 assert.equal(make(l,[]).tracks[0].notes.length,0)
 assert.ok(difference(l,[]).every(r=>!r.ok))
 assert.deepEqual(make(l,[null,0,null,62]).tracks[0].notes.map(n=>n.at),[3])
 assert.throws(()=>make(l,[38]),/seç/)
})

test('Bir tuşu değiştirmek yalnız o vuruşun sonucunu değiştirir ve dinleme ipucu verir',()=>{
 for(const lesson of lessons){
  const correct=difference(lesson,lesson.answer)
  assert.equal(correct.length,4)
  assert.ok(correct.every(r=>r.ok&&r.hint))
  for(let i=0;i<4;i++){
   const target=lesson.answer[i]
   for(const choice of lesson.options){
    if(choice===target)continue
    const sequence=lesson.answer.slice()
    sequence[i]=choice
    const result=difference(lesson,sequence)
    const {ok,hint}=result[i]
    assert.equal(ok,false)
    assert.ok(hint.trim())
    for(let j=0;j<4;j++)if(j!==i)assert.deepEqual(result[j],correct[j])
    if(lesson.kind==='rhythm')assert.match(hint,choice<target?/daha çok/:/daha az/)
    else if(!target||!choice)assert.match(hint,choice?/Fazladan/:/bir ses/)
    else {
     assert.match(hint,choice<target?/daha ince/:/daha kalın/)
     assert.doesNotMatch(hint,/\b(Do|Re|Mi|Fa|Sol|La|Si)\b/)
    }
   }
  }
 }
})

test('İki Do karışmaz. Bir davul sesi ile iki yarım vuruş ayrı adlandırılır',()=>{
 const melody=sample('ear-oktav'),rhythm=sample('ear-giris')
 assert.deepEqual(melody.options.map(n=>label(melody,n)),['Do','Re','Mi','Fa','Sol','La','Si','İnce Do'])
 assert.deepEqual([0,1,2].map(n=>label(rhythm,n)),['Sus','Tek','İki'])
})

test('WAV dosyasında ilk sus sessiz kalır ve ikinci vuruşta davul iki kez başlar',async()=>{
 const l=sample('ear-giris')
 const wav=Buffer.from(await (await Sound.wav(make(l))).arrayBuffer())
 const framesPerBeat=wav.readUInt32LE(24)*60/l.bpm
 const offset=beat=>44+4*Math.round(beat*framesPerBeat)
 const audible=(a,b)=>wav.subarray(offset(a),offset(b)).some(x=>x!==0)
 assert.equal(wav.length,offset(4))
 assert.ok(!audible(0,1))
 assert.ok(audible(1,1.1))
 assert.ok(audible(1.5,1.6))
})
