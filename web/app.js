'use strict';
const VERSION='0.9.0'
const $=s=>document.querySelector(s)
const $$=s=>Array.from(document.querySelectorAll(s))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icons={
 phones:'M3 15v-3a9 9 0 0 1 18 0v3M7 13H5a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2ZM17 13h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2Z',
 play:'M6 4l13 8-13 8Z',stop:'M5 5h14v14H5Z',left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
 prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',down:'m6 9 6 6 6-6',add:'M12 4v16M4 12h16',close:'M5 5l14 14M5 19 19 5',
 volume:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14',note:'M8 17V6l12-3v12M8 10l12-3M8 17a3 2.5 0 1 0-6 0 3 2.5 0 0 0 6 0M20 15a3 2.5 0 1 0-6 0 3 2.5 0 0 0 6 0',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.2',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5m0-9v.2',
 menu:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
 undo:'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-2',redo:'m16 4 5 5-5 5M21 9H10a6 6 0 0 0 0 12h2',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 settings:'M3 6h5m4 0h9M8 4v4h4V4ZM3 17h10m4 0h4m-8-2v4h4v-4Z',
 box:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5m-9 5v10'
}
function ico(id){
 if(!id)return ''
 return '<svg viewBox="0 0 24 24" stroke="currentColor" fill="'+(['play','stop'].includes(id)?'currentColor':'none')+'" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[id]+'"/></svg>'
}
function btn(action,text,cls='',ic='',opts=''){
 return '<button data-action="'+action+'" class="'+cls+'" '+opts+'>'+ico(ic)+text+'</button>'
}
function square(action,label,icon,cls=''){
 return btn(action,'','square '+cls,icon,'title="'+label+'" aria-label="'+label+'"')
}
function options(values,current){
 return values.map(([id,value])=>'<option value="'+esc(id)+'" '+(id===current?'selected':'')+'>'+esc(value)+'</option>').join('')
}
function select(id,label,values,current){
 return '<select id="'+id+'" aria-label="'+label+'">'+options(values,current)+'</select>'
}
function read(k,def){
 try{return JSON.parse(localStorage.getItem('pdm.'+k))??def}catch{return def}
}
function save(k,data){
 try{localStorage.setItem('pdm.'+k,JSON.stringify(data))}catch{toast('Kayıt alanı dolu. Projeni dosya olarak indir.')}
}
let toastClock
function toast(message){
 const item=$('#toast')
 item.textContent=message
 item.hidden=false
 clearTimeout(toastClock)
 toastClock=setTimeout(()=>item.hidden=true,3000)
}
const dialog=$('dialog')
function pop(title,body,footer=''){
 halt()
 dialog.innerHTML='<div class="spread"><h2 id="popTitle">'+esc(title)+'</h2>'+square('close','Kapat','close','plain')+'</div><div class="dialogBody">'+body+'</div>'+footer
 if(!dialog.open)dialog.showModal()
 else $('dialog button')?.focus({preventScroll:true})
}
let stageView=null,deskView=null,easyView=null
let simple=true,stageOrigin='easy'
let labView=null,labRoute=''
function enterEar(route=''){
 labRoute=route
 changeMode('ear')
}
function enterLab(route=''){
 if(EarScore.lessons.some(l=>l.id===route))return enterEar(route)
 labRoute=route
 changeMode('lab')
}
function closeEasy(){
 if(!easyView)return
 easyView.dispose()
 easyView=null
}
function showEditor(easy){
 closeStage()
 simple=easy
 changeMode('studio')
}
function closeDesk(){
 if(!deskView)return
 deskView.dispose()
 deskView=null
 // The compact keyboard editor moves on a quarter-beat grid.
 state.at=Math.floor(state.at*4)/4
 state.bar=Math.floor(state.at/project.meter)
 state.octave=octaveForTrack()
}
function closeStage(){
 closeEasy()
 closeDesk()
 if(stageView){stageView.dispose();stageView=null}
}
function leaveStage(){
 halt();closeStage()
 if(stageOrigin==='desk')openDesk()
 else{simple=stageOrigin!=='notes';render()}
}
function changeMode(mode){
 if(labView){labView.dispose();labView=null}
 if(mode!=='studio'){closeStage();simple=true;stageOrigin='easy'}
 halt()
 dialog.close()
 state.mode=mode
 practiceIndex=0
 state.octave=mode==='instrument'?defaultOctave(inst()):mode==='studio'?octaveForTrack():lessonOctave()
 render()
}
const intro=Teaching.intro
const list=[intro,...lessons]
const instruments=Sound.instruments
const getInstrument=id=>instruments.find(i=>i.id===id)||instruments[0]
const rawScale=read('scale','off')
const state={mode:'learn',lesson:Math.max(0,Math.min(list.length-1,+read('lesson',0)||0)),complete:new Set(read('done',[])),
 instrument:'piano',topic:0,octave:4,track:0,bar:0,at:0,duration:1,chord:false,repeat:false,velocity:.8,
 scale:SandboxTemplates.scales.some(s=>s.id===rawScale)?rawScale:'off'}
