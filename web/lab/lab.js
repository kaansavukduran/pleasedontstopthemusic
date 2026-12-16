// Full-screen listening exercises. The learner's project is left untouched
// until they explicitly choose an example and accept the project change.
;(() => {
 'use strict'
 const {fields,all,make,isolate}=LabScore
 const button=(id,text,cls='',icon='',opts='')=>'<button data-lab="'+id+'" class="'+cls+'" '+opts+'>'+ico(icon)+text+'</button>'
 const arrow=(id,icon,label,disabled=false)=>button(id,'','square plain',icon,
  'aria-label="'+label+'" title="'+label+'" '+(disabled?'disabled':''))
 const names=t=>getInstrument(t.instrument).name
 function create(main,route,send){
  const lessons=all(),known=new Set(lessons.map(x=>x.id))
  const history=read('labAnswers',[])
  const solved=new Set(Array.isArray(history)?history.filter(id=>known.has(id)):[])
  const q=s=>main.querySelector(s)
  let field,unit,lesson,piece,version,layer,loop=false,active=false,frame,step=0
  const count=items=>items.filter(l=>solved.has(l.id)).length+' / '+items.length
  const inField=f=>lessons.filter(l=>l.group===f[1])
  const inUnit=()=>inField(field).filter(l=>l.unit===unit)
  function screen(title,markup){
   pause()
   document.title=title+' · Beste atölyesi'
   main.innerHTML=markup
   const heading=q('h1')
   heading.tabIndex=-1
   heading.focus({preventScroll:true})
  }
  function home(){
   lesson=null
   const last=lessons.find(l=>l.id===read('labLast',''))
   const intro=last?button('resume','Kaldığın yer · '+esc(last.title),'plain accent','play'):
    '<span>Bir konu seç. İki örneği dinleyip kendi yorumunu yaz.</span>'
   const menu=fields.map(([key,title,desc],i)=>{
    const items=inField(fields[i])
    return button('field:'+key,'<span><b>'+esc(title)+'</b><small>'+esc(desc)+'</small></span>'+
     '<span class="lbCount">'+count(items)+'</span>'+ico('next'),'lbTopic')
   }).join('')
   screen('Konular','<div class="lbIndex"><div class="lbNav">'+btn('backLearn','Derslere dön','plain','left')+
    '<span>'+solved.size+' / '+lessons.length+' doğru</span></div><div class="lbHeading"><h1>Beste atölyesi</h1>'+intro+
    '</div><div class="lbTopics">'+menu+'</div></div>')
  }
  function catalogue(f,target){
   field=f
   lesson=null
   const items=inField(f)
   const units=[...new Set(items.map(l=>l.unit))]
   unit=target?.unit??units[0]
   const size=innerHeight<470?2:4
   step=target?Math.floor(inUnit().indexOf(target)/size)*size:0
   function list(){
    const group=inUnit(),total=group.length
    const rows=group.slice(step,step+size).map(l=>{
     const done=solved.has(l.id)
     return button('lesson:'+l.id,'<span class="lbIndexNo">'+(done?'✓':items.indexOf(l)+1)+'</span>'+
       '<b>'+esc(l.title)+'</b>'+ico('next'),'lbTopic'+(done?' lbDone':''))
    }).join('')
    const idx=units.indexOf(unit)
    screen(f[1],'<div class="lbIndex lbList"><div class="lbNav">'+button('home','Konular','plain','left')+
     '<span>'+count(items)+' doğru</span></div><div class="lbHeading"><h1>'+f[1]+'</h1>'+
     select('lbUnit','Alt konu',units.map((u,i)=>[u,(i+1)+'. '+u]),unit)+'</div><div class="lbTopics">'+rows+
     '</div><div class="lbNav">'+arrow('prevList','prev','Önceki konular',!step&&!idx)+
     '<span>'+(idx+1)+' / '+units.length+' konu</span>'+arrow('nextList','next','Sonraki konular',step+size>=total&&idx===units.length-1)+'</div></div>')
    q('#lbUnit').onchange=e=>{unit=e.target.value;step=0;list()}
    q('[data-lab=prevList]').onclick=()=>{
     if(step)step-=size
     else {unit=units[idx-1];step=Math.floor((inUnit().length-1)/size)*size}
     list()
    }
    q('[data-lab=nextList]').onclick=()=>{
     if(step+size<total)step+=size
     else {unit=units[idx+1];step=0}
     list()
    }
   }
   list()
  }
  function study(l){
   lesson=l
   save('labLast',l.id)
   field=fields.find(f=>f[1]===l.group);unit=l.unit
   const items=inField(field),index=items.indexOf(l)
   version='a';layer=-1;loop=false
   screen(l.title,'<div class="lbLesson">'+
    '<div class="lbNav">'+button('list',l.group,'plain','left')+
    '<div>'+arrow('prev','prev','Önceki çalışma',!index)+'<span>'+(index+1)+' / '+items.length+'</span>'+
    arrow('next','next','Sonraki çalışma',index===items.length-1)+'</div></div>'+
    '<section class="lbText"><div class="lbKicker">'+esc(l.unit)+'</div><h1>'+esc(l.title)+'</h1>'+
    '<p>'+explainWords(l.why)+'</p>'+button('source','Kaynak ve terimler','plain','info','aria-label="Kaynak ve terimler"')+'</section>'+
    '<section class="lbListen"><div class="lbPaper"><p>'+esc(l.listen)+'</p>'+
    '<div class="lbChart"></div><div class="lbRead"><span></span><b></b></div></div>'+
    '<div class="lbSwitch">'+button('a','','','play')+button('b','','','play')+
    button('loop','Döngü','plain')+'</div></section>'+
    '<div class="lbDo">'+button('quiz',solved.has(l.id)?'✓ Tekrar sına':'Kendini sına','plain','help')+
    button('task','Sıra sende','primary','right')+'</div></div>')
   draw()
  }
  function draw(){
   piece=make(lesson,version)
   const total=piece.meter*piece.bars
   const pitches=piece.tracks.flatMap(t=>t.notes.map(n=>n.pitch))
   const low=Math.min(...pitches),span=Math.max(7,Math.max(...pitches)-low)
   const rows=piece.tracks.map((t,i)=>{
    const segments=t.notes.map(n=>{
     const x=100*n.at/total,w=100*n.duration/total
     const y=t.instrument==='drums'?70-(n.pitch-35)*3:76-68*(n.pitch-low)/span
     return '<i style="left:'+x+'%;width:'+w+'%;top:'+y+'%;opacity:'+(n.velocity*.68+.32)+'"></i>'
    }).join('')
    const enabled=piece.tracks.length>1
    const name=esc(names(t))
    const row='<span>'+name+'</span><div class="lbLane">'+segments+'</div>'
    return enabled?button('track:'+i,row,'lbTrack'+(layer>=0&&layer!==i?' quiet':''),'',
     'aria-pressed="'+(layer===i)+'" aria-label="'+(layer===i?'Hepsini dinle':'Yalnız dinle · '+name)+'"'):
      '<div class="lbTrack">'+row+'</div>'
   }).join('')
   const chart=q('.lbChart')
   chart.innerHTML=rows+'<div class="lbMeasure"><i></i></div>'
   chart.style.setProperty('--divisions',Math.min(total,32))
   chart.style.setProperty('--bars',piece.bars)
   chart.style.setProperty('--parts',piece.tracks.length)
   q('.lbRead span').textContent=layer>=0?'Tümü için tekrar dokun':piece.tracks.length>1?'Tek dinlemek için dokun':piece.bars+' ölçü · '+piece.bpm+' BPM'
   status(0)
   labels()
  }
  function status(at){
   const elapsed=(at*60/piece.bpm).toLocaleString('tr',{minimumFractionDigits:1,maximumFractionDigits:1})
   const bar=Math.min(piece.bars,1+Math.floor(at/piece.meter))
   q('.lbRead b').textContent=(piece.bars>1?bar+'. ölçü · ':'')+elapsed+' sn'
   q('.lbMeasure i').style.left=100*at/(piece.meter*piece.bars)+'%'
  }
  function labels(){
   for(const v of ['a','b']){
    const el=q('[data-lab='+v+']')
    const current=version===v,stop=active&&current
    el.setAttribute('aria-pressed',String(current))
    el.innerHTML=ico(stop?'stop':'play')+v.toUpperCase()+' · '+(stop?'Durdur':'Dinle')
   }
   q('[data-lab=loop]').setAttribute('aria-pressed',String(loop))
  }
  function pause(){
   if(!active)return
   active=false
   cancelAnimationFrame(frame)
   Sound.stop()
   status(0);labels()
  }
  function listen(){
   pause()
   const score=layer<0?piece:isolate(piece,layer)
   active=true;labels()
   const update=()=>{
    if(!active)return
    status(Sound.position())
    frame=requestAnimationFrame(update)
   }
   try{Sound.playRegion(score,{loop,onEnd:pause});update()}
   catch(e){pause();toast(e.message)}
  }
  function compare(v){
   const same=version===v
   if(same&&active){pause();return}
   pause()
   if(!same){version=v;layer=-1;draw()}
   listen()
  }
  function task(){
   pop('Sıra sende','<p>'+esc(lesson.task)+'</p><label>Başlangıç örneğin'+select('lbCopy','Örnek',[
    ['a','A · '+lesson.title],['b','B · '+lesson.title]],version)+'</label>'+
    '<p class="small">Stüdyo’da tüm çalgıları düzenle. İndir ile kaydet. Müzik eğitimi seni bu çalışmaya geri getirir.</p>',
    button('transfer','Stüdyo’da aç','primary','note'))
   dialog.querySelector('[data-lab=transfer]').onclick=()=>{
    const version=$('#lbCopy').value
    send({...make(lesson,version),study:{id:lesson.id,version}})
   }
  }
  function quiz(){
   pop('Kendini sına','<p>'+esc(lesson.question)+'</p>'+lesson.choices.map((s,i)=>
     button('answer:'+i,esc(s),'item')).join(''))
   dialog.querySelectorAll('[data-lab]').forEach((b,i)=>b.onclick=()=>{
    const right=lesson.answer===i
    if(right){
     solved.add(lesson.id);save('labAnswers',[...solved])
     q('[data-lab=quiz]').innerHTML=ico('help')+'✓ Tekrar sına'
    }
    const last=lesson===inField(field).at(-1)
    pop(right?'Doğru cevap':'Bir daha dinle','<p>'+esc(lesson.explain)+'</p>',
     '<div class="spread">'+button('again',right?(last?'Konular':'Sonraki ders'):'Geri dön','plain')+
     button('applyTask','Sıra sende','primary','right')+'</div>')
    dialog.querySelector('[data-lab=again]').onclick=()=>{
     dialog.close()
     if(right){if(last)home();else move(1)}
    }
    dialog.querySelector('[data-lab=applyTask]').onclick=task
   })
  }
  function move(delta){
   const items=inField(field),target=items[items.indexOf(lesson)+delta]
   if(target)study(target)
  }
  function click(e){
   const b=e.target.closest('[data-lab]')
   if(!b||b.disabled)return
   const [action,value]=b.dataset.lab.split(':')
   if(action==='field')catalogue(fields.find(f=>f[0]===value))
   if(action==='home')home()
   if(action==='list')catalogue(field,lesson)
   if(action==='lesson'||action==='resume')study(lessons.find(l=>l.id===(value||read('labLast','')))||lessons[0])
   if(action==='prev'||action==='next')move(action==='prev'?-1:1)
   if(action==='a'||action==='b')compare(action)
   if(action==='track'){pause();layer=layer===+value?-1:+value;draw();listen()}
   if(action==='loop'){loop=!loop;if(active)listen();else labels()}
   if(action==='task')task()
   if(action==='quiz')quiz()
   if(action==='source'){
    pop('Bu çalışmada','<p>'+esc(lesson.ref)+'</p>'+
     '<p class="small">Çizgileri soldan sağa oku. Her kısa çubuk bir sestir. Çubuk uzadıkça ses daha uzun sürer. Vurmalılar dışında yukarıdaki sesler daha incedir.</p>'+
     button('harmony','Ses uyumunu incele','','note')+
     btn('dictionary','Müzik sözlüğü','','menu'))
    dialog.querySelector('[data-lab=harmony]').onclick=()=>HarmonyStudy.open(piece,0)
   }
   if(action==='harmony'){HarmonyStudy.open(piece,0);return}
  }
  main.addEventListener('click',click)
  const wanted=lessons.find(l=>l.id===route)
  const f=fields.find(item=>item[0]===route)
  if(wanted)study(wanted)
  else if(f)catalogue(f)
  else home()
  return {pause,dispose(){pause();main.removeEventListener('click',click)},
   key(e){if(lesson&&e.code==='Space'&&!e.target.closest('button')){e.preventDefault();compare(version)}}}
 }
 function origin(p){
  return p.study&&(all().find(l=>l.id===p.study.id)||EarScore.lessons.find(l=>l.id===p.study.id))
 }
 function review(p){
  const lesson=origin(p)
  if(!lesson)return
  const ear=EarScore.lessons.includes(lesson)
  const source=ear?EarScore.make(lesson):make(lesson,p.study.version)
  const length=score=>(score.bars*score.meter*60/score.bpm).toLocaleString('tr',{maximumFractionDigits:2})+' sn'
  const notes=score=>score.tracks.reduce((sum,part)=>sum+part.notes.length,0)
  const summary=score=>score.tracks.length+' çalgı · '+notes(score)+' nota · '+length(score)
  pop('Görevin','<p>'+esc(lesson.task)+'</p>'+
    '<div class="lbCompare">'+[source,p].map((score,i)=>
     '<button id="lbDemo'+i+'">'+ico('play')+'<span><b>'+(i?'Benim düzenlemem':ear?'Kulak çalışması':p.study.version.toUpperCase()+' örneği')+
     '</b><small>'+summary(score)+'</small></span></button>').join('')+'</div>',
    '<div class="spread">'+btn('harmony','Ses uyumu','plain','note')+btn('close','Düzenle','primary','right')+'</div>')
  const buttons=[$('#lbDemo0'),$('#lbDemo1')]
  let selected=null
  const reset=()=>{for(const b of buttons)b.querySelector('svg').outerHTML=ico('play');selected=null}
  buttons.forEach((b,i)=>{
   const score=i?p:source
   b.disabled=!audible(score)
   b.onclick=()=>{
    Sound.stop()
    const stop=b===selected
    reset()
    if(!stop){
     selected=b;b.querySelector('svg').outerHTML=ico('stop')
     try{Sound.play(score,undefined,reset)}catch(e){reset();toast(e.message)}
    }
   }
  })
 }
 globalThis.Workshop={create,origin,review}
})()
