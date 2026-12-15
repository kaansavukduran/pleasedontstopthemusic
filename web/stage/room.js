// Coordinates in project files are normalized. A seat keeps its location
// when the device rotates. Only the projection and the stage size change.
;(function(){
 'use strict'
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 const available=t=>t.notes.length>0&&!t.mute&&t.volume>0
 function layout(tracks,aspect){
  const n=tracks.length
  const cols=n===1?1:n===2?2:clamp(Math.round(Math.sqrt(n*clamp(aspect,.56,2))),2,n)
  const rows=Math.ceil(n/cols)
  const w=Math.max(1,cols-1),d=Math.max(1,rows-1)
  const defaults=tracks.map((t,i)=>{
   const row=Math.floor(i/cols)
   const count=Math.min(n-row*cols,cols)
   return {x:.5+(i%cols-(count-1)/2)/w,z:.5+(row-(rows-1)/2)/d}
  })
  // Reserve manual positions before filling in automatic ones. On rotation,
  // use the nearest free place if two saved spots would coincide.
  const seats=[],used=[]
  const distance=(a,b)=>Math.hypot((a.x-b.x)*w,(a.z-b.z)*d*1.42)
  const free=s=>!used.some(o=>distance(s,o)<.87)
  const order=tracks.map((_,i)=>i).sort((a,b)=>Number(!!tracks[b].seat)-Number(!!tracks[a].seat))
  for(const i of order){
   const preferred=tracks[i].seat||defaults[i]
   let s=preferred
   if(!free(s)){
    let best=-Infinity
    for(let j=0;j<=2*d;j++)for(let k=0;k<=2*w;k++){
     const candidate={x:k/(2*w),z:j/(2*d)}
     const space=Math.min(...used.map(o=>distance(candidate,o)))
     const score=Math.min(.9,space)*20-distance(candidate,preferred)*.01
     if(score>best){best=score;s=candidate}
    }
   }
   seats[i]={...s}
   used.push(s)
  }
  return {seats,w,d,cols,rows}
 }
 function create(main,api){
  const T=PdmThree,button=api.button,esc=api.escape
  const q=s=>main.querySelector(s)
  const cmd=(name,text,cls='',icon='')=>button(name,text,cls,icon)
  const local=(name,text,icon='',label=text)=>'<button type="button" data-room="'+name+'" aria-label="'+esc(label)+'">'+api.icon(icon)+text+'</button>'
  main.classList.add('inRoom')
  main.innerHTML='<div class="roomTop">'+cmd('leaveStage','Geri','plain','left')+
   '<h1>Orkestra <span id="headcount"></span></h1>'+cmd('add','Çalgı ekle','primary','add')+'</div>'+
   '<div class="roomScene"><canvas tabindex="0" aria-label="Orkestra sahnesi. Çalgıya dokunarak nota yaz. Sürükleyerek veya yön tuşlarıyla taşı."></canvas>'+
   '<div class="stands"></div><div class="roomToolbar">'+local('example','Beşli örneği','note')+
   '<div>'+local('less','−','','Uzaklaştır')+local('more','+','','Yakınlaştır')+local('home','','undo','Kamerayı sıfırla')+'</div></div>'+
   '<div class="roomHint"></div></div>'+
   '<div class="roomControls"><div class="roomTransport">'+cmd('play','Çal','white','play')+
   '<select id="part" aria-label="Müzisyeni seç"></select>'+cmd('player','Ne çalsın?','primary')+'</div>'+
   '<div class="roomTools">'+cmd('multiply','Çoğalt','plain','add')+local('parts','Parçalar','box')+cmd('stagePractice','Dene','plain','note')+
   cmd('mix','Ayarlar','plain','settings')+local('other','Diğer','menu')+'</div></div>'+
   '<div class="partTools" hidden>'+local('back','Sahne','left')+local('explode','Ayır')+local('color','Renk')+
   local('label','Etiket')+local('solo','Tek')+local('reset','','undo','Görünümü sıfırla')+'</div><div class="partInfo" hidden></div>'
  const canvas=q('canvas'),view=q('.roomScene'),stands=q('.stands'),hint=q('.roomHint')
  const backline=document.createElement('canvas')
  backline.setAttribute('aria-hidden','true')
  canvas.before(backline)
  const still=backline.getContext('2d')
  backline.hidden=true
  let backdropDirty=true,tagsDirty=true
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.01,200)
  const stage=new T.Group(),items=new T.Group(),inspection=new T.Group()
  scene.add(stage,inspection);stage.add(items)
  let renderer,env,pmrem
  try{
   const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
   if(gl){
    renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFSoftShadowMap
    const room=new T.RoomEnvironment()
    pmrem=new T.PMREMGenerator(renderer)
    env=pmrem.fromScene(room,.04,.1,100,{size:64})
    scene.environment=env.texture
    scene.environmentIntensity=.55
    room.dispose()
   }
  }catch(err){console.warn('3B sahne',err.message)}
  const sky=new T.HemisphereLight(0xfff3e6,0x97745e,1.65)
  const sun=new T.DirectionalLight(0xffe4bb,2.55)
  sun.position.set(4,7,5)
  sun.castShadow=true
  sun.shadow.mapSize.set(512,512)
  sun.shadow.bias=-.00035;sun.shadow.normalBias=.009
  const rim=new T.DirectionalLight(0xb8dfff,1.9)
  rim.position.set(-4,4,-4)
  scene.add(sky,sun,rim)
  const disk=new T.CylinderGeometry(1,1.02,.075,48)
  const ring=new T.TorusGeometry(.985,.014,6,56)
  const wood=new T.MeshStandardMaterial({color:0x382724,roughness:.65})
  const floor=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShadowMaterial({opacity:.45}))
  floor.rotation.x=-Math.PI/2;floor.position.y=-.081;floor.receiveShadow=true
  stage.add(floor)
  const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
  const vector=new T.Vector3()
  let width=0,height=0,frame=0,redraw=true,disposed=false
  let seats=[],layoutData,players=[],selected=-1,signature='',inspector=null,zoom=1
  let yaw=0,tilt=.54,spanX,spanZ,lens=1,focusY=.65
  let finger=null,editOnClick=false,pinch=0,lastTime=0,wasPlaying=false
  const pointers=new Map()
  const find=id=>api.instruments.find(i=>i.id===id)
  const label=i=>(i+1)+'. '+find(api.project.tracks[i].instrument).name
  const on=(id,fn)=>{q('[data-room="'+id+'"]').onclick=fn}
  const hit=(x,y)=>{const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),camera)}
  function free(group){
   const resources=new Set()
   group.traverse(m=>{
    if(!m.isMesh)return
    if(m.geometry!==disk&&m.geometry!==ring)resources.add(m.geometry)
    for(const mat of [].concat(m.material))if(mat!==wood)resources.add(mat)
    if(m.isInstancedMesh)resources.add(m)
   })
   for(const item of resources)item.dispose()
   group.clear()
  }
  function make(id){
   for(const build of StageBuilders){
    const model=build(T,id)
    if(model)return model
   }
   throw Error('Eksik çalgı modeli: '+id)
  }
  function bounds(model){
   const b=new T.Box3().setFromObject(model.root)
   const s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3())
   return {b,s,c}
  }
  function instrument(id){
   const model=make(id)
   const {b,s,c}=bounds(model)
   const stand=new T.Group()
   const size=Math.min(1.8/s.x,1.66/s.y,1.6/s.z)
   stand.scale.setScalar(size)
   stand.position.set(-c.x*size,-b.min.y*size,-c.z*size)
   stand.rotation.y=id==='piano'?-.2:.12
   stand.add(model.root)
   return {stand,model}
  }
  function build(){
   free(items);stands.replaceChildren()
   const tracks=api.project.tracks
   // The large-ensemble view uses a shared copy of each detailed model.
   // The selected seat always has its own playable mechanism.
   const prototypes=new Map()
   players=tracks.map((t,i)=>{
    const holder=new T.Group()
    let obj
    if(tracks.length>20&&i!==api.index&&prototypes.has(t.instrument)){
     const proto=prototypes.get(t.instrument)
     obj={stand:proto.stand.clone(),model:null}
    }else{
     obj=instrument(t.instrument)
     if(i!==api.index)prototypes.set(t.instrument,obj)
    }
    holder.add(obj.stand)
    const base=new T.Mesh(disk,wood)
    base.position.y=-.039;base.receiveShadow=true
    const border=new T.Mesh(ring,new T.MeshBasicMaterial({color:0xb98d5b}))
    border.rotation.x=-Math.PI/2
    holder.add(base,border);holder.userData.seat=i
    obj.stand.traverse(m=>{if(m.isMesh){m.castShadow=tracks.length<=12;m.receiveShadow=true}})
    items.add(holder)
    const tag=document.createElement('button')
    tag.className='seat'
    tag.dataset.seat=i
    tag.title=label(i)
    tag.setAttribute('aria-label',label(i))
    tag.innerHTML='<span>'+esc(label(i))+'</span>'
    // Pointer gestures finish on the captured scene. Keyboard activation
    // has no pointerup and should open exactly the same editor.
    tag.onclick=e=>{if(!e.detail&&!dialog.open){api.select(i);api.edit()}}
    stands.append(tag)
    return {...obj,holder,border,tag,sounding:false}
   })
   renderer&&(renderer.shadowMap.enabled=tracks.length<=12)
  }
  function world(s){return new T.Vector3((s.x-.5)*spanX,0,(s.z-.5)*spanZ)}
  function position(){
   layoutData=layout(api.project.tracks,width/height)
   seats=layoutData.seats
   spanX=layoutData.w*2.35
   spanZ=layoutData.d*(height>width?4.16:3.78)
   for(let i=0;i<players.length;i++)players[i].holder.position.copy(world(seats[i]))
   let dx=0,dz=0
   for(const p of players){dx=Math.max(dx,Math.abs(p.holder.position.x));dz=Math.max(dz,Math.abs(p.holder.position.z))}
   const margin=players.length>12?.9:1.2
   const court=Math.max(4,dx+3,dz+3)
   floor.scale.set(court*2,court*2,1)
   Object.assign(sun.shadow.camera,{left:-court,right:court,top:court,bottom:-court,far:70})
   sun.shadow.camera.updateProjectionMatrix()
   tilt=players.length>15?.79:.58
   const safeHeight=Math.max(.45,1-(height<320?81:100)/height)
   lens=Math.max((dz*Math.sin(tilt)+1.33)/safeHeight,(dx+margin)*height/width*1.02)
   focusY=.54
   aim()
  }
  function aim(){
   backdropDirty=tagsDirty=true
   const half=lens/zoom,w=half*width/height
   Object.assign(camera,{left:-w,right:w,top:half,bottom:-half})
   camera.position.set(Math.sin(yaw)*Math.cos(tilt)*60,Math.sin(tilt)*60+focusY,Math.cos(yaw)*Math.cos(tilt)*60)
   camera.lookAt(0,focusY,0)
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   redraw=true
  }
  function screen(v){
   v.project(camera)
   return [(v.x+1)*width/2,(1-v.y)*height/2]
  }
  function tags(){
   if(inspector){
    const part=inspector.parts[inspector.index]
    const box=new T.Box3().setFromObject(part.node)
    if(box.isEmpty())return
    const [x,y]=screen(box.getCenter(vector))
    inspector.tag.style.left=clamp(x+Math.sign(x-width/2||1)*65,72,width-72)+'px'
    inspector.tag.style.top=clamp(y-48,32,height-42)+'px'
    return
   }
   const diameter=height*zoom/lens
   const dense=diameter<52
   for(const [i,p] of players.entries()){
    const [x,y]=screen(vector.copy(p.holder.position))
    const base=diameter*Math.sin(tilt)
    p.tag.style.cssText='left:'+x+'px;top:'+y+'px;width:'+diameter+'px;height:'+base+'px'
    const text=p.tag.firstChild
    const caption=diameter<72||label(i).length*7>diameter*1.22?String(i+1):label(i)
    if(text.textContent!==caption)text.textContent=caption
    text.hidden=dense&&renderer&&i!==selected
   }
  }
  function refresh(){
   if(inspector)return
   const tracks=api.project.tracks
   const key=tracks.map(t=>t.instrument).join(':')
   if(signature!==key||(tracks.length>20&&selected!==api.index)){
    signature=key;build();zoom=1
   }
   selected=api.index
   q('#part').innerHTML=tracks.map((_,i)=>'<option value="'+i+'">'+esc(label(i))+'</option>').join('')
   q('#part').value=selected
   q('#headcount').textContent=tracks.length+' kişi'
   q('[data-action=multiply]').disabled=tracks.length>=Score.MAX_TRACKS
   q('[data-action=add]').disabled=tracks.length>=Score.MAX_TRACKS
   for(const [i,p] of players.entries())p.tag.setAttribute('aria-pressed',String(i===selected))
   if(!api.playing)message()
   position()
  }
  function message(){
   hint.textContent=renderer?(api.project.tracks.every(t=>!t.notes.length)?
    'Çalgıya dokun ve ne çalacağını seç.':'Nota yazmak için çalgıya dokun. Yerini değiştirmek için sürükle.'):'WebGL 2 kapalı. Sahneyi çalgı adlarından düzenleyebilirsin.'
  }
  function resize(){
   const r=view.getBoundingClientRect()
   width=Math.max(1,r.width);height=Math.max(1,r.height)
   if(renderer){renderer.setSize(width,height,false);backline.width=canvas.width;backline.height=canvas.height}
   if(inspector)fitPart()
   else if(players.length)position()
  }
  function move(i,s){
   const old=seats[i]
   s.x=clamp(s.x,0,1);s.z=clamp(s.z,0,1)
   const hit=seats.findIndex((o,j)=>j!==i&&Math.hypot((o.x-s.x)*layoutData.w,(o.z-s.z)*layoutData.d*1.42)<.87)
   if(hit>=0)s={...seats[hit]}
   api.move(i,s,hit,old)
   position()
   hint.textContent=(api.playing?'Denge sonraki çalışta değişir. ':label(i)+' · ')+(s.x<.48?'Sol':s.x>.52?'Sağ':'Orta')+' · '+(s.z<.4?'Arka':s.z>.6?'Ön':'Orta sıra')
  }
  function moveSeat(i,x,z){
   move(i,{x:seats[i].x+x/layoutData.w,z:seats[i].z+z/layoutData.d})
  }
  function getSeat(e){
   const tag=e.target.closest('[data-seat]')
   if(tag)return +tag.dataset.seat
   hit(e.clientX,e.clientY)
   let obj=ray.intersectObjects(items.children,true)[0]?.object
   while(obj&&obj.parent!==items)obj=obj.parent
   return obj?.userData.seat??-1
  }
  function pick(e){
   hit(e.clientX,e.clientY)
   const obj=ray.intersectObject(inspection,true).find(o=>{
    for(let m=o.object;m;m=m.parent)if(!m.visible)return false
    return true
   })?.object
   return obj?.userData.part??-1
  }
  function separation(){
   const [a,b]=[...pointers.values()]
   return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
  }
  function magnify(f){zoom=clamp(zoom*f,.55,3);aim()}
  // A touch can produce a click after pointerup, targeting whatever is
  // now under the finger. Open the editor on that click, so the same tap
  // cannot also activate an editor control underneath the old seat.
  view.onclick=e=>{
   if(!editOnClick)return
   editOnClick=false
   if(!dialog.open&&!inspector&&!e.target.closest('.roomToolbar'))api.edit()
  }
  view.onpointerdown=e=>{
   editOnClick=false
   if(e.target.closest('.roomToolbar')||e.button!==0)return
   view.setPointerCapture(e.pointerId)
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(pointers.size===2){pinch=separation();finger=null;if(!inspector)position();return}
   const index=inspector?-1:getSeat(e)
   if(!inspector&&index===-1)return
   finger={index,id:e.pointerId,x:e.clientX,y:e.clientY,yaw,tilt,moved:false}
   if(!inspector){
    hit(e.clientX,e.clientY)
    const ground=ray.ray.intersectPlane(plane,new T.Vector3())
    finger.offset=world(seats[index]).sub(ground)
    if(index!==selected)api.select(index)
    canvas.focus({preventScroll:true})
   }
  }
  view.onpointermove=e=>{
   if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(pointers.size===2){const d=separation();magnify(d/pinch);pinch=d;return}
   if(!finger&&inspector&&e.pointerType==='mouse'){
    const i=pick(e)
    canvas.style.cursor=i<0?'grab':'pointer'
    canvas.title=i<0?'Çevirmek için sürükle':inspector.parts[i].name
   }
   if(!finger||finger.id!==e.pointerId)return
   const x=e.clientX-finger.x,y=e.clientY-finger.y
   if(!finger.moved&&Math.hypot(x,y)<6)return
   finger.moved=true
   if(inspector){
    yaw=finger.yaw-x*.011;tilt=clamp(finger.tilt+y*.009,.06,1.48);aim()
   }else{
    hit(e.clientX,e.clientY)
    const pos=ray.ray.intersectPlane(plane,vector).add(finger.offset)
    pos.x=clamp(pos.x,-spanX/2,spanX/2);pos.z=clamp(pos.z,-spanZ/2,spanZ/2)
    finger.seat={x:pos.x/spanX+.5,z:pos.z/spanZ+.5}
    players[finger.index].holder.position.copy(pos)
    redraw=true
   }
  }
  function finish(e,cancel){
   pointers.delete(e.pointerId)
   if(!finger||finger.id!==e.pointerId)return
   const f=finger;finger=null
   if(cancel){if(!inspector)position();return}
   if(inspector&&!f.moved){const i=pick(e);if(i>=0)selectPart(i)}
   if(!inspector&&!f.moved){editOnClick=true;return}
   if(!inspector&&f.moved&&f.seat){
    move(f.index,f.seat)
    if(api.playing)api.toast('Sol ve sağ dengesi bir sonraki çalışta değişir.')
   }
  }
  view.onpointerup=e=>finish(e,false)
  view.onpointercancel=e=>finish(e,true)
  view.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0015))}
  on('less',()=>magnify(.81));on('more',()=>magnify(1.24))
  on('home',()=>{zoom=1;aim()})
  on('example',()=>{api.stop();api.example()})
  on('other',()=>{
   pop('Sahne ayarları','<div class="roomMenu">'+cmd('changeSound','Çalgıyı değiştir')+cmd('settings','Tempo ve ölçü')+
    cmd('divide','Akoru dağıt')+cmd('pitchMath','Ses hesabı')+cmd('undo','Geri al')+cmd('layout','Yerleşimi sıfırla')+cmd('analyze','Bestemi incele')+cmd('export','İndir')+'</div>'+
    '<p class="small">Yerleşimi sıfırlamak tüm çalgıları otomatik dizer ve sağ ile sol ses dengesini ortalar.</p>')
   const undoButton=document.querySelector('dialog [data-action=undo]')
   undoButton.disabled=!api.canUndo
  })

  function fitPart(){
   const {holder,root,parts,amount,solo,index}=inspector
   parts.forEach(p=>p.node.position.copy(p.start).addScaledVector(p.travel,amount))
   holder.scale.setScalar(1)
   holder.position.set(0,0,0)
   holder.updateMatrixWorld(true)
   const box=new T.Box3().setFromObject(solo?parts[index].node:root)
   const center=box.getCenter(new T.Vector3())
   const size=box.getSize(new T.Vector3())
   const factor=2.55/Math.max(size.length(),.1)
   holder.scale.setScalar(factor)
   holder.position.copy(center).multiplyScalar(-factor)
   focusY=0;lens=1.51*Math.max(1,height/width)
   aim()
  }
  const tool=n=>q('[data-room="'+n+'"]')
  function highlight(){
   const s=inspector
   s.parts.forEach((p,i)=>{
    const current=i===s.index
    p.node.visible=(!s.steps||s.steps.includes(i))&&(!s.solo||current)
    for(const [m,original] of p.materials){
     if(m.color){
      if(s.color)m.color.setHSL((i*.39+.06)%1,.64,.56)
      else m.color.copy(original.color)
     }
     if(m.emissive)m.emissive.set(current?0x442007:0x000000)
     const fade=!current&&!s.steps&&!s.color
     const translucent=fade||original.transparent
     if(m.transparent!==translucent){m.transparent=translucent;m.needsUpdate=true}
     m.opacity=original.opacity*(fade?.49:1)
     m.depthWrite=!fade&&original.depthWrite
    }
   })
   s.tag.textContent=s.parts[s.index].name
   s.tag.hidden=!s.label
   for(const name of ['explode','color','label','solo'])tool(name).setAttribute('aria-pressed',s[name])
   tool('explode').textContent=s.explode?'Birleştir':'Ayır'
   tool('explode').setAttribute('aria-label',tool('explode').textContent)
   fitPart()
  }
  function selectPart(i){
   inspector.index=i
   inspector.panel.select(i)
   highlight()
  }
  function inspect(){
   api.stop()
   stage.visible=false
   main.classList.add('inspecting')
   q('.partTools').hidden=q('.partInfo').hidden=false
   const inst=find(api.project.tracks[api.index].instrument)
   const {parts,root}=make(inst.id)
   const holder=new T.Group(),tag=document.createElement('span')
   tag.className='partTag'
   view.append(tag)
   holder.add(root);inspection.add(holder)
   for(const [i,p] of parts.entries()){
    p.start=p.node.position.clone()
    p.travel=new T.Vector3(...p.explode)
    p.materials=new Map()
    const recolor=m=>{
     const copy=m.clone()
     p.materials.set(copy,m)
     return copy
    }
    p.node.traverse(obj=>{
     if(!obj.isMesh)return
     obj.userData.part=i
     obj.material=Array.isArray(obj.material)?obj.material.map(recolor):recolor(obj.material)
    })
   }
   inspector={holder,root,tag,parts,index:0,steps:null,amount:0,label:true,solo:false,color:false,explode:false}
   inspector.panel=StageParts.setup(q('.partInfo'),inst,parts,
    i=>{inspector.index=i;highlight()},steps=>{inspector.steps=steps;highlight()})
   yaw=-.43;tilt=.26;zoom=1
   resize()
   selectPart(/sehpa/i.test(parts[0].name)?1:0)
   canvas.setAttribute('aria-label',inst.name+' · Döndürmek için sürükle, parça seçmek için dokun.')
   canvas.focus({preventScroll:true})
  }
  function exitParts(){
   if(!inspector)return
   inspector.panel.dispose()
   inspector.tag.remove()
   free(inspection)
   inspector=null
   main.classList.remove('inspecting')
   q('.partTools').hidden=q('.partInfo').hidden=true
   stage.visible=true;yaw=0;zoom=1
   canvas.setAttribute('aria-label',stageLabel)
   canvas.title='';canvas.style.cursor=''
   resize()
   refresh()
   tool('parts').focus({preventScroll:true})
  }
  const stageLabel=canvas.getAttribute('aria-label')
  main.classList.toggle('noWebGL',!renderer)
  on('parts',inspect)
  on('back',exitParts)
  for(const name of ['explode','color','label','solo'])on(name,()=>{
   inspector[name]=!inspector[name]
   if(name==='explode'&&reduced.matches)inspector.amount=Number(inspector.explode)
   highlight()
  })
  on('reset',()=>{
   yaw=-.43;tilt=.26;zoom=1
   Object.assign(inspector,{amount:0,explode:false,solo:false,color:false,label:true})
   highlight()
  })
  function key(e){
   if(document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey||e.target.matches('select,input'))return
   if(inspector){
    const action={e:'explode',c:'color',l:'label',i:'solo',r:'reset',escape:'back'}[e.key.toLowerCase()]
    if(action){tool(action).click();return}
   }
   if(e.target!==canvas&&!e.target.matches('.seat'))return
   const arrow={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key]
   if(!inspector&&e.target===canvas&&e.key==='Enter'){e.preventDefault();api.edit();return}
   if(arrow){
    e.preventDefault()
    const [x,z]=arrow
    if(inspector){yaw+=x*.16;tilt=clamp(tilt+z*.12,.06,1.48);aim()}
    else moveSeat(e.target.dataset.seat===undefined?selected:+e.target.dataset.seat,x,z)
   }else if(e.key==='+'||e.key==='-'){magnify(e.key==='+'?1.2:.83)}
  }
  function music(now){
   const project=api.project,beat=Sound.position(),playing=api.playing
   const solo=project.tracks.some(t=>t.solo)
   let sounding=''
   players.forEach((p,i)=>{
    const t=project.tracks[i]
    const notes=playing&&available(t)&&(!solo||t.solo)?
     t.notes.filter(n=>n.velocity>0&&n.at<=beat&&beat<n.at+n.duration):[]
    const ps=notes.map(n=>n.pitch)
    const active=ps.length>0
    if(i===selected)sounding=ps.map(n=>Notation.name(n,true)).join(' + ')
    if(active!==p.sounding){
     p.tag.classList.toggle('sounding',active)
     if(players.length<=20||i===selected)redraw=true
    }
    p.border.material.color.set(active?0x78f2d6:i===selected?0xff8855:0xa77b56)
    if((active||p.sounding)&&!reduced.matches&&(players.length<=20||i===selected)){
      const start=active?Math.max(...notes.map(n=>n.at)):beat
      p.model.animate(ps,now/1000,(beat-start)*60/project.bpm,!!t.pizzicato)

     redraw=true
    }
    p.sounding=active
   })
   if(playing){
    const bar=Math.floor(beat/project.meter)+1
    const line=bar>project.bars?'Sesler sönüyor…':bar+'. ölçü · '+(Math.floor(beat%project.meter)+1)+'. vuruş · '+(sounding||'Sus')
    if(hint.textContent!==line)hint.textContent=line
   }else if(wasPlaying)message()
   wasPlaying=playing
  }
  // Keep the unselected seats on a separate canvas for a full orchestra.
  // Their indicators follow the audio clock. Only the selected detailed
  // mechanism needs to be redrawn on each frame at this distance.
  function paint(){
   const many=players.length>20&&!inspector
   backline.hidden=!many
   if(many){
    const focus=players[selected].holder
    if(backdropDirty){
     focus.visible=false
     for(const p of players)if(p.holder!==focus)p.border.material.color.set(0xa77b56)
     renderer.render(scene,camera)
     still.clearRect(0,0,backline.width,backline.height)
     still.drawImage(canvas,0,0)
     focus.visible=true
     backdropDirty=false
    }
    for(const p of players)p.holder.visible=p.holder===focus
   }
   renderer.render(scene,camera)
   if(many)for(const p of players)p.holder.visible=true
  }
  function animate(now){
   if(disposed)return
   frame=requestAnimationFrame(animate)
   if(document.hidden||(!redraw&&now-lastTime<32))return
   const dt=Math.min(.08,(now-lastTime)/1000)
   lastTime=now
   if(inspector){
    const goal=Number(inspector.explode)
    if(inspector.amount!==goal){
     inspector.amount+=clamp(goal-inspector.amount,-dt*2.2,dt*2.2)
     fitPart()
    }
   }else if(api.playing||wasPlaying||redraw)music(now)
   if(redraw){
    if(renderer)paint()
    else scene.updateMatrixWorld()
    if(!api.playing||inspector||finger||tagsDirty)tags()
    tagsDirty=false;redraw=false
   }
  }
  const observer=new ResizeObserver(resize)
  observer.observe(view)
  document.addEventListener('keydown',key)
  resize()
  frame=requestAnimationFrame(animate)
  return {refresh,dispose(){
   disposed=true
   cancelAnimationFrame(frame)
   observer.disconnect()
   document.removeEventListener('keydown',key)
   inspector?.panel.dispose()
   free(inspection);free(items)
   disk.dispose();ring.dispose();wood.dispose()
   floor.material.dispose();floor.geometry.dispose()
   sun.shadow.dispose();env?.dispose();pmrem?.dispose();renderer?.dispose()
   main.classList.remove('inRoom','inspecting','noWebGL')
  }}
 }
 globalThis.StageRoom={create,layout}
})()