let phrase=read('phrase',[])
const params=new URLSearchParams(location.search)
if(params.get('ders')==='0')state.lesson=0
const fromWorkshop=params.get('ezgi')
if(fromWorkshop&&/^(6[0-9]|7[0-2])(,(6[0-9]|7[0-2])){3}$/.test(fromWorkshop)){
 phrase=fromWorkshop.split(',').map(Number)
 state.lesson=0
 save('lesson',0);save('phrase',phrase)
 try{history.replaceState(null,'',location.pathname)}catch{}
}
let practiceIndex=0
if(!Array.isArray(phrase)||phrase.length>4||!phrase.every(n=>Number.isInteger(n)&&n>=12&&n<=119))phrase=[]
let project
try{project=Score.validate(read('project',Score.create()),instruments)}catch{project=Score.create()}
const inst=()=>getInstrument(state.instrument)
const track=()=>project.tracks[state.track]
const current=()=>list[state.lesson]
const topicNames=['Tanı','Teknik','Parçalar','Görev']
const instrumentDemo=i=>{
 const n=(defaultOctave(i)+1)*12
 const root=Math.max(i.low,Math.min(i.high-7,n))
 return {title:i.name+' alıştırması',notes:i.id==='drums'?[36,42,38,42]:[root,root+4,root+7,root+4],bpm:86}
}
function lessonOctave(){
 const ps=Notation.events(practice().notes).flatMap(e=>e.ps)
 const covered=oct=>ps.filter(p=>p>=(oct+1)*12&&p<=(oct+2)*12).length
 return [4,3,5,2].sort((a,b)=>covered(b)-covered(a))[0]
}
function defaultOctave(i){if(i.id==='drums')return 2;return Math.max(Math.ceil(i.low/12)-1,Math.min(4,Math.floor(i.high/12)-2))}
function octaveForTrack(){
 const n=track().notes.find(n=>n.at>=state.bar*project.meter)||track().notes[0]
 return n?Math.min(8,Math.max(0,Math.floor(n.pitch/12)-1)):defaultOctave(getInstrument(track().instrument))
}
function arrangement(l,id='piano'){
 const p=Score.fromLesson(l,id)
 if(l.title==='Motiften topluluğa'){
   p.tracks=['violin','viola','cello'].map((id,index)=>{
    const t=Score.track(id)
    t.notes=p.tracks[0].notes.filter(n=>index===0?n.pitch>=72:index===1?n.pitch>=59&&n.pitch<72:n.pitch<59)
    return t
   })
 }
 return p
}
function practice(){
 if(state.mode==='instrument')return instrumentDemo(inst())
 if(!state.lesson&&phrase.length)return {...intro,notes:phrase}
 return current()
}
function sample(){
 return arrangement(practice(),state.mode==='instrument'?state.instrument:'piano')
}
function keyboard(){
 let whites=0,html=''
 for(let i=0;i<13;i++){
   const black=[1,3,6,8,10].includes(i),pitch=(state.octave+1)*12+i
   const label=Notation.name(pitch,true)
   html+='<button class="key '+(black?'black':'')+'" aria-label="'+label+'" title="'+label+'" data-note="'+pitch+'" '+(black?'style="left:calc('+whites*12.5+'% - 4.3%)"':'')+'>'+(black?'':Notation.name(pitch))+'</button>'
   if(!black)whites++
 }
 return '<div class="keys" role="group" aria-label="Çalınabilir klavye">'+html+'</div>'
}
function keysMark(target=[],active=[]){
 const markScale=!easyView&&state.mode==='studio'&&state.scale!=='off'&&track().instrument!=='drums'
 $$('.key').forEach(k=>{
  const note=+k.dataset.note
  k.classList.toggle('target',target.includes(note))
  k.classList.toggle('lit',active.includes(note))
  if(!easyView&&k.hasAttribute('data-note'))k.classList.toggle('inScale',markScale&&SandboxTemplates.inScale(state.scale,note))
 })
}
let playing=false,clock=0,lightTime=0
function startLabel(){
 if(state.mode==='studio')return 'Çal'
 if(state.mode==='instrument'||state.lesson)return 'Dinle'
 return Teaching.first(phrase).play
}
function playerLabel(){
 const p=$('[data-action=play]')
 if(p){const name=playing?'Durdur':startLabel();p.innerHTML=ico(playing?'stop':'play')+name;p.setAttribute('aria-label',name)}
}
function halt(){
 labView?.pause()
 easyView?.pause()
 deskView?.pause()
 Sound.stop()
 clearTimeout(clock);clearTimeout(lightTime)
 playing=false
 playerLabel()
 $$('.playing,.lit').forEach(el=>el.classList.remove('playing','lit'))
}
let pageStart=0
function paintSample(active=-1){
 const events=Notation.events(practice().notes)
 const score=$('#score'), small=score.clientWidth<550||score.clientHeight<175
 const chords=events.some(e=>e.ps.length>1)
 const size=chords?(small?2:4):small?4:8
 const pages=Math.ceil(events.length/size)
 if(active>=0)pageStart=Math.floor(active/size)*size
 pageStart=Math.floor(pageStart/size)*size
 if(pageStart>=events.length)pageStart=0
 const displayed=events.slice(pageStart,pageStart+size)
 const hideNames=chords&&small
 // Leave room for the lowest key even before the learner plays it.
 const lowestKey=state.mode==='learn'&&!state.lesson?60:null
 score.innerHTML=Notation.staff(displayed,active-pageStart,small?440:644,hideNames,events,lowestKey)
 const more=$('[data-action=pageScore]')
 more.hidden=pages<2
 more.innerHTML=(Math.floor(pageStart/size)+1)+' / '+pages+ico('next')
 more.onclick=()=>{halt();pageStart=(pageStart+size)%events.length;if(pageStart<size)pageStart=0;paintSample()}
 const hint=$('#hint')
 if(state.mode==='learn'&&!state.lesson&&active>=0){
  const pitch=events[active].ps[0]
  hint.textContent=(active+1)+'. ses · '+keyName(pitch)
 }else if(hideNames)hint.textContent=(active>=0?[events[active]]:displayed).map(e=>e.ps.map(p=>Notation.name(p)).join('·')||'Sus').join('  /  ')
 else hint.textContent=hint.dataset.text
 keysMark(displayed.flatMap(n=>n.ps),events[active]?.ps||[])
}
function audible(p){
 const solo=p.tracks.some(t=>t.solo)
 return p.tracks.some(t=>!t.mute&&t.volume>0&&(!solo||t.solo)&&t.notes.some(n=>n.velocity>0))
}
function play(){
 if(playing){halt();if(state.mode!=='studio')paintSample();return}
 practiceIndex=0
 const studio=state.mode==='studio'
 const p=studio?project:sample()
 if(!audible(p)){
  toast('Dinlemek için açık bir partiye nota ekle.');return
 }
 playing=true
 playerLabel()
 try{
   const begin=performance.now()
   Sound.play(p,beat=>{
     if(!studio)return
     const bar=Math.floor(beat/project.meter)
     if(bar<project.bars&&state.bar!==bar){
       state.bar=bar;state.at=bar*project.meter;drawEditor()
     }
     $$('[data-beat]').forEach(b=>b.classList.toggle('playing',+b.dataset.beat===beat))
     keysMark([],track().notes.filter(n=>n.at<=beat&&n.at+n.duration>beat).map(n=>n.pitch))
   },()=>{
     playing=false
     if(studio&&state.repeat){play();return}
     halt()
     if(studio)drawEditor();else paintSample()
   },{loop:studio&&state.repeat})
   if(!studio){
     const events=Notation.events(practice().notes)
     let prev=-2
     function update(){
       if(!playing)return
       const t=(performance.now()-begin)*p.bpm/60000
       const active=events.findIndex(n=>t>=n.at&&t<n.at+n.d)
       if(active!==prev){paintSample(active);prev=active}
       clock=setTimeout(update,40)
     }
     update()
   }
 }catch(e){halt();toast(e.message)}
}
function fitType(){
 const stacked=state.mode!=='studio'&&matchMedia('(max-width:920px) and (orientation:portrait)').matches
 $('#app').classList.toggle('large-type',parseFloat(getComputedStyle(document.documentElement).fontSize)>(stacked?16:19))
}
function render(){
 fitType()
 pageStart=0
 const main=$('main')
 main.id=state.mode
 document.querySelectorAll('nav button').forEach(n=>{
  if(n.dataset.mode===(['ear','lab'].includes(state.mode)?'learn':state.mode))n.setAttribute('aria-current','page')
  else n.removeAttribute('aria-current')
 })
 if(state.mode==='lab'||state.mode==='ear'){
  const view=state.mode==='ear'?EarTraining:Workshop
  if(!labView)labView=view.create(main,labRoute,next=>replace(next,null,openDesk))
  return
 }
 if(state.mode==='studio'){
  if(deskView)deskView.refresh()
  else if(stageView)stageView.refresh()
  else if(simple)openEasy()
  else studioUI()
  return
 }
 const learn=state.mode==='learn',l=current(),i=inst()
 const first=learn&&!state.lesson?Teaching.first(phrase):null
 const header=learn?btn('catalog','Dersler','plain','menu')+btn('ear','Kulak','plain','phones','aria-label="Kulak eğitimi"')+btn('lab','Beste atölyesi','plain accent','note'):
 btn('instruments','Çalgı seç','plain','menu')+btn('guide','Nasıl çalarım?','plain accent')
 const units=state.lesson?list.filter(a=>a.unit===l.unit):Array(4).fill(null)
 const rail=learn?'<div class="rail">'+units.map((a,j)=>'<i class="'+((state.lesson?j<=units.indexOf(l):j<phrase.length)?'on':'')+'"></i>').join('')+'</div>':''
 const title=first?first.title:learn?l.title:i.name
 const explanation=first?first.body:learn?l.body:i[['info','technique','parts','role'][state.topic]]
 const actions=learn?btn('detail','Adım adım','plain accent','info')+btn('quiz',state.complete.has(state.lesson)?'Tekrar sına':'Kendini sına','plain','help'):
 topicNames.map((name,index)=>btn('topic:'+index,name,'','','aria-pressed="'+(index===state.topic)+'"')).join('')
 const reminder=learn?'<div class="reminder"><b>Dinle ve dene</b>'+explainWords(first?first.detail:l.detail)+'</div>':
 '<div class="reminder"><b>'+esc(i.family)+'</b>'+explainWords('Ses aralığı')+' · '+Notation.name(i.low,true)+' – '+Notation.name(i.high,true)+'<br>Dinle’ye bas ve sonra yanan tuşları sırayla dene.</div>'
 const material=learn?(state.lesson?btn('before','Geri','','left'):'<a class="button" href="giris/index.html">Sesli atölye</a>')+btn('after',state.lesson===lessons.length?'Bitir':'Devam '+ico('right'),'primary'):
 btn('model','3B metalofon','','box')+btn('practice','Dene','plain accent')+btn('use','Çalgı ekle','primary','add')
 const hint=first?first.hint:learn?nextPrompt():'Ses aralığı · '+Notation.name(i.low,true)+' – '+Notation.name(i.high,true)
 const buttons=btn('play',startLabel(),'white','play')+
 ((!learn||state.lesson>1)?select('practiceOctave','Klavyenin ilk notası',Array.from({length:9},(_,oct)=>[oct,'Do'+oct]),state.octave):'')+
 (first&&phrase.length?square('backNote','Son sesi geri al','undo','plain'):'')+
 btn('send',(first?'Düzenle':'Sandbox')+ico('right'),'plain right accent','','title="Sandbox’ta aç ve çalgı ekle"')
 const meta=learn?(l.title==='Motiften topluluğa'?'Yaylı üçlüsü':'Piyano'):'Çalma örneği'
 const subtitle=learn&&state.lesson<6?meta:meta+' · '+practice().bpm+' BPM'
 main.innerHTML='<aside class="panel"><div><div class="topline">'+header+'</div>'+rail+'</div>'+
 '<section><h1 class="titleline">'+esc(title)+'</h1><p class="copy">'+explainWords(explanation)+'</p><div class="'+(learn?'actions':'instrumentTabs actions')+'">'+actions+'</div></section>'+reminder+'</aside>'+
 '<section class="stage"><div class="paper"><div class="spread"><b>'+esc(first?first.label:learn?'Nota örneği':i.name)+'</b><span>'+esc(subtitle)+'</span></div>'+
 '<div id="score"></div><div class="caption"><span id="hint" role="status" data-text="'+esc(hint)+'">'+esc(hint)+'</span>'+btn('pageScore','','','','aria-label="Sonraki nota grubu" hidden')+'</div></div><div class="tools">'+buttons+'</div>'+keyboard()+'</section><div class="foot">'+material+'</div>'
 paintSample()
 document.title=title+' · Please Don’t Stop the Music'
}
function keyName(p){
 const offset=p-12*(state.octave+1)
 return offset===12?'sağdaki Do':offset===0?'soldaki Do':Notation.name(p).replace('♯',' diyez').replace('♭',' bemol')
}
function nextPrompt(){
 const notes=Notation.events(current().notes).flatMap(e=>e.ps)
 const p=notes[practiceIndex%notes.length]
 if(p==null)return 'Dinle ve sessizlikleri takip et.'
 const base=(state.octave+1)*12
 if(p<base||p>base+12)return 'Do'+(Math.floor(p/12)-1)+' seç, sonra '+Notation.name(p)+' çal.'
 return (practiceIndex?'Sırada ':'İlk tuş · ')+keyName(p)
}
function chooseLesson(idx){
 state.lesson=idx;save('lesson',idx)
 changeMode('learn')
}
function lessonCatalog(){
 const groups=[...new Set(list.map(l=>l.unit))]
 const unit=current().unit
 function load(u,last=false){
   const entries=list.map((l,n)=>[n,l]).filter(([,l])=>l.unit===u)
   const size=innerHeight<500?2:4
   function page(j){
     const html=select('unit','Ünite',groups.map(g=>[g,g]),u)+entries.slice(j,j+size).map(([n,l])=>
       btn('lesson:'+n,'<span>'+(state.complete.has(n)?'✓':n||'•')+'</span>'+esc(l.title),'item')).join('')+
       (u===intro.unit?'<a class="button" href="giris/index.html">Sesli atölye · 6 adım</a>':'')
     pop('Dersler'+(state.lesson?' · '+state.lesson+' / '+lessons.length:''),html,'<div class="spread">'+square('prevList','Önceki sayfa','prev')+'<span class="small">'+state.complete.size+' soru doğru</span>'+square('nextList','Sonraki sayfa','next')+'</div>')
     $('#unit').onchange=e=>load(e.target.value)
     const prev=$('[data-action=prevList]'),next=$('[data-action=nextList]'),index=groups.indexOf(u)
     prev.disabled=j===0&&index===0
     next.disabled=j+size>=entries.length&&index===groups.length-1
     prev.onclick=()=>j>0?page(j-size):load(groups[index-1],true)
     next.onclick=()=>j+size<entries.length?page(j+size):load(groups[index+1])
   }
   const start=last?entries.length-1:Math.max(0,entries.findIndex(([n])=>n===state.lesson))
   page(Math.floor(start/size)*size)
 }
 load(unit)
}
function quiz(){
 const l=current()
 pop('Kendini sına','<p>'+esc(l.task)+'</p>'+btn('replayQuiz','Örneği dinle','plain','play')+l.choices.map((s,n)=>btn('answer:'+n,esc(s),'item')).join(''))
}
function answer(n){
 const l=current(),right=n===l.answer
 if(right){state.complete.add(state.lesson);save('done',[...state.complete]);render()}
 pop(right?'Doğru cevap':'Birlikte inceleyelim','<p>'+esc(l.why)+'</p>'+btn(right?'after':'quiz',right?'Devam':'Tekrar dene','primary'))
}
const families=[...new Set(instruments.map(i=>i.family))].map(name=>({
 name,items:instruments.filter(i=>i.family===name)
}))
function chooseInstrument(mode='study'){
 const change=mode==='change',add=mode==='add'
 const selected=mode==='study'?inst():getInstrument(track().instrument)
 const title=change?'Çalgıyı değiştir':add?'Çalgı ekle':'Çalgı seç'
 const instruction=change?'Notaların aynı kalır, çalan çalgı değişir.':add?'Yeni çalgı için ayrı bir parti açılır.':'Bir çalgı ailesi seç ve sesleri karşılaştır.'
 const action=change?'swap':add?'append':'pick'
 const label=change?'Değiştir':add?'Ekle':'İncele'
 function menu(focus){
  pop(title,'<div class="library"><p>'+instruction+'</p><div class="familyGrid">'+families.map(f=>
   '<button data-family="'+esc(f.name)+'"><span><b>'+esc(f.name)+'</b><small>'+f.items.length+' çalgı</small></span>'+ico('next')+'</button>'
  ).join('')+'</div></div>')
  const buttons=$$('dialog [data-family]')
  buttons.forEach((button,index)=>{button.onclick=()=>browse(families[index])})
  if(focus)buttons[families.indexOf(focus)].focus()
 }
 function browse(family){
  let current=family.items.includes(selected)?selected:family.items[0]
  pop(family.name,'<div class="library"><div class="instrumentGrid">'+family.items.map(i=>
   '<button data-instrument="'+i.id+'">'+esc(i.name)+'</button>'
  ).join('')+'</div><p id="preview" aria-live="polite"></p></div>',
  '<div class="libraryFoot">'+btn('familyBack','Aileler','plain','left')+
  btn('hear','Dinle','','volume')+btn(action,label,'primary')+'</div>')
  const buttons=$$('dialog [data-instrument]')
  const hear=$('dialog [data-action=hear]')
  function update(i){
   current=i
   for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.instrument===i.id))
   $('#preview').textContent=i.info
   hear.setAttribute('aria-label',i.name+' sesini dinle')
  }
  buttons.forEach((b,index)=>{b.onclick=()=>{Sound.stop();update(family.items[index])}})
  hear.onclick=()=>Sound.play(arrangement(instrumentDemo(current),current.id))
  $('dialog [data-action=familyBack]').onclick=()=>menu(family)
  $('dialog [data-action='+action+']').onclick=()=>{
   if(add)return append(current.id)
   if(change){
    if(current.id!==track().instrument){
     remember()
     track().instrument=current.id;delete track().pizzicato;delete track().simpleRhythm
     if((deskView||easyView)&&current.id==='bass')track().pizzicato=true
     persist()
    }
    changeMode('studio')
   }else{
    state.instrument=current.id;state.topic=0;changeMode('instrument')
   }
  }
  update(current)
  buttons[family.items.indexOf(current)].focus()
 }
 menu()
}
function press(pitch){
 if(easyView){easyView.press(pitch);return}
 if(playing)halt()
 if(state.mode==='studio'){insert(pitch);return}
 const learn=state.mode==='learn'
 Sound.preview(learn?'piano':state.instrument,pitch)
 if(learn&&!state.lesson){
   const previous=phrase.length===4?phrase.pop():null
   phrase.push(pitch);save('phrase',phrase)
   const focused=$('[data-note="'+pitch+'"]')===document.activeElement
   render()
   if(previous!==null){
    const delta=pitch-previous
    const msg=delta===0?'Yine aynı son sesi seçtin.':delta>0?'Bitişi incelttin.':'Bitişi kalınlaştırdın.'
    $('.copy').innerHTML=explainWords(msg+' İlk üç ses aynı kaldı. Ezgimi dinle’ye bas. Yeni bitişi mırıldanıp bir öncekiyle karşılaştır.')
   }
   $('#announce').textContent=$('.copy').textContent
   if(focused)$('[data-note="'+pitch+'"]').focus({preventScroll:true})
 }else{
   paintSample()
   const outside=!learn&&(pitch<inst().low||pitch>inst().high)
   const tones=Notation.events(practice().notes).flatMap((e,i)=>e.ps.map(p=>({p,i})))
   if(learn&&tones.length){
     const expected=tones[practiceIndex%tones.length]
     paintSample(expected.i)
     if(pitch===expected.p){
       practiceIndex=(practiceIndex+1)%tones.length
       $('#hint').textContent=practiceIndex?nextPrompt():'Tüm sesleri sırayla çaldın.'
     }else{
       const base=(state.octave+1)*12
       const dir=expected.p>pitch?'sağda':'solda'
       $('#hint').textContent=expected.p<base||expected.p>base+12?nextPrompt():keyName(expected.p)+' tuşunu '+dir+' ara.'
     }
   }else $('#hint').textContent=Notation.name(pitch,true)+(outside?' · Aralık dışında.':' · '+(pitch<60?'Orta Do’dan kalın':pitch===60?'Orta Do':'Orta Do’dan ince'))
 }
 const key=$('[data-note="'+pitch+'"]')
 key?.classList.add('lit');setTimeout(()=>key?.classList.remove('lit'),280)
}


