// Short notation used by the listening pairs. Keep one clock for the
// chart, audio, and the editable project, including any leading rests.
;(() => {
 'use strict'
 const fields=[
  ['armoni','Armoni','Sesleri bir araya getir'],
  ['aranje','Aranjörlük','Bir ezgiyi çalgılara dağıt'],
  ['algi','Müzik psikolojisi','Beklenti, gerilim ve duygu'],
  ['oyun','Oyun müziği','Döngüler ve değişen katmanlar'],
  ['film','Film müziği','Görüntüyle aynı anda çal'],
  ['sistem','Müzik sistemleri','Farklı akortları ve gelenekleri tanı']
 ]
 function all(){
  return [...ArrangeLessons,...MindLessons,...ScreenLessons]
 }
 function make(lesson,version){
  const {bpm,meter=4,tracks}=lesson[version]
  let end=0
  const parts=tracks.map(([id,sequence])=>{
   const part=Score.track(id)
   const inst=Sound.instruments.find(i=>i.id===id)
   if(!inst)throw Error('Bilinmeyen çalgı · '+id)
   let at=0
   for(const cell of sequence){
    const {n,d=1,v=.72}=cell&&typeof cell==='object'&&!Array.isArray(cell)?cell:{n:cell}
    if(!(d>0))throw Error('Nota süresini kontrol et.')
    if(n!==0)for(const pitch of [].concat(n)){
     if(!(pitch>=inst.low&&pitch<=inst.high))throw Error(lesson.id+' · '+inst.name+' · '+pitch)
     part.notes.push({at,pitch,duration:d,velocity:v})
    }
    at+=d
   }
   end=Math.max(end,at)
   return part
  })
  return Score.validate({title:lesson.title+' · '+version.toUpperCase(),bpm,meter,
   bars:Math.ceil(end/meter),tracks:parts},Sound.instruments)
 }
 // Each layer keeps the full score's origin and length so that a silent
 // introduction does not shift its entry relative to the other parts.
 function isolate(p,index){
  if(!Number.isInteger(index)||!p.tracks[index])throw Error('Bir çalgı seç.')
  const part=p.tracks[index],name=Sound.instruments.find(i=>i.id===part.instrument).name
  return {...p,title:p.title+' '+(index+1)+' '+name,
   tracks:[{...part,mute:false,solo:false}]}
 }
 globalThis.LabScore={all,fields,make,isolate}
})()
