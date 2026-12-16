// Endless ear-training drills built on the same audio and score primitives,
// without mutating the 18 guided lessons or their saved progress.
;(() => {
 'use strict'
 const kinds=[
  ['interval','Aralık tanı'],
  ['chord','Akor rengi'],
  ['melody','Sonsuz ezgi'],
  ['rhythm','Sonsuz ritim']
 ]
 const NOTE_NAMES=['Do','Do♯','Re','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si']
 const pitchName=p=>NOTE_NAMES[p%12]+(Math.floor(p/12)-1)
 const INTERVALS=[
  [1,'Küçük ikili'],
  [2,'Büyük ikili'],
  [3,'Küçük üçlü'],
  [4,'Büyük üçlü'],
  [5,'Tam dörtlü'],
  [7,'Tam beşli'],
  [8,'Küçük altılı'],
  [12,'Oktav']
 ]
 const CHORDS=[
  ['Majör',[0,4,7]],
  ['Minör',[0,3,7]],
  ['Eksilmiş',[0,3,6]],
  ['Dominant yedili',[0,4,7,10]],
  ['Majör yedili',[0,4,7,11]]
 ]
 const SCALE=[60,62,64,65,67,69,71,72]
 const TONES={60:'Do',62:'Re',64:'Mi',65:'Fa',67:'Sol',69:'La',71:'Si',72:'İnce Do'}
 const RHYTHM_NAMES={0:'Sus',1:'Tek',2:'İki'}
 const STORAGE_KEY='pdm.earPractice'

 const randIndex=(len,rng)=>Math.min(len-1,Math.max(0,Math.floor(rng()*len)))
 const pick=(arr,rng)=>arr[randIndex(arr.length,rng)]
 function shuffle(arr,rng){
  const out=arr.slice()
  for(let i=out.length-1;i>0;i--){
   const j=randIndex(i+1,rng)
   const tmp=out[i];out[i]=out[j];out[j]=tmp
  }
  return out
 }
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))

 function genInterval(rng){
  const root=60+randIndex(8,rng)
  const target=pick(INTERVALS,rng)
  const [semi,label]=target
  const others=shuffle(INTERVALS.filter(x=>x[0]!==semi),rng).slice(0,3)
  const options=shuffle([target,...others],rng)
  const choices=options.map(x=>x[1])
  const answerIndex=options.findIndex(x=>x[0]===semi)
  const high=root+semi
  return {
   id:'ep-interval-'+root+'-'+semi,
   kind:'interval',
   title:'Aralık tanı',
   prompt:'İki sesi dinle ve aralarındaki aralığı seç.',
   answerIndex,
   choices,
   explain:pitchName(root)+' → '+pitchName(high)+': '+label+' ('+semi+' yarım ses).',
   score:Score.fromLesson({title:'Aralık tanı',bpm:84,notes:[root,high]},'piano'),
   altScore:Score.fromLesson({title:'Aralık tanı · Birlikte',bpm:84,notes:[{n:[root,high],d:2}]},'piano'),
   canStudio:false
  }
 }

 function genChord(rng){
  const root=60+randIndex(6,rng)
  const target=pick(CHORDS,rng)
  const [label,offsets]=target
  const others=shuffle(CHORDS.filter(x=>x[0]!==label),rng).slice(0,3)
  const options=shuffle([target,...others],rng)
  const choices=options.map(x=>x[0])
  const answerIndex=options.findIndex(x=>x[0]===label)
  const pitches=offsets.map(d=>root+d)
  const info=Score.identify(pitches)
  const notesText=info?info.labels.join(' – '):pitches.map(pitchName).join(' – ')
  const chordName=info?info.name:(pitchName(root)+' '+label.toLocaleLowerCase('tr'))
  return {
   id:'ep-chord-'+root+'-'+offsets.join('-'),
   kind:'chord',
   title:'Akor rengi',
   prompt:'Duyduğun akorun türünü seç.',
   answerIndex,
   choices,
   explain:chordName+': '+notesText+' seslerinden oluşur.',
   score:Score.fromLesson({title:'Akor rengi',bpm:84,notes:[{n:pitches,d:2}]},'piano'),
   altScore:Score.fromLesson({title:'Akor rengi · Arpej',bpm:84,
    notes:pitches.map((p,i)=>({n:p,d:i===pitches.length-1?1.5:0.5}))},'piano'),
   canStudio:false
  }
 }

 const formatMelody=seq=>seq.map(p=>TONES[p]).join(' – ')
 function genMelody(rng){
  const starts=[0,2,4]
  let idx=pick(starts,rng)
  const indices=[idx]
  const stepPool=[-2,-1,-1,1,1,2,-3,3]
  for(let beat=1;beat<4;beat++){
   const options=stepPool.filter(d=>idx+d>=0&&idx+d<SCALE.length)
   let delta=pick(options,rng)
   if(beat===3&&new Set(indices).size===1&&indices[0]+delta===idx){
    delta=options.find(d=>idx+d!==idx)||1
   }
   idx=clamp(idx+delta,0,SCALE.length-1)
   indices.push(idx)
  }
  if(new Set(indices).size<2){
   indices[3]=indices[0]<SCALE.length-1?indices[0]+1:indices[0]-1
  }
  const seq=indices.map(i=>SCALE[i])
  const answerLabel=formatMelody(seq)
  const seen=new Set([answerLabel])
  const distractors=[]
  const addCandidate=candIdx=>{
   if(distractors.length>=3)return
   const cand=candIdx.map(i=>SCALE[i])
   const label=formatMelody(cand)
   if(!seen.has(label)){
    seen.add(label)
    distractors.push(cand)
   }
  }
  const mutations=[
   ()=>[indices[0],indices[1],indices[2],clamp(indices[3]+pick([-2,-1,1,2],rng),0,SCALE.length-1)],
   ()=>[indices[0],clamp(2*indices[0]-indices[1],0,SCALE.length-1),clamp(2*indices[0]-indices[2],0,SCALE.length-1),clamp(2*indices[0]-indices[3],0,SCALE.length-1)],
   ()=>[indices[0],indices[1],clamp(indices[2]+pick([-2,-1,1,2],rng),0,SCALE.length-1),indices[3]],
   ()=>[indices[0],clamp(indices[1]+pick([-2,-1,1,2],rng),0,SCALE.length-1),indices[2],indices[3]],
   ()=>[indices[0],indices[2],indices[1],indices[3]]
  ]
  for(let attempt=0;attempt<24&&distractors.length<3;attempt++){
   addCandidate(pick(mutations,rng)())
  }
  for(const pos of [3,2,1,0]){
   for(const delta of [1,-1,2,-2,3,-3]){
    if(distractors.length>=3)break
    const next=indices.slice()
    next[pos]=clamp(next[pos]+delta,0,SCALE.length-1)
    addCandidate(next)
   }
  }
  const allSeq=shuffle([seq,...distractors],rng)
  const choices=allSeq.map(formatMelody)
  const answerIndex=choices.indexOf(answerLabel)
  const dir=seq[3]>seq[0]?'yukarı doğru bitiyor':seq[3]<seq[0]?'aşağı doğru bitiyor':'başladığı sese dönüyor'
  const makeScore=()=>Score.fromLesson({title:'Sonsuz ezgi',bpm:84,notes:seq},'piano')
  return {
   id:'ep-melody-'+seq.join('-'),
   kind:'melody',
   title:'Sonsuz ezgi',
   prompt:'Dört vuruşluk ezgiyi dinle ve doğru sırayı seç.',
   answerIndex,
   choices,
   explain:'Doğru ezgi: '+answerLabel+' ('+dir+').',
   score:makeScore(),
   canStudio:true,
   studioScore:makeScore()
  }
 }

 const formatRhythm=seq=>seq.map(v=>RHYTHM_NAMES[v]).join(' · ')
 function makeRhythmScore(seq){
  const notes=[]
  for(let i=0;i<4;i++){
   if(seq[i]===0)notes.push(0)
   else if(seq[i]===1)notes.push(38)
   else notes.push({n:38,d:.5},{n:38,d:.5})
  }
  return Score.fromLesson({title:'Sonsuz ritim',bpm:84,notes},'drums')
 }
 function genRhythm(rng){
  const pool=[1,1,2,2,0]
  const seq=[0,1,2,3].map(()=>pick(pool,rng))
  for(let i=0;i<4&&seq.filter(v=>v>0).length<2;i++){
   if(seq[i]===0)seq[i]=pick([1,2],rng)
  }
  const answerLabel=formatRhythm(seq)
  const seen=new Set([answerLabel])
  const distractors=[]
  const addCandidate=cand=>{
   if(distractors.length>=3)return
   if(cand.filter(v=>v>0).length<2)return
   const label=formatRhythm(cand)
   if(!seen.has(label)){
    seen.add(label)
    distractors.push(cand)
   }
  }
  const tokens=[1,2,0]
  for(let attempt=0;attempt<24&&distractors.length<3;attempt++){
   const cand=seq.slice()
   const p1=randIndex(4,rng)
   if(attempt%3===0&&p1<3){
    const tmp=cand[p1];cand[p1]=cand[p1+1];cand[p1+1]=tmp
   }else{
    cand[p1]=pick(tokens.filter(t=>t!==cand[p1]),rng)
    if(attempt%2===1){
     const p2=(p1+1+randIndex(3,rng))%4
     cand[p2]=pick(tokens.filter(t=>t!==cand[p2]),rng)
    }
   }
   addCandidate(cand)
  }
  for(let i=3;i>=0&&distractors.length<3;i--){
   for(const t of tokens){
    if(t===seq[i])continue
    const cand=seq.slice()
    cand[i]=t
    addCandidate(cand)
   }
  }
  for(let i=0;i<3&&distractors.length<3;i++){
   for(const t of tokens){
    const cand=seq.slice()
    cand[i]=t
    cand[i+1]=cand[i+1]===1?2:1
    addCandidate(cand)
   }
  }
  const allSeq=shuffle([seq,...distractors],rng)
  const choices=allSeq.map(formatRhythm)
  const answerIndex=choices.indexOf(answerLabel)
  const hits=seq.reduce((sum,v)=>sum+v,0)
  return {
   id:'ep-rhythm-'+seq.join('-'),
   kind:'rhythm',
   title:'Sonsuz ritim',
   prompt:'Dört vuruşluk ritmi dinle ve doğru kalıbı seç.',
   answerIndex,
   choices,
   explain:'Doğru ritim: '+answerLabel+' (toplam '+hits+' davul vuruşu).',
   score:makeRhythmScore(seq),
   canStudio:true,
   studioScore:makeRhythmScore(seq)
  }
 }

 function generate(kind='interval',rng=Math.random){
  if(kind==='interval')return genInterval(rng)
  if(kind==='chord')return genChord(rng)
  if(kind==='melody')return genMelody(rng)
  if(kind==='rhythm')return genRhythm(rng)
  throw new Error('Bilinmeyen çalışma türü: '+kind)
 }

 function loadStats(){
  const def={streak:0,best:0,right:0,total:0}
  try{
   const raw=typeof localStorage!=='undefined'?localStorage.getItem(STORAGE_KEY):null
   if(!raw)return def
   const parsed=JSON.parse(raw)
   return {
    streak:Number.isInteger(parsed?.streak)&&parsed.streak>=0?parsed.streak:0,
    best:Number.isInteger(parsed?.best)&&parsed.best>=0?parsed.best:0,
    right:Number.isInteger(parsed?.right)&&parsed.right>=0?parsed.right:0,
    total:Number.isInteger(parsed?.total)&&parsed.total>=0?parsed.total:0
   }
  }catch{
   return def
  }
 }
 function saveStats(stats){
  try{
   if(typeof localStorage!=='undefined')localStorage.setItem(STORAGE_KEY,JSON.stringify(stats))
  }catch{
   if(typeof toast==='function')toast('Kayıt alanı dolu. Projeni dosya olarak indir.')
  }
 }

 function open(onSendToStudio){
  let kind=kinds[0][0],item=generate(kind),selected=null,altMode=false,slow=false,playing=false
  const stats=loadStats()
  pop('Serbest kulak çalışması','<div class="epModal"></div>')
  const modal=dialog.querySelector('.epModal')

  const scoreEnd=score=>Math.max(1,Math.min(score.bars*score.meter,
   score.tracks.flatMap(t=>t.notes).reduce((m,n)=>Math.max(m,n.at+n.duration),0)))

  function stop(){
   Sound.stop()
   if(!playing)return
   playing=false
   updateListenLabel()
  }

  function updateListenLabel(){
   const b=modal.querySelector('[data-ep="listen"]')
   if(!b)return
   b.innerHTML=ico(playing?'stop':'play')+(playing?'Durdur':'Dinle')
   b.setAttribute('aria-label',playing?'Durdur':'Soruyu dinle')
  }

  function listen(){
   if(playing){stop();return}
   const base=altMode&&item.altScore?item.altScore:item.score
   const scoreCopy={...base,bpm:slow?Math.round(base.bpm*.72):base.bpm}
   const to=scoreEnd(scoreCopy)
   playing=true
   updateListenLabel()
   try{
    Sound.playRegion(scoreCopy,{from:0,to,onEnd(){
     if(!dialog.open||!modal.isConnected){playing=false;return}
     playing=false
     updateListenLabel()
    }})
   }catch(e){
    playing=false
    updateListenLabel()
    if(typeof toast==='function')toast(e.message)
   }
  }

  function paint(){
   const answered=selected!==null
   const ok=answered&&selected===item.answerIndex
   const altLabel=item.kind==='interval'?'Birlikte':item.kind==='chord'?'Arpej':''
   const msgClass=answered?(ok?'epOk':'epBad'):''
   const msgText=answered?'<b>'+(ok?'Doğru!':'Tekrar dinle.')+'</b>'+esc(item.explain):esc(item.prompt)
   modal.innerHTML='<div class="epHead">'+select('epKind','Çalışma türü',kinds,kind)+
    '<span class="epStats">Seri: '+stats.streak+' · Doğru: '+stats.right+'/'+stats.total+'</span></div>'+
    '<div class="epControls"><button data-ep="listen" class="white"></button>'+
    (item.altScore?'<button data-ep="alt" aria-pressed="'+altMode+'">'+esc(altLabel)+'</button>':'')+
    '<button data-ep="slow" aria-pressed="'+slow+'">Yavaş</button></div>'+
    '<p class="epMsg '+msgClass+'" aria-live="polite">'+msgText+'</p>'+
    '<div class="epChoices">'+item.choices.map((text,i)=>{
     const right=answered&&i===item.answerIndex
     const wrong=answered&&i===selected&&!ok
     const mark=right?'✓':wrong?'×':String(i+1)
     return '<button data-ep="choice:'+i+'" class="item epChoice'+(right?' epRight':wrong?' epWrong':'')+'"'+(answered?' disabled':'')+'><span>'+mark+'</span>'+esc(text)+'</button>'
    }).join('')+'</div>'+
    '<div class="epFoot"><button data-ep="next" class="'+(answered&&!item.canStudio?'primary':'')+'">Yeni soru</button>'+
    (answered&&item.canStudio?'<button data-ep="studio" class="primary">'+ico('note')+'Stüdyo’da aç</button>':'')+'</div>'
   updateListenLabel()
   modal.querySelector('#epKind').onchange=e=>{
    stop()
    kind=e.target.value
    altMode=false
    selected=null
    item=generate(kind)
    paint()
   }
   modal.onclick=e=>{
    const b=e.target.closest('[data-ep]')
    if(!b||b.disabled)return
    const [cmd,val]=b.dataset.ep.split(':')
    if(cmd==='listen'){listen();return}
    if(cmd==='alt'){
     const resume=playing
     stop();altMode=!altMode
     b.setAttribute('aria-pressed',String(altMode))
     if(resume)listen()
     return
    }
    if(cmd==='slow'){
     const resume=playing
     stop();slow=!slow
     b.setAttribute('aria-pressed',String(slow))
     if(resume)listen()
     return
    }
    if(cmd==='choice'&&selected===null){
     selected=+val
     stats.total+=1
     if(selected===item.answerIndex){
      stats.right+=1
      stats.streak+=1
      stats.best=Math.max(stats.best,stats.streak)
     }else{
      stats.streak=0
     }
     saveStats(stats)
     paint()
     modal.querySelector('[data-ep="next"]')?.focus({preventScroll:true})
     return
    }
    if(cmd==='next'){
     stop()
     selected=null
     item=generate(kind)
     paint()
     return
    }
    if(cmd==='studio'&&selected!==null&&item.canStudio){
     stop()
     dialog.close()
     onSendToStudio?.(item.studioScore)
    }
   }
  }
  const onClose=()=>{playing=false;Sound.stop()}
  dialog.addEventListener('close',onClose,{once:true})
  paint()
 }

 globalThis.EarPractice={kinds,generate,open}
})()