const undo=[],redo=[]
const total=()=>project.bars*project.meter
function snapshot(){
 return JSON.stringify({project,track:state.track,at:state.at})
}
function remember({keepSound=false}={}){
 if(!keepSound)halt()
 undo.push(snapshot());if(undo.length>36)undo.shift();redo.length=0
}
function persist(){save('project',project)}
function moveHistory(from,to){
 if(!from.length)return
 halt();to.push(snapshot())
 const old=JSON.parse(from.pop())
 project=old.project;state.track=old.track;state.at=deskView?old.at:Math.floor(old.at*4)/4
 state.bar=Math.floor(state.at/project.meter);state.octave=octaveForTrack()
 persist();dialog.close();render()
}
function empty(){return !project.tracks.some(t=>t.notes.length)}
function replace(next,onCommit,afterOpen){
 const commit=()=>{
  remember();onCommit?.();project=next;state.track=0;state.bar=0;state.at=0;state.chord=false
  persist();changeMode('studio');afterOpen?.()
 }
 if(empty()&&project.tracks.length===1&&!track().seat){commit();return}
 pop('Besteyi değiştir','<p>Şu anki bestenin yerine “'+esc(next.title)+'” açılacak. Mevcut besteni saklamak için önce proje dosyasını indirebilirsin.</p>'+
   btn('file:json','Projeyi indir','','download')+btn('confirm','Yeni besteyi aç','primary'))
 $('[data-action=confirm]').onclick=commit
}
function append(id){
 if(project.tracks.length>=Score.MAX_TRACKS){pop('Parti sınırı','<p>Bir projede en fazla '+Score.MAX_TRACKS+' ayrı parti olabilir.</p>');return}
 remember()
 if(empty()&&project.tracks.length===1&&state.mode!=='studio')project.tracks=[Score.track(id)]
 else project.tracks.push(Score.track(id))
 state.track=project.tracks.length-1
 if(!deskView)state.at=state.bar*project.meter
 if((deskView||easyView)&&id==='bass')track().pizzicato=true
 persist();changeMode('studio')
}
const labelTrack=(t,i)=>(i+1)+'. '+getInstrument(t.instrument).name
const titleText=()=>esc(project.title||'Adsız beste')
const range=(id,title,value,min,max,step)=>'<label>'+title+'<input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'" id="'+id+'"></label>'
function toggler(action,label,value,cls=''){
 return btn(action,label,cls,'','aria-pressed="'+value+'"')
}
function studioUI(){
 const t=track()
 document.title=(project.title||'Beste')+' · Sandbox'
 const trackChooser=project.tracks.length===1?
  btn('changeSound','<span>'+esc(getInstrument(t.instrument).name)+'</span>'+ico('down'),'changeSound','','aria-label="Çalgıyı değiştir · '+esc(getInstrument(t.instrument).name)+'"'):
  select('part','Bestendeki çalgılar',[...project.tracks.map((t,i)=>[i,labelTrack(t,i)]),['change','Çalgıyı değiştir…']],state.track)
 const controls='<div class="channel"><div class="row">'+trackChooser+btn('add','Çalgı ekle','primary addPart','add')+square('mix','Parti ayarları','settings')+'</div>'+
 '<div class="row">'+toggler('mute','Sustur',t.mute)+toggler('solo','Solo',t.solo)+'</div>'+
 range('volume','Seviye',t.volume,0,1,.01)+
 '<p class="small">Çalgı ekle ile '+families.length+' ailedeki '+instruments.length+' çalgıdan birini seç. Stüdyo’da davul ve bas ekle, giriş saniyelerini ayarla.</p></div>'
 const foot=btn('files','Proje','','menu')+btn('program','Programla','plain accent')+btn('desk','Stüdyo','sceneButton')+btn('export','İndir','primary','download')
 const head=btn('easy','Kolay','plain','left')+btn('settings',project.bpm+' BPM · '+project.meter+'/4','plain','settings')+btn('history','Düzenle','plain accent')
 const assist=state.chord?square('guide','Adım adım','info')+btn('hearChord','Akoru dinle','hearChord','volume'):btn('guide','Adım adım','studioGuide')
 const barNav='<div class="spread barNav"><div class="row">'+square('barBack','Önceki ölçü','prev')+btn('jump','Ölçü 1')+square('barNext','Sonraki ölçü','next')+'</div>'+assist+square('moreBar','Ölçü ekle','add')+'</div>'
 const edit='<div class="paper editor">'+barNav+'<div id="score"></div><div class="beats"></div></div>'
 const at=select('duration','Nota süresi (vuruş)',[[.25,'¼ vuruş'],[.5,'½ vuruş'],[1,'1 vuruş'],[2,'2 vuruş'],[3,'3 vuruş'],[4,'4 vuruş']],state.duration)
 const oct=select('octave','Oktav',Array.from({length:9},(_,i)=>[i,'Do'+i]),state.octave)
 const tools='<div class="tools">'+btn('play','Çal','white','play','aria-label="Çal"')+at+oct+toggler('chord','Akor',state.chord)+square('undo','Geri al','undo','plain')+'</div>'
 $('main').innerHTML='<aside class="panel"><div class="topline">'+head+'</div><h1>'+titleText()+'</h1>'+controls+
 '<div class="row">'+btn('stepBack','−¼','plain','', 'aria-label="Çeyrek vuruş geri"')+'<span id="cursor"></span>'+btn('stepNext','+¼','plain','','aria-label="Çeyrek vuruş ileri"')+btn('rest','Sus','right')+'</div>'+
 '</aside><section class="stage">'+edit+tools+keyboard()+'</section><div class="foot">'+foot+'</div>'
 // Each contact in a multi-touch chord adds exactly one pitch.
 if(state.chord)$('.keys').addEventListener('touchstart',event=>{
  const keys=Array.from(event.changedTouches,touch=>touch.target.closest('[data-note]')).filter(Boolean)
  if(!keys.length)return
  event.preventDefault()
  for(const key of keys)press(+key.dataset.note)
 },{passive:false})
 drawEditor()
}
function drawEditor(){
 if(stageView||deskView||easyView)return
 const bar=state.bar,base=project.meter*bar
 const piece=track().notes.filter(n=>n.at>=base&&n.at<base+project.meter)
 const starts=[...new Set(piece.map(n=>n.at))].sort((a,b)=>a-b)
 const notes=starts.map(at=>{
   const chord=piece.filter(n=>n.at===at).sort((a,b)=>a.pitch-b.pitch)
   return {ps:chord.map(n=>n.pitch),at,d:chord[0].duration}
 })
 const active=starts.indexOf(state.at)
 if(state.chord)$('[data-action=hearChord]').disabled=active<0
 const slice=starts.length>8?Math.max(0,starts.findLastIndex(at=>at<=state.at)-6):0
 $('#score').innerHTML=notes.length?Notation.staff(notes.slice(slice,slice+8),active-slice):'<div class="empty">'+esc(getInstrument(track().instrument).name)+' · Bir tuşa dokun.</div>'
 $('.beats').innerHTML=Array.from({length:project.meter},(_,i)=>{
   const at=base+i,filled=piece.some(n=>Math.floor(n.at)===at)
   return btn('beat:'+at,i+1, (at===Math.floor(state.at)?'selected ':'')+(filled?'filled':''),'','data-beat="'+at+'" aria-label="'+(i+1)+'. vuruş"')
 }).join('')
 const chord=state.chord&&notes[active]?.ps.length>=2?Score.identify(notes[active].ps):null
 $('#cursor').textContent=(state.at-base+1).toLocaleString('tr')+'. vuruş'+(chord?' · '+chord.name:'')
 $('[data-action=jump]').textContent=(bar+1)+' / '+project.bars
 $('[data-action=jump]').setAttribute('aria-label','Ölçü seç')
 $('[data-action=barBack]').disabled=bar===0
 $('[data-action=barNext]').disabled=bar===project.bars-1
 $('[data-action=undo]').disabled=!undo.length
 keysMark(notes[active]?.ps||[])
}
function seek(at){
 halt();state.at=Math.min(total()-.25,Math.max(0,at))
 state.bar=Math.floor(state.at/project.meter)
 drawEditor()
}
function insert(pitch){
 const duration=Math.min(state.duration,total()-state.at)
 const at=state.at
 remember({keepSound:state.chord&&pitch!==null})
 const t=track()
 const same=t.notes.some(n=>n.at===at&&n.pitch===pitch)
 t.notes=t.notes.filter(n=>n.at!==at||(pitch!==null&&state.chord&&n.pitch!==pitch))
 const added=pitch!==null&&!(state.chord&&same)
 const note={at,duration,pitch,velocity:state.velocity}
 if(added)t.notes.push(note)
 persist()
 if((!state.chord||pitch===null)&&at+duration<total())seek(at+duration)
 else drawEditor()
 if(pitch!==null){
   if(added)Sound.previewNote(t.instrument,note,project.bpm,!!t.pizzicato)
   else Sound.releaseNote(pitch)
   const key=$('[data-note="'+pitch+'"]')
   key?.classList.add('lit');setTimeout(()=>key?.classList.remove('lit'),250)
 }
}
function saveUI(){persist();changeMode('studio')}
function mix(){
 const t=track()
 pop('Çalgı ayarları','<select id="changeId" aria-label="Çalgı">'+families.map(f=>'<optgroup label="'+esc(f.name)+'">'+options(f.items.map(i=>[i.id,i.name]),t.instrument)+'</optgroup>').join('')+'</select>'+
  '<div class="row">'+toggler('mute','Sustur',t.mute)+toggler('solo','Solo',t.solo)+btn('deleteTrack','Kaldır','danger','',''+(project.tracks.length===1?'disabled':''))+'</div>'+
  range('level','Ses seviyesi',t.volume,0,1,.01)+range('pan','Sol / sağ',t.pan,-1,1,.01)+btn('saveMix','Uygula','primary'))
}
function fileMenu(){
 let count=0;try{count=ProjectLibrary.count()}catch{}
 pop('Proje','<div class="fileMenuGrid">'+
  btn('templates','Hazır şablonlar · 12','primary','note')+
  btn('library','Kayıtlı bestelerim'+(count?' · '+count:''),'','box')+
  btn('new','Boş beste')+
  btn('examples','Örnek besteler')+
  btn('upload','Dosya aç (JSON / MIDI)')+
  btn('file:json','Projeyi indir','primary','download')+
  '</div>')
}
function historyMenu(){
 pop('Düzenle','<div class="row">'+btn('undo','Geri','','undo',undo.length?'':'disabled')+btn('redo','İleri','','redo',redo.length?'':'disabled')+'</div>'+
   '<div class="row">'+btn('duplicate','Ölçüyü kopyala')+btn('clear','Ölçüyü sil','danger')+'</div>'+
   '<div class="row">'+btn('chords','Akor kalıbı')+btn('templates','Şablonlar')+'</div>'+
   '<div class="row">'+btn('stage','3B Sahne','','box')+btn('analyze','Bestemi incele')+'</div>'+
   '<p class="small">Kopyalama yeni bir ölçü ekler. Silme, seçili partideki bu ölçüyü boşaltır.</p>'+
   '<div class="row">'+btn('scaleGuide','Dizi rehberi')+toggler('repeat','Döngüde çal',state.repeat)+'</div>')
}
function openTemplates(category='pop'){
 halt()
 let currentCat=SandboxTemplates.categories.some(c=>c[0]===category)?category:'pop'
 let activeId=null
 const tabs=SandboxTemplates.categories.map(([id,label])=>
  '<button type="button" data-tpl-cat="'+esc(id)+'" aria-pressed="'+(id===currentCat)+'">'+esc(label)+'</button>'
 ).join('')
 pop('Hazır şablonlar','<div class="tplTabs" role="group" aria-label="Şablon türleri">'+tabs+'</div><div class="tplList"></div>')
 const listEl=$('dialog .tplList')
 const stopPreview=()=>{
  Sound.stop()
  activeId=null
  for(const b of $$('dialog [data-tpl-listen]')){
   b.setAttribute('aria-pressed','false')
   b.innerHTML=ico('play')+'Dinle'
  }
 }
 function drawList(){
  stopPreview()
  for(const b of $$('dialog [data-tpl-cat]'))b.setAttribute('aria-pressed',String(b.dataset.tplCat===currentCat))
  const items=SandboxTemplates.list.filter(t=>t.category===currentCat)
  listEl.innerHTML=items.map(t=>
   '<div class="tplCard"><div class="tplMeta"><div class="tplHead"><b>'+esc(t.title)+'</b>'+
   '<span class="tplBadge">'+t.bpm+' BPM · '+t.meter+'/4</span></div>'+
   '<div class="tplMood">'+esc(t.mood)+'</div>'+
   '<p class="small tplSummary">'+esc(t.summary)+'</p></div>'+
   '<div class="tplActions">'+
   '<button type="button" data-tpl-listen="'+esc(t.id)+'" aria-pressed="false">'+ico('play')+'Dinle</button>'+
   '<button type="button" class="primary" data-tpl-open="'+esc(t.id)+'">Aç</button></div></div>'
  ).join('')
 }
 for(const b of $$('dialog [data-tpl-cat]')){
  b.onclick=()=>{currentCat=b.dataset.tplCat;drawList()}
 }
 const onClose=()=>{activeId=null;Sound.stop()}
 dialog.addEventListener('close',onClose,{once:true})
 listEl.onclick=e=>{
  const listenBtn=e.target.closest('[data-tpl-listen]')
  if(listenBtn){
   const id=listenBtn.dataset.tplListen
   if(activeId===id){stopPreview();return}
   stopPreview()
   activeId=id
   listenBtn.setAttribute('aria-pressed','true')
   listenBtn.innerHTML=ico('stop')+'Durdur'
   try{
    Sound.play(SandboxTemplates.preview(id),undefined,()=>{if(activeId===id)stopPreview()})
   }catch(err){stopPreview();toast(err.message)}
   return
  }
  const openBtn=e.target.closest('[data-tpl-open]')
  if(openBtn){
   const id=openBtn.dataset.tplOpen
   dialog.removeEventListener('close',onClose)
   stopPreview()
   replace(SandboxTemplates.build(id))
  }
 }
 drawList()
}
function openChords(){
 halt()
 const t=track()
 if(t.instrument==='drums'){
  pop('Akor kalıbı','<p>Davul kanalına akor yerine ritim yazılır. Üstteki çalgı menüsünden piyano, gitar veya başka bir perdeli çalgı seç.</p>',btn('changeSound','Çalgıyı değiştir','primary'))
  return
 }
 const progs=SandboxTemplates.progressions
 const maxBar=Math.min(124,project.bars)
 const barOpts=Array.from({length:maxBar+1},(_,b)=>[b,(b+1)+'. ölçüden başla'])
 pop('Akor kalıbı ekle',
  '<label>Akor yürüyüşü'+select('chProg','Akor yürüyüşü',progs.map(p=>[p.id,p.name+' · '+p.mood]),progs[0].id)+'</label>'+
  '<div class="row chRow"><label>Yazım biçimi'+select('chStyle','Yazım biçimi',[['chord','Akor (birlikte)'],['arp','Arpej (sırayla)']],'chord')+'</label>'+
  '<label>Konum'+select('chBar','Başlangıç ölçüsü',barOpts,Math.min(124,state.bar))+'</label></div>'+
  '<p id="chDetail" class="small"></p>',
  '<div class="row chFoot"><button type="button" id="chListen" aria-pressed="false">'+ico('play')+'Dinle</button><button type="button" id="chApply" class="primary">Besteye ekle</button></div>')
 let listening=false
 const listenBtn=$('#chListen')
 const stopListen=()=>{
  Sound.stop()
  listening=false
  listenBtn.setAttribute('aria-pressed','false')
  listenBtn.innerHTML=ico('play')+'Dinle'
 }
 const updateDetail=()=>{
  const prog=progs.find(p=>p.id===$('#chProg').value)||progs[0]
  const names=prog.chords.map(c=>c.label).join(' – ')
  $('#chDetail').textContent=prog.detail.includes(names)?prog.detail:prog.detail+' ('+names+')'
 }
 $('#chProg').onchange=()=>{stopListen();updateDetail()}
 $('#chStyle').onchange=stopListen
 listenBtn.onclick=()=>{
  if(listening){stopListen();return}
  try{
   const base={title:'Akor önizleme',bpm:project.bpm,meter:project.meter,bars:4,tracks:[Score.track(t.instrument)]}
   if(t.pizzicato)base.tracks[0].pizzicato=true
   const preview=SandboxTemplates.applyProgression(base,0,0,$('#chProg').value,$('#chStyle').value)
   listening=true
   listenBtn.setAttribute('aria-pressed','true')
   listenBtn.innerHTML=ico('stop')+'Durdur'
   Sound.play(preview,undefined,()=>{if(listening)stopListen()})
  }catch(err){stopListen();toast(err.message)}
 }
 $('#chApply').onclick=()=>{
  stopListen()
  const barNo=+$('#chBar').value
  try{
   const next=SandboxTemplates.applyProgression(project,state.track,barNo,$('#chProg').value,$('#chStyle').value)
   remember()
   project=next
   state.bar=barNo
   state.at=barNo*project.meter
   persist()
   dialog.close()
   render()
   toast('Akor kalıbı eklendi.')
  }catch(err){toast(err.message)}
 }
 updateDetail()
}
function openScaleGuide(){
 halt()
 const scales=SandboxTemplates.scales
 pop('Dizi rehberi',
  '<label>Dizi seç'+select('sgSelect','Dizi',scales.map(s=>[s.id,s.name]),state.scale)+'</label>'+
  '<p id="sgTip" class="small"></p>',
  '<div class="row chFoot"><button type="button" id="sgListen" aria-pressed="false">'+ico('play')+'Diziyi dinle</button><button type="button" id="sgApply" class="primary">Uygula</button></div>')
 let listening=false
 const listenBtn=$('#sgListen')
 const currentScale=()=>scales.find(s=>s.id===$('#sgSelect').value)||scales[0]
 const stopListen=()=>{
  Sound.stop()
  listening=false
  listenBtn.setAttribute('aria-pressed','false')
  listenBtn.innerHTML=ico('play')+'Diziyi dinle'
 }
 const updateTip=()=>{
  stopListen()
  const s=currentScale()
  if(s.notes){
   const names=s.notes.map(pc=>Notation.name(60+pc)).join(' – ')
   $('#sgTip').textContent=s.tip+' Sesler: '+names+'.'
   listenBtn.disabled=false
  }else{
   $('#sgTip').textContent=s.tip
   listenBtn.disabled=true
  }
 }
 $('#sgSelect').onchange=updateTip
 listenBtn.onclick=()=>{
  if(listening){stopListen();return}
  const s=currentScale()
  if(!s.notes)return
  const base=60,seq=[]
  let prev=base+(s.notes[0]>=9?s.notes[0]-12:s.notes[0])
  seq.push(prev)
  for(let i=1;i<s.notes.length;i++){
   let p=base+s.notes[i]
   while(p<=prev)p+=12
   seq.push(p);prev=p
  }
  let oct=base+s.notes[0]
  while(oct<=prev)oct+=12
  seq.push(oct)
  try{
   listening=true
   listenBtn.setAttribute('aria-pressed','true')
   listenBtn.innerHTML=ico('stop')+'Durdur'
   Sound.play(Score.fromLesson({title:s.name,bpm:108,notes:seq.map(n=>({n,d:.5}))},'piano'),undefined,()=>{if(listening)stopListen()})
  }catch(err){stopListen();toast(err.message)}
 }
 $('#sgApply').onclick=()=>{
  stopListen()
  const next=$('#sgSelect').value
  state.scale=scales.some(s=>s.id===next)?next:'off'
  save('scale',state.scale)
  dialog.close()
  render()
 }
 updateTip()
}
function openLibrary(){
 halt()
 pop('Kayıtlı bestelerim',
  '<button type="button" id="libSave" class="primary">Şimdiki besteyi kaydet</button><div class="libList"></div>')
 const listEl=$('dialog .libList')
 function paint(){
  let items=[]
  try{items=ProjectLibrary.list()}catch(err){listEl.innerHTML='<p class="small">'+esc(err.message)+'</p>';return}
  if(!items.length){
   listEl.innerHTML='<p class="small">Henüz kayıtlı besten yok. “Şimdiki besteyi kaydet” ile taslağını saklayabilirsin.</p>'
   return
  }
  listEl.innerHTML=items.map(item=>
   '<div class="libRow"><div class="libInfo"><b>'+esc(item.title)+'</b>'+
   '<small>'+item.bars+' ölçü · '+item.bpm+' BPM · '+item.tracksCount+' çalgı</small></div>'+
   '<div class="libBtns">'+
   '<button type="button" data-lib-open="'+esc(item.id)+'">Aç</button>'+
   '<button type="button" data-lib-dup="'+esc(item.id)+'">Kopyala</button>'+
   '<button type="button" class="danger" data-lib-del="'+esc(item.id)+'">Sil</button></div></div>'
  ).join('')
 }
 $('#libSave').onclick=()=>{
  try{ProjectLibrary.save(project);paint();toast('Beste kaydedildi.')}
  catch(err){toast(err.message)}
 }
 listEl.onclick=e=>{
  const openBtn=e.target.closest('[data-lib-open]')
  if(openBtn){
   try{replace(ProjectLibrary.get(openBtn.dataset.libOpen))}
   catch(err){toast(err.message)}
   return
  }
  const dupBtn=e.target.closest('[data-lib-dup]')
  if(dupBtn){
   try{ProjectLibrary.duplicate(dupBtn.dataset.libDup);paint();toast('Beste kopyalandı.')}
   catch(err){toast(err.message)}
   return
  }
  const delBtn=e.target.closest('[data-lib-del]')
  if(delBtn){
   try{ProjectLibrary.remove(delBtn.dataset.libDel);paint();toast('Taslak silindi.')}
   catch(err){toast(err.message)}
  }
 }
 paint()
}
function settings(){
 const title='<label>Beste adı<input id="title" maxlength="48" value="'+titleText()+'"></label>'
 const speed='<input id="bpm" type="number" min="40" max="240" step="any" value="'+project.bpm+'">'
 if(easyView){
  pop('Ad ve hız',title+'<label>Hız (dakikada vuruş)'+speed+'</label>'+
   '<p class="small">60 yazarsan saniyede bir vuruş, 120 yazarsan iki vuruş sayarsın.</p>'+btn('apply','Kaydet','primary'))
  return
 }
 pop('Beste ayarları',title+
  '<div class="row"><label>Tempo (BPM)'+speed+'</label><label>Ölçü'+select('meter','Ölçü',[2,3,4,5,6,7].map(n=>[n,n+'/4']),project.meter)+'</label></div>'+
  range('velocity','Yeni notaların şiddeti',state.velocity,.1,1,.05)+btn('apply','Kaydet','primary'))
}
function apply(){
 const rawText=$('#bpm').value.trim().replace(',','.')
 const rawBpm=rawText?Number(rawText):NaN
 const bpm=Math.round(rawBpm*10)/10
 const meter=easyView?project.meter:+$('#meter').value
 const bars=Math.ceil(total()/meter)
 if(bars>128||!Number.isFinite(rawBpm)||bpm<40||bpm>240){
   $('#bpm').setCustomValidity(bars>128?'Bu düzenleme 128 ölçüyü aşıyor.':'40–240 arasında bir sayı gir.')
   $('#bpm').reportValidity();$('#bpm').setCustomValidity('');return
 }
 remember()
 project.title=$('#title').value.trim()||'Adsız beste';project.bpm=bpm
 project.meter=meter;project.bars=bars
 if(!easyView)state.velocity=+$('#velocity').value
 state.bar=Math.floor(state.at/meter);saveUI()
}
function newBar(copy){
 if(project.bars>=128){dialog.close();toast('En fazla 128 ölçü eklenebilir.');return}
 remember()
 const src=state.bar*project.meter,dst=total()
 if(copy)for(const t of project.tracks){
  const notes=t.notes.filter(n=>n.at>=src&&n.at<src+project.meter)
  t.notes.push(...notes.map(n=>({...n,at:dst+n.at-src,duration:Math.min(n.duration,src+project.meter-n.at)})))
 }
 state.bar=project.bars++;state.at=dst;saveUI()
}
function analysis(i=0){
 const lines=Score.analyze(project,instruments)
 if(!lines.length)lines.push('Bir ezgi veya akor ekleyip yeniden dene.')
 pop('Bestemi incele','<p>'+esc(lines[i])+'</p>'+btn('harmony','Ses uyumu','','note'),
   '<div class="spread">'+btn('anBack','Geri','','left',i?'':'disabled')+'<span>'+(i+1)+' / '+lines.length+'</span>'+btn('anNext','İleri','primary','right',i+1<lines.length?'':'disabled')+'</div>')
 $('[data-action=anBack]').onclick=()=>analysis(i-1)
 $('[data-action=anNext]').onclick=()=>analysis(i+1)
}
function exportMenu(){
 const kinds=[['wav','WAV'],['stem','Tek çalgı · WAV'],['stems','Tüm çalgılar · ZIP'],['midi','MIDI'],['musicxml','MusicXML'],['json','Proje dosyası']]
 kinds.unshift(['mp3','MP3'],['print','Yazdır / PDF'])
 pop('İndir',select('fileKind','Dosya türü',kinds,kinds[0][0])+'<label id="stemChoice" hidden>Hangi çalgı?'+
 select('stemTrack','Çalgı',project.tracks.map((t,i)=>[i,labelTrack(t,i)]),state.track)+
 '<span class="small">Seçilen çalgıyı tek başına, tüm ölçüleri ve baştaki sessizliği koruyarak kaydet.</span></label><p class="small" id="exportNote">Proje dosyası tüm partileri ve ayarları korur. Sesi, MIDI’yi ve MusicXML’i dinlediğin partilerden oluştururuz.</p>'+
 btn('saveFile','Hazırla','primary','download')+'<div class="micro">MP3 · LAME / lamejs · LGPL 3.0</div>')
 const note=$('#exportNote'),defaultNote=note.textContent,saveButton=$('[data-action=saveFile]')
 $('#fileKind').onchange=()=>{
  const kind=$('#fileKind').value
  $('#stemChoice').hidden=kind!=='stem'
  note.hidden=kind==='stem'
  note.textContent=defaultNote
  saveButton.disabled=false
  if(kind==='stems'){
   try{
    const {tracks,bytes}=Stems.plan(project)
    const size=(bytes/1e6).toLocaleString('tr',{maximumFractionDigits:1})
    note.textContent=tracks.length+' ayrı WAV · '+size+' MB. Sessize aldığın çalgılar da eklenir. Dosyalar aynı anda başlar, baştaki sessizlik korunur.'
   }catch(e){
    note.textContent=e.message
    saveButton.disabled=true
   }
  }
 }
}
async function stemArchive(p){
 pop('Çalgılar hazırlanıyor','<div id="stemProgress" role="status"><p></p><progress aria-label="Tamamlanan çalgılar"></progress></div>',
  btn('cancelStems','İptal et'))
 const panel=$('#stemProgress'),controller=new AbortController()
 const cancel=()=>controller.abort()
 const close=()=>{cancel();dialog.close()}
 $('[data-action=cancelStems]').onclick=close
 $('[data-action=close]').onclick=cancel
 dialog.addEventListener('cancel',cancel)
 dialog.addEventListener('close',cancel)
 try{
  const zip=await Stems.render(p,{signal:controller.signal,onProgress(done,total,file){
   const meter=panel.querySelector('progress')
   meter.max=total;meter.value=done
   panel.querySelector('p').textContent=done+' / '+total+' hazır · '+file
  }})
  return dialog.open&&panel.isConnected&&!controller.signal.aborted?zip:null
 }finally{
  dialog.removeEventListener('cancel',cancel)
  dialog.removeEventListener('close',cancel)
 }
}
async function download(kind){
 try{
   let p=Score.validate(project,instruments)
   if(kind==='stem'){
    p=LabScore.isolate(p,+$('#stemTrack').value)
    kind='wav'
   }
   if(kind!=='json'&&kind!=='stems'&&!audible(p))throw Error('Çıktı almak için sesi açık bir partiye nota ekle.')
   if(kind==='print'){dialog.close();Exports.print(p);return}
   let file
   if(kind==='stems'){
    file=await stemArchive(p)
    if(!file)return
    kind='zip'
   }else if(kind==='wav'||kind==='mp3'){
    pop('Hazırlanıyor','<div id="exportProgress" role="status"><p>'+esc(p.title)+'</p>'+
     (kind==='mp3'?'<progress hidden aria-label="MP3 dönüştürme ilerlemesi"></progress>':'')+'</div>',
     btn('cancelExport','İptal et'))
    const panel=$('#exportProgress'),controller=new AbortController()
    const cancel=()=>controller.abort()
    const close=()=>{cancel();dialog.close()}
    $('[data-action=cancelExport]').onclick=close
    $('[data-action=close]').onclick=cancel
    dialog.addEventListener('cancel',cancel)
    dialog.addEventListener('close',cancel)
    try{
     const meter=panel.querySelector('progress')
     file=kind==='mp3'?await Exports.mp3(p,{signal:controller.signal,onProgress(done,total){
      if(!meter)return
      meter.hidden=false;meter.max=total;meter.value=done
     }}):await Sound.wav(p,{signal:controller.signal})
    }finally{
     dialog.removeEventListener('cancel',cancel)
     dialog.removeEventListener('close',cancel)
    }
    if(!dialog.open||!panel.isConnected||controller.signal.aborted||!file)return
   }else{
    pop('Hazırlanıyor','<p>'+esc(p.title)+'</p>')
    file=kind==='json'?new Blob([JSON.stringify(p)],{type:'application/json'}):await Sound[kind](p)
   }
   const a=document.createElement('a')
   a.href=URL.createObjectURL(file)
   a.download=(p.title.replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ -]/g,'').slice(0,45)||'Bestem')+'.'+(kind==='midi'?'mid':kind)
   document.body.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
   dialog.close();toast('Dosya hazır · '+a.download)
 }catch(e){if(e.name!=='AbortError')pop('Dosya oluşturulamadı','<p>'+esc(e.message)+'</p>')}
}
$('#upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 try{
  if(file.size>8*1024*1024)throw Error('Dosya 8 MB sınırını aşıyor.')
  const buf=await file.arrayBuffer()
  const head=new Uint8Array(buf,0,Math.min(4,buf.byteLength))
  const magic=Array.from(head,b=>String.fromCharCode(b)).join('')
  const lower=file.name.toLowerCase()
  if(lower.endsWith('.mid')||lower.endsWith('.midi')||magic==='MThd'){
   replace(MidiImport.parse(buf,file.name.replace(/\.(midi?|MIDI?)$/i,'')))
  }else{
   replace(Score.validate(JSON.parse(new TextDecoder().decode(buf)),instruments))
  }
 }catch(err){pop('Dosya açılamadı','<p>'+esc(err instanceof SyntaxError?'Geçerli bir JSON proje dosyası seç.':err.message)+'</p>')}
}


