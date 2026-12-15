// Stage edits are drafted in isolation. Only the last step can commit a score.
(() => {
  'use strict';
  const strings = {
    violin:[55,62,69,76], viola:[48,55,62,69], cello:[36,43,50,57], bass:[28,33,38,43]
  }
  // Physical order as in stage/strings.js. The fourth ukulele string is
  // higher than the third, so sorting open pitches would mislabel strings.
  const guitar=[40,45,50,55,59,64]
  const fretted={guitar,electricguitar:guitar,ukulele:[67,60,64,69]}
  const chords = {
    major:['Majör',[0,4,7]], minor:['Minör',[0,3,7]],
    seventh:['Dominant yedili',[0,4,7,10]], major7:['Majör yedili',[0,4,7,11]],
    minor7:['Minör yedili',[0,3,7,10]]
  }
  const kit = [[36,'Bas davul'],[38,'Trampet'],[42,'Kapalı zil'],[46,'Açık zil']]
  const wind = inst => inst.family?.includes('üflemeli')
  const kitMode = inst => inst.id==='drums'
  const ticks = value => Math.round(value*480)
  const number = value => value.toLocaleString('tr',{maximumFractionDigits:3})
  const pitchName = n => Notation.name(n,true)
  const check = (ok,message) => { if(!ok)throw Error(message) }
  const instrument = ctx => ctx.instruments.find(i=>i.id===ctx.project.tracks[ctx.index].instrument)

  function techniques(inst) {
    if(strings[inst.id])return [
      ['bow','Yayla','Yayı telin üzerinde gezdirerek sesi sürdür.'],
      ['pizzicato','Pizzicato','Teli parmakla çekip bırak. Ses hızla söner.']
    ]
    if(kitMode(inst))return [
      ['strike','Tek vuruş','Her adımda seçtiğin parçaya bir kez vur.'],
      ['doubleHit','Çift vuruş','Aynı sürede iki kez vur. İkinci vuruş daha hafif olur.']
    ]
    if(wind(inst))return [
      ['held','Uzun üfle','Nefesi bir sonraki sese kadar sürdür.'],
      ['short','Kısa dil','“Tü” der gibi başla. Sürenin yarısında sesi kes.']
    ]
    const sustain=inst.id==='accordion'?'Tuşu basılı tutarken körüğü hareket ettir. Hava akışı sesi sürdürür.':
      inst.family==='Vurmalılar'?'Tokmakla vurup hemen geri çek. Böylece çubuk serbestçe titreşir.':
      fretted[inst.id]?'Teli çekip bırak. Ses sürerken perdeye basan parmağını kaldırma.':
      'Her notaya seçtiğin sürenin tamamını ver.'
    return [
      ['held','Tam süre',sustain],
      ['short','Kısa çal','Sürenin yarısında sesi kes. Kalan yarıda bekle.'],
      ['repeat','Tekrarla','Süreyi ikiye bölüp aynı notayı iki kez çal.']
    ]
  }

  function defaults(ctx) {
    const inst=instrument(ctx), part=ctx.project.tracks[ctx.index]
    const root=Math.max(Math.ceil(inst.low/12)*12, Math.min(60,Math.floor((inst.high-11)/12)*12))
    const at=ctx.at??0, meter=ctx.project.meter
    return {
      mode:kitMode(inst)?'rhythm':'note', root, second:root+7, sequence:[],
      quality:'major', arrange:wind(inst)||strings[inst.id]?'arp':'together',
      technique:part.pizzicato&&strings[inst.id]?'pizzicato':techniques(inst)[0][0],
      bar:Math.floor(at/meter)+1, beat:at%meter+1, duration:kitMode(inst)?.5:1, velocity:.8
    }
  }

  // A sustained double stop needs two adjacent strings. With both stopped,
  // limit the difference in fingerboard position to a comfortable span.
  function doubleStop(id,a,b) {
    const tuning=strings[id]
    return tuning?.slice(1).some((high,i)=>{
      const x=a-tuning[i], y=b-high
      return a<b && x>=0 && y>=0 && (!x||!y||Math.abs(x-y)<=(id==='bass'?2:4))
    })
  }

  // Search all fingerings of this exact voicing, not just the first free
  // string. Open strings do not constrain the four-fret hand position.
  function fingering(id,pitches) {
    const tuning=fretted[id], limit=id==='ukulele'?15:24
    if(!tuning||!pitches.length||pitches.length>4)return null
    let best=null, cost=Infinity
    const fingers=[]
    function visit(used,low,high,sum){
      if(fingers.length===pitches.length){
        const weight=high+sum+(high?high-low:0)
        if(weight<cost){best=fingers.slice();cost=weight}
        return
      }
      tuning.forEach((open,i)=>{
        const fret=pitches[fingers.length]-open
        if((used&(1<<i))||!Number.isInteger(fret)||fret<0||fret>limit)return
        const min=fret?Math.min(low,fret):low, max=Math.max(high,fret)
        if(max-min>3)return
        fingers.push({string:tuning.length-i,fret})
        visit(used|(1<<i),min,max,sum+fret)
        fingers.pop()
      })
    }
    visit(0,Infinity,0,0)
    return best
  }

  // Offer an inversion only on request. Changing a register must not silently
  // change the bass note of a written chord.
  function positions(inst,notes){
    const grip=fingering(inst.id,notes)
    if(grip)return {grip}
    for(let i=1;i<notes.length;i++){
      for(const shift of [0,-12]){
        const moved=notes.slice(i).concat(notes.slice(0,i).map(n=>n+12)).map(n=>n+shift)
        if(moved[0]<inst.low||moved.at(-1)>inst.high)continue
        const fingers=fingering(inst.id,moved)
        if(fingers)return {inversion:moved,fingers}
      }
    }
    return {}
  }

  function voices(inst,cfg) {
    const {mode,root,second,sequence,quality,arrange}=cfg
    check(kitMode(inst)===(mode==='rhythm'),'Bu çalgıya uygun bir ses seç.')
    if(mode==='rhythm'||mode==='melody'){
      check(Array.isArray(sequence)&&sequence.length<=8&&sequence.some(n=>n!==null),'En az bir ses seç. Sıraya en çok sekiz adım sığar.')
      return [sequence]
    }
    if(mode==='note')return [[root]]
    if(mode==='double'){
      check(doubleStop(inst.id,root,second),'Yan yana iki tel gerekir. İkinci sesi değiştir.')
      return [[root,second]]
    }
    check(mode==='chord'&&Object.hasOwn(chords,quality),'Bir akor seç.')
    const pitches=chords[quality][1].map(n=>root+n)
    check(Number.isInteger(root)&&root>=inst.low&&pitches.at(-1)<=inst.high,'Akor çalgının sınırları dışında. Başlangıç sesini değiştir.')
    if(arrange==='split')return pitches.map(n=>[n])
    if(arrange==='arp')return [pitches]
    if(fretted[inst.id]){
      const {grip,inversion}=positions(inst,pitches)
      if(arrange==='inversion'&&inversion)return [inversion]
      check(grip,'Tek elde uygun bir konum bulunamadı. Arpej seç veya sesleri müzisyenlere dağıt.')
    }
    check(arrange==='together'&&!wind(inst)&&!strings[inst.id],'Bu çalgıda akoru sırayla çal veya ayrı müzisyenlere dağıt.')
    return [pitches]
  }

  function plan(ctx,cfg) {
    const inst=instrument(ctx), {project,index}=ctx, {meter}=project
    const {mode,bar,beat,duration,velocity,technique}=cfg
    check(Number.isInteger(bar)&&bar>=1&&bar<=128&&beat>=1&&beat<meter+1&&Math.abs(beat*480-ticks(beat))<1e-7,'Ölçü ve vuruşu kontrol et.')
    check(Number.isInteger(duration*4)&&duration>=.25&&duration<=4,'Süre ¼ ile 4 vuruş arasında olmalı.')
    check(velocity>0&&velocity<=1&&Number.isFinite(velocity),'Şiddet 1 ile 100 arasında olmalı.')
    check(techniques(inst).some(([id])=>id===technique),'Bu çalgıya uygun bir çalım şekli seç.')
    const parts=voices(inst,cfg)
    check(project.tracks.length+parts.length-1<=Score.MAX_TRACKS,'Müzisyenler için yer kalmadı. Akoru sırayla çal.')
    const sequential=mode==='melody'||mode==='rhythm'||(mode==='chord'&&cfg.arrange==='arp')
    const repeats=technique==='repeat'||technique==='doubleHit'?2:1
    const start=ticks((bar-1)*meter+beat-1)
    const step=ticks(duration), length=step/repeats
    const end=start+step*(sequential?parts[0].length:1)
    const bars=Math.max(project.bars,Math.ceil(end/ticks(meter)))
    check(bars<=128,'Beste 128 ölçüyü aşar. Daha erken başla veya süreyi kısalt.')
    const lines=parts.map(pitches=>{
      const notes=[]
      pitches.forEach((pitch,i)=>{
        if(pitch===null&&sequential&&mode!=='chord')return
        check(Number.isInteger(pitch)&&pitch>=inst.low&&pitch<=inst.high&&
          (!kitMode(inst)||kit.some(([n])=>n===pitch)),'Ses çalgının sınırları dışında. Daha kalın bir başlangıç sesi seç.')
        for(let j=0;j<repeats;j++){
          notes.push({pitch,at:(start+(sequential?i*step:0)+j*length)/480,
            duration:length/(technique==='short'?960:480),velocity:j&&technique==='doubleHit'?velocity*.65:velocity})
        }
      })
      return notes.sort((a,b)=>a.at-b.at||a.pitch-b.pitch)
    })
    // Rests and gaps are not deletion ranges. A note that touches a new
    // attack at its release is also safe, even at fractional beat positions.
    const conflicts=project.tracks[index].notes.filter(old=>lines[0].some(n=>
      ticks(old.at)<ticks(n.at+n.duration)&&ticks(old.at+old.duration)>ticks(n.at)))
    return {start:start/480,end:end/480,bars,lines,conflicts}
  }

  function apply(ctx,cfg,confirmed=false) {
    const {lines,conflicts,bars}=plan(ctx,cfg)
    check(!conflicts.length||confirmed===true,'Çakışan notaları değiştirmeden önce onayla.')
    const next={...ctx.project,tracks:ctx.project.tracks.slice()}
    const base={...next.tracks[ctx.index]}
    next.tracks[ctx.index]=base
    next.bars=bars
    if(strings[base.instrument]){
      if(cfg.technique==='pizzicato')base.pizzicato=true
      else delete base.pizzicato
    }
    const remove=new Set(conflicts)
    base.notes=ctx.project.tracks[ctx.index].notes.filter(n=>!remove.has(n)).concat(lines[0])
      .sort((a,b)=>a.at-b.at||a.pitch-b.pitch)
    for(const notes of lines.slice(1)){
      const part={...base,notes}
      delete part.seat
      next.tracks.push(part)
    }
    return Score.validate(next,ctx.instruments)
  }

  function preview(ctx,cfg,ensemble=false) {
    const {index,project}=ctx
    if(!ensemble){
      // A single key press should be audible immediately, even if the
      // selected entrance is several minutes into the piece.
      const {lines,end}=plan(ctx,{...cfg,bar:1,beat:1})
      const tracks=lines.map(notes=>({...Score.track(project.tracks[index].instrument),
        ...(cfg.technique==='pizzicato'?{pizzicato:true}:{}),notes}))
      return {...project,bars:Math.ceil(end/project.meter),tracks}
    }
    const {start,end}=plan(ctx,cfg), next=apply(ctx,cfg,true)
    const first=Math.floor(start/next.meter)*ticks(next.meter)
    next.bars=Math.ceil((ticks(end)-first)/ticks(next.meter))
    const last=first+ticks(next.bars*next.meter)
    const solo=project.tracks.some(t=>t.solo)
    next.tracks.forEach((part,i)=>{
      if(i===index||i>=project.tracks.length){
        part.mute=false
        if(!part.volume)part.volume=.8
        if(solo)part.solo=true
      }
      part.notes=part.notes.filter(n=>ticks(n.at)<last&&ticks(n.at+n.duration)>first).map(n=>{
        const begin=Math.max(ticks(n.at),first), finish=Math.min(ticks(n.at+n.duration),last)
        return {...n,at:(begin-first)/480,duration:(finish-begin)/480}
      })
    })
    return next
  }

  function open(ctx) {
    const {project,index,onPreview,onApply,onProgram,onStop}=ctx
    const inst=instrument(ctx), cfg=defaults(ctx), bowed=!!strings[inst.id], drums=kitMode(inst)
    const names=['Ne çalsın?','Nasıl çalsın?','Ne zaman çalsın?','Son kontrol']
    const pitches=Array.from({length:inst.high-inst.low+1},(_,i)=>i+inst.low)
    const actions=[['note','Nota'],['melody','Ezgi'],['chord','Akor']]
    if(bowed)actions.push(['double','Çift ses'])
    const ways=techniques(inst)
    const label=n=>n===null?'Sus':drums?kit.find(([v])=>v===n)[1]:pitchName(n)
    const hint=text=>'<p class="pe-hint">'+esc(text)+'</p>'
    const pair=(a,b)=>'<div class="pe-pair">'+a+b+'</div>'
    const button=(key,text,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-player="'+key+'" '+attrs+'>'+esc(text)+'</button>'
    const field=(key,title,values)=>'<label>'+esc(title)+select('pe-'+key,title,values,cfg[key])+'</label>'
    const pitchField=(key,title,values=pitches)=>field(key,title,values.map(n=>[n,pitchName(n)]))
    const seq=()=>cfg.mode==='melody'||cfg.mode==='rhythm'
    const sequenceText=()=>cfg.sequence.map(label).join(' · ')
    const sequenceHint=()=>drums?'Her dokunuş bir vuruş ekler. Sus ile boşluk bırak.':'Ezgi, sırayla çaldığın seslerdir. Tuşlara dokunarak en çok 8 adım yaz.'
    const strip=text=>'<p class="pe-strip" aria-live="polite">'+esc(text)+'</p>'
    let page=0, confirm=false, preferredArrangement=cfg.arrange

    function rootChoices(){
      if(cfg.mode==='chord')return pitches.filter(n=>n+chords[cfg.quality][1].at(-1)<=inst.high)
      if(cfg.mode==='double')return pitches.filter(n=>pitches.some(second=>doubleStop(inst.id,n,second)))
      return pitches
    }
    function fit(){
      const roots=rootChoices()
      if(!roots.includes(cfg.root))cfg.root=roots.at(-1)
      if(cfg.mode==='double'&&!doubleStop(inst.id,cfg.root,cfg.second)){
        const choices=pitches.filter(n=>doubleStop(inst.id,cfg.root,n))
        cfg.second=choices.includes(cfg.root+7)?cfg.root+7:choices[0]
      }
    }
    function sequencePage(){
      const natural=pitches.filter(n=>[0,2,4,5,7,9,11].includes(n%12))
      const offset=Math.min(natural.length-8,natural.findIndex(n=>n>=Math.floor(cfg.root/12)*12))
      const keys=drums?kit:natural.slice(offset,offset+8).map(n=>[n,pitchName(n)])
      const full=cfg.sequence.length===8?' disabled':''
      const row='<div class="'+(drums?'pe-pair':'pe-keys')+'">'+keys.map(([n,text])=>
        '<button type="button" data-pitch="'+n+'"'+full+'>'+text+'</button>').join('')+'</div>'
      const edit=pair(button('rest','Sus','',full),button('undo','Son adımı sil','',cfg.sequence.length?'':'disabled'))
      return '<div class="pe-stack">'+hint(sequenceHint())+row+'</div><div class="pe-stack">'+
        (drums?'':'<div class="pe-pick">'+pitchField('root','Tüm sesler')+button('insert','Ekle','',full)+'</div>')+
        strip(sequenceText()||'İlk sesi seç')+edit+'</div>'
    }
    function soundPage(){
      const modes=drums?'':'<div class="pe-modes">'+actions.map(([key,text])=>
        button(key,text,'','aria-pressed="'+(key===cfg.mode)+'"')).join('')+'</div>'
      if(seq())return modes+sequencePage()
      if(cfg.mode==='note')return modes+pitchField('root','Nota')+
        hint('Her nota bir sesi gösterir. Aynı adın yanındaki sayı büyüdükçe ses incelir.')
      const root=pitchField('root','İlk ses',rootChoices())
      if(cfg.mode==='double')return modes+pair(root,pitchField('second','İkinci ses',
        pitches.filter(n=>doubleStop(inst.id,cfg.root,n))))+
        hint('Yan yana iki telde iki sesi birlikte çal. Buna çift ses denir.')
      const options=[['arp','Sırayla · arpej'],['split','Müzisyenlere dağıt']]
      const notes=chords[cfg.quality][1].map(v=>cfg.root+v)
      const board=fretted[inst.id]&&positions(inst,notes)
      if(!bowed&&!wind(inst)&&(!board||board.grip))options.unshift(['together','Aynı anda'])
      if(board?.inversion)options.push(['inversion','Çevrim · '+label(board.inversion[0])+' altta'])
      cfg.arrange=options.some(([id])=>id===preferredArrangement)?preferredArrangement:'arp'
      const inverted=cfg.arrange==='inversion'
      const fingers=inverted?board.fingers:board?.grip
      const tones=(inverted?board.inversion:notes).map(label)
      const tip=cfg.arrange==='split'?'Her ses için bir müzisyen gerekir. '+(tones.length-1)+' yeni çalgı eklenecek.':
        fingers&&cfg.arrange!=='arp'?(inverted?'En kalın ses değişti. ':'')+fingers.map(({string,fret})=>
          string+'.\u00a0tel '+(fret?fret+'.\u00a0perde':'açık')).join(' · '):
        board&&!board.grip?'Dört komşu perdede uygun konum yok. Sırayla çal'+(board.inversion?', çevrim seç':'')+' veya müzisyenlere dağıt.':
        inst.family==='Vurmalılar'&&cfg.arrange==='together'?'Bu akor için '+tones.length+' tokmak gerekir. İki tokmakla sesleri sırayla çal.':
        wind(inst)?'Bir üflemeli genellikle tek ses çalar. Akorun seslerini sırayla çal veya müzisyenlere dağıt.':
        bowed?'Yay, üç veya dört sesi aynı anda sürdüremez. Sesleri sırayla çal veya ayrı müzisyenlere ver.':
        'Birlikte duyulan seslere akor denir. Aynı sesleri sırayla çalarsan arpej olur.'
      return modes+'<div class="pe-stack">'+pair(root,field('quality','Akor türü',Object.entries(chords).map(([id,[name]])=>[id,name])))+
        strip(tones.join(' · '))+'</div><div class="pe-stack">'+field('arrange','Sesleri nasıl çalsın?',options)+hint(tip)+'</div>'
    }
    function techniquePage(){
      const tip=ways.find(([id])=>id===cfg.technique)[2]
      return '<div class="pe-stack">'+field('technique','Çalma şekli',ways)+
        hint(tip+(bowed?' Bu seçim, bu çalgıcının önceki notalarını da etkiler.':''))+
        '</div><div class="pe-stack"><label>Ses şiddeti <output id="pe-level" for="pe-velocity">%'+Math.round(cfg.velocity*100)+'</output>'+
        '<input type="range" id="pe-velocity" min="1" max="100" value="'+Math.round(cfg.velocity*100)+'"></label>'+
        hint('Sesi hafifletmek için sola, güçlendirmek için sağa kaydır.')+'</div>'
    }
    function timePage(){
      const bars=Array.from({length:128},(_,i)=>[i+1,(i+1)+'. ölçü'+(i>=project.bars?' · yeni':'')])
      const beats=Array.from({length:4*project.meter},(_,i)=>1+i/4)
      if(!beats.includes(cfg.beat))beats.push(cfg.beat)
      const beatList=beats.sort((a,b)=>a-b).map(n=>[n,number(n)])
      const at=(cfg.bar-1)*project.meter+cfg.beat-1
      return '<div class="pe-stack">'+pair(field('bar','Ölçü',bars),field('beat','Vuruş',beatList))+
        hint('Her ölçü '+project.meter+' vuruş. '+(at?'Başlangıçtan '+number(at*60/project.bpm)+' saniye sonra gir.':'İlk vuruşta gir.'))+
        '</div><div class="pe-stack">'+field('duration',seq()||cfg.mode==='chord'&&cfg.arrange==='arp'?'Her adımın süresi':'Süre',
        [.25,.5,.75,1,1.5,2,3,4].map(v=>[v,number(v)+' vuruş']))+
        hint('Bir vuruş '+number(60/project.bpm)+' saniye sürer.')+'</div>'
    }
    function review(){
      const {lines,bars,conflicts}=plan(ctx,cfg)
      const warning='Yeni seslerle çakışan '+conflicts.length+' nota baştan sona silinecek.'
      if(confirm)return hint(warning)+hint('Yalnızca bu çalgıda çakışan notalar değişecek.')
      const text=seq()?sequenceText():lines.flat().map(n=>n.pitch).filter((n,i,a)=>i===a.indexOf(n)).map(label).join(' · ')
      const shape=ways.find(([id])=>id===cfg.technique)[1]+(cfg.mode==='chord'?
        ({arp:' · arpej',inversion:' · çevrim'}[cfg.arrange]||''):'')
      const muted=project.tracks[index].mute||!project.tracks[index].volume||
        (!project.tracks[index].solo&&project.tracks.some(p=>p.solo))
      const changes=[
        lines.length>1?(lines.length-1)+' yeni müzisyen eklenecek.':'',
        bars>project.bars?'Beste '+bars+' ölçüye uzayacak.':'',
        bowed&&!!project.tracks[index].pizzicato!==(cfg.technique==='pizzicato')?'Çalma şekli bu partinin tamamında değişir.':'',
        muted?'Bu çalgı yalnızca önizlemede açılır.':''
      ].filter(Boolean)
      return '<div class="pe-stack">'+strip(text)+hint(cfg.bar+'. ölçü · Vuruş '+number(cfg.beat)+' · Süre '+number(cfg.duration)+' vuruş')+
        hint(shape+' · %'+Math.round(cfg.velocity*100)+' şiddet')+'</div><div class="pe-stack">'+
        (changes.length?hint(changes.join(' ')):'')+(conflicts.length?'<p class="pe-alert">'+esc(warning)+'</p>':'')+
        button('ensemble','Birlikte dinle','white')+'</div>'
    }
    function showError(error){
      const box=dialog.querySelector('#pe-error')
      if(box){box.textContent=error.message;box.hidden=false}
    }
    function render(focus=''){
      fit()
      const views=[soundPage,techniquePage,timePage,review]
      const nav=confirm?button('back','Vazgeç')+button('confirm','Notaları değiştir','primary'):
        (page?button('back','Geri','plain'):button('program','Programla','plain'))+
        button('listen','Dinle')+(page===3?button('apply','Uygula','primary'):button('next','İleri','primary'))
      pop(inst.name+' · '+(confirm?'Notalar değişsin mi?':names[page]),
        '<div id="pe-page" data-step="'+page+'">'+views[page]()+'</div><p id="pe-error" role="alert" hidden></p>',
        '<div id="pe-nav">'+nav+'</div>')
      const body=dialog.querySelector('#pe-page')
      let listening=null
      function stopListening(){
        onStop()
        listening?.finish()
      }
      function listen(target,ensemble){
        const active=listening?.target===target
        stopListening()
        if(active)return
        const clip=preview(ctx,cfg,ensemble), label=target.textContent
        const finish=()=>{
          if(listening?.finish!==finish)return
          target.textContent=label
          listening=null
        }
        listening={target,finish}
        target.textContent='Durdur'
        try{onPreview(clip,finish)}catch(error){finish();throw error}
      }
      body.onchange=event=>{
        const input=event.target
        if(!input.matches('select'))return
        const key=input.id.slice(3)
        cfg[key]=typeof cfg[key]==='number'?Number(input.value):input.value
        if(key==='arrange')preferredArrangement=cfg.arrange
        render('#'+input.id)
      }
      body.oninput=event=>{
        if(event.target.id!=='pe-velocity')return
        if(listening)stopListening()
        cfg.velocity=Number(event.target.value)/100
        dialog.querySelector('#pe-level').textContent='%'+event.target.value
      }
      body.onclick=dialog.querySelector('#pe-nav').onclick=event=>{
        const target=event.target.closest('button')
        if(!target)return
        const {player:key,pitch}=target.dataset
        const focus=pitch?'[data-pitch="'+pitch+'"]':'[data-player="'+key+'"]'
        try{
          if(key==='program'){onStop();onProgram();return}
          if(key==='listen'||key==='ensemble'){listen(target,key==='ensemble');return}
          if(key==='apply'||key==='confirm'){
            if(!confirm&&plan(ctx,cfg).conflicts.length){confirm=true;render();return}
            const next=apply(ctx,cfg,confirm)
            onStop();onApply(next);return
          }
          if(key==='next'){
            if(page===0)voices(inst,cfg)
            if(page===2)plan(ctx,cfg)
            page++;render();return
          }
          if(key==='back'){if(confirm)confirm=false;else page--;render();return}
          if(key==='undo')cfg.sequence.pop()
          else if(pitch||key==='insert'||key==='rest'){
            const tone=key==='rest'?null:pitch?Number(pitch):cfg.root
            if(cfg.sequence.length>=8)return
            cfg.sequence.push(tone)
            render(focus)
            if(tone!==null)onPreview(preview(ctx,{...cfg,bar:1,beat:1,duration:.5,sequence:[tone]}))
            return
          }else if(actions.some(([id])=>id===key))cfg.mode=key
          render(focus)
        }catch(error){showError(error)}
      }
      const target=focus?dialog.querySelector(focus):body.querySelector('button[aria-pressed=true],select,button')
      const active=target?.disabled?dialog.querySelector('[data-player=undo]'):target
      active?.focus({preventScroll:true})
    }
    render()
  }

  globalThis.PlayerEditor={open,defaults,plan,apply,preview,fingering}
})()
