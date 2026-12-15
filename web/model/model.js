/* Eight-note tabletop metallophone. All lengths are in cm.
 * Each part's local +y path is also used by the static physics checks. */
;(function () {
  'use strict'

  // Approximate bulk densities (kg/cm³), solely for the stability estimate.
  const density = { wood: 0.00062, felt: 0.00024, metal: 0.00270 }
  function box(material, size, at, radius) {
    return { material, size, at, radius, mass: size.reduce((m, l) => m * l, density[material]) }
  }
  const notes = ['Do₄', 'Re₄', 'Mi₄', 'Fa₄', 'Sol₄', 'La₄', 'Si₄', 'Do₅']
  const colours = ['#f5744b', '#ffad40', '#ffd561', '#8fd079', '#50bfbd', '#70b1ff', '#c49bea', '#ff8977']
  const pads = []
  const bars = [60,62,64,65,67,69,71,72].map((midi,i) => {
    // For matched prismatic free-free bars f is approximately proportional to 1 / L².
    const length = 24.4 * 2 ** (-(midi-60)/24)
    const x = (i-3.5) * 3.55
    for (const sign of [-1,1]) pads.push(box('felt',[2.5,.75,1.15],[x,3.875,sign*.276*length],.11))
    const name = notes[i]
    const hz = Math.round(440 * 2 ** ((midi-69)/12) * 10) / 10
    return {
      id: 'bar'+i, name, midi, color: colours[i], stage:0, rise:15,
      boxes:[box('metal',[3.1,.3,length],[x,4.4,0],.105)],
      plain: 'Ortaya hafifçe vur. Çubuk eğilip doğrulurken ' + name + ' sesi duyulur.',
      like: 'Masa kenarından sarkan bir cetvel gibi titreşir.',
      without: 'Bu çubuğu çıkarırsan dizideki ' + name + ' eksilir.',
      detail: 'Hedef ses ' + String(hz).replace('.',',') + ' Hz. Hertz, saniyedeki titreşim sayısıdır. Aynı kesitte daha kısa çubuk daha ince ses verir.',
      make:{
        mode:'buy', difficulty:1, qty:1,
        why:'Akort hassas işçilik gerektirir. Şemadaki boy tek başına doğru sesi garanti etmez.',
        source:{names:['Akortlu metalofon çubuğu','Metallophone tone bar'], where:['Okul çalgıları mağazası'],
          spec:'Setle uyumlu, kenarları yuvarlatılmış ' + name + ' çubuğunu seç. Eğitici modelde yaklaşık ' + length.toFixed(1).replace('.',',') + ' cm.',
          search:['Diyatonik metalofon yedek çubuk '+name]},
        joins: name+' çubuğunu soldan '+(i+1)+'. keçe çiftine ortala. Komşularıyla arasında boşluk bırak.',
        connects:['pads'], safety:'Çubuğu eğeleme. Sert darbeler yerine yumuşak başlı bir tokmak kullan.'
      }
    }
  })
  const parts = [
    { id:'base',name:'Taban',stage:3,rise:0,color:'#c68149',
      boxes:[box('wood',[31.6,1.6,16.8],[0,.8,0],.34)],
      plain:'Ahşap taban, iki taşıyıcıyı ve sekiz çubuğu dengede tutar.',
      like:'Bir tepsi gibi bütün parçaları aynı zeminde toplar.',
      without:'Taşıyıcılar yerinden kayar. Çubukların aralığı bozulur.',
      detail:'Bu masa modelinde çubuklar serbestçe oturur. Gerçek okul çalgılarında tutucu pimler ve ses kutuları da bulunabilir.',
      make:{
        mode:'diy',difficulty:2,qty:1,materials:['31,6 × 16,8 × 1,6 cm ahşap tabla'],tools:['Cetvel','İnce zımpara'],
        steps:['Önce akortlu çubukları ölç.','Tablayı ölçülere göre bir atölyede kestir.','Kenarlardaki kıymıkları zımparala.'],
        check:'Masaya koyup köşelere bas. Tabla sallanmamalı.',
        joins:'Tablayı düz bir masaya yerleştir. Uzun kenarı kendine çevir.', connects:['rails'],
        safety:'Kesimi bir yetişkine veya atölyeye bırak. Tozdan korun.'
      }
    },
    { id:'rails',name:'Taşıyıcılar',stage:2,rise:3.8,color:'#647ae8',
      boxes:[-1,1].map(n=>box('wood',[29.1,1.9,3.6],[0,2.55,n*5.8],.125)),
      plain:'İki ahşap çıta çubukları tabandan yukarıda tutar.',
      like:'Bir köprünün iki ayağı gibi arada açık bir alan bırakır.',
      without:'Keçelerin yükseklikleri bozulursa çubuklar yüzeye çarpabilir.',
      detail:'Her çubuğun iki ucunu desteklemek için iki paralel taşıyıcı kullanılır. Orta bölüm serbest titreşir.',
      make:{
        mode:'diy',difficulty:2,qty:2,materials:['29,1 × 3,6 × 1,9 cm iki ahşap çıta','Ahşap tutkalı'],tools:['Cetvel','Kalem'],
        steps:['Çıtaları aynı yükseklikte kestir.','İki ekseni orta çizgiden 5,8 cm uzağa işaretle.','Çıtaları hizalayıp tabana yapıştır.'],
        check:'Doğru yerleşimde her iki sıranın üstü aynı düzlemdedir.',
        joins:'İki çıtayı uzun kenara paralel sabitle. Tutkalın kurumasını bekle.',connects:['base','pads'],
        safety:'Kesimi atölyeye bırak. Yapıştırıcının kullanım talimatına uy.'
      }
    },
    {id:'pads',name:'Keçeler',stage:1,rise:8.7,color:'#6ac4ae',boxes:pads,
      plain:'Yumuşak keçeler, metalin ahşaba çarpmasını ve sesin hemen sönmesini önler.',
      like:'Yastık gibi iki yüzeyin sert temasını azaltır.',
      without:'Metal doğrudan ahşaba değer. Vuruşa bir tıkırtı karışabilir.',
      detail:'Keçe, çubuğun az hareket eden noktasına yakın durur. Düz bir çubukta bu nokta, uçtan toplam boyun yaklaşık %22’si içeridedir.',
      make:{
        mode:'diy',difficulty:1,qty:16,materials:['2,5 × 1,15 × 0,75 cm keçe parçaları','Keçeye uygun yapıştırıcı'],tools:['Cetvel','Makas'],
        steps:['Her çubuk için iki keçe hazırla.','Üreticinin önerdiği destek yerlerini işaretle.','Keçeleri çıtalara yapıştır.'],
        check:'Her çubuk yalnızca kendi iki keçesine yaslanmalı.',
        joins:'Her çubuk için bir ön, bir arka keçe yerleştir. Metali yapıştırma.', connects:['rails', ...bars.map(b=>b.id)],
        safety:'Makas kullanırken yetişkin yardımı al.'
      }
    }, ...bars
  ]
  function pose(part,b,t){
    const p=Math.min(1,Math.max(0,t*2-part.stage*.5))
    return [b.at[0],b.at[1]+part.rise*p*p*(3-2*p),b.at[2]]
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {parts,pose,bars}
  if (typeof window === 'undefined') return
  function makeScene(host,select) {
    const T=window.PdmThree
    const canvas=host.querySelector('canvas')
    const model=new T.Scene(), camera=new T.OrthographicCamera(-20,20,20,-20,.1,220)
    const ray=new T.Raycaster()
    const meshes=[],resources=[]
    let az=.22,tilt=.64,dolly=1,chosen=null,amount=0,colour=false,assembly=false,only=false,labels=true
    let renderer=null,g=null,width=1,height=1,frame=0,dead=false
    function keep(value){resources.push(value); return value}
    const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
    if (gl) {
      renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2))
      renderer.shadowMap.enabled=true
      renderer.shadowMap.type=T.PCFSoftShadowMap
      const studio=new T.RoomEnvironment()
      const pmrem=new T.PMREMGenerator(renderer)
      model.environment=keep(pmrem.fromScene(studio, .035)).texture
      pmrem.dispose()
      studio.dispose()
      model.environmentIntensity=.78
      model.add(new T.HemisphereLight(0xfff3dc,0x9d97a4,.9))
      const light=new T.DirectionalLight(0xfff2db,2.1)
      light.position.set(-11,36,12)
      light.castShadow=true
      light.shadow.mapSize.set(1024,1024)
      Object.assign(light.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:.1,far:90})
      light.shadow.normalBias=.025
      light.shadow.bias=-.0003
      model.add(keep(light))
      const floor=new T.Mesh(keep(new T.PlaneGeometry(130,130)),keep(new T.ShadowMaterial({opacity:.22})))
      floor.receiveShadow=true
      floor.rotation.x=-Math.PI/2
      floor.position.y=-.01
      model.add(floor)
    } else g=canvas.getContext('2d')

    function grain(material) {
      const a=document.createElement('canvas')
      a.width=512;a.height=256
      const brush=a.getContext('2d')
      brush.fillStyle='#fff'
      if(material==='metal'){
        const sheen=brush.createLinearGradient(0,0,50,a.height)
        for(const [fraction,color] of [[0,'#b3bdc5'],[.31,'#fcfeff'],[.64,'#d0dbe3'],[.81,'#fff'],[1,'#baceda']]){
          sheen.addColorStop(fraction,color)
        }
        brush.fillStyle=sheen
      }
      brush.fillRect(0,0,a.width,a.height)
      for(let i=0;i<520;i++){
        const y=i*.5
        brush.lineWidth=.3+.22*Math.cos(i*.31)
        brush.strokeStyle='rgba(65,33,4,'+((material==='wood'?.09:.035)*(1+.7*Math.cos(i*8.24)))+')'
        brush.beginPath()
        brush.moveTo(0,y)
        if(material==='wood') brush.bezierCurveTo(95,y+13*Math.cos(y*.06),270,y-17*Math.sin(y*.039),512,y)
        else brush.lineTo(512,y)
        brush.stroke()
      }
      if(material==='metal'){
        // Narrow engraved lines mark the supporting nodes of the ideal bar.
        for(const y of [a.height*.224,a.height*.776]){
          brush.fillStyle='#202328'
          brush.fillRect(86,y-1,340,1.8)
          brush.fillStyle='#fff'
          brush.fillRect(110,y-2,292,1)
        }
      }
      const map=keep(new T.CanvasTexture(a))
      map.colorSpace=T.SRGBColorSpace
      return map
    }
    const wood=grain('wood'),metal=grain('metal')
    const shade={wood:'#8f502c',felt:'#3f3730',metal:'#c0cfd7'}
    const shapes=new Map()
    parts.forEach((part,index)=>{
      for(const b of part.boxes) {
        const key=b.size.join('/')
        if(!shapes.has(key))shapes.set(key,keep(new T.RoundedBoxGeometry(...b.size,3,b.radius)))
        const kind=b.material
        const skin=keep(new T.MeshStandardMaterial({color:shade[kind],flatShading:true,
          map:kind==='metal'?metal:kind==='wood'?wood:null,roughness:kind==='metal'?.46:.80,
          metalness:kind==='metal'?.77:.02}))
        const mesh=new T.Mesh(shapes.get(key),skin)
        mesh.castShadow=mesh.receiveShadow=true
        const label=part.midi?document.createElement('span'):null
        if(label){label.className='mm-label';label.textContent=part.name;label.setAttribute('aria-hidden','true');host.appendChild(label)}
        mesh.userData={part,b,index,label}
        model.add(mesh)
        meshes.push(mesh)
      }
    })
    const position=new T.Vector3()
    function project([x,y,z]){
      position.set(x,y,z).project(camera)
      return [(position.x+1)*width/2,(1-position.y)*height/2]
    }
    // Software fallback. The same 3D camera, meshes and ray picking work when WebGL2 is unavailable.
    function drawBox(m) {
      const size=m.userData.b.size
      const center=m.position.toArray()
      const corners=Array.from({length:8},(_,i)=>project(center.map((v,k)=>v+((i>>k)&1?1:-1)*size[k]/2)))
      const faces=[
        [Math.sin(az)>0?[1,3,7,5]:[0,4,6,2],.67],
        [Math.cos(az)>0?[4,5,7,6]:[0,2,3,1],.82],
        [[2,6,7,3],1]
      ]
      for(const [indices,light] of faces){
        const fill=m.material.color.clone().multiplyScalar(light)
        const f=g.createLinearGradient(...corners[indices[0]],...corners[indices[2]])
        f.addColorStop(0,fill.clone().multiplyScalar(.83).getStyle())
        f.addColorStop(.65,fill.getStyle())
        f.addColorStop(1,fill.clone().multiplyScalar(.88).getStyle())
        g.fillStyle=f;g.strokeStyle='rgba(44,32,21,.48)'
        g.lineWidth=.7;g.lineJoin='round'
        g.beginPath()
        indices.forEach(i=>g.lineTo(...corners[i]));g.closePath();g.fill();g.stroke()
      }
    }
    function render() {
      if(dead||!width||!height) return
      const aim=2.9+7.5*amount
      const pitch=Math.max(.1,tilt-.23*amount)
      camera.position.set(90*Math.sin(az)*Math.cos(pitch),aim+90*Math.sin(pitch),90*Math.cos(az)*Math.cos(pitch))
      camera.lookAt(0,aim,0)
      camera.updateMatrixWorld()
      const x=Math.abs(Math.sin(az)),z=Math.abs(Math.cos(az))
      const sceneWidth=31.6*z+24.4*x
      const sceneHeight=(31.6*x+24.4*z)*Math.sin(pitch)+(4.6+15*amount)*Math.cos(pitch)
      const ratio=width/height
      const half= Math.max(sceneWidth/ratio,sceneHeight)*.533/dolly
      Object.assign(camera,{left:-half*ratio,right:half*ratio,top:half,bottom:-half})
      camera.updateProjectionMatrix()
      for(const m of meshes){
        const {part,b,index,label}=m.userData
        m.position.set(...pose(part,b,amount))
        m.visible=assembly?index<=chosen:(!only||chosen===index)
        const selected=chosen===index
        const hint=chosen!==null&&!selected&&!assembly&&!only
        const c=m.material.color
        c.set(colour?part.color:selected?'#ff9650':shade[b.material])
        if(hint)c.multiplyScalar(.72)
        m.material.metalness=b.material==='metal'&&!colour?.64:.02
        m.material.emissive.set(selected?'#672608':'#000000')
        if(label) {
          const [a,y]=project([m.position.x,m.position.y+b.size[1]/2,0])
          label.hidden=!(labels&&m.visible&&pitch>.39&&z>.62&&3.55*z*height/(2*half)>18)
          label.style.left=a+'px';label.style.top=y+'px'
          label.classList.toggle('mm-chosen',selected)
        }
      }
      if(renderer)renderer.render(model,camera)
      else{
        model.updateMatrixWorld()
        g.clearRect(0,0,width,height)
        const distance=m=>m.position.x*Math.sin(az)+m.position.z*Math.cos(az)
        meshes.filter(m=>m.visible).sort((a,b)=>a.position.y-b.position.y||distance(a)-distance(b)).forEach(drawBox)
      }
    }
    function resize(){
      width=host.clientWidth;height=host.clientHeight
      if(!width||!height)return
      if(renderer)renderer.setSize(width,height,false)
      else{
        canvas.width=2*width;canvas.height=2*height
        g.setTransform(2,0,0,2,0,0)
      }
      render()
    }
    const observe=new ResizeObserver(resize)
    observe.observe(host)
    function setView(view) {
      chosen=view.chosen;assembly=view.assembly;colour=view.colour;only=view.only;labels=view.labels
      const target=view.split&&!assembly?1:0
      cancelAnimationFrame(frame)
      if(matchMedia('(prefers-reduced-motion: reduce)').matches||target===amount){
        amount=target;render();return
      }
      const start=performance.now(),init=amount
      function advance(now) {
        amount=init+(target-init)*Math.max(0,Math.min(1,(now-start)/670))
        if(target!==amount)frame=requestAnimationFrame(advance)
        render()
      }
      frame=requestAnimationFrame(advance)
    }
    function rotate(dx,dy,zoom=1) {
      az+=dx;tilt=Math.max(.1,Math.min(1.51,tilt+dy))
      dolly=Math.max(.7,Math.min(1.85,dolly*zoom))
      render()
    }
    const points=new Map()
    let start=null,distance
    const span=()=>{const [a,b]=[...points.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
    canvas.onpointerdown=e=>{
      if(e.button!==0)return
      canvas.setPointerCapture(e.pointerId)
      points.set(e.pointerId,{x:e.clientX,y:e.clientY})
      if(points.size===1)start={x:e.clientX,y:e.clientY}
      else {start=null;distance=span()}
    }
    canvas.onpointermove=e=>{
      const p=points.get(e.pointerId)
      if(!p)return
      const x=e.clientX,y=e.clientY
      const dx=x-p.x,dy=y-p.y
      p.x=x;p.y=y
      if(points.size>1){
        const gap=span()
        if(distance>2)rotate(0,0,gap/distance)
        distance=gap
      }else{
        if(start&&Math.hypot(x-start.x,y-start.y)<6)return
        start=null;rotate(-dx*.011,dy*.008)
      }
    }
    canvas.onpointercancel=e=>{start=null;points.delete(e.pointerId)}
    canvas.onpointerup=e=>{
      points.delete(e.pointerId)
      if(!start)return
      start=null
      const rect=canvas.getBoundingClientRect()
      ray.setFromCamera(new T.Vector2((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height),camera)
      const hit=ray.intersectObjects(meshes.filter(m=>m.visible),false)[0]
      if(hit)select(hit.object.userData.index)
    }
    canvas.addEventListener('wheel',e=>{
      if(e.ctrlKey)return
      e.preventDefault()
      rotate(0,0,e.deltaY>0?.93:1.075)
    },{passive:false})
    resize()
    return {
      setView,rotate,
      reset(){az=.22;tilt=.64;dolly=1;render()},
      dispose(){
        dead=true;cancelAnimationFrame(frame);observe.disconnect()
        resources.forEach(resource=>resource.dispose())
        if(renderer){renderer.dispose();renderer.forceContextLoss()}
      }
    }
  }

  function icon(path) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
  }
  const paths={
    back:'m14 5-7 7 7 7', next:'m10 5 7 7-7 7',
    close:'M5 5l14 14M19 5 5 19',reset:'M4 4v6h6M4 10a8 8 0 1 1 1 6',
    split:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    labels:'M3 4h18v13H3zM7 8h10m-10 5h6M8 21h8',
    colour:'M5 16a4 4 0 1 0 8 0V3H5zM13 9l5-5 4 5-10 10M16 15h5v5H9m0-4v.2',
    only:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6M9 9h6v6H9z',
    info:'M12 3a9 9 0 1 0 .01 0M12 11v5m0-9v.12'
  }
  const modes=['Tanı','Malzeme','Yapım','Montaj']
  function pagesFor(p,mode){
    if(!p){
      if(mode===1)return [
        'Bir ahşap taban, iki taşıyıcı çıta ve 16 keçe parçası gerekir.',
        'Do₄ ile Do₅ arasında sekiz akortlu metal çubuk ve bir yumuşak tokmak kullan.',
        'Parça seçicisinden bir bileşen seçerek malzemesini, ölçüsünü ve temin yolunu öğren.'
      ]
      if(mode===2)return [
        'Önce akortlu çubuk setini seç. Buradaki boyutlar örnek tasarıma aittir.',
        'Taşıyıcıların konumunu gerçek çubukların destek noktalarına göre ayarla.',
        'Bu düz masa örneğinde çubuklar sabitlenmez. Enstrümanı eğmeden önce çubukları kaldır.'
      ]
      return [
        'Sesini duymak için bir çubuğa dokun. Modeli döndürmek için sürükle. Ayır düğmesiyle içini incele.',
        'Metalofonda titreşen metal çubuklar ses verir. Ksilofonun çubukları ise ahşaptır.',
        'İki Do’yu sırayla dinle. Kısa çubuğun sesi bir oktav ince. Bir saniyede iki kat titreşim yapar.',
        'Do, Mi ve Sol’u çal. Ardından Sol, Mi ve Do’yu dene. Aynı sesleri farklı sırada duydun.',
        'Burada vibrafon sesini taklit eden bir sentezleyici duyuyorsun. Vibrafon da metal çubuklu bir çalgıdır.',
        'Gerçek bir çubuğun sesini malzemesi, biçimi ve desteği de etkiler.',
        'Klavye ile döndürmek için okları, ayırmak için E’yi, seçili parçayı tek görmek için I’yı kullan.'
      ]
    }
    const m=p.make
    if(mode===0)return [p.plain,p.like,p.without,p.detail]
    if(mode===1)return m.mode==='buy'?[m.source.names.join(' · '),m.source.spec,'Temin · '+m.source.where.join(', '),'Arama · '+m.source.search.join(', ')]:
      ['Malzeme · '+m.materials.join(', '),'Gereçler · '+m.tools.join(', ')]
    if(mode===2)return (m.mode==='buy'?['Hazır al · '+m.why]:m.steps.map((s,i)=>(i+1)+'. '+s).concat(['Kontrol · '+m.check])).concat(['Güvenlik · '+m.safety])
    return [m.joins]
  }

  window.openInstrumentModel=function(container,close,playNote) {
    const shell=document.createElement('div')
    const previous=document.activeElement
    shell.className='metal-model'
    shell.setAttribute('role','dialog')
    shell.setAttribute('aria-modal','true')
    shell.setAttribute('aria-label','Metalofon atölyesi')
    function action(id,title,label=''){
      return '<button type="button" data-mm="'+id+'" aria-label="'+title+'" title="'+title+'">'+icon(paths[id])+label+'</button>'
    }
    shell.innerHTML=
      '<div class="mm-head"><strong>Metalofon</strong><span>3B atölye</span>'+action('close','Kapat','Kapat')+'</div>'+
      '<div class="mm-stage">'+
        '<div class="mm-tools">'+action('split','Ayır','Ayır')+action('labels','Etiketler')+action('colour','Renk kodu')+action('only','Seçili parçayı tek göster')+action('reset','Başa dön')+'</div>'+
        '<div class="mm-canvas"><canvas aria-label="Sekiz çubuklu metalofon. Seçim için alttaki nota düğmelerini veya parça listesini de kullanabilirsin." tabindex="0"></canvas></div>'+
        '<div class="mm-keys" role="group" aria-label="Nota çal">'+bars.map((p,i)=>'<button type="button" data-key="'+i+'" aria-label="'+p.name+' çal">'+p.name+'</button>').join('')+'</div>'+
      '</div>'+
      '<div class="mm-guide">'+
        '<div class="mm-modes">'+modes.map((s,i)=>'<button type="button" data-tab="'+i+'">'+s+'</button>').join('')+'</div>'+
        '<select aria-label="Parçayı seç"><option value="-1">Çalgıyı tanı</option>'+parts.map((p,i)=>'<option value="'+i+'">'+(p.midi?p.name+' çubuğu':p.name)+'</option>').join('')+'</select>'+
        '<div class="mm-copy"><div aria-live="polite"></div></div>'+
        '<div class="mm-pager">'+action('back','Önceki')+'<span></span>'+action('next','Sonraki')+'</div>'+
      '</div>'
    container.appendChild(shell)
    const get=sel=>shell.querySelector(sel)
    const all=sel=>Array.from(shell.querySelectorAll(sel))
    const button=id=>get('[data-mm="'+id+'"]')
    const select=get('select')
    const text=get('.mm-copy div')
    const copy=get('.mm-copy')
    const keyButtons=all('[data-key]'),modeButtons=all('[data-tab]')
    let mode=0,page=0,dead=false,pages=[]
    const view={chosen:null,split:false,only:false,colour:false,labels:true,assembly:false}
    let engine
    try { engine=makeScene(get('.mm-canvas'),pick) }
    catch(error){shell.remove();throw error}
    function paginate(){
      // Preserve every word even when accessibility settings enlarge the type.
      const max=copy.clientHeight
      const content=pagesFor(parts[view.chosen],mode)
      pages=[]
      const probe=text.cloneNode(false)
      probe.removeAttribute('aria-live')
      probe.className='mm-measure'
      copy.appendChild(probe)
      for(const paragraph of content) {
        let line=''
        for(const word of paragraph.split(' ')){
          const joined=line?line+' '+word:word
          probe.textContent=joined
          if(line&&probe.offsetHeight>max){pages.push(line);line=word}
          else line=joined
        }
        if(line)pages.push(line)
      }
      probe.remove()
      page=Math.min(page,pages.length-1)
      text.textContent=pages[page]
      const assembly=view.assembly
      get('.mm-pager span').textContent=assembly?
        [view.chosen+1+' / '+parts.length,pages.length>1?(page+1)+' / '+pages.length:''].filter(Boolean).join(' · '):
        (page+1)+' / '+pages.length
      button('back').disabled=page===0&&(!assembly||view.chosen===0)
      button('next').disabled=page===pages.length-1&&(!assembly||view.chosen===parts.length-1)
    }
    const watch=new ResizeObserver(paginate)
    watch.observe(copy)
    document.fonts?.ready.then(()=>{if(!dead)paginate()})
    function update(){
      select.value=String(view.chosen??-1)
      select.options[0].disabled=view.assembly
      button('only').disabled=view.assembly||view.chosen===null
      button('split').disabled=view.assembly
      for(const id of ['only','split','colour','labels'])button(id).setAttribute('aria-pressed',String(view[id]))
      const title=view.split?'Birleştir':'Ayır'
      button('split').innerHTML=icon(paths.split)+title
      button('split').setAttribute('aria-label',title)
      button('split').title=title
      keyButtons.forEach((k,i)=>k.setAttribute('aria-pressed',String(view.chosen===i+3)))
      modeButtons.forEach((m,i)=>m.setAttribute('aria-pressed',String(i===mode)))
      paginate()
      engine.setView(view)
    }
    function pick(i){
      view.chosen=i===-1?null:i
      if(view.chosen===null)view.only=false
      if(view.assembly&&view.chosen===null)view.chosen=0
      if(i>=0&&i<3&&!view.assembly&&!view.only)view.split=true
      page=0
      update()
      if(parts[i]?.midi)playNote(parts[i].midi)
    }
    function done(){
      if(dead)return
      dead=true
      watch.disconnect()
      engine.dispose()
      shell.remove()
      if(previous?.isConnected)previous.focus({preventScroll:true})
    }
    function move(delta){
      if(page+delta>=0&&page+delta<pages.length)page+=delta
      else if(view.assembly){
        view.chosen=Math.max(0,Math.min(parts.length-1,view.chosen+delta))
        page=delta>0?0:Infinity
      }
      update()
    }
    modeButtons.forEach((m,i)=>m.onclick=()=>{
      mode=i;view.assembly=i===3;page=0
      if(view.assembly){view.only=false;view.split=false;view.chosen=0}
      update()
    })
    keyButtons.forEach((k,i)=>k.onclick=()=>pick(i+3))
    select.onchange=()=>pick(+select.value)
    button('close').onclick=()=>{try{close()}finally{done()}}
    button('back').onclick=()=>move(-1)
    button('next').onclick=()=>move(1)
    button('reset').onclick=()=>{
      Object.assign(view,{chosen:null,split:false,only:false,colour:false,labels:true,assembly:false})
      mode=0;page=0;engine.reset();update()
    }
    for(const id of ['only','split','colour','labels'])button(id).onclick=()=>{
      view[id]=!view[id]
      if(id==='split')view.only=false
      update()
    }
    shell.onkeydown=e=>{
      if(e.ctrlKey||e.metaKey||e.altKey)return
      if(e.key==='Tab'){
        const items=all('button:not(:disabled),canvas,select')
        const edge=e.shiftKey?0:items.length-1
        if(e.target===items[edge]){e.preventDefault();items[e.shiftKey?items.length-1:0].focus()}
        return
      }
      if(e.target===select)return
      const commands={e:'split',c:'colour',l:'labels',i:'only',r:'reset',escape:'close'}
      const key=e.key.toLowerCase()
      if(commands[key])button(commands[key]).click()
      else if(key.startsWith('arrow'))engine.rotate(
        key==='arrowleft'?-.15:key==='arrowright'?.15:0,
        key==='arrowup'?.1:key==='arrowdown'?-.1:0
      )
      else if(key==='+'||key==='-')engine.rotate(0,0,key==='+'?1.1:1/1.1)
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    update()
    button('close').focus({preventScroll:true})
    return done
  }
})()