// Match whole words (including common Turkish endings) rather than guessing
// from arbitrary substrings such as "mi" in "müzik" or "sol" in "sol el".
const byTerm=new Map(Glossary.map((g,i)=>[g.term.toLocaleLowerCase('tr'),i]))
const wordSuffix=/^(?:ı|i|u|ü|a|e|da|de|ta|te|dan|den|tan|ten|ın|in|un|ün|la|le|ya|ye|yı|yi|nı|ni|dir|dır|dur|dür|tir|tır|tur|tür|ları|leri|lar|ler|nin|nın|larıyla|leriyle|iniz|ini|ını|unun|ıyla|iyle|arak|si|sı|lerimiz|n|m|mi|mı|sini|sını|ne|na)?$/u
function explainWords(text){
 const tokens=String(text).split(/(\p{L}+(?:[–-]\p{L}+)*)/u)
 const used=new Set()
 let html=''
 for(let j=0;j<tokens.length;j++){
  const word=tokens[j]
  if(j%2===0||used.size>=3){html+=esc(word);continue}
  let matched
  for(const size of [5,3,1]){
   if(j+size>tokens.length)continue
   const part=tokens.slice(j,j+size).join('')
   const lower=part.toLocaleLowerCase('tr')
   if(size===1&&['do','re','mi','fa','sol','la','si','ses','dokun'].includes(lower))continue
   let idx=byTerm.get(lower)
   if(idx===undefined){
    for(let k=lower.length-1;k>=Math.max(4,lower.length-5);k--){
     if(wordSuffix.test(lower.slice(k))&&byTerm.has(lower.slice(0,k))){
      idx=byTerm.get(lower.slice(0,k))
      break
     }
    }
   }
   if(idx===undefined||used.has(idx)||['Sol','Piano','Do','Re','Mi','Fa','La','Si','Ses'].includes(Glossary[idx].term))continue
   if(Glossary[idx].term==='Bas' && !/^(?:bas sesi|bas çizgisi|bas partisi)/iu.test(tokens.slice(j,j+3).join('')) && !/bas denir/iu.test(tokens.slice(j,j+3).join('')))continue
   matched={part,idx,size}
   break
  }
  if(!matched){html+=esc(word);continue}
  const {part,idx,size}=matched
  used.add(idx)
  html+=btn('term:'+idx,esc(part),'term','','aria-label="'+esc(part)+' sözcüğünü açıkla"')
  j+=size-1
 }
 return html
}
function listenPair(pair){
 for(const id of ['a','b']){
  const el=$('dialog [data-action="hear-'+id+'"]')
  el.onclick=()=>{
   const already=el.getAttribute('aria-pressed')==='true'
   const reset=()=>{
    for(const key of ['a','b']){
      const b=dialog.querySelector('[data-action="hear-'+key+'"]')
      if(!b)continue
      b.setAttribute('aria-pressed','false')
      b.innerHTML=ico('play')+esc(pair[key].name)
    }
   }
   Sound.stop();reset()
   if(already)return
   el.setAttribute('aria-pressed','true')
   el.innerHTML=ico('stop')+esc(pair[id].name)
   try{Sound.play(Teaching.piece(pair[id]),undefined,reset)}
   catch(err){reset();pop('Ses açılamadı','<p>'+esc(err.message)+'</p>')}
  }
 }
}
function pairButtons(pair){
 return '<div class="listenPair">'+['a','b'].map(id=>btn('hear-'+id,esc(pair[id].name),'','play','aria-pressed="false"')).join('')+'</div>'
}
function lessonGuide(){
 const lesson=current(),base=Teaching.compare(lesson)
 const cards=[{title:'Farkı dinle',...base}]
 if(!state.lesson){
  const [a,b]=Teaching.contrast
  cards.push({title:'Ezgi ve akor',tip:'Do, Mi, Sol’ü sırayla dinleyip mırıldan. Bu kısa bir ezgi. Aynı üç sesi birden çalınca bir akor duyarsın.',a,b})
  cards.push({title:'Nota ve porte',tip:'Duyduğumuz sesi yazmak için nota kullanırız. Beş çizginin adı porte. Notaları soldan sağa okursun. İşaret yukarı çıktıkça ses incelir.',...takePair('Porteyi okumak')})
  cards.push({title:'Vuruşu bul',tip:'Düzenli aralıklarla el çırp. Her çırpış bir vuruştur. İki örnekte de dört vuruş var. İkincisinde daha hızlı çırpman gerekir.',...takePair('Vuruş ve tempo')})
 }
 function takePair(title){
  const {a,b}=Teaching.compare({title})
  return {a,b}
 }
 cards.push({title:'Sıra sende',tip:state.lesson?lesson.detail:'Dört tuşa sırayla bas. İstersen bir tuşu tekrarla. Dinle ve mırıldan. Son sesi değiştirmek için başka bir tuşa dokun.'})
 pageGuide(cards)
}
function guide(){if(easyView){easyView.guide();return}pageGuide(Teaching.guides[state.mode].map(([title,tip])=>({title,tip})))}
function pageGuide(cards){
 let index=0
 function show(){
  const card=cards[index]
  const last=index===cards.length-1
  pop(card.title,'<p class="guideText">'+esc(card.tip)+'</p>'+(card.a?pairButtons(card):''),
   '<div class="guideNav">'+square('goBack','Önceki adım','prev')+'<span class="small">'+(index+1)+' / '+cards.length+'</span>'+
   btn('dictionary','Sözlük','plain')+btn('goNext',last?'Dene':'İleri','primary',last?'':'next')+'</div>')
  if(card.a)listenPair(card)
  const back=$('[data-action=goBack]'),next=$('[data-action=goNext]')
  back.disabled=index===0
  back.onclick=()=>{index--;show()}
  next.onclick=()=>{if(last){dialog.close();return}index++;show()}
  $('#popTitle').tabIndex=-1
  $('#popTitle').focus({preventScroll:true})
 }
 show()
}

