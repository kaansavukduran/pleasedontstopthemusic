// The staff always shows the learner's own attempt. The reference only
// drives the sound clock and beat indicator, never the keys or pitch labels.
;(() => {
 'use strict'
 const {lessons,make,label,difference}=EarScore
 const kinds={melody:'Ezgi',rhythm:'Ritim',mixed:'Ezgi ve sus'}
 const keyboard=[60,62,64,65,67,69,71,72]
 const commands=(name,text,style='',icon='',attrs='')=>
  '<button data-ear="'+name+'" class="'+style+'" '+attrs+'>'+ico(icon)+text+'</button>'
 const beats=[0,1,2,3]
 const clean=(lesson,seq)=>beats.map(i=>lesson.options.includes(seq?.[i])?seq[i]:null)
 const allFilled=a=>!a.includes(null)
 const same=(a,b)=>a.every((v,i)=>v===b[i])
 const byKind=k=>lessons.filter(l=>l.kind===k)

 function rhythmMark(value){
  const head=x=>'<ellipse cx="'+x+'" cy="110" rx="14" ry="10" transform="rotate(-23 '+x+' 110)"/><path stroke="currentColor" stroke-width="3" d="M'+(x+12)+' 110V51"/>'
  const mark=value===null?'<ellipse class="ezGhost" cy="110" rx="15" ry="11"/>':
   value===0?'<path transform="translate(-13 138) scale(.08 -.08)" d="'+MusicGlyphs['𝄽']+'"/>':
   value===1?head(0):head(-24)+head(18)+'<path d="M-13 50h44v11h-44z"/>'
  return '<svg aria-hidden="true" viewBox="-48 0 96 176"><path stroke="#958b79" stroke-width="1.5" d="M-1700 110H1700"/>'+mark+'</svg>'
 }
 function keyboardFor(lesson){
  const rhythm=lesson.kind==='rhythm'
  const pad=v=>commands('input:'+v,rhythmMark(v)+'<span>'+label(lesson,v)+'</span>','earPad')
  if(rhythm)return '<div class="earDrums">'+lesson.options.map(pad).join('')+'</div>'
  const keys=keyboard.map((p,i)=>{
   const enabled=lesson.options.includes(p)
   const black=[0,1,3,4,5].includes(i)?'<i class="key black" aria-hidden="true" style="left:'+((i+1)*12.5-4.3)+'%"></i>':''
   return commands('input:'+p,Notation.name(p),'key'+(enabled?'':' unavailable'),'',
    'aria-label="'+label(lesson,p)+'"'+(enabled?'':' disabled'))+black
  }).join('')
  return '<div class="keys" role="group" aria-label="Piyano">'+keys+'</div>'+(lesson.options.includes(0)?pad(0):'')
 }

 function create(main,route,send){
  const q=sel=>main.querySelector(sel)
  const control=name=>q('[data-ear="'+name+'"]')
  const saved=read('earTraining',{})||{}
  const solved=new Set(lessons.filter(l=>Array.isArray(saved.done)&&saved.done.includes(l.id)).map(l=>l.id))
  const drafts={}
  for(const l of lessons){
   const old=saved.drafts?.[l.id]
   if(!old)continue
   const input=clean(l,old.input)
   const heard=old.heard===true
   drafts[l.id]={input,heard,checked:heard&&old.checked===true&&allFilled(input)}
  }
  let lesson,group,draft,focus,review,history,slow=saved.slow===true,single=false
  let playing='',frame,flash
  const persist=()=>save('earTraining',{last:lesson.id,done:[...solved],drafts,slow})
  const complete=()=>draft.checked&&same(draft.input,lesson.answer)
  const cursorText=()=> (focus+1)+'. vuruş'
  const count=()=>solved.size+' / '+lessons.length
  function open(l){
   stop()
   lesson=l
   group=byKind(l.kind)
   draft=drafts[l.id]??={input:beats.map(()=>null),heard:false,checked:false}
   history=[]
   review=draft.checked?difference(l,draft.input):null
   single=!!review&&!complete()
   focus=Math.max(0,single?review.findIndex(item=>!item.ok):draft.input.indexOf(null))
   persist()
   document.title=l.title+' · Kulak eğitimi'
   const slots=beats.map(i=>commands('beat:'+i,
    '<b class="earNumber"></b><div></div><span></span>','ezSlot')).join('')
   main.innerHTML='<section class="earInfo"><div class="earNav">'+
    btn('backLearn','Dersler','plain','left')+commands('menu','Kulak eğitimi','plain accent','menu')+'</div>'+
    '<div class="earIntro"><div class="earTrail"><b>'+kinds[l.kind]+' · '+(group.indexOf(l)+1)+' / '+group.length+'</b>'+
    '<span id="earCount"></span></div><div class="rail">'+group.map(()=>'<i></i>').join('')+'</div>'+
    '<h1 tabindex="-1">'+esc(l.title)+'</h1><p id="earWhy"></p></div>'+
    '<div class="earGuide"><b>Nasıl dinlemeli?</b><p>'+esc(l.listen)+'</p></div></section>'+
    '<section class="earWork"><div class="earPaper"><div class="earTop"><b id="earScope"></b>'+
    commands('scope','Tek vuruş','plain')+'</div>'+
    '<div class="ezSheet earScore" role="group" aria-label="Yazdığın dört vuruş">'+
    (l.kind==='rhythm'?'':'<div class="ezClef"><b></b><div></div><span></span></div>')+slots+'</div>'+
    '<p id="earHint" aria-live="polite"></p></div>'+
    '<div class="earTransport">'+commands('example','Örnek','primary','play')+
    commands('mine','Yazdığım','','play')+commands('slow','Yavaş','plain')+'</div>'+
    '<div class="earInstrument">'+keyboardFor(l)+'</div></section>'+
    '<div class="earFooter"><div class="earTry">'+commands('undo','Geri al','plain','undo')+
    commands('tip','İpucu','plain','info')+commands('check','Kontrol et','primary')+'</div>'+
    '<div class="earDone">'+commands('retry','Tekrar','plain','undo')+commands('studio','Stüdyo’da aç')+
    commands('next',l===lessons.at(-1)?'Sonuçlar':'Sonraki','primary','right')+'</div></div>'
   paint()
   q('h1').focus({preventScroll:true})
  }

  function paint(){
   const done=complete(),seq=draft.input
   const staff=lesson.kind==='rhythm'?null:EasyStudio.stave(seq,4)
   if(staff)q('.ezClef div').innerHTML=staff.clef
   for(const i of beats){
    const node=control('beat:'+i),item=review?.[i],text=label(lesson,seq[i])
    node.setAttribute('aria-pressed',String(i===focus))
    node.setAttribute('aria-label',(i+1)+'. vuruş · '+text+(item?item.ok?' · doğru':' · tekrar dinle':''))
    node.classList.toggle('earWrong',!!item&&!item.ok)
    node.classList.toggle('earRight',!!item?.ok)
    node.querySelector('b').textContent=(i+1)+(item?item.ok?' ✓':' ×':'')
    node.querySelector('div').innerHTML=staff?staff.notes[i]:rhythmMark(seq[i])
    node.querySelector('span').textContent=seq[i]===null?'·':text
   }
   const progress=q('.rail').children
   group.forEach((l,i)=>{
    progress[i].classList.toggle('on',solved.has(l.id))
    progress[i].classList.toggle('here',lesson===l)
   })
   q('#earCount').textContent=count()+' tamamlandı'
   q('#earWhy').textContent=done?lesson.task:lesson.why
   q('.earTry').hidden=done
   q('.earDone').hidden=!done
   control('undo').disabled=!seq.some(v=>v!==null)&&!history.length
   control('check').disabled=!allFilled(seq)||!draft.heard
   control('scope').disabled=!draft.heard
   control('scope').setAttribute('aria-pressed',String(single))
   control('scope').textContent=single?'Tümüne dön':'Tek vuruş'
   q('#earScope').textContent=single?cursorText()+' · Tek başına':lesson.kind==='rhythm'?'Yazdığın ritim':'Yazdığın ezgi'
   control('slow').setAttribute('aria-pressed',String(slow))
   control('example').className=draft.heard?'white':'primary'
   control('mine').disabled=single?seq[focus]===null:!seq.some(v=>v!==null)
   let hint
   if(done)hint='Dört vuruş da doğru. Stüdyo’da kendi yorumunu dene.'
   else if(!draft.heard)hint='Örneği baştan sona dinle. Duyduğun sırayla tuşlara dokun.'
   else if(review?.[focus])hint=cursorText()+' · '+review[focus].hint
   else if(allFilled(seq))hint='Yazdığını dinle. Değiştirmek için vuruşu seç veya kontrol et.'
   else hint=cursorText()+' için '+(lesson.kind==='rhythm'?'duyduğun ritmi seç.':'duyduğun sesi seç.')
   q('#earHint').textContent=hint
   labels()
  }

  function labels(){
   for(const [id,name] of [['example','Örnek'],['mine','Yazdığım']]){
    const b=control(id)
    if(!b)continue
    const active=playing===id
    b.innerHTML=ico(active?'stop':'play')+(active?'Durdur':name)
    b.setAttribute('aria-label',active?'Durdur':(single?cursorText()+' · ':'')+(id==='example'?'Örneği dinle':'Yazdığını dinle'))
   }
  }
  function stop(){
   Sound.stop()
   cancelAnimationFrame(frame)
   clearTimeout(flash)
   q('.key.lit,.earPad.lit')?.classList.remove('lit')
   q('.isPlaying')?.classList.remove('isPlaying')
   if(playing){playing='';labels()}
  }
  function listen(id){
   const again=playing===id
   stop()
   if(again)return
   const mine=id==='mine'
   const score=make(lesson,mine?draft.input:lesson.answer)
   if(slow)score.bpm=Math.round(score.bpm*.72)
   const tick=()=>{
    const i=single?focus:Math.min(3,Math.floor(Sound.position()))
    const current=control('beat:'+i)
    if(!current.classList.contains('isPlaying')){
     q('.isPlaying')?.classList.remove('isPlaying')
     current.classList.add('isPlaying')
    }
    frame=requestAnimationFrame(tick)
   }
   playing=id
   labels()
   try{
    Sound.playRegion(score,{from:single?focus:0,to:single?focus+1:4,onEnd(){
     if(!mine&&!single&&!draft.heard){draft.heard=true;persist()}
     stop();paint()
    }})
    tick()
   }catch(e){stop();toast(e.message)}
  }
  function write(value){
   if(!lesson.options.includes(value))return
   stop()
   const key=control('input:'+value)
   key.classList.add('lit')
   flash=setTimeout(()=>key.classList.remove('lit'),190)
   const one=make(lesson,[value])
   if(slow)one.bpm=Math.round(one.bpm*.72)
   if(value)Sound.playRegion(one,{to:1})
   if(complete()){
    q('#earHint').textContent='Tuşları serbestçe çal. Yeniden yazmak için Tekrar’ı seç.'
    return
   }
   history.push({input:draft.input.slice(),focus})
   if(history.length>48)history.shift()
   draft.input[focus]=value
   draft.checked=false
   if(review)review[focus]=null
   const next=beats.map(i=>(focus+i+1)%4).find(i=>draft.input[i]===null)
   if(next!==undefined)focus=next
   persist();paint()
  }
  function undo(){
   stop()
   const previous=history.pop()
   if(previous){draft.input=previous.input;focus=previous.focus}
   else{
    const last=draft.input.findLastIndex(v=>v!==null)
    if(last<0)return
    focus=last;draft.input[last]=null
   }
   draft.checked=false;review=null;single=false
   persist();paint()
  }
  function check(){
   if(!allFilled(draft.input)||!draft.heard)return
   stop()
   draft.checked=true
   review=difference(lesson,draft.input)
   if(complete()){
    solved.add(lesson.id)
    single=false
   }else{
    focus=review.findIndex(r=>!r.ok)
    single=true
   }
   persist();paint()
  }
  function menu(kind=lesson.kind){
   const entries=byKind(kind)
   pop('Kulak eğitimi',select('earKind','Çalışma türü',Object.entries(kinds),kind)+
    '<div class="earList">'+entries.map((l,i)=>commands('open:'+l.id,
     '<span>'+(solved.has(l.id)?'✓':i+1)+'</span>'+esc(l.title),'item','',
     l===lesson?'aria-current="step"':'')).join('')+'</div><p class="small">'+count()+' tamamlandı. Her çalışma bir kez sayılır.</p>'+
    commands('practice','Serbest çalışma · Sonsuz alıştırma','primary','phones'))
   $('#earKind').onchange=e=>menu(e.target.value)
   for(const b of dialog.querySelectorAll('[data-ear]')){
    b.onclick=()=>{
     const [cmd,id]=b.dataset.ear.split(':')
     if(cmd==='practice'){dialog.close();EarPractice.open(score=>send(score));return}
     dialog.close()
     open(lessons.find(l=>l.id===id))
    }
   }
  }
  function tip(){
   pop('Dinleme ipucu','<p>'+esc(lesson.listen)+'</p>'+
    '<p class="small">Bir vuruşa dokunup Tek vuruş’u aç. Örnek ile o anı, Yazdığım ile kendi seçimini dinle. Yavaş düğmesi sesleri kalınlaştırmadan tempoyu düşürür.</p>'+
    '<p class="small">'+(lesson.kind==='rhythm'?'Tek için bir, İki için aynı sürede iki kez vur. Sus sırasında bir vuruş bekle.':'Beyaz tuşları soldan sağa A S D F G H J K ile çal. Varsa sessizlik için Sus tuşunu kullan.')+'</p>',
    btn('close','Dene','primary'))
  }
  function click(e){
   const b=e.target.closest('[data-ear]')
   if(!b||b.disabled)return
   const [cmd,value]=b.dataset.ear.split(':')
   if(cmd==='input')write(+value)
   if(cmd==='beat'){stop();focus=+value;paint()}
   if(cmd==='scope'){stop();single=!single;paint()}
   if(cmd==='slow'){
    const resume=playing
    stop();slow=!slow;persist();paint()
    if(resume)listen(resume)
   }
   if(cmd==='menu')menu()
   if(cmd==='tip')tip()
   if(cmd==='example'||cmd==='mine')listen(cmd)
   if(cmd==='check')check()
   if(cmd==='undo')undo()
   if(cmd==='retry'){delete drafts[lesson.id];open(lesson)}
   if(cmd==='next'){
    const next=lessons[lessons.indexOf(lesson)+1]
    if(next)open(next)
    else menu()
   }
   if(cmd==='studio'&&complete())send({...make(lesson,draft.input),study:{id:lesson.id,version:'a'}})
  }
  function key(e){
   if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();listen('example');return}
   if(e.key==='Backspace'){e.preventDefault();if(!complete())undo();return}
   if(e.key.length!==1)return
   const index='asdfghjk'.indexOf(e.key.toLowerCase())
   const v=lesson.kind==='rhythm'?lesson.options[index]:keyboard[index]
   if(lesson.options.includes(v))write(v)
   if(e.key==='0'&&lesson.options.includes(0))write(0)
  }
  main.addEventListener('click',click)
  open(lessons.find(l=>l.id===route)||lessons.find(l=>l.id===saved.last)||lessons[0])
  return {pause:stop,key,dispose(){stop();main.removeEventListener('click',click)}}
 }
 globalThis.EarTraining={create}
})()
