// The simple editor shares the score, history and audio engine with the timeline.
;(() => {
 'use strict'
 const S=SimpleScore
 const keymap='awsedftgyhujk'
 const drumKeys=[36,38,42,46,45,49]
 const shortDrums={36:'Bas',38:'Tr.',42:'Kapalı',46:'Açık',45:'Tom',49:'Zil'}
 const words=['','bir','iki','üç','dört','beş','altı','yedi']
 const icons={
  piano:'M3 4h18v16H3zM9 4v16m6-16v16M8 5h2v8H8zm6 0h2v8h-2z',
  note:'M9 18V5l12-2v13M9 9l12-2M6 18a3 2 0 1 0 0-4 3 2 0 0 0 0 4m12-2a3 2 0 1 0 0-4 3 2 0 0 0 0 4',
  rhythm:'M3 10c0-4 18-4 18 0v7c0 4-18 4-18 0ZM3 10c0 4 18 4 18 0M5 4l6 5m2 0 7-6M4 13l4 6 4-6 4 6 4-6',
  timeline:'M3 5h9v3H3zM10 11h11v3H10zM5 17h10v3H5z',
  remove:'M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7'
 }
 const symbol=id=>icons[id]?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[id]+'"/></svg>':ico(id)
 const button=(id,text,icon='',cls='',label=text)=>'<button class="'+cls+'" data-easy="'+id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+symbol(icon)+(text?'<span>'+esc(text)+'</span>':'')+'</button>'
 const choice=(id,title,detail,icon)=>btn(id,symbol(icon)+'<span><b>'+title+'</b><small>'+detail+'</small></span>'+ico('next'),'ezChoice')
 const name=(pitch,drums)=>drums?StudioEvent.drumName(pitch):Notation.name(pitch)
 const findInstrument=t=>Sound.instruments.find(i=>i.id===t.instrument)

 // Keep the five lines level across the clef and every clickable beat.
 function stave(slots,octave){
  const pitches=slots.filter(p=>p!==null&&p!==0)
  const bass=(pitches.length?pitches.reduce((a,b)=>a+b,0)/pitches.length:12*(octave+1))<59
  const y=p=>132-(Notation.line(p)-(bass?25:37))*10
  const top=Math.min(0,...pitches.map(p=>y(p)-36))
  const bottom=Math.max(176,...pitches.map(p=>y(p)+36))
  const draw=body=>'<svg aria-hidden="true" viewBox="-48 '+top+' 96 '+(bottom-top)+'">'+body+'</svg>'
  const lines=Array.from({length:5},(_,i)=>'<path stroke="#958b79" stroke-width="1.4" d="M-1800 '+(52+20*i)+'H1800"/>').join('')
  const glyph=(mark,x,t,scale)=>'<path transform="translate('+x+' '+t+') scale('+scale+' -'+scale+')" d="'+MusicGlyphs[mark]+'"/>'
  const clef=draw(lines+glyph(bass?'𝄢':'𝄞',-28,132,.08))
  const accidentals=new Map()
  const notes=slots.map(p=>{
   if(p===0)return draw(lines+glyph('𝄽',-13,134,.08))
   if(p===null)return draw(lines+'<ellipse class="ezGhost" cx="0" cy="102" rx="15" ry="11" transform="rotate(-20 0 102)"/>')
   const v=y(p),down=v<92,stem=down?-12:12
   let path=lines
   for(let j=152;j<=v;j+=20)path+='<path stroke="currentColor" stroke-width="2" d="M-22 '+j+'h44"/>'
   for(let j=32;j>=v;j-=20)path+='<path stroke="currentColor" stroke-width="2" d="M-22 '+j+'h44"/>'
   const accidental=Notation.name(p).slice(-1)
   const sign='♯♭'.includes(accidental)?accidental:''
   if((accidentals.get(v)||'')!==sign)path+=glyph(sign||'♮',-38,v+5,.046)
   accidentals.set(v,sign)
   return draw(path+'<ellipse cy="'+v+'" rx="14" ry="10" transform="rotate(-23 0 '+v+')"/><path stroke="currentColor" stroke-width="2.3" d="M'+stem+' '+v+'v'+(down?55:-55)+'"/>')
  })
  return {clef,notes}
 }

 function create(main,api){
  let index=0,bar=0,slot=-1,part,inst,info,drums,octave,beatTrack,playing=false,frame=0
  let demo=null,disposed=false,editingSlot=-1
  const q=selector=>main.querySelector(selector)
  const get=id=>q('[data-easy="'+id+'"]')
  const measure=()=>api.project.meter
  const start=()=>bar*measure()
  const beatName=p=>name(p,drums)
  main.classList.add('easy')
  main.innerHTML='<div class="ezWrap">'+
   '<div class="ezHead"><h1><button class="plain" data-easy="project" aria-haspopup="dialog"><span></span>'+ico('down')+'</button></h1>'+
    btn('toolbox','Gelişmiş','plain','settings')+btn('export','İndir','plain','download')+'</div>'+
   '<section class="ezPaper" aria-label="Beste">'+
    '<div class="ezRead"><p class="ezTip" role="status"></p><div class="ezPages">'+
    button('prev','','prev','plain','Önceki ölçü')+'<span></span>'+button('next','','next','plain','Sonraki ölçü')+'</div></div>'+
    '<div class="ezNotes"></div></section>'+
   '<div class="ezSounds"><button data-easy="instrument" aria-haspopup="dialog">'+symbol('piano')+'<span></span>'+ico('down')+'</button>'+
    button('ideas','Fikirler','note','plain accent')+
    button('rhythm','Ritim ekle','rhythm','plain')+'</div>'+
   '<div class="ezKeys"></div>'+
   '<div class="ezFoot">'+btn('undo','Geri al','plain','undo')+button('play','Dinle','play','primary')+'<div class="ezTail"></div></div></div>'
  const title=get('project').querySelector('span')
  function refresh(displayBar=api.bar){
   if(disposed)return
   const p=api.project
   document.title=p.title+' · Sandbox'
   title.textContent=p.title||'Bestem'
   get('project').title=title.textContent+' · Proje menüsü'
   index=api.index;bar=displayBar;part=p.tracks[index]
   inst=findInstrument(part);drums=inst.id==='drums'
   beatTrack=S.patternTrack(p,bar)
   info=S.inspect(p,index,bar)
   slot=info.next
   if(!info.safe)slot=-1
   // A high Do is also the first key of the next octave. Prefer the range
   // covering the most notes, then the range closest to middle Do.
   const pitches=info.used?info.slots.filter(p=>p!==null):part.notes.slice(0,measure()).map(n=>n.pitch)
   const octaves=Array.from({length:9},(_,i)=>i).filter(i=>(i+1)*12>=inst.low&&(i+2)*12<=inst.high)
   const coverage=i=>pitches.filter(p=>p>=(i+1)*12&&p<=(i+2)*12).length
   octave=octaves.sort((a,b)=>coverage(b)-coverage(a)||Math.abs(a-4)-Math.abs(b-4))[0]??4
   get('instrument').querySelector('span').textContent=inst.name
   get('instrument').title=inst.name+' · Çalgı seç veya ekle'
   get('rhythm').querySelector('span').textContent=beatTrack?beatTrack.style.name:'Ritim ekle'
   get('rhythm').setAttribute('aria-label',beatTrack?'Ritmi değiştir · '+beatTrack.style.name:'Ritim ekle')
   get('rhythm').title=beatTrack?'Ritmi değiştir':'Ritim ekle'
   get('rhythm').classList.toggle('accent',!!beatTrack)
   q('.ezKeys').innerHTML=drums?'<div class="ezPads">'+drumKeys.map(p=>
    '<button class="key" data-note="'+p+'">'+symbol('rhythm')+esc(beatName(p))+'</button>').join('')+'</div>':api.keyboard(octave)
   draw()
  }
  function tip(){
   const p=api.project
   if(demo)return 'Örneği dinle. Sonra kendin dene.'
   if(playing)return info.safe?'Çalan sesleri soldan sağa takip et.':'Besteni dinliyorsun.'
   if(!info.safe)return 'Bu ölçüyü Stüdyo’da düzenle.'
   if(part.mute||!part.volume||(!part.solo&&p.tracks.some(t=>t.solo)))return 'Bu çalgı sessiz. Stüdyo’da Mikser’i aç.'
   if(slot>=0&&info.slots[slot]!==null)return (slot+1)+'. sesi değiştirmek için bir tuşa dokun.'
   if(info.used===0)return drums?'Bir ritim için aşağıdaki seslere dokun.':
    'Sırayla '+words[measure()]+' tuşa dokun. Aynı tuşu da seçebilirsin.'
   if(slot===-1)return 'Dinle veya değiştirmek istediğin sesi seç.'
   return (slot+1)+'. ses için bir tuşa dokun.'
  }
  function draw(){
   const p=api.project
   const notes=q('.ezNotes')
   const slots=demo??info.slots
   q('.ezTip').textContent=tip()
   const pages=q('.ezPages')
   pages.hidden=!bar&&S.listenEnd(p)<=p.meter&&info.safe
   pages.querySelector('span').textContent=(bar+1)+'. ölçü'
   get('prev').disabled=bar===0
   get('next').disabled=bar>=127
   q('[data-action=undo]').disabled=!api.canUndo
   q('[data-action=export]').disabled=!p.tracks.some(t=>t.notes.length)
   if(info.safe){
    const music=drums?null:stave(slots,octave)
    const clef=music?'<div class="ezClef"><div>'+music.clef+'</div><span></span></div>':''
    notes.innerHTML='<div class="ezSheet" style="--count:'+slots.length+'">'+clef+slots.map((pitch,i)=>{
     const empty=pitch===null, label=empty?String(i+1):beatName(pitch)
     const shape=music?music.notes[i]:symbol(empty?'add':'rhythm')
     const caption=drums&&!empty?'<span class="ezDrum"><span>'+esc(label)+'</span><span>'+
      esc(shortDrums[pitch]??label.split(' ')[0])+'</span></span>':'<span>'+esc(label)+'</span>'
     return '<button class="ezSlot" data-easy="slot" data-beat="'+i+'" aria-label="'+(i+1)+'. ses · '+(empty?'Boş':esc(label))+
      '" aria-pressed="'+(i===slot&&!playing)+'"><div>'+shape+'</div>'+caption+'</button>'
    }).join('')+'</div>'
   }else{
    const events=part.notes.filter(n=>n.at<start()+p.meter&&n.at+n.duration>start()).sort((a,b)=>a.at-b.at)
    const times=[...new Set(events.map(n=>n.at))].slice(0,8)
    const items=times.map(at=>({ps:events.filter(n=>n.at===at).map(n=>n.pitch).sort((a,b)=>a-b),d:events.find(n=>n.at===at).duration}))
    const preview=drums?'<div class="ezHits" aria-label="Davul vuruşları">'+Array.from({length:4*p.meter},(_,i)=>{
     const level=Math.max(0,...events.filter(n=>Math.floor((n.at-start())*4)===i).map(n=>n.velocity))
     return '<i style="height:'+Math.round(12+85*level)+'%"></i>'
    }).join('')+'</div>':Notation.staff(items,-1,590)
    notes.innerHTML=drums&&beatTrack?
     '<div class="ezComplex">'+preview+'<div class="row">'+button('rhythm','Ritmi değiştir','rhythm')+btn('desk','Stüdyo’da aç','','right')+'</div></div>':
     '<div class="ezComplex">'+preview+btn('desk','Stüdyo’da aç','','right')+'</div>'
   }
   const action=q('.ezTail')
   action.innerHTML=playing?'':slot>=0&&info.slots[slot]!==null?button('remove','Sil','remove','plain'):
    (slot<0&&bar<127&&!playing&&pages.hidden)?button('more','Devam','right','plain accent'):
    api.canRedo?btn('redo','Yinele','plain','redo'):''
   const empty=!p.tracks.some(t=>t.notes.length)
   const label=playing?'Durdur':empty?'Örnek dinle':'Dinle'
   const play=get('play')
   play.innerHTML=symbol(playing?'stop':'play')+'<span>'+label+'</span>'
   play.setAttribute('aria-label',label);play.title=label
   keysMark(!playing&&slot>=0?[info.slots[slot]]:[])
   if(!drums&&typeof SandboxTemplates!=='undefined'){
    const scaleId=api.scale&&api.scale!=='off'?api.scale:null
    for(const el of main.querySelectorAll('.ezKeys .key[data-note]')){
     el.classList.toggle('inScale',!!(scaleId&&SandboxTemplates.inScale(scaleId,+el.dataset.note)))
    }
   }
  }
  function pause(){
   if(!playing)return
   playing=false
   cancelAnimationFrame(frame)
   Sound.stop()
   demo=null
   if(disposed)return
   if(bar!==api.bar)refresh()
   slot=editingSlot
   draw()
  }
  function listen(){
   if(playing){pause();return}
   const p=api.project
   let piece=p,to=S.listenEnd(p)
   if(!p.tracks.some(t=>t.notes.length)){
    const line=drums?[36,42,38,42]:[0,4,7,2].map(d=>12*(octave+1)+d)
    demo=Array.from({length:p.meter},(_,i)=>line[i%line.length])
    const t=Score.track(inst.id)
    if(part.pizzicato)t.pizzicato=true
    t.notes=demo.map((pitch,at)=>({at,pitch,duration:1,velocity:.8}))
    piece={...p,tracks:[t],bars:1}
    to=p.meter
   }else if(!audible(p)){
    api.toast('Tüm çalgılar sessiz. Stüdyo’da Mikser’i aç.');return
   }
   editingSlot=slot
   playing=true
   draw()
   const update=()=>{
    if(!playing)return
    const at=Sound.position()
    const currentBar=Math.floor(at/p.meter)
    if(!demo&&at<to&&bar!==currentBar)refresh(currentBar)
    const beat=Math.floor(at)-(demo?0:start())
    for(const el of main.querySelectorAll('[data-beat]'))el.classList.toggle('isPlaying',+el.dataset.beat===beat)
    const current=demo?[demo[beat]]:part.notes.filter(n=>n.at<=at&&at<n.at+n.duration).map(n=>n.pitch)
    keysMark([],current)
    frame=requestAnimationFrame(update)
   }
   try{
    Sound.playRegion(piece,{from:0,to,onEnd:pause})
    update()
   }catch(e){pause();api.toast(e.message)}
  }
  function choose(i){
   const clickedBar=bar
   api.halt()
   if(clickedBar!==bar)refresh(clickedBar)
   slot=i;api.select(index,bar,i)
   draw()
   getSlot(i)?.focus({preventScroll:true})
   if(info.slots[i]!==null)preview(info.slots[i])
  }
  const getSlot=i=>q('[data-beat="'+i+'"]')
  function preview(pitch){
   Sound.previewNote(inst.id,{pitch,at:0,duration:1,velocity:.8},api.project.bpm,!!part.pizzicato)
  }
  function press(pitch){
   if(playing&&bar!==api.bar){pause();return}
   pause()
   if(!info.safe){preview(pitch);api.toast('Bu ölçüyü değiştirmek için Stüdyo’da aç.');return}
   if(slot<0){preview(pitch);api.toast('Değiştirmek istediğin sesi yukarıdan seç.');return}
   const current=slot
   let next
   try{next=S.write(api.project,index,bar,current,pitch)}
   catch(e){api.toast(e.message);return}
   info=S.inspect(next,index,bar)
   slot=pitch===null?current:info.next
   api.commit(next,index,bar,Math.max(0,slot))
   draw()
   if(pitch!==null){
    preview(pitch)
    const key=q('[data-note="'+pitch+'"]')
    key?.classList.add('lit')
    setTimeout(()=>key?.classList.remove('lit'),280)
   }
  }
  function go(target){
   api.halt()
   if(target<0||target>127)return
   if(target>=api.project.bars){
    const p=structuredClone(api.project)
    p.bars=target+1
    api.commit(p,index,target)
   }else api.select(index,target)
   refresh()
  }
  function tools(){
   api.pop('Gelişmiş',
    '<div class="ezChoices">'+choice('advancedNotes','Notalar ve akorlar','Aynı anda birkaç ses çal, sürelerini ayarla.','note')+
    choice('desk','Stüdyo','Saniye saniye düzenle, kaydet ve sesleri dengele.','timeline')+
    choice('stage','3B Sahne','Çalgıları yerleştir ve orkestranı dinle.','box')+'</div>')
  }
  function ideas(){
   const activeScale=api.scale&&api.scale!=='off'?globalThis.SandboxTemplates?.scales.find(s=>s.id===api.scale):null
   const scaleDesc=activeScale?'Etkin: '+esc(activeScale.name):'Uyumlu tuşları klavyede vurgula.'
   api.pop('Fikirler',
    '<div class="ezChoices">'+choice('templates','Hazır şablonlar','Pop, caz, Anadolu ve film müzikleriyle hemen başla.','note')+
    choice('chords','Akor kalıbı ekle','Seçili çalgıya 4 ölçülük uyumlu akor dizisi yaz.','piano')+
    choice('scaleGuide','Dizi rehberi',scaleDesc,'settings')+'</div>')
  }
  function files(){
   api.pop('Bestem','<div class="ezChoices">'+
    (api.project.tracks.some(t=>t.notes.length)?choice('harmony','Ses uyumu','Akoru ve her çalgının sesini ayrı dinle.','note'):'')+
    choice('settings','Ad ve hız',esc(api.project.title)+' · Dakikada '+api.project.bpm+' vuruş','settings')+
    choice('library','Kayıtlı bestelerim','Taslaklarını bu cihazda sakla ve yönet.','box')+
    choice('files','Projelerim','Yeni beste, dosya açma ve yedekleme.','menu')+
    choice('guide','Nasıl beste yaparım?','Tuşlar, ritim ve çalgılar.','help')+'</div>')
  }
  function instruments(){
   api.halt()
   const p=api.project
   const list=p.tracks.length===1?'':'<label>Çaldığım çalgı'+select('ezTrack','Çaldığım çalgı',p.tracks.map((t,i)=>[i,labelTrack(t,i)]),index)+'</label>'
   api.pop('Çalgılar',list+'<div class="ezChoices">'+
    choice('player','Ne çalsın?',drums?'Vuruşları ve hızlarını seç.':'Nota, ezgi veya akor yaz.','note')+
    choice('changeSound','Çalgıyı değiştir',esc(inst.name)+' yerine başka bir çalgı seç.','piano')+
    choice('add','Çalgı ekle','Yeni sesler için ayrı bir çalgı kullan.','add')+'</div>')
   const el=$('#ezTrack')
   if(el)el.onchange=()=>{
    api.select(+el.value,bar)
    dialog.close();refresh()
   }
  }
  function guide(){
   pageGuide([
    {title:'Bir ses seç',tip:'İlk tuşa dokun. Duyduğun sesi üstteki çizgilerde bir işaretle gösteririz. Bu işarete nota denir.'},
    {title:'Bir ezgi kur',tip:'Birkaç sesi sırayla çal, ardından Dinle’ye dokun. Mırıldanabildiğin bu ses sırasına ezgi denir.'},
    {title:'Bir sesi değiştir',tip:'Üstteki notalardan birine dokun. Şimdi başka bir tuşa bas. Yalnızca seçtiğin ses değişir.'},
    {title:'Ritim ekle',tip:'Ritim ekle’ye dokun. Farklı davul vuruşlarını ezginle dinle. Beğendiğini Ekle ile bu ölçüye kaydet.'},
    {title:'Devam et',tip:'İlk bestende dört vuruşa bir ölçü diyoruz. Dört sesi tamamlayınca Devam’a dokun. Sonraki ölçülere geçmek için üstteki okları kullan.'},
    {title:'Birlikte çal',tip:'Çalgının adına dokun ve Çalgı ekle’yi seç. Aynı bölüme ikinci bir çalgıyla başka sesler yaz. Dinle’ye dokunup ikisini birlikte duy.'}
   ])
  }


  function rhythm(){
   api.halt()
   let chosen=beatTrack?.style.id??'disco'
   const p=api.project
   const names=Groove.styles.map(item=>button('pick-'+item.id,item.name,'play')).join('')
   api.pop('Ritim seç','<div class="ezRhythms"><p>Bir ritme dokun ve bu bölümle birlikte dinle.</p><div>'+names+'</div>'+
    '<p class="small" id="ezRhythmTip" role="status"></p></div>',
    '<div class="ezApply">'+(beatTrack?button('erase','Kaldır','remove','plain'):'')+
    button('apply',beatTrack?'Uygula':'Ekle','','primary')+'</div>')
   const item=id=>dialog.querySelector('[data-easy="'+id+'"]')
   const mix=id=>S.rhythm(p,bar,id)
   const describe=msg=>$('#ezRhythmTip').textContent=msg
   function tryStyle(id){
    chosen=id
    for(const s of Groove.styles)item('pick-'+s.id).setAttribute('aria-pressed',String(s.id===id))
    try{
     const next=mix(chosen)
     const drum=next.tracks[S.patternTrack(next,bar).index]
     if(!drum.volume||drum.mute||(!drum.solo&&next.tracks.some(t=>t.solo))){
      describe('Davul sessiz. Stüdyo’da Mikser’i açıp sesini kontrol et.')
     }else describe('Ritmi '+(bar+1)+'. ölçüde dinliyorsun. Notaların aynı kalır.')
     Sound.playRegion(next,{from:start(),to:start()+measure()})
    }catch(e){describe(e.message)}
   }
   function save(id){
    try{
     const next=mix(id)
     const removed=next.tracks.length<p.tracks.length
     const target=removed&&index>=beatTrack.index?Math.max(0,index-1):index
     api.halt()
     if(id!==beatTrack?.style.id)api.commit(next,target,bar)
     dialog.close();refresh()
    }catch(e){describe(e.message)}
   }
   for(const s of Groove.styles)item('pick-'+s.id).onclick=()=>tryStyle(s.id)
   item('apply').onclick=()=>save(chosen)
   if(beatTrack)item('erase').onclick=()=>save(null)
   tryStyle(chosen)
  }

  const actions={project:files,instrument:instruments,ideas,rhythm,play:listen,
   slot:el=>choose(+el.dataset.beat),prev:()=>go(bar-1),next:()=>go(bar+1),
   more:()=>go(bar+1),remove:()=>press(null)}
  function click(e){
   const el=e.target.closest('[data-easy]')
   if(!el||el.disabled)return
   actions[el.dataset.easy]?.(el)
  }
  main.addEventListener('click',click)
  return {
   refresh,press,tools,guide,pause,get playing(){return playing},
   key(e){
    if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();listen();return}
    if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&info.safe){
     e.preventDefault()
     choose((slot<0?0:slot+(e.key==='ArrowRight'?1:measure()-1))%measure())
     return
    }
    if((e.key==='Backspace'||e.key==='Delete')&&info.safe&&slot>=0&&info.slots[slot]!==null){
     e.preventDefault();press(null);return
    }
    if(e.key.length!==1)return
    const i=(drums?'asdfgh':keymap).indexOf(e.key.toLowerCase())
    if(i>=0)press(drums?drumKeys[i]:(octave+1)*12+i)
   },
   dispose(){
    disposed=true
    pause()
    main.removeEventListener('click',click)
    main.classList.remove('easy')
   }
  }
 }
 globalThis.EasyStudio={create,stave}
})()