function dictionary(term){
 const match=term||(state.mode==='studio'?'Parti':state.mode==='instrument'?inst().name:!state.lesson?'Ezgi':null)
 const first=Glossary.findIndex(g=>match?g.term===match:g.lesson===state.lesson)
 pop('Müzik sözlüğü','<div class="row"><input id="termQuery" aria-label="Terim ara" placeholder="Terim ara" type="search" autocomplete="off">'+
 select('terms','Terim',Glossary.map((g,i)=>[i,g.term]),Math.max(first,0))+'</div><p id="definition" aria-live="polite"></p>',
 '<div class="spread">'+square('priorTerm','Önceki terim','prev')+btn('related','Derse git','primary')+square('nextTerm','Sonraki terim','next')+'</div>')
 const query=$('#termQuery'),terms=$('#terms'),link=$('[data-action=related]')
 const back=$('[data-action=priorTerm]'),next=$('[data-action=nextTerm]')
 function show(){
   const entry=Glossary[terms.value]
   $('#definition').textContent=entry?entry.text:'Eşleşme yok. Terimin ilk birkaç harfini yaz.'
   const target=entry?.term==='Ezgi'||entry?.term==='Melodi'?0:entry?.lesson
   link.textContent=entry?(target?target+'. derse git':'İlk adıma git'):'Derse git'
   link.disabled=!entry
   link.onclick=()=>chooseLesson(target)
   back.disabled=terms.selectedIndex<=0
   next.disabled=terms.selectedIndex+1>=terms.length
 }
 back.onclick=()=>{terms.selectedIndex--;show()}
 next.onclick=()=>{terms.selectedIndex++;show()}
 const normalize=str=>str.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
 query.oninput=()=>{
  const q=normalize(query.value.trim())
  const matches=Glossary.map((g,i)=>[i,g.term]).filter(([,name])=>normalize(name).includes(q))
  terms.innerHTML=options(matches,matches[0]?.[0]);show()
 }
 terms.onchange=show;show()
}
function help(){
 const earSaved=read('earTraining',{})
 const earDone=Array.isArray(earSaved?.done)?earSaved.done.length:0
 const labSaved=read('labAnswers',[])
 const labDone=Array.isArray(labSaved)?labSaved.length:0
 let libCount=0;try{libCount=ProjectLibrary.count()}catch{}
 pop('Müzik okulu · '+VERSION,(easyView?btn('guide','Nasıl beste yaparım?','primary','note'):'')+
 '<p class="small">Bilgisayarda A S D F G H J K beyaz tuşları, W E T Y U siyah tuşları çalar. Boşluk ile dinle, Ctrl+Z ile geri al. İlerlemen ve son besten bu cihazda saklanır.</p>'+
 '<p class="small">İlerleme: Dersler '+state.complete.size+'/'+lessons.length+' · Kulak '+earDone+'/'+EarScore.lessons.length+' · Atölye '+labDone+'/'+LabScore.all().length+(libCount?' · Taslaklar '+libCount:'')+'</p>'+
 '<div class="helpGrid">'+
 '<a href="giris/index.html" class="button">Sesli atölye</a>'+
 btn('ear','Kulak eğitimi')+btn('lab','Beste atölyesi')+btn('templates','Hazır şablonlar')+
 btn('dictionary','Müzik sözlüğü · '+Glossary.length+' terim')+
 '</div>'+
 '<p class="micro">Noto · Google OFL 1.1 · Dinleme kaydı TimGM6mb, Tim Brechbill ve David Bolton · FluidSynth</p>')
}
function openPractice(instrument){
 OrchestraPractice.open({instrument,instruments,onListen:p=>Sound.play(p),onStop:halt,onSend:replace})
}
function editPlayer(){
 const index=state.track
 halt()
 PlayerEditor.open({project,index,at:state.at,instruments,onStop:halt,onProgram:openProgram,
  onPreview:(p,ended)=>Sound.play(p,undefined,ended),
  onApply:next=>{
   const clean=Score.validate(next,instruments)
   remember()
   project=clean
   saveUI()
   toast(getInstrument(track().instrument).name+' · Notaların kaydedildi.')
  }
 })
}
function openProgram(){
 OrchestraProgram.open({project,index:state.track,at:state.at,instruments,onPreview:p=>Sound.play(p),onStop:halt,
  onApply:next=>{
   const clean=Score.validate(next,instruments)
   remember();project=clean;saveUI()
  }})
}
function divide(){
 const source=track(),voices=Score.divide(source)
 const n=voices.length,extra=n-1
 if(n<2)return pop('Akoru dağıt','<p>Bu partide aynı anda çalan iki ses yok. Çalgıya dokun ve Akor’u seç.</p>')
 if(project.tracks.length+extra>Score.MAX_TRACKS)return pop('Yer kalmadı','<p>Bu akoru dağıtmak için '+extra+' boş yer gerekiyor. En fazla '+Score.MAX_TRACKS+' parti olabilir.</p>')
 pop('Akoru dağıt','<p>'+labelTrack(source,state.track)+' partisinde aynı anda '+n+' ses çalıyor. Her müzisyen tek seferde bir ses çalacak. '+extra+' yeni parti eklenecek.</p><p class="small">Her birini seçip Ayarlar’dan çalgısını değiştirebilirsin.</p>',btn('splitNow','Sesleri dağıt','primary'))
 $('dialog [data-action=splitNow]').onclick=()=>{
  remember()
  source.notes=voices[0]
  for(const notes of voices.slice(1)){
   const copy={...source,notes}
   delete copy.seat
   project.tracks.push(copy)
  }
  saveUI()
 }
}
function pitchMath(){
 const t=track()
 if(t.instrument==='drums')return pop('Davulun ritmi','<p>Davulda tuşlar farklı parçalara vurur. Dakikada '+project.bpm+' vuruşta bir vuruş, 60 ÷ '+project.bpm+' ≈ '+(60/project.bpm).toLocaleString('tr')+' saniye sürer.</p>')
 const tones=[...new Set(t.notes.map(n=>n.pitch))].sort((a,b)=>a-b)
 const sample=tones.length<2
 if(!tones.length)tones.push(60)
 if(tones.length===1)tones.push(tones[0]+(tones[0]>115?-12:12))
 const hz=n=>440*2**((n-69)/12)
 const format=n=>n.toLocaleString('tr',{maximumFractionDigits:2})
 const opts=tones.map(n=>[n,Notation.name(n,true)+' · '+format(hz(n))+' Hz'])
 pop(sample?'Örnek · Oktav':'Ses hesabı','<div class="row">'+select('toneA','İlk ses',opts,tones[0])+select('toneB','İkinci ses',opts,tones[1])+'</div><p id="stepsBetween" aria-live="polite"></p><p class="small">Hz, saniyedeki titreşim sayısıdır. Eşit aralıklı akortta 12 yarım ses yukarı çıkınca frekans ikiye katlanır. Buna oktav denir.</p>',btn('mathPlay','Sırayla dinle','white','play'))
 const pitches=()=>[+$('#toneA').value,+$('#toneB').value]
 const update=()=>{
  halt()
  const [a,b]=pitches(),distance=b-a
  $('#stepsBetween').textContent=Notation.name(a,true)+' → '+Notation.name(b,true)+' · '+Math.abs(distance)+' yarım ses'+(distance>0?' yukarı':distance<0?' aşağı':'')+'. '+format(hz(a))+' × 2^('+distance+'/12) ≈ '+format(hz(b))+' Hz.'
 }
 update()
 $('#toneA').onchange=$('#toneB').onchange=update
 $('dialog [data-action=mathPlay]').onclick=()=>Sound.play(arrangement({notes:pitches(),bpm:78},t.instrument))
}
function multiply(){
 const limit=Score.MAX_TRACKS-project.tracks.length
 if(!limit)return pop('Orkestra dolu','<p>Bir projede '+Score.MAX_TRACKS+' ayrı çalgı kullanabilirsin.</p>')
 const name=getInstrument(track().instrument).name
 pop('Yeni müzisyenler','<p>'+esc(name)+' çalan her müzisyen için ayrı bir parti ekle. Her birinin notalarını sonradan değiştirebilirsin.</p>'+
  '<label>Kaç kişi eklensin? (1–'+limit+')<input type="number" min="1" max="'+limit+'" value="1" required id="copies"></label>'+
  select('copyMode','Yeni partiler',[['same','Aynı notalarla başla'],['blank','Boş başla']],'same'),btn('copyParts','Ekle','primary'))
 $('[data-action=copyParts]').onclick=()=>{
  if(!$('#copies').reportValidity())return
  const start=project.tracks.length,n=+$('#copies').value
  const original=track()
  remember()
  for(let i=0;i<n;i++){
   const t=$('#copyMode').value==='same'?JSON.parse(JSON.stringify(original)):Score.track(original.instrument)
   delete t.seat
   project.tracks.push(t)
  }
  state.track=start;saveUI()
 }
}
function resetSeats(){
 remember()
 for(const t of project.tracks){delete t.seat;t.pan=0}
 saveUI()
}
function openEasy(){
 if(!easyView)easyView=EasyStudio.create($('main'),{
  get project(){return project},get index(){return state.track},get bar(){return state.bar},
  get scale(){return state.scale},setScale(id){state.scale=SandboxTemplates.scales.some(s=>s.id===id)?id:'off';save('scale',state.scale);render()},
  get canUndo(){return !!undo.length},get canRedo(){return !!redo.length},
  select(index,bar,beat=0){
   state.track=index;state.bar=bar;state.at=bar*project.meter+beat
  },
  commit(next,index,bar,beat=0){
   const clean=Score.validate(next,instruments)
   remember({keepSound:true})
   project=clean
   this.select(index,bar,beat)
   persist()
  },
  keyboard(octave){state.octave=octave;return keyboard()},
  append,halt,toast,pop
 })
 easyView.refresh()
}
function openDesk(){
 if(deskView)return
 dialog.close()
 closeStage()
 halt()
 document.title='Stüdyo · Sandbox'
 const selectAt=(index,at)=>{
  state.track=Math.max(0,Math.min(project.tracks.length-1,index))
  state.at=StudioEdit.snap(Math.max(0,Math.min(total()-1/480,at)))
  state.bar=Math.floor(state.at/project.meter)
 }
 deskView=StudioDesk.create($('main'),{
  get project(){return project},get index(){return state.track},get at(){return state.at},
  get scale(){return state.scale},setScale(id){state.scale=SandboxTemplates.scales.some(s=>s.id===id)?id:'off';save('scale',state.scale);render()},
  get canUndo(){return undo.length>0},get canRedo(){return redo.length>0},
  select:selectAt,
  commit:(next,index,at)=>{
   const clean=Score.validate(next,instruments)
   remember({keepSound:true})
   project=clean
   selectAt(index,at)
   persist()
  },
  instruments,append,replace,toast,pop,
  get study(){return Workshop.origin(project)},
  program:()=>{state.at=Math.floor(state.at*4)/4;openProgram()},
  stage:openStage,
  exit:()=>showEditor(true)
 })
 deskView.refresh()
}
function openStage(){
 if(stageView)return
 stageOrigin=deskView?'desk':!simple?'notes':'easy'
 dialog.close();closeEasy();closeDesk()
 halt()
 document.title='Orkestra · Sandbox'
 stageView=StageRoom.create($('main'),{
  get project(){return project},get index(){return state.track},get playing(){return playing},get canUndo(){return undo.length>0},
  instruments,edit:editPlayer,select:index=>{
   state.track=index;state.octave=octaveForTrack()
   stageView.refresh()
  },
  move:(index,seat,swapIndex,oldSeat)=>{
   remember({keepSound:true})
   const place=(i,s)=>{
    project.tracks[i].seat=s
    project.tracks[i].pan=Math.round(100*(s.x*2-1))/100
   }
   if(swapIndex>=0)place(swapIndex,oldSeat)
   place(index,seat)
   persist()
  },
  example:()=>replace(Score.examples()[1]),
  stop:halt,button:btn,icon:ico,escape:esc,toast,
  leave:leaveStage
 })
 stageView.refresh()
}

