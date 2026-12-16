// Inspect what is sounding, including notes held by other musicians.
// Read-only experiments use a temporary piano so that a different register
// or a change of instrument doesn't obscure an interval comparison.
;(() => {
 'use strict'
 const tick=n=>Math.round(n*480)
 const names=['aynı ses','küçük ikili','büyük ikili','küçük üçlü','büyük üçlü','tam dörtlü',
  'triton','tam beşli','küçük altılı','büyük altılı','küçük yedili','büyük yedili','oktav']
 function timeline(project){
  const parts=[],solo=project.tracks.some(t=>t.solo)
  const points=new Set()
  for(const [i,t] of project.tracks.entries()){
   if(t.instrument==='drums'||t.mute||t.volume===0||(solo&&!t.solo))continue
   const notes=t.notes.filter(n=>n.velocity>0).map(n=>({
    pitch:n.pitch,begin:tick(n.at),end:tick(n.at+n.duration)
   }))
   for(const n of notes)points.add(n.begin)
   if(notes.length)parts.push({index:i,notes})
  }
  return {parts,times:[...points].sort((a,b)=>a-b)}
 }
 function moment(data,index){
  const at=data.times[index]
  if(at===undefined)return null
  const voices=[]
  for(const p of data.parts)for(const n of p.notes){
   if(n.begin<=at&&at<n.end)voices.push({index:p.index,pitch:n.pitch})
  }
  voices.sort((a,b)=>a.pitch-b.pitch)
  const pitches=[...new Set(voices.map(v=>v.pitch))]
  const chord=Score.identify(pitches)
  const distance=pitches.at(-1)-pitches[0]
  return {at:at/480,voices,pitches,chord,distance,interval:names[distance]}
 }
 function experiment(frame){
  const {chord,pitches}=frame
  const root=pitches[0]
  if(chord&&['majör','minör'].includes(chord.type)){
   const up=chord.type==='minör', bass=chord.bass
   const third=(root-[0,up?3:4,7][bass]+(up?3:4)+12)%12
   const changed=pitches.map(n=>n%12===third?n+(up?1:-1):n)
   return {label:up?'Majöre çevir':'Minöre çevir',notes:changed,
    hint:chord.labels[1]+' sesini yarım ses '+(up?'yükselt':'indir')+'. Diğer sesleri sabit tutunca akorun rengi nasıl değişiyor?'}
  }
  if(pitches.length===1){
   const pitches=root<=101?[root,root+4,root+7]:[root-7,root-3,root]
   return {label:'Akorla dinle',notes:pitches,hint:'Bir ses duyuyorsun. Yanına iki ses ekleyince oluşan majör akoru dinle.'}
  }
  return {label:'Tek tek dinle',notes:pitches,separate:true,hint:pitches.length===2?
    'İki sesi önce birlikte, sonra kalından inceye dinle. Aralarındaki uzaklığa aralık denir.':
    'En kalın sesi mırıldan. Sesleri sırayla dinlerken daha önce mırıldandığın sesi bulabiliyor musun?'}
 }
 function progression(data){
  const list=[]
  for(let i=0;i<data.times.length;i++){
   const frame=moment(data,i)
   if(!frame?.chord)continue
   if(list.at(-1)?.name!==frame.chord.name){
    list.push({index:i,name:frame.chord.name})
    if(list.length===6)break
   }
  }
  return list
 }
 function open(project,at){
  const data=timeline(project)
  if(!data.times.length){
   pop('Ses uyumu','<p>Önce sesi açık bir çalgıya nota yaz. Davul vuruşlarını akor hesabına katmıyoruz.</p>')
   return
  }
  const flow=progression(data)
  let index=Math.max(0,data.times.findLastIndex(t=>t<=tick(at)))
  const fmt=v=>v.toLocaleString('tr',{maximumFractionDigits:3})
  const label=(t,i)=>[i,(Math.floor(t/480/project.meter)+1)+'. ölçü · Vuruş '+fmt(1+(t/480)%project.meter)]
  function render(){
   const frame=moment(data,index),{pitches,chord,distance,interval,voices}=frame
   const trial=experiment(frame)
   const name=chord?chord.name+(chord.bass?' · '+chord.bass+'. çevrim':''):
    pitches.length===1?(voices.length>1?'Aynı ses':'Tek ses'):pitches.length===2?
     (interval?interval+' · ':'')+distance+' yarım ses':'Birden çok ses'
   const detail=chord?chord.labels.join(' · '):pitches.slice(0,7).map(n=>Notation.name(n,true)).join(' · ')+(pitches.length>7?' …':'')
   const map=voices.map(({index,pitch},n)=>[n,labelTrack(project.tracks[index],index)+' · '+Notation.name(pitch,true)])
   const hit=chord?flow.findLast(item=>item.index<=index):null
   const activeFlow=hit&&hit.name===chord.name?hit.index:-1
   const flowHtml=flow.length>=2?'<div class="hmFlow" role="group" aria-label="Akor yürüyüşü">'+
    flow.map(item=>'<button class="hmChip" data-hmjump="'+item.index+'" aria-pressed="'+(item.index===activeFlow)+'">'+esc(item.name)+'</button>').join('')+
    '</div>':''
   pop('Ses uyumu','<div class="hmView"><div class="row">'+
    square('hmPrev','Önceki giriş','prev','plain')+select('hmWhen','Nerede?',data.times.map(label),index)+square('hmNext','Sonraki giriş','next','plain')+'</div>'+
    '<div class="hmName"><div class="hmTitle"><b>'+esc(name)+'</b><span>'+fmt(frame.at*60/project.bpm)+' sn</span></div><span>'+esc(detail)+'</span></div>'+
    flowHtml+
    '<p>'+esc(trial.hint)+'</p>'+
    '<div class="row"><button id="hmPlay" class="white">'+ico('play')+'Birlikte</button>'+
    '<button id="hmTry">'+esc(trial.label)+'</button></div>'+
    '<div class="row">'+select('hmPart','Hangi çalgı hangi notayı çalıyor?',map,0)+
    '<button id="hmOne" aria-label="Seçili çalgıyı dinle">'+ico('play')+'Tek</button></div>'+
    '<small>Karşılaştırma piyanoda çalar. Besten değişmez.</small></div>')
   const prev=$('[data-action=hmPrev]'),next=$('[data-action=hmNext]')
   prev.disabled=!index;next.disabled=index===data.times.length-1
   prev.onclick=()=>{index--;render()};next.onclick=()=>{index++;render()}
   $('#hmWhen').onchange=e=>{index=+e.target.value;render()}
   for(const btn of dialog.querySelectorAll('[data-hmjump]')){
    btn.onclick=()=>{index=+btn.dataset.hmjump;render()}
   }
   function play(notes,separate=false){
    const seq=separate?notes:[notes]
    Sound.play(Score.fromLesson({title:'Karşılaştır',bpm:90,notes:seq.map(n=>({n,d:separate?.75:2}))}))
   }
   $('#hmPlay').onclick=()=>play(pitches)
   $('#hmTry').onclick=()=>play(trial.notes,trial.separate)
   $('#hmOne').onclick=()=>{
    const v=voices[+$('#hmPart').value],part=project.tracks[v.index]
    Sound.stop();Sound.preview(part.instrument,v.pitch,1.1,!!part.pizzicato)
   }
  }
  render()
 }
 globalThis.HarmonyStudy={timeline,moment,experiment,progression,open}
})()
