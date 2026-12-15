// The time editor and file exporters share 480 ticks per quarter note.
// Keep edits in integer ticks until they are written back to the score.
;(function(){
 'use strict'
 const ticks=b=>Math.round(b*480)
 const snap=b=>ticks(b)/480
 const limit=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
 const seconds=(beat,bpm)=>beat*60/bpm
 function clock(beat,bpm){
  const ms=Math.round(seconds(beat,bpm)*1000)
  const pair=n=>String(n).padStart(2,'0')
  return pair(Math.floor(ms/60000))+':'+pair(Math.floor(ms/1000)%60)+','+String(ms%1000).padStart(3,'0')
 }
 function atSeconds(sec,bpm){
  if(!Number.isFinite(sec)||sec<0)throw Error('Saniyeyi sıfır veya daha büyük bir sayı olarak gir.')
  return snap(sec*bpm/60)
 }
 function windowOf(p,bar,count=1){
  const first=limit(bar,0,p.bars-1)
  return {start:first*p.meter,end:Math.min(first+count,p.bars)*p.meter}
 }
 function put(track,index,event){
  const at=snap(event.at),duration=snap(event.duration)
  if(track.notes.some((n,i)=>i!==index&&ticks(n.at)===ticks(at)&&n.pitch===event.pitch))
   throw Error('Bu ses burada zaten var. Diğer notayı seç veya başlangıcı değiştir.')
  const n={...event,at,duration}
  if(index<0)track.notes.push(n)
  else track.notes[index]=n
  track.notes.sort((a,b)=>a.at-b.at||a.pitch-b.pitch)
 }
 function copyBar(p,index,bar){
  const {start,end}=windowOf(p,bar)
  const notes=p.tracks[index].notes.filter(n=>n.at>=start&&n.at<end)
   .map(n=>({...n,at:snap(n.at-start)}))
  return {meter:p.meter,instrument:p.tracks[index].instrument,notes}
 }
 // A clip owns the attacks inside the bar. Notes tied into the bar remain
 // on the originating bar. Never drop the tail of a copied long note.
 function pasteBar(p,index,bar,clip){
  if(p.meter!==clip.meter)throw Error('Kopyadaki ve bu parçadaki ölçülerin vuruş sayıları farklı.')
  const part=p.tracks[index]
  if((clip.instrument==='drums')!==(part.instrument==='drums'))throw Error('Davul kalıbını davul kanalına, diğerlerini perdeli çalgılara yapıştır.')
  const start=bar*p.meter,end=start+p.meter
  const notes=clip.notes.map(n=>({...n,at:snap(start+n.at)}))
  let length=end
  for(const n of notes)length=Math.max(length,snap(n.at+n.duration))
  if(bar<0||length>128*p.meter)throw Error('Bu işlem 128 ölçü sınırını aşar.')
  p.bars=Math.max(p.bars,Math.ceil(length/p.meter))
  part.notes=part.notes.filter(n=>n.at<start||n.at>=end).concat(notes).sort((a,b)=>a.at-b.at||a.pitch-b.pitch)
 }
 function transform(p,index,bar,mode,amount,inst){
  const track=p.tracks[index],{start,end}=windowOf(p,bar)
  const inside=track.notes.filter(n=>n.at>=start&&n.at<end)
  if(!inside.length)throw Error('Önce bu ölçüye bir nota ekle.')
  const seen=new Set()
  const updates=[]
  for(const n of inside){
   const v={...n}
   if(mode==='transpose'){
    v.pitch+=amount
    if(inst.id==='drums'||v.pitch<inst.low||v.pitch>inst.high)throw Error('Bu değişiklik çalgının ses aralığı dışında kalıyor.')
   }else if(mode==='align'){
    const at=snap(limit(Math.round(v.at/amount)*amount,start,end-amount))
    v.duration=snap(Math.min(v.duration,p.bars*p.meter-at))
    v.at=at
   }else if(mode==='level')v.velocity=limit(v.velocity*amount,.01,1)
   else throw Error('İşlem bulunamadı.')
   const key=v.pitch+'@'+ticks(v.at)
   if(seen.has(key))throw Error('İki nota üst üste geliyor. Daha küçük bir adım seç.')
   seen.add(key);updates.push(v)
  }
  inside.forEach((n,i)=>Object.assign(n,updates[i]))
  track.notes.sort((a,b)=>a.at-b.at||a.pitch-b.pitch)
 }
 globalThis.StudioEdit={snap,limit,ticks,seconds,clock,atSeconds,windowOf,put,copyBar,pasteBar,transform}
})()