const actions={
 lab:enterLab,ear:enterEar,review:()=>Workshop.review(project),backLearn:()=>changeMode('learn'),
 easy:()=>showEditor(true),advancedNotes:()=>showEditor(false),toolbox:()=>easyView?.tools(),
 desk:openDesk,stage:openStage,leaveStage,
 player:editPlayer,program:openProgram,practice:()=>openPractice(inst()),stagePractice:()=>openPractice(getInstrument(track().instrument)),
 hearChord:()=>{
  halt()
  Sound.previewChord(track().instrument,track().notes.filter(n=>n.at===state.at),project.bpm,!!track().pizzicato)
 },
 multiply,divide,pitchMath,layout:resetSeats,
 help,dictionary,guide,term:n=>dictionary(Glossary[n].term),close:()=>dialog.close(),play,quiz,answer,replayQuiz:()=>Sound.play(arrangement(current())),catalog:lessonCatalog,lesson:chooseLesson,
 before:()=>chooseLesson(state.lesson-1),
 after:()=>state.lesson===list.length-1?pop('Derslerin sonu','<p>Son parçayı kendi düzenlemene dönüştür. Viyolanın girişini bir vuruş kaydırıp etkisini dinle.</p>'+btn('send','Sandbox’ta aç','primary')):chooseLesson(state.lesson+1),
 detail:()=>lessonGuide(),
 backNote:()=>{halt();phrase.pop();save('phrase',phrase);render()},
 instruments:()=>chooseInstrument(),topic:n=>{state.topic=n;render()},
 changeSound:()=>chooseInstrument('change'),add:()=>chooseInstrument('add'),
 send:()=>replace(sample()),use:()=>append(state.instrument),
 mix,saveMix:()=>{
  remember()
  if(track().instrument!==$('#changeId').value){
   delete track().pizzicato;delete track().simpleRhythm
   if(deskView&&$('#changeId').value==='bass')track().pizzicato=true
  }
  Object.assign(track(),{instrument:$('#changeId').value,volume:+$('#level').value,pan:+$('#pan').value,
   mute:$('dialog [data-action=mute]').getAttribute('aria-pressed')==='true',solo:$('dialog [data-action=solo]').getAttribute('aria-pressed')==='true'})
  saveUI()
 },
 deleteTrack:()=>pop('Partiyi kaldır','<p>Seçili parti ve notaları kaldırılsın mı?</p>'+btn('remove','Kaldır','danger')),
 remove:()=>{if(project.tracks.length<2)return;remember();project.tracks.splice(state.track,1);state.track=0;saveUI()},
 chord:()=>{state.chord=!state.chord;halt();render();toast(state.chord?'Sesleri seç, sonra Akoru dinle’ye dokun. Aynı tuş sesi çıkarır.':'Her tuştan sonra sonraki vuruşa geçilir.')},
 repeat:()=>{state.repeat=!state.repeat;historyMenu()},
 rest:()=>insert(null),stepBack:()=>seek(state.at-.25),stepNext:()=>seek(state.at+.25),
 beat:n=>seek(n),barBack:()=>seek((state.bar-1)*project.meter),barNext:()=>seek((state.bar+1)*project.meter),
 jump:()=>pop('Ölçüye git',select('bar','Ölçü',Array.from({length:project.bars},(_,n)=>[n,(n+1)+'. ölçü']),state.bar)+btn('seek','Git','primary')),
 seek:()=>{seek(+$('#bar').value*project.meter);dialog.close()},
 moreBar:()=>newBar(false),duplicate:()=>newBar(true),
 clear:()=>{remember();track().notes=track().notes.filter(n=>Math.floor(n.at/project.meter)!==state.bar);saveUI()},
 analyze:()=>analysis(),harmony:()=>HarmonyStudy.open(project,state.at),files:fileMenu,new:()=>replace(Score.create()),
 templates:()=>openTemplates(),chords:()=>openChords(),scaleGuide:()=>openScaleGuide(),library:()=>openLibrary(),
 history:historyMenu,undo:()=>moveHistory(undo,redo),redo:()=>moveHistory(redo,undo),
 settings,apply,export:exportMenu,saveFile:()=>download($('#fileKind').value),file:k=>download(k),
 upload:()=>$('#upload').click(),examples:()=>pop('Örnek besteler',Score.examples().map((p,n)=>btn('sample:'+n,esc(p.title)+' · '+p.tracks.length+' çalgı','item')).join('')),
 sample:n=>replace(Score.examples()[n]),
 model:()=>{
  halt();const app=$('#app');app.hidden=true
  const end=()=>{app.hidden=false}
  try{openInstrumentModel(document.body,end,n=>Sound.preview('vibes',n,1.1))}
  catch{end();toast('Model açılamadı.')}
 }
}
document.addEventListener('click',e=>{
 const button=e.target.closest('#app button')
 if(!button||button.disabled)return
 if(button.dataset.mode){
  closeStage();simple=true;stageOrigin='easy'
  if(button.dataset.mode==='learn'&&state.mode==='studio'&&Workshop.origin(project))enterLab(project.study.id)
  else changeMode(button.dataset.mode)
  return
 }
 if(button.hasAttribute('data-note')){press(+button.dataset.note);return}
 if(!button.dataset.action)return
 const [action,value]=button.dataset.action.split(':')
 if(action==='mute'||action==='solo'){
   if(dialog.open){button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true');return}
   remember();track()[action]=!track()[action];persist();render();return
 }
 if(actions[action])actions[action](value!==undefined&&!isNaN(+value)?+value:value)
})
document.addEventListener('change',e=>{
 const id=e.target.id,val=+e.target.value
 if(id==='part'&&e.target.value==='change'){
  e.target.value=state.track
  chooseInstrument('change');return
 }
 if(id==='part'){state.track=val;state.at=state.bar*project.meter;changeMode('studio')}
 if(id==='octave'||id==='practiceOctave'){halt();state.octave=val;render()}
 if(id==='duration'){state.duration=val}
 if(id==='volume'){remember();track().volume=val;persist();drawEditor()}
})
document.addEventListener('keydown',e=>{
 if(e.repeat)return
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&state.mode==='studio'&&!dialog.open&&!$('#app').hidden&&!e.target.matches('input,select,textarea')){
  const k=e.key.toLowerCase()
  if(k==='z'&&!e.shiftKey){e.preventDefault();moveHistory(undo,redo);return}
  if(k==='y'||(k==='z'&&e.shiftKey)){e.preventDefault();moveHistory(redo,undo);return}
 }
 if(e.ctrlKey||e.metaKey||e.altKey||dialog.open||$('#app').hidden||e.target.matches('input,select,textarea'))return
 if(e.key==='Escape'){halt();return}
 if(labView){labView.key(e);return}
 if(easyView){easyView.key(e);return}
 if(deskView){deskView.key(e);return}
 if(stageView&&$('main').classList.contains('inspecting'))return
 if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();play();return}
 if(stageView)return
 const index='awsedftgyhujk'.indexOf(e.key.toLowerCase())
 if(e.key.length===1&&index>=0)press(12*(state.octave+1)+index)
})
dialog.addEventListener('close',()=>{if(!playing&&!dialog.open&&!deskView?.playing&&!easyView?.playing)Sound.stop()})
new ResizeObserver(()=>{fitType();if(!labView&&state.mode!=='studio'&&!playing&&!$('#app').hidden)paintSample()}).observe($('#app'))
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
if(state.lesson)state.octave=lessonOctave()
const typeSize=document.createElement('div')
typeSize.style.cssText='width:1rem;position:absolute;pointer-events:none;visibility:hidden;top:0'
document.body.append(typeSize)
new ResizeObserver(fitType).observe(typeSize)
$('.help').innerHTML=ico('help')
render()
if(params.has('kulak'))enterEar(params.get('kulak'))
else if(params.has('atolye'))enterLab(params.get('atolye'))
else if(params.get('studyo')==='1')changeMode('studio')
else if(params.get('studyo')==='ayrintili'){changeMode('studio');openDesk()}
else if(params.get('sahne')==='1'){changeMode('studio');openStage()}
if('serviceWorker' in navigator&&!globalThis.AudioFiles&&!document.getElementById('pdm-workshop')&&
 (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
 navigator.serviceWorker.register('./sw.js').catch(()=>{})
}
