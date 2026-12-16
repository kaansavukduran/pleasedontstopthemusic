// A single score backs the staff editor, the stage and the studio.
;(function(){
 'use strict'
 const E=StudioEdit
 const {snap,limit,clock}=E
 const tones=['#ffa275','#7ad4c4','#adc3ff','#eab1dc','#ead17e','#a4d997']
 const safe=n=>n.toLocaleString('tr',{maximumFractionDigits:3,useGrouping:false})
 const icon={
  pause:'M8 5v14M16 5v14',rewind:'M5 5v14M19 5L9 12l10 7Z',repeat:'M18 2l4 4-4 4M2 12V9a3 3 0 0 1 3-3h16M6 22l-4-4 4-4m16-2v3a3 3 0 0 1-3 3H3',
  click:'M3 21h18L15 3H9ZM10 15l9-11m-8 6 4 3M7 17h10', rec:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
  roll:'M3 5h8v3H3zm10 6h8v3h-8zM6 17h9v3H6z', tracks:'M3 5h18M3 12h18M3 19h18M6 3v4M15 10v4M10 17v4',
  pattern:'M3 4h6v6H3zm12 0h6v6h-6zM3 15h6v6H3zm12 0h6v6h-6z'
 }
 function glyph(id){
  return icon[id]?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icon[id]+'" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>':ico(id)
 }
 const button=(id,text,ic='',cls='',title=text)=>'<button data-desk="'+id+'" class="'+cls+'" title="'+esc(title)+'" aria-label="'+esc(title)+'">'+glyph(ic)+(text?'<span>'+esc(text)+'</span>':'')+'</button>'
 const sq=(id,title,ic)=>button(id,'',ic,'dkSq',title)
 function create(main,api){
  const q=s=>main.querySelector(s)
  const get=id=>q('[data-desk="'+id+'"]')
  const t=()=>api.project.tracks[api.index]
  const inst=i=>api.instruments.find(x=>x.id===api.project.tracks[i].instrument)
  const instrument=()=>inst(api.index)
  const end=()=>api.project.meter*api.project.bars
  const bar=()=>Math.floor(api.at/api.project.meter)
  const drum=()=>t().instrument==='drums'
  const title=i=>(i+1)+'. '+inst(i).name
  const pitchName=n=>drum()?StudioEvent.drumName(n):Notation.name(n,true)
  const partColor=i=>tones[i%tones.length]
  const audio=()=>api.project.tracks.some(part=>part.notes.length)
  let mode='tracks',playing=false,click=false,loop=false,loopStart=0,loopEnd=0,recording=false
  let take=[],frame=0,disposed=false,theme=Groove.styles[0].id,duo=false,countIn=false,counting=false
  let grid=.25,zoom=4,rows=6,page=0,pitchPage=0,pitchReset=true,rowFilter='all'
  let first=0,last=0,shownStart=0,shownEnd=0,previous=0,sub=0,stepLength=.5,strength=.8,edit=false
  let mixer=null,clipboard=null,trackKey='',drag=null,latest=-1
  main.classList.add('inWork')
  main.innerHTML='<div class="dkTop">'+button('exit','Kolay','left','plain','Kolay görünüme dön')+
   '<h1>Stüdyo</h1><div class="dkHistory">'+square('undo','Geri al','undo','plain')+square('redo','İleri al','redo','plain')+'</div>'+
   button('stage','3B Sahne','box','plain')+btn('export','İndir','plain accent','download')+button('menu','Araçlar','menu','plain','Stüdyo araçları')+'</div>'+
   '<div class="dkTransport">'+sq('home','Başa dön','rewind')+button('play','Çal','play','primary')+
   '<button class="dkTime" data-desk="seek" title="Zamana git" aria-label="Zamana git"></button>'+
   '<button data-action="settings" class="dkBpm" aria-label="Tempo ve ölçü"></button>'+
   sq('loop','Döngü aralığı','repeat')+sq('click','Metronom','click')+sq('rec','Bir ölçü kaydet','rec')+'</div>'+
   '<div class="dkTabs">'+button('tracks','Kanallar','tracks')+button('steps','Adımlar','roll')+
   button('mix','Mikser','settings')+button('grooves','Kalıplar','pattern')+'</div>'+
   '<div class="dkBody"><div class="dkGrid"></div><div class="dkMixer" hidden></div></div>'+
   '<div class="dkBar"></div><div class="dkTip"></div>'+
   '<div class="dkFoot">'+btn('add','Çalgı ekle','plain','add')+button('clip','Ölçü araçları','menu')+button('note','Nota ekle','add','primary')+'</div>'
  const gridBox=q('.dkGrid'),mixBox=q('.dkMixer'),tip=q('.dkTip'),barBox=q('.dkBar')
  const press=(id,on)=>get(id)?.setAttribute('aria-pressed',String(on))
  const listen=(id,fn)=>get(id).onclick=fn
  function transport(pos=api.at){
   const p=api.project
   const k=Math.min(p.bars-1,Math.floor(pos/p.meter))
   const stamp=q('.dkTime')
   stamp.innerHTML='<b>'+clock(pos,p.bpm)+'</b><small>'+(k+1)+'. ölçü · '+(Math.floor(pos%p.meter)+1)+'. vuruş</small>'
   const needle=q('.dkNeedle')
   if(needle){
    needle.style.left=100*limit((pos-shownStart)/(shownEnd-shownStart),0,1)+'%'
    needle.hidden=pos<shownStart||pos>shownEnd
   }
   mixer?.tick(playing?pos:null)
  }
  function controls(){
   const p=api.project
   q('.dkBpm').innerHTML='<b>'+p.bpm+'</b><small>BPM · '+p.meter+'/4</small>'
   q('[data-action=undo]').disabled=!api.canUndo||recording||counting
   q('[data-action=redo]').disabled=!api.canRedo||recording||counting
   q('[data-action=add]').disabled=p.tracks.length>=Score.MAX_TRACKS
   const name=playing?'Duraklat':'Çal'
   get('play').setAttribute('aria-label',name)
   get('play').title=name
   get('play').innerHTML=glyph(playing?'pause':'play')+'<span>'+name+'</span>'
   for(const tab of ['tracks','steps','mix'])press(tab,tab===mode)
   press('loop',loop);press('click',click);press('rec',recording||counting)
   get('rec').title=recording||counting?'Kaydı bitir':'Bir ölçü kaydet'
   get('rec').setAttribute('aria-label',get('rec').title)
   main.classList.toggle('isRecording',recording)
   transport(playing?Sound.position():api.at)
  }
  function moveCursor(index,at=api.at){
   if(index!==api.index)pitchReset=true
   api.select(index,at)
  }
  function view(tab){
   if(recording)pause()
   mode=tab
   if(tab==='steps')pitchReset=true
   refresh()
  }
  function refresh(){
   if(disposed)return
   const p=api.project
   if(loop&&(loopEnd>p.bars||loopStart>=loopEnd))loop=false
   const key=api.index+'.'+t().instrument
   if(key!==trackKey){pitchReset=true;trackKey=key}
   mixBox.hidden=mode!=='mix';gridBox.hidden=!mixBox.hidden
   if(mode==='mix'){
    gridBox.replaceChildren()
    if(!mixer)mixer=BandMixer.create(mixBox,{
     get project(){return api.project},get index(){return api.index},get playing(){return playing},
     instruments:api.instruments,select:i=>{moveCursor(i);refresh()},
     edit:(i,patch)=>modify(next=>Object.assign(next.tracks[i],patch))
    })
    mixer.refresh()
   }else{
    if(mixer){mixer.dispose();mixer=null;mixBox.replaceChildren()}
    draw()
   }
   navigation()
   hint()
   controls()
  }
  function hint(){
   if(api.study&&mode==='tracks'&&!loop&&!recording){
    tip.innerHTML=btn('review','Görevi aç ve karşılaştır','plain accent','note')
    return
   }
   tip.textContent=recording?'Kayıt açık. Soldaki ses adlarına ritimle dokun.':loop?
    'Döngü · '+(loopStart+1)+'–'+loopEnd+'. ölçü · '+safe(E.seconds((loopEnd-loopStart)*api.project.meter,api.project.bpm))+' sn':
    mode==='mix'?'Solo ile bir çalgıyı tek başına dinle.':
    mode==='steps'?(edit?'Süreyi veya sesi değiştirmek için bir kareye dokun.':'Soldaki ada dokunarak sesi dinle. Karelere dokunarak yaz veya sil.'):
    !t().notes.length?'Bir başlangıç zamanı seçip Nota ekle’ye dokun.':
    'Notayı taşımak için sürükle, düzenlemek için dokun.'
  }
  function modify(fn,index=api.index,at=api.at){
   const next=structuredClone(api.project)
   try{
    fn(next)
    const resume=playing
    const pos=resume?Sound.position():at
    api.commit(next,index,pos)
    if(dialog.open)dialog.close()
    if(resume){Sound.stop();playing=false;start()}
    refresh()
    return true
   }catch(e){feedback(e.message);return false}
  }
  function pause(natural=false){
   if(!playing)return
   const mark=natural?(loop?loopStart*api.project.meter:0):Sound.position()
   playing=false
   Sound.stop()
   cancelAnimationFrame(frame)
   if(counting){
    counting=false
    take=[]
    moveCursor(api.index,first)
    refresh()
    return
   }
   const captured=recording
   recording=false
   if(captured){
    moveCursor(api.index,first)
    if(take.length){
     const saved=modify(next=>{
      const part=next.tracks[api.index]
      for(const n of take){
       const i=part.notes.findIndex(o=>o.at===n.at&&o.pitch===n.pitch)
       E.put(part,i,n)
      }
     })
     if(saved)api.toast(take.length+' ses kaydedildi. Geri al ile kaydı kaldırabilirsin.')
     take=[]
    }else api.toast('Ses girmedin. Kaydı tekrar başlatabilirsin.')
   }else moveCursor(api.index,mark)
   refresh()
  }
  function animate(now){
   if(!playing||disposed)return
   const at=Sound.position()
   if(now-latest>=30){
    latest=now
    if(!recording&&(at<shownStart||at>=shownEnd)&&at<end()&&mode!=='mix'){
     moveCursor(api.index,at)
     draw();navigation()
    }
    transport(at)
   }
   frame=requestAnimationFrame(animate)
  }
  function start(){
   if(playing)return
   if(!audio()&&!click&&!recording){api.toast('Önce bir nota ekle veya Kalıplar’dan bir ritim seç.');return}
   const meter=api.project.meter
   const from=recording?first:loop?loopStart*meter:api.at
   const to=recording?last:loop?loopEnd*meter:end()
   const startAt=api.at>=from&&api.at<to?api.at:from
   try{
    Sound.playRegion(api.project,{from,to,start:startAt,loop:loop&&!recording,click:click||recording,onEnd:()=>pause(true)})
    playing=true
    controls();hint()
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(animate)
   }catch(err){playing=false;recording=false;api.toast(err.message);controls()}
  }
  function toggle(){playing?pause():start()}
  function seek(at,index=api.index){
   const resume=playing&&!recording
   pause()
   moveCursor(index,at)
   if(loop&&(api.at<loopStart*api.project.meter||api.at>=loopEnd*api.project.meter))loop=false
   refresh()
   if(resume)start()
  }
  function modal(name,body,footer=''){
   api.pop(name,'<div class="dkDialog">'+body+'</div>',footer)
   return (id,cb)=>{dialog.querySelector('[data-desk="'+id+'"]').onclick=cb}
  }
  function feedback(message){
   if(!dialog.open){api.toast(message);return}
   let error=dialog.querySelector('.dkError')
   if(!error){
    error=document.createElement('p')
    error.className='dkError'
    error.setAttribute('role','alert')
    dialog.querySelector('.dialogBody').prepend(error)
   }
   error.textContent=message
  }
  function showSeek(){
   pause()
   const p=api.project
   const pick=modal('Zamana git','<label>Başlangıç, saniye<input inputmode="decimal" id="dkSec" value="'+safe(E.seconds(api.at,p.bpm))+'"></label><p class="small">Parça '+safe(E.seconds(end(),p.bpm))+' saniye. Bir vuruş '+safe(60/p.bpm)+' saniye sürüyor. Daha ileri gidersen sona boş ölçüler eklenir.</p>'+
    '<label>Ölçü'+selectBars('dkSeekBar',bar())+'</label>',button('go','Git','','primary'))
   $('#dkSeekBar').onchange=e=>$('#dkSec').value=safe(E.seconds(+e.target.value*p.meter,p.bpm))
   pick('go',()=>{
    const v=$('#dkSec').value.trim()
    const n=Number(v.replace(',','.'))
    if(!v||!Number.isFinite(n)||n<0||E.atSeconds(n,p.bpm)>=128*p.meter){
     feedback('0 ile '+safe(E.seconds(128*p.meter-1/480,p.bpm))+' arasında bir saniye gir.')
     return
    }
    const at=v===safe(E.seconds(api.at,p.bpm))?api.at:E.atSeconds(n,p.bpm)
    if(at>=end()){
     loop=false
     modify(next=>{next.bars=Math.floor(at/p.meter)+1},api.index,at)
    }else{dialog.close();seek(at)}
   })
  }
  function selectBars(id,value){
   return '<select id="'+id+'">'+Array.from({length:api.project.bars},(_,i)=>'<option value="'+i+'" '+(i===value?'selected':'')+'>'+(i+1)+'. ölçü</option>').join('')+'</select>'
  }
  function loopMenu(){
   pause()
   const pick=modal('Döngü','<p>Belirlediğin ölçüler bitince müzik başa döner.</p><div class="dkPair"><label>İlk ölçü'+selectBars('dkFrom',loop?loopStart:bar())+'</label><label>Son ölçü'+selectBars('dkTo',loop?loopEnd-1:bar())+'</label></div>',
    '<div class="dkPair">'+button('off','Kapat')+button('on','Döngüye al','','primary')+'</div>')
   pick('off',()=>{loop=false;dialog.close();refresh()})
   pick('on',()=>{
    const from=+$('#dkFrom').value,to=+$('#dkTo').value+1
    if(to<=from){feedback('Son ölçü ilk ölçüden önce olamaz.');return}
    loopStart=from;loopEnd=to;loop=true
    dialog.close();seek(from*api.project.meter)
   })
  }
  function noteDialog(noteIndex=-1,pitch){
   pause()
   const index=api.index
   StudioEvent.open({project:api.project,index,at:api.at,noteIndex,pitch,
    onSave:note=>{pitchReset=true;modify(next=>E.put(next.tracks[index],noteIndex,note),index,note.at)},
    onDelete:()=>modify(next=>next.tracks[index].notes.splice(noteIndex,1))})
  }

  function patterns(){
   pause()
   const selected=Groove.styles.find(s=>s.id===theme)
   const barNo=bar(),part=t()
   const pick=modal('Ritim ve eşlik','<div class="dkPair">'+Groove.styles.map(s=>
     button('style-'+s.id,s.name+' · '+s.bpm)).join('')+'</div><p>'+esc(selected.description)+'</p>'+
     '<div class="dkPair">'+button('duo','Davul ve kontrbas')+button('full','Altı çalgı')+'</div>'+
     '<p class="small">Kalıbı '+esc(instrument().name)+' kanalına yaz veya tüm grubu yeni beste olarak aç.</p>'+
     btn('templates','12 hazır şablonu gör →','plain accent'),
    '<div class="dkPatternFoot">'+button('listen','Dinle','play')+button('applyPattern',barNo+1+'. ölçüye yaz')+
    button('band','Grubu aç','','primary')+'</div>')
   for(const id of ['duo','full']){
    dialog.querySelector('[data-desk="'+id+'"]').setAttribute('aria-pressed',String(duo===(id==='duo')))
    pick(id,()=>{duo=id==='duo';patterns()})
   }
   const notes=Groove.pattern(theme,part.instrument,api.project.meter,barNo)
   for(const s of Groove.styles){
    dialog.querySelector('[data-desk="style-'+s.id+'"]').setAttribute('aria-pressed',s===selected)
    pick('style-'+s.id,()=>{theme=s.id;patterns()})
   }
   pick('listen',()=>{
    const band=Groove.band(theme,duo)
    Sound.playRegion(band,{from:0,to:band.meter*2})
   })
   pick('applyPattern',()=>{
    const run=()=>modify(p=>{
     E.pasteBar(p,api.index,barNo,{instrument:part.instrument,notes,meter:p.meter})
     if(part.instrument==='bass')p.tracks[api.index].pizzicato=true
     pitchReset=true
    },api.index,barNo*api.project.meter)
    confirmBar(run)
   })
   pick('band',()=>{
    api.replace(Groove.band(theme,duo),()=>{
     loop=false;mode='tracks';zoom=4;pitchReset=true
    })
   })
  }
  function confirmBar(fn){
   const clip=E.copyBar(api.project,api.index,bar())
   if(!clip.notes.length)return fn()
   modal('Ölçüyü değiştir','<p>'+esc(title(api.index))+' kanalında bu ölçüde başlayan '+clip.notes.length+
    ' nota değişecek. Geri al ile döndürebilirsin.</p>',button('yes','Değiştir','','primary'))('yes',fn)
  }
  function group(heading,items){
   return '<section class="dkGroup"><h3>'+esc(heading)+'</h3><div class="dkPair">'+items+'</div></section>'
  }
  function barTools(){
   pause()
   const i=api.index,n=bar(),p=api.project
   const clip=E.copyBar(p,i,n)
   const add=button('newBar','Sona ölçü ekle')
   const paste=button('paste','Yapıştır')
   const pasteHere=()=>confirmBar(()=>modify(next=>E.pasteBar(next,i,n,clipboard)))
   const extend=()=>modify(next=>{
    if(next.bars>=128)throw Error('En fazla 128 ölçü eklenebilir.')
    next.bars++
   },i,end())
   const heading=(n+1)+'. ölçü · '+instrument().name
   if(!clip.notes.length){
    const pick=modal(heading,'<p>Bu ölçüde başlayan nota yok.</p><div class="dkPair">'+
     (clipboard?paste:button('firstNote','Nota ekle','add','primary'))+add+'</div>')
    if(clipboard)pick('paste',pasteHere)
    else pick('firstNote',()=>noteDialog())
    pick('newBar',extend)
    return
   }
   const pick=modal(heading,'<div class="dkGroups dkBarGroups">'+
    group('Ölçü',button('copy','Kopyala')+paste+button('double','Sonrakine kopyala')+add)+
    group('Notalar',button('quiet','Sesi azalt')+button('loud','Sesi artır')+
     (drum()?'':button('down','Yarım ses indir')+button('up','Yarım ses yükselt'))+
     button('align','Adımlara hizala')+button('clearBar','Notaları sil','','danger'))+
    '</div><p class="small">Hizalama, '+clip.notes.length+' notayı en yakın '+safe(grid)+' vuruşluk adıma taşır.</p>')
   dialog.querySelector('[data-desk=paste]').disabled=!clipboard
   pick('copy',()=>{clipboard=clip;dialog.close();api.toast('Kopyalandı. Hedef ölçüyü seçip Yapıştır’a dokun.')})
   pick('paste',pasteHere)
   pick('double',()=>{
    const apply=()=>modify(next=>E.pasteBar(next,i,n+1,clip),i,(n+1)*p.meter)
    if(n+1>=p.bars||!E.copyBar(p,i,n+1).notes.length)apply()
    else modal('Sonraki ölçü dolu','<p>'+(n+2)+'. ölçüdeki notaların yerine bu ölçünün notaları yazılacak.</p>',button('confirmCopy','Kopyala','','primary'))('confirmCopy',apply)
   })
   pick('clearBar',()=>modify(next=>E.pasteBar(next,i,n,{...clip,notes:[]})))
   pick('newBar',extend)
   for(const [id,op,value] of [['down','transpose',-1],['up','transpose',1],['quiet','level',.8],['loud','level',1.25],['align','align',grid]]){
    if(op==='transpose'&&drum())continue
    pick(id,()=>modify(next=>E.transform(next,i,n,op,value,instrument())))
   }
  }
  function eventList(){
   pause()
   const p=api.project
   const notes=t().notes.map((n,i)=>({n,i})).sort((a,b)=>a.n.at-b.n.at||a.n.pitch-b.n.pitch)
   const selected=notes.find(({n})=>n.at>=api.at)||notes[0]
   const list=notes.map(({n,i})=>[i,clock(n.at,p.bpm)+' · '+pitchName(n.pitch)+' · '+safe(E.seconds(n.duration,p.bpm))+' sn'])
   const pick=modal('Nota listesi · '+instrument().name, list.length?
    '<label>Başlangıç · Ses · Süre'+select('dkNote','Zamana göre notalar',list,selected.i)+'</label><p id="dkInfo"></p>':
    '<p>Bu kanalda henüz nota yok. Seçtiğin zamana ilk notayı ekle.</p>',
    list.length?'<div class="dkPair">'+button('listen','Dinle','play')+button('change','Düzenle','','primary')+'</div>':button('plus','Nota ekle','add','primary'))
   if(!list.length){pick('plus',()=>noteDialog());return}
   const read=()=>t().notes[+$('#dkNote').value]
   function details(){
    const n=read()
    $('#dkInfo').textContent=(Math.floor(n.at/p.meter)+1)+'. ölçü · '+safe(n.at%p.meter+1)+'. vuruş · Şiddet %'+Math.round(n.velocity*100)
   }
   $('#dkNote').onchange=details
   details()
   pick('listen',()=>audition(read()))
   pick('change',()=>noteDialog(+$('#dkNote').value))
  }
  function menu(){
   pause()
   const pick=modal('Stüdyo araçları','<div class="dkGroups">'+
    group('Beste',btn('files','Proje dosyaları')+btn('templates','Şablonlar')+btn('harmony','Ses uyumu')+button('how','Nasıl kullanırım?')+(api.study?btn('review','Görevi aç'):''))+
    group('Notalar',btn('advancedNotes','Notalar ve akorlar')+button('events','Nota listesi')+
     button('program','Programla')+btn('analyze','Besteyi incele'))+
    group(instrument().name,btn('mix','Çalgı ayarları')+btn('changeSound','Çalgıyı değiştir')+
     btn('multiply','Çalgıyı çoğalt')+btn('divide','Akoru dağıt')+
     (instrument().family==='Yaylılar'?button('pluck',t().pizzicato?'Yayla çal':'Teli çekerek çal'):''))+'</div>')
   pick('events',eventList)
   pick('program',api.program)
   pick('how',()=>pageGuide([
    {title:'Kanallar',tip:'Her satır bir çalgı. Zaman soldan sağa ilerler. Uzun çizgiler uzun süren seslerdir. Satıra dokun, sonra Nota ekle ile o saniyeye bir ses koy.'},
    {title:'Bas ve ritim',tip:'Kalıplar’da Disko’yu seçip Dinle’ye dokun. Bas davulu düzenli vuruşları, kontrbas kalın sesleri çalar.'},
    {title:'Adımlar',tip:'Adımlar’da bir kareye dokunarak ses ekle. Aynı kareye tekrar dokunursan ses silinir. Süreyi değiştirmek için Yaz’a dokunup Düzenle’ye geç.'},
    {title:'Bir ölçü kaydet',tip:'Kırmızı kayıt düğmesine, ardından Başlat’a bas. Soldaki ses adlarına ritimle dokun. Ölçü bitince kayıt durur.'},
    {title:'Döngü ve mikser',tip:'İki oklu düğmeden tekrarlanacak ölçüleri seç. Mikser’de Solo ile bir kanalı tek başına dinle. Diğerlerini ekleyerek seslerini dengele.'}
   ]))
   if(instrument().family==='Yaylılar')pick('pluck',()=>modify(next=>{
    const part=next.tracks[api.index]
    if(part.pizzicato)delete part.pizzicato
    else part.pizzicato=true
   }))
  }
  function chooseTrack(){
   const pick=modal('Kanal seç','<label>Çalgı<select id="dkChannel">'+api.project.tracks.map((_,i)=>
    '<option value="'+i+'" '+(i===api.index?'selected':'')+'>'+esc(title(i))+'</option>').join('')+
    '</select></label>',button('select','Seç','','primary'))
   pick('select',()=>{moveCursor(+$('#dkChannel').value);dialog.close();refresh()})
  }
  function setupSteps(){
   const pick=modal('Adım ayarları','<div class="dkPair"><label>Bir adım'+
    select('dkGrid','Bir adım',[[1,'1 vuruş'],[.5,'½ vuruş'],[.25,'¼ vuruş'],[.125,'⅛ vuruş'],[1/3,'⅓ vuruş']],grid)+
    '</label><label>Nota süresi'+select('dkLength','Nota süresi',[[.125,'⅛ vuruş'],[.25,'¼ vuruş'],[.5,'½ vuruş'],[1,'1 vuruş'],[2,'2 vuruş'],[4,'4 vuruş']],stepLength)+
    '</label></div><label>Yeni sesin şiddeti<input type="range" min="1" max="100" value="'+Math.round(strength*100)+'" id="dkPower"></label>'+
    '<label>Satırlar'+select('dkRowsFilter','Satırlar',[['all','Tüm sesler'],['scale','Dizi sesleri'],['used','Yalnız dolu sesler']],rowFilter)+'</label>'+
    '<p class="small">Bir vuruşu dört adıma bölmek için ¼ seç. Her adımda bir ses istiyorsan süreyi de ¼ yap.</p>',
    button('set','Uygula','','primary'))
   pick('set',()=>{
    grid=+$('#dkGrid').value;stepLength=+$('#dkLength').value;strength=+$('#dkPower').value/100
    rowFilter=$('#dkRowsFilter').value;pitchReset=true
    dialog.close();refresh()
   })
  }
  function recordingMenu(){
   if(recording||counting){pause();return}
   pause()
   view('steps')
   const pick=modal('Bir ölçü kaydet','<p>Başlat’a dokununca metronom vuruşları sayar. Soldaki ses adlarına ritimle dokun. Her dokunuş en yakın adıma yazılır.</p>'+
    '<label class="dkCheck"><input type="checkbox" id="dkCountIn" '+(countIn?'checked':'')+'>Başlamadan önce 1 ölçü sayım çal</label>'+
    '<p class="small">'+esc(title(api.index))+' · '+(bar()+1)+'. ölçü. Aynı anda aynı ses varsa son dokunuş geçerli olur. Ölçü bitince kayıt durur.</p>',
    button('begin','Başlat','rec','primary'))
   pick('begin',()=>{
    countIn=$('#dkCountIn').checked
    dialog.close()
    moveCursor(api.index,first);take=[]
    if(!countIn){
     recording=true
     start()
     return
    }
    counting=true;playing=true;controls()
    tip.textContent='Sayım · Ölçü başında çalmaya başla…'
    const silent={title:'Sayım',bpm:api.project.bpm,meter:api.project.meter,bars:1,tracks:[Score.track('piano')]}
    try{
     Sound.playRegion(silent,{from:0,to:api.project.meter,click:true,onEnd:()=>{
      if(!counting||disposed)return
      counting=false;playing=false;recording=true;start()
     }})
    }catch(err){
     counting=false;playing=false;recording=false;api.toast(err.message);controls();hint()
    }
   })
  }
  function audition(n){
   Sound.previewNote(t().instrument,n,api.project.bpm,!!t().pizzicato)
  }
  function strike(pitch){
   const note={at:api.at,duration:drum()?Math.min(grid,.5):stepLength,pitch,velocity:strength}
   if(recording){
    note.at=snap(limit(Math.round((Sound.position()-first)/grid)*grid+first,first,last-grid))
    note.duration=snap(Math.min(note.duration,last-note.at))
    take=take.filter(n=>n.at!==note.at||n.pitch!==pitch)
    take.push(note)
    const row=q('[data-keypitch="'+pitch+'"]')
    row?.classList.add('hit')
    setTimeout(()=>row?.classList.remove('hit'),100)
    const cell=q('[data-rowpitch="'+pitch+'"] .dkCell[data-slot="'+note.at+'"]')
    cell?.classList.add('dkLive')
    tip.textContent='Kayıt · '+take.length+' ses · '+pitchName(pitch)
   }
   audition(note)
  }
  function uses(){
   if(drum())return StudioEvent.kit
   const {low,high}=instrument()
   const all=Array.from({length:high-low+1},(_,i)=>high-i)
   if(rowFilter==='used'){
    const used=new Set(t().notes.map(n=>n.pitch))
    const list=all.filter(p=>used.has(p))
    return list.length?list:all
   }
   if(rowFilter==='scale'&&typeof SandboxTemplates!=='undefined'){
    const scaleId=api.scale&&api.scale!=='off'?api.scale:'major'
    const list=all.filter(p=>SandboxTemplates.inScale(scaleId,p))
    return list.length?list:all
   }
   return all
  }
  function switchRows(delta){
   if(mode==='tracks'){
    moveCursor(limit(api.index+delta*rows,0,api.project.tracks.length-1))
   }else{
    pitchPage=limit(pitchPage+delta*rows,0,Math.max(0,uses().length-rows))
    pitchReset=false
   }
   refresh()
  }

  function draw(){
   const p=api.project,steps=mode==='steps',small=gridBox.clientWidth<560
   const {meter}=p
   const w=gridBox.clientWidth,h=gridBox.clientHeight
   rows=limit(Math.floor((h-36)/(steps?32:47)),Math.min(3,Math.max(1,Math.floor((h-24)/26))),steps?15:10)
   first=bar()*meter;last=first+meter
   const bars=steps?1:Math.min(zoom,p.bars)
   const pitches=uses()
   const nsteps=Math.round(meter/grid)
   const available=Math.max(120,w-(small?88:166))
   const pieces=Math.max(1,Math.ceil(nsteps/Math.max(4,Math.floor(available/21))))
   const cells=steps?Math.ceil(nsteps/pieces):bars
   sub=steps?Math.min(pieces-1,Math.floor((api.at-first+1e-7)/(grid*cells))):0
   shownStart=steps?snap(first+sub*cells*grid):Math.floor(bar()/bars)*bars*meter
   shownEnd=steps?snap(Math.min(last,shownStart+cells*grid)):Math.min(end(),shownStart+bars*meter)
   previous=steps?snap(sub?shownStart-cells*grid:first-meter+Math.floor((nsteps-1)/cells)*cells*grid):shownStart-zoom*meter
   const span=shownEnd-shownStart
   const count=steps?Math.round(span/grid):Math.round(span/meter)
   const widths=100/count
   page=Math.floor(api.index/rows)*rows
   if(steps&&pitchReset){
    const sample=t().notes.find(n=>n.at>=first&&n.at<last)||t().notes[0]
    const ref=sample?.pitch||limit(60,instrument().low+2,instrument().high)
    let idx=pitches.indexOf(ref)
    if(idx<0)idx=pitches.reduce((best,p,k)=>Math.abs(p-ref)<Math.abs(pitches[best]-ref)?k:best,0)
    pitchPage=drum()?0:limit(idx-Math.floor(rows/2),0,Math.max(0,pitches.length-rows))
    pitchReset=false
   }
   pitchPage=limit(pitchPage,0,Math.max(0,pitches.length-rows))
   const list=steps?pitches.slice(pitchPage,pitchPage+rows):p.tracks.slice(page,page+rows)
   const beatStep=steps?grid:meter
   const labels=Array.from({length:count},(_,i)=>{
    const time=shownStart+i*beatStep
    const whole=Math.abs(time-Math.round(time))<.00001
    const text=steps?(whole?Math.floor(time+.00001)%meter+1:'·'):Math.round(time/meter)+1
    const timeLabel=clock(time,p.bpm)
    return '<button data-mark="'+snap(time)+'" title="'+timeLabel+'" aria-label="'+timeLabel+'" class="'+(whole?'dkWhole':'')+'"><b>'+text+'</b>'+
     (!steps&&available/count>=(time<20?58:85)?'<small>'+safe(E.seconds(time,p.bpm))+' sn</small>':'')+'</button>'
   }).join('')
   const markup=list.map((item,j)=>{
    const i=steps?api.index:page+j,part=p.tracks[i],selected=steps||api.index===i
    const solo=p.tracks.some(tr=>tr.solo)
    const silent=part.mute||!part.volume||solo&&!part.solo
    const tag=steps?pitchName(item):inst(i).name
    const values=[]
    const inTime=part.notes.flatMap((n,k)=>{
     if(n.at>=shownEnd||n.at+n.duration<=shownStart+1e-8||(steps&&n.pitch!==item))return []
     values.push(n.pitch);return [{n,k}]
    })
    const low=values.length?Math.min(...values):0,high=values.length?Math.max(...values):0
    const slots=steps?Array.from({length:count},(_,k)=>{
     const at=snap(shownStart+k*grid)
     const hit=inTime.find(({n})=>n.at>=at&&n.at<snap(at+grid))
     const filled=hit!==undefined
     const subBeat=Math.abs(at-Math.round(at))<.00001
     const key=hit?.k??-1
     return '<button class="dkCell '+(subBeat?'dkWhole':'')+'" data-slot="'+at+'" data-evt="'+key+'" aria-pressed="'+filled+
      '" aria-label="'+esc(tag)+' · '+clock(at,p.bpm)+(filled?' · Dolu':'')+'" style="--vel:'+(filled?.42+.58*hit.n.velocity:0)+'"></button>'
    }).join(''):''
    const notes=inTime.map(({n,k})=>{
     const start=limit((n.at-shownStart)/span,0,1)*100
     const width=(Math.min(n.at+n.duration,shownEnd)-Math.max(n.at,shownStart))/span*100
     const y=steps?82:high===low?46:12+66*(high-n.pitch)/(high-low)
     const label=(part.instrument==='drums'?StudioEvent.drumName(n.pitch):Notation.name(n.pitch,true))+' · '+clock(n.at,p.bpm)
     return '<i data-evt="'+k+'" style="left:'+start+'%;width:'+width+'%;top:'+y+'%;opacity:'+(.48+n.velocity*.52)+'" title="'+esc(label)+'"></i>'
    }).join('')
    const descriptor=part.mute?'Sessiz':part.solo?'Solo':part.pizzicato?'Parmakla':part.notes.length+' ses'
    const name=steps?'<button class="dkName" data-keypitch="'+item+'" title="'+esc(tag)+'">'+esc(tag)+'</button>':
     '<button class="dkName" data-channel="'+i+'" aria-pressed="'+selected+'" aria-label="'+esc(title(i))+'" title="'+esc(title(i))+'">'+
     '<b>'+esc(tag)+'</b><small>'+(i+1)+' · '+descriptor+'</small></button>'
    const black=steps&&!drum()&&[1,3,6,8,10].includes(item%12)
    const octave=steps&&!drum()&&item%12===0
    return '<div class="dkLine '+(selected?'isCurrent ':'')+(silent?'isMuted ':'')+(black?'dkBlack ':'')+(octave?'dkOctave':'')+'" data-line="'+i+'" style="--tint:'+partColor(i)+'">'+name+
      '<div class="dkLane" '+(steps?'data-rowpitch="'+item+'"':'role="button" tabindex="0" aria-label="'+esc(title(i))+' kanalının adımlarını aç"')+
      '>'+slots+notes+(!steps&&!part.notes.length?'<span class="dkEmpty">Ses seçmek için dokun</span>':'')+'</div></div>'
   }).join('')
   gridBox.classList.toggle('stepView',steps)
   gridBox.style.setProperty('--cell',widths+'%')
   gridBox.style.setProperty('--ticks',widths/(steps?1:meter)+'%')
   gridBox.style.setProperty('--lineCount',list.length)
   gridBox.style.setProperty('--barCount',count)
   gridBox.innerHTML='<div class="dkHeader">'+button('channel',steps?(drum()?'Davul':instrument().name):p.tracks.length+' kanal','down')+
    '<div class="dkRuler">'+labels+'</div></div><div class="dkRows">'+markup+'</div>'+
    '<div class="dkHeadway"><div class="dkNeedle"></div></div>'+
    (!steps&&!audio()&&h-list.length*105>145?
     '<div class="dkBlank"><p>Hazır bir ritimle de başlayabilirsin.</p>'+
     button('examples','Ritim seç','pattern')+'</div>':'')
   listen('channel',chooseTrack)
   if(get('examples'))listen('examples',patterns)
  }
  function navigation(){
   const p=api.project,steps=mode==='steps'
   const shown=steps&&((shownEnd-shownStart)<p.meter-1e-5)
   const caption=steps?(bar()+1)+' / '+p.bars+(shown?' · '+(sub+1)+'. kısım':''):
    mode==='mix'?title(api.index):(shownStart/p.meter+1)+(shownEnd-shownStart>p.meter?'–'+shownEnd/p.meter:'')+' / '+p.bars
   const mult=mode==='tracks'?p.tracks.length>rows:steps&&uses().length>rows
   barBox.innerHTML=(mult?'<div class="dkSwitch">'+sq('above','Üst satırlar','prev')+sq('below','Alt satırlar','next')+'</div>':'')+
    (mode==='mix'?button('mixCurrent',caption,'down'):'<div class="dkSwitch dkPages">'+sq('prev','Önceki bölüm','prev')+button('jump',caption,'','','Ölçüye veya saniyeye git')+sq('next','Sonraki bölüm','next')+'</div>')+
    (steps?'<div class="dkSwitch">'+button('edit',edit?'Düzenle':'Yaz','','','Yazma veya düzenleme modu')+
    button('stepSetup',grid===1?'1':grid===.5?'½':grid===.25?'¼':grid===.125?'⅛':'⅓','settings','','Adım ayarları')+'</div>':
     mode==='tracks'?'<div class="dkSwitch">'+button('less','−','','dkSq','Uzaklaştır')+button('more','+','','dkSq','Yakınlaştır')+'</div>':
     btn('mix','Çalgı ayarları','plain','settings'))
   if(mode==='mix'){listen('mixCurrent',chooseTrack);return}
   if(mult){
    listen('above',()=>switchRows(-1));listen('below',()=>switchRows(1))
    get('above').disabled=steps?pitchPage===0:page===0
    get('below').disabled=steps?pitchPage+rows>=uses().length:page+rows>=p.tracks.length
   }
   listen('jump',showSeek)
   listen('prev',()=>seek(previous))
   listen('next',()=>seek(shownEnd))
   get('prev').disabled=shownStart<=0;get('next').disabled=shownEnd>=end()
   if(steps){
    press('edit',edit)
    listen('edit',()=>{edit=!edit;navigation();hint()})
    listen('stepSetup',setupSteps)
   }else{
    listen('less',()=>{zoom*=2;refresh()})
    listen('more',()=>{zoom/=2;refresh()})
    get('less').disabled=zoom>=Math.min(16,p.bars)
    get('more').disabled=zoom<=1
   }
  }
  function laneTime(lane,x){
   const r=lane.getBoundingClientRect()
   const time=shownStart+(shownEnd-shownStart)*(x-r.left)/r.width
   return snap(limit(Math.floor(time/grid)*grid,shownStart,shownEnd-grid))
  }
  function touchCell(cell){
   const pitch=+cell.closest('[data-rowpitch]').dataset.rowpitch
   if(recording){strike(pitch);return}
   const at=+cell.dataset.slot,k=+cell.dataset.evt
   if(edit){
    pause()
    moveCursor(api.index,at)
    if(k<0)noteDialog(-1,pitch)
    else noteDialog(k)
    return
   }
   if(k>=0){modify(p=>p.tracks[api.index].notes.splice(k,1),api.index,at);return}
   const n={pitch,at,duration:snap(Math.min(drum()?Math.min(grid,.5):stepLength,end()-at)),velocity:strength}
   if(modify(p=>E.put(p.tracks[api.index],-1,n),api.index,at)&&!playing)audition(n)
  }
  function trackAt(e){
   const lane=e.target.closest('.dkLane')
   if(!lane||mode!=='tracks')return
   const index=+lane.parentElement.dataset.line
   const note=e.target.closest('[data-evt]')
   const k=note?+note.dataset.evt:-1
   if(k>=0){
    pause()
    moveCursor(index,api.project.tracks[index].notes[k].at)
    refresh()
    noteDialog(k)
   }else{
    seek(laneTime(lane,e.clientX),index)
    if(!t().notes.length)view('steps')
   }
  }
  let skipClick=false
  gridBox.onclick=e=>{
   if(skipClick){skipClick=false;return}
   const hit=e.target.closest('button')
   if(hit){
    const d=hit.dataset
    if(d.mark!==undefined)seek(+d.mark)
    if(d.channel!==undefined){moveCursor(+d.channel);refresh()}
    if(d.keypitch!==undefined)strike(+d.keypitch)
    if(d.slot!==undefined)touchCell(hit)
   }else trackAt(e)
  }
  gridBox.onkeydown=e=>{
   if(e.target.matches('[role=button]')&&(e.key==='Enter'||e.key===' ')){
    e.preventDefault();e.stopPropagation()
    moveCursor(+e.target.parentElement.dataset.line);view('steps')
   }
  }
  gridBox.onpointerdown=e=>{
   skipClick=false
   if(mode!=='tracks'||e.button!==0||playing)return
   const node=e.target.closest('i[data-evt]')
   if(!node)return
   const lane=node.parentElement,index=+lane.parentElement.dataset.line
   const k=+node.dataset.evt
   drag={node,width:lane.clientWidth,index,k,origin:e.clientX,id:e.pointerId}
   node.setPointerCapture(e.pointerId)
  }
  gridBox.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const {index,k,width,origin,node}=drag,dx=e.clientX-origin
   if(!drag.moved&&Math.abs(dx)<5)return
   const n=api.project.tracks[index].notes[k]
   const span=shownEnd-shownStart
   const delta=Math.round(dx/width*span/grid)*grid
   drag.moved=true
   drag.at=snap(limit(n.at+delta,0,end()-n.duration))
   node.style.transform='translateX('+((drag.at-n.at)/span*width)+'px)'
   tip.textContent=title(index)+' · '+clock(drag.at,api.project.bpm)
  }
  gridBox.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const {index,k,at,moved}=drag;drag=null
   if(!moved)return
   skipClick=true
   const n=api.project.tracks[index].notes[k]
   if(n.at===at||!modify(p=>E.put(p.tracks[index],k,{...n,at}),index,at))refresh()
  }
  gridBox.onpointercancel=()=>{if(drag){drag=null;refresh()}}
  for(const tab of ['tracks','steps','mix'])listen(tab,()=>view(tab))
  listen('play',toggle);listen('home',()=>{pause();seek(loop?loopStart*api.project.meter:0)})
  listen('rec',recordingMenu);listen('loop',loopMenu)
  listen('click',()=>{
   if(recording||counting)return
   const live=playing
   pause();click=!click;press('click',click)
   api.toast('Metronom '+(click?'açık':'kapalı'))
   if(live)start()
  })
  listen('menu',menu);listen('seek',showSeek);listen('stage',api.stage);listen('exit',api.exit)
  listen('note',()=>noteDialog());listen('clip',barTools);listen('grooves',patterns)
  // A one-line timestamp can replace a multi-line hint during a drag.
  // Keep the captured node and original scale until the pointer is released.
  const observer=new ResizeObserver(()=>{if(!disposed&&!drag)refresh()})
  observer.observe(q('.dkBody'))
  return {pause,refresh,get playing(){return playing},
   key(e){
    if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();toggle()}
    if(mode==='steps'){
     if(e.key==='ArrowUp'){e.preventDefault();switchRows(-1);return}
     if(e.key==='ArrowDown'){e.preventDefault();switchRows(1);return}
     if(e.key.length===1){
      const i='asdfghjkl'.indexOf(e.key.toLowerCase())
      const row=gridBox.querySelectorAll('[data-keypitch]')[i]
      if(row)strike(+row.dataset.keypitch)
     }
    }
   },
   dispose(){
    pause()
    disposed=true
    observer.disconnect()
    mixer?.dispose()
    cancelAnimationFrame(frame)
    main.classList.remove('inWork','isRecording')
   }
  }
 }
 globalThis.StudioDesk={create}
})()
