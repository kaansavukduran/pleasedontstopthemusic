// Concert pitch. Dimensions and disassembly offsets are in centimetres.
(() => {
  'use strict'
  const templates = new WeakMap()
  const supported = ['flute','clarinet','oboe','bassoon','sax','trumpet','horn','trombone','recorder','tuba']

  // Keep moving joints separate. Bake the fixed fittings of each part into
  // indexed meshes so a row of identical instruments can share their geometry.
  function batch(T, node) {
    const byMaterial = new Map()
    for (const m of [...node.children]) {
      if (!m.isMesh) { batch(T, m); continue }
      if (!byMaterial.has(m.material)) byMaterial.set(m.material, [])
      byMaterial.get(m.material).push(m)
    }
    for (const [mat, meshes] of byMaterial) {
      if (meshes.length < 2) continue
      const positions = [], normals = [], indices = []
      for (const m of meshes) {
        m.updateMatrix()
        const g = m.geometry.clone().applyMatrix4(m.matrix)
        const base = positions.length / 3
        for (const v of g.attributes.position.array) positions.push(v)
        for (const v of g.attributes.normal.array) normals.push(v)
        if (g.index) for (const i of g.index.array) indices.push(i + base)
        else for (let i=0; i<g.attributes.position.count; i++) indices.push(i + base)
        node.remove(m)
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(positions,3))
      g.setAttribute('normal', new T.Float32BufferAttribute(normals,3))
      g.setIndex(indices)
      node.add(new T.Mesh(g,mat))
    }
  }

  function build(T,id) {
    const root = new T.Group(), parts = []
    const v = a => new T.Vector3(...a)
    const X=[1,0,0], Y=[0,1,0], Z=[0,0,1]
    const mat = (color,metalness=.54,roughness=.26) => new T.MeshStandardMaterial({color,metalness,roughness})
    const brass=mat(0xf2ae40), gold=mat(0xffdc7e), bronze=mat(0xaf5b1a,.46,.35)
    const chrome=mat(0xd9e6f3,.58,.2), steel=mat(0x768598,.48,.31)
    const ebony=mat(0x26212a,.08,.29), wood=mat(0x92351f,.08,.25), black=mat(0x100e13,.02,.55)
    const cane=mat(0xf0ba70,.02,.5), ivory=mat(0xfff3cd,.07,.26), thread=mat(0xb32a32,.04,.5)
    const standMetal=mat(0x363b48,.32,.38)
    function group(parent,at=[0,0,0],axis) {
      const g=new T.Group()
      parent.add(g)
      g.position.set(...at)
      if (axis) g.quaternion.setFromUnitVectors(v(Y),v(axis).normalize())
      return g
    }
    function part(id,name,plain,explode) {
      const outer=group(root)
      outer.name=id
      parts.push({id,name,plain,explode})
      return group(outer)
    }
    function mesh(g,geo,m,p,axis,from=Y) {
      const obj=new T.Mesh(geo,m)
      g.add(obj)
      if (p) obj.position.set(...p)
      if (axis) obj.quaternion.setFromUnitVectors(v(from),v(axis).normalize())
      return obj
    }
    function rod(g,a,b,r,m,end=r) {
      const d=v(b).sub(v(a))
      return mesh(g,new T.CylinderGeometry(end,r,d.length(),r<.4?8:16),m,v(a).lerp(v(b),.5).toArray(),d.toArray())
    }
    function pole(g,x,y,h,r,m,z=0,end=r) {
      return rod(g,[x,y,z],[x,h,z],r,m,end)
    }
    function bead(g,p,r,m,sy=r,sz=r) {
      const ball=mesh(g,new T.SphereGeometry(1,12,8),m,p)
      ball.scale.set(r,sy,sz)
      return ball
    }
    function ring(g,p,r,t,m,axis=Y) {
      mesh(g,new T.TorusGeometry(r,t,6,r>5?40:24),m,p,axis,Z)
    }
    function curve(g,points,r,m) {
      const path=new T.CatmullRomCurve3(points.map(v))
      mesh(g,new T.TubeGeometry(path,Math.max(16,points.length*4),r,10,false),m)
    }
    function turned(g,p,axis,profile,m) {
      const shape=profile.map(([h,r])=>new T.Vector2(r,h))
      mesh(g,new T.LatheGeometry(shape,profile.length>10?40:28),m,p,axis)
    }
    // The bell has an outer flare, rolled rim, inner wall and dark throat.
    function flare(g,base,axis,len,neck,radius,m,edge,inner) {
      const b=group(g,base,axis)
      const profile=[0,.2,.38,.54,.66,.76,.84,.9,.94,.97,.99,1]
        .map(t=>[len*t,neck+(radius-neck)*(.11*t+.89*t**4)])
      turned(b,[0,0,0],Y,profile,m)
      const wall=Math.min(.16*neck,.04*radius)
      turned(b,[0,0,0],Y,profile.map(([y,r])=>[y,r-wall]).reverse(),inner)
      ring(b,[0,len,0],radius-wall*.45,wall*.79,edge)
      ring(b,[0,.18,0],neck,.09,edge)
      pole(b,0,0,.04,neck-wall,black)
    }
    const stand=part('stand','Sehpa','Geniş taban çalgıyı dengede tutar. Yumuşak destekler yüzeyini korur.',[0,0,0])
    function foot(x,r,z=0) {
      const h=r*.14
      pole(stand,x,0,h,r,standMetal,z,r*.93)
      pole(stand,x,h,h*1.5,r*.92,ebony,z,r*.77)
      ring(stand,[x,h,z],r*.91,r*.025,steel)
      return h*1.5
    }
    function rest(x,at,r,z=0) {
      const y=foot(x,r,z)
      pole(stand,x,y,at-.48,r*.115,standMetal,z)
      pole(stand,x,y,y+.48,r*.17,steel,z)
      pole(stand,x,at-.48,at,r*.19,black,z)
    }
    function doubleReed(g,p,dir,s=1) {
      const a=group(g,p,dir)
      a.scale.setScalar(s)
      pole(a,0,0,1.9,.42,chrome)
      pole(a,0,1.9,3.1,.42,thread)
      for (let i=0;i<4;i++) ring(a,[0,2+i*.3,0],.42,.045,brass)
      for (const sign of [-1,1]) {
        const blade=group(a,[0,3,sign*.23])
        blade.rotation.x=-sign*.082
        pole(blade,0,0,2.3,.35,cane,0,.49).scale.z=.21
      }
    }
    function singleReed(g,p,dir) {
      const a=group(g,p,dir)
      pole(a,0,0,2.9,1.25,ebony,0,1.17)
      pole(a,0,2.9,7.2,1.17,ebony,0,.64).scale.z=.95
      const reed=mesh(a,new T.BoxGeometry(1.02,5.9,.13),cane,[0,4.05,.91])
      reed.rotation.x=-.116
      for(const y of [1.85,2.95]){
        ring(a,[0,y,0],1.24,.13,brass)
        rod(a,[.95,y,.9],[1.6,y,.9],.11,gold)
        bead(a,[1.59,y,.9],.23,gold,.17,.17)
      }
    }
    function cup(g,p,dir,s=1) {
      const a=group(g,p,dir)
      a.scale.setScalar(s)
      turned(a,[0,0,0],Y,[[0,.54],[2.1,.64],[2.2,.82],[2.6,.82],[3.1,.73],[4.7,1.29],[5,1.3],[5.15,1.16],[5,.96],[3.4,.47],[0,.4]],chrome)
      ring(a,[0,5,0],1.2,.15,chrome)
      ring(a,[0,2.38,0],.8,.075,brass)
    }

    // Pivot each cover around a shared rail. The visible key combinations
    // illustrate closing holes and are not a fingering chart for every register.
    function keyBank(g,start,end,r0,r1,n,s,material,offset=0) {
      const r=y=>r0+(y-start)*(r1-r0)/(end-start)
      const railX=.98*Math.max(r0,r1),railZ=.72*r1+.38*s
      rod(g,[railX,start,railZ],[railX,end,railZ],.12*s,material)
      for(let i=0;i<=3;i++){
        const y=start+(end-start)*i/3
        rod(g,[r(y)*.75,y,r(y)*.53],[railX,y,railZ],.17*s,material)
        bead(g,[railX,y,railZ],.22*s,material)
      }
      const step=(end-start)/n
      for(let i=0;i<n;i++){
        const y=start+step*(i+.5),z=r(y)
        rod(g,[0,y,z-.18*s],[0,y,z+.1*s],.67*s,material)
        rod(g,[0,y,z+.1*s],[0,y,z+.115*s],.53*s,black)
        const a=group(g,[railX,y,railZ])
        a.userData.key=[i+offset,n+offset,Math.asin(.25*s/railX)]
        const dz=z+.55*s-railZ
        rod(a,[0,0,0],[-railX,0,dz],.13*s,material)
        rod(a,[-railX,0,dz-.16*s],[-railX,0,dz+.09*s],.68*s,material)
        ring(a,[-railX,0,dz+.12*s],.54*s,.075*s,material,Z)
        if(id==='clarinet'||id==='flute') {
          rod(a,[-railX,0,dz+.09*s],[-railX,0,dz+.13*s],.29*s,id==='flute'?steel:black)
        } else if(id==='sax') {
          bead(a,[-railX,0,dz+.13*s],.47*s,ivory,.47*s,.11*s)
        }
        if(i%2===0) {
          const x=-.83*z
          rod(g,[x,y,z*.46],[x-.38*s,y+.42*s,z*.56],.115*s,material)
          bead(g,[x-.38*s,y+.42*s,z*.56],.28*s,material,.56*s,.16*s)
        }
      }
    }
    if(id==='clarinet'||id==='oboe'){
      const ob=id==='oboe',R=ob?1.57:1.52
      const low=part('lower','Alt gövde','Sağ elin yönettiği delikleri taşır. Daha alttaki deliklere kadar uzanan hava daha pes sesler verir.',[0,0,0])
      const bell=part('bell','Kalak','Altta genişleyen uç, özellikle kalın notaların nasıl yayıldığını etkiler.',[-13,0,4])
      const top=part('upper','Üst gövde','Sol el bu bölümdeki deliklerin çoğunu açıp kapatır.',[0,5,0])
      const keys=part('keys','Tuş takımı','Küçük kollar parmağının yetişmediği deliklere de ulaşır. Kapaklar delikleri kapatır.',[6,1,8])
      const bellR=ob?2.58:4.21, h=foot(0,8.2)
      pole(stand,0,h,3,2,black,0,bellR)
      flare(bell,[0,12,0],[0,-1,0],9-bellR*.04*.79,R,bellR,ebony,ob?ebony:chrome,black)
      pole(low,0,12,35,R,ebony,0,1.45)
      pole(top,0,35,ob?60:56,1.45,ebony,0,ob?1:1.52)
      for(const y of [12.2,13,34.6])ring(low,[0,y,0],y<20?R:1.45,.13,chrome)
      ring(top,[0,35.4,0],1.46,.11,chrome)
      if(ob) {
        const reed=part('reed','Çift kamış','Karşı karşıya duran iki ince kamış yaprağı nefesle titreşir ve sesi başlatır.',[0,11,0])
        pole(top,0,56,60,1.13,ebony,0,.68)
        ring(top,[0,59.6,0],.77,.09,chrome)
        doubleReed(reed,[0,60,0],Y)
      } else {
        const barrel=part('barrel','Baril','Bek ile üst gövde arasındaki kısa parçadır. Bağlantı derinliği değişince akort da biraz değişir.',[0,10,0])
        const mouth=part('mouth','Bek ve kamış','Bek ağızlıktır. Bilezikle tutulan ince kamış üflediğinde titreşir.',[0,15,0])
        turned(barrel,[0,56,0],Y,[[0,1.52],[1,1.64],[3,1.73],[5,1.61],[6.4,1.4]],ebony)
        for(const y of [.24,6.16])ring(barrel,[0,56+y,0],y<1?1.56:1.44,.14,chrome)
        singleReed(mouth,[0,62.4,0],Y)
      }
      keyBank(keys,14,33,R,1.45,ob?7:5,.96,chrome)
      keyBank(keys,36,54,1.45,ob?1.1:1.5,ob?7:5,.88,chrome,ob?7:5)
      // Parallel levers for the little fingers, just below the main keywork.
      for(let i=0;i<(ob?2:3);i++){
        const x=-1.78-i*.38, y=14+i*1.12
        rod(keys,[-1.14,y,.76],[x,y,.92],.12,chrome)
        rod(keys,[x,y,.92],[x,y+4,.92],.1,chrome)
        bead(keys,[x,y+4,.92],.24,chrome,.8,.22)
      }
      rod(low,[0,31,-1.25],[0,31,-2.2],.33,chrome)
      bead(low,[0,31,-2.1],.92,chrome,.17,.52)
    }

    if(id==='recorder'){
      const lower=part('recFoot','Ayak eklemi','En alttaki delikleri sağ elinin küçük parmağıyla ört. Bu parça kalın Do ve Do diyez seslerini ayırmana yardımcı olur.',[-5,0,0])
      const body=part('recBody','Delikli gövde','Ön yüzde parmakların, arkada sol başparmağın için delikler var. Açık renkli noktalar kapatılan delikleri örnekler.',[0,2,0])
      const head=part('recHead','Başlık ve ağızlık','Başlık havayı ince bir kanaldan pencerenin keskin kenarına yöneltir. Karşı kenarda hava akımı salınır.',[0,7,0])
      const block=part('recBlock','Blok','Ağızlığın içindeki blok hava kanalının tabanını oluşturur. Blok flütün adı bu parçadan gelir.',[5,7,0])
      const h=foot(0,4.4)
      pole(stand,0,h,1.6,1.7,black)
      turned(lower,[0,1.6,0],Y,[[0,1.7],[.4,1.73],[.75,1.58],[1.7,1.17],[4.6,1.13],[5,1.26],[5.4,1.26]],wood)
      for(const y of [2,6.64])ring(lower,[0,y,0],y<3?1.74:1.25,.087,ivory)
      pole(body,0,7,23,1.12,wood,0,1.31)
      pole(body,0,22.2,23,1.43,ivory)
      ring(body,[0,22.08,0],1.31,.075,brass)
      turned(head,[0,23,0],Y,[[0,1.43],[.53,1.43],[.89,1.29],[1.34,1.57],[2.2,1.54],[6.9,1.4],[7.6,1.2],[8.6,1],[10.2,.86]],wood)
      ring(head,[0,24.6,0],1.56,.087,ivory)
      mesh(head,new T.BoxGeometry(1.22,1.44,.14),black,[0,28.96,1.49])
      mesh(head,new T.BoxGeometry(1.2,1.35,.12),cane,[0,27.97,1.55]).rotation.x=.19
      // The beak is flattened. The visible thin slot sits above the block.
      const beak=group(head,[0,33.2,0])
      pole(beak,0,0,1.3,.86,wood,0,.72).scale.z=.51
      pole(block,0,32.84,34.55,.68,cane,-.13,.63).scale.z=.33
      mesh(head,new T.BoxGeometry(.96,.09,.1),black,[0,34.54,.16])
      function hole(parent,index,x,y,z,r){
        const direction=Math.sign(z)
        rod(parent,[x,y,z-.16*direction],[x,y,z+.025*direction],r,black)
        const contact=group(parent,[x,y,z+.05*direction])
        contact.userData.hole=index
        bead(contact,[0,0,0],r*1.31,ivory,r*1.31,.11)
      }
      hole(body,0,0,18.95,-1.27,.32)
      for(const [i,y] of [19.92,18.02,16.14,13.06,11.12].entries()){
        hole(body,i+1,0,y,1.12+.19*(y-7)/16,.29)
      }
      for(const side of [-1,1]){
        hole(body,side<0?6:7,side*.245,8.92,1.126,.17)
        hole(lower,side<0?8:9,.16+side*.23,5.24,1.132,.155)
      }
    }

    if(id==='flute'){
      // Horizontal head joint on the left. The keys face up and toward the audience.
      function horizontal(p) {
        const g=group(p,[0,12,0],X)
        g.rotateY(-.52)
        return g
      }
      const body=horizontal(part('body','Gövde','İçi boş borudaki hava titreşir. Açılan deliklerin yeri, titreşen hava yolunun uzunluğunu belirler.',[0,0,0]))
      const head=horizontal(part('head','Başlık','Flütü yan tutup başlık üzerindeki deliğin kenarına doğru üflersin.',[-8,0,0]))
      const lip=horizontal(part('lip','Dudak plakası','Alt dudağın buraya dayanır. Üflediğin hava ortadaki açıklığın kenarına yönelir.',[-8,9,4]))
      const end=horizontal(part('foot','Ayak eklemi','Gövdenin ucuna eklenen bu bölümdeki tuşlar en kalın notalara ulaşmayı sağlar.',[8,0,0]))
      const keys=horizontal(part('keys','Tuş takımı','Bir tuşa basınca kol döner, bir veya birkaç kapak hareket eder.',[0,11,8]))
      for(const x of [-12,17]) rest(x,10.98,4.9)
      pole(body,0,-13.5,22,1.01,chrome)
      pole(head,0,-33,-13.5,1,chrome)
      pole(head,0,-33.8,-33,1.15,steel)
      for(const x of [-33.72,-33.11,-15,-14.2])ring(head,[0,x,0],1.07,.11,chrome)
      pole(end,0,22,32.4,1.03,chrome)
      for(const x of [22.4,23,32.3])ring(end,[0,x,0],1.06,.1,chrome)
      pole(end,0,32.41,32.43,.89,black)
      bead(lip,[0,-28.5,.98],1.27,chrome,1.96,.39)
      bead(lip,[0,-28.5,1.34],.46,black,.66,.1)
      keyBank(keys,-10,21,1,1,10,1.03,chrome)
      keyBank(end,23.5,31,1,1,3,.98,chrome,10)
    }

    if(id==='bassoon'){
      const boot=part('boot','Çizme','İki ahşap boruyu altta birleştirir. İçerideki hava yolu burada U dönüşü yapar.',[0,0,0])
      const bass=part('bass','Bas gövde','Çizmeden dönen hava, uzun borudan yukarıya, kalağa doğru ilerler.',[0,11,0])
      const wing=part('wing','Kanat','Es borusundan gelen titreşim daha dar olan bu bölümden çizmenin içine ulaşır.',[-9,10,0])
      const bell=part('bell','Kalak','Fagotun genişleyen ucu yukarı bakar. Açık renkli halka kenarı korur.',[0,23,0])
      const neck=part('bocal','Es borusu','Kavisli ince metal boru kamışı ahşap gövdeye bağlar. Es borusuna bocal da denir.',[-16,18,0])
      const reed=part('reed','Çift kamış','İki kamış yaprağı birbirine yaklaşıp uzaklaşarak havayı titreştirir.',[-26,18,0])
      const keys=part('keys','Tuş takımı','Uzun metal kollar parmakların uzak delikleri de yönetmesini sağlar.',[9,9,13])
      const h=foot(0,14)
      pole(stand,0,h,4,6,black)
      for(const [a,b,r,m] of [[4,7,6.25,chrome],[7,41,6.1,wood],[41,43,6.24,chrome]])pole(boot,0,a,b,r,m).scale.z=.58
      pole(bass,2.6,43,105,3.17,wood,0,2.91)
      pole(wing,-3.36,43,91,2.58,wood,0,1.62)
      for(const y of [43.5,104])ring(bass,[2.6,y,0],y<60?3.22:3,.21,chrome)
      ring(wing,[-3.36,90.35,0],1.7,.21,chrome)
      flare(bell,[2.6,105,0],Y,29,2.93,4.25,wood,ivory,ebony)
      turned(bell,[2.6,132.9,0],Y,[[0,4.13],[1.1,4.28],[1.1,4.06],[0,3.91]],ivory)
      curve(neck,[[-3.36,91,0],[-3.5,96,0],[-8,100,1],[-16,98,2],[-23,93,3],[-29,92,3]],.52,chrome)
      doubleReed(reed,[-29,92,3],[-1,0,0],1.27)
      keyBank(keys,10,39,3.54,3.54,5,1.68,chrome)
      keyBank(group(keys,[-3.36,0,0]),46,87,2.52,1.7,6,1.32,chrome,5)
      for(const y of [46,54,76,83])rod(keys,[4.6,y,2],[6.44,y,2.5],.32,chrome)
      pole(keys,6.44,46,83,.2,chrome,2.5)
    }

    if(id==='sax'){
      const body=part('body','Gövde','Aşağıya doğru genişleyen metal borunun içindeki hava titreşir.',[0,0,0])
      const bow=part('bow','Alt dirsek','U biçimli dirsek, gövdeden aşağı inen hava yolunu yeniden yukarı çevirir.',[14,-3,14])
      const bell=part('bell','Kalak','Dirsekten sonra genişleyen kalak sesi dışarı yayar. Ses açık deliklerden de çıkar.',[10,6,5])
      const neck=part('neck','Boyun','Kıvrımlı boyun, ağızlıktan gelen titreşimi gövdeye iletir.',[0,8,0])
      const mouth=part('mouth','Bek ve kamış','Bekin üzerindeki tek kamış nefesle titreşir. Bilezik kamışı yerinde tutar.',[-11,8,0])
      const keys=part('keys','Tuş takımı','Açık renkli düğmelerin altındaki kollar gövdedeki kapakları hareket ettirir.',[-5,0,8])
      pole(body,0,16,57,3.12,brass,0,1.35)
      for(const y of [17,53,55,56.7])ring(body,[0,y,0],3.14-(y-16)*.043,.19,gold)
      curve(neck,[[0,57,0],[-.2,59.8,0],[-2,62,0],[-6,63.3,0],[-11,63.3,0]],1.14,brass)
      curve(neck,[[1,55.9,0],[1.2,60.1,0],[-2,63.6,0],[-6,64.8,0],[-7,64.4,0]],.16,gold)
      rod(neck,[-11,63.3,0],[-12,63.3,0],1,cane)
      singleReed(mouth,[-12,63.3,0],[-1,0,0])
      curve(bow,[[0,16,0],[.5,12,0],[3,9.2,0],[6,8.5,0],[9.5,9.2,0],[12,12.2,0],[12,16,0]],3.12,brass)
      curve(bow,[[.2,15,-3],[3,9.2,-3.1],[6,8.4,-3.12],[10,9.7,-3.1],[12,15,-3]],.22,gold)
      pole(bell,12,16,21,3.12,brass,0,3.37)
      ring(bell,[12,16.5,0],3.12,.23,gold)
      rod(bell,[12,21,0],[12.48,24,1.12],3.37,brass,3.54)
      flare(bell,[12.48,24,1.12],[.16,1,.37],11.2,3.54,6.5,brass,gold,bronze)
      rod(bell,[2.8,19,0],[9,19,0],.36,gold)
      ring(bell,[6,19,0],1.3,.26,gold,Z)
      keyBank(keys,19,51,3,1.61,9,1.4,gold)
      for(const y of [17.75,20.4,23.05]) {
        rod(bell,[12,y,2.6],[12,y,3.8],1.06,bronze)
        bead(bell,[12,y,3.83],1.23,gold,1.19,.4)
      }
      curve(bell,[[10,16.8,2.45],[10,18,4.65],[10,23,5.05],[10,24.4,3.15]],.19,gold)
      const h=foot(4,11)
      pole(stand,4,h,18,.72,standMetal,-5.7)
      rod(stand,[4,17,-5.7],[0,17,-3.15],.63,black)
      rod(stand,[4,5,-5.7],[6,5,1],.55,black)
    }

    if(id==='trumpet'){
      const valves=part('valves','Piston gövdeleri','Üç silindir, içlerinde hareket eden pistonları aynı hizada tutar.',[0,0,0])
      const pistons=part('pistons','Pistonlar','Parmağınla düğmeye bastığında piston iner ve havayı ek bir boruya yönlendirir.',[0,30,0])
      const mouth=part('mouth','Ağızlık','Dudaklar geniş kenara dayanır. Dudakların titreşimi dar uçtan boruya geçer.',[-11,0,0])
      const pipe=part('pipe','Üfleme borusu','Ağızlıktan gelen titreşim ilk olarak bu ince boruya ulaşır.',[-5,4,5])
      const tuning=part('tuning','Akort sürgüsü','Bu U biçimli kıvrımı biraz dışarı çekmek hava yolunu uzatır ve sesi hafifçe pesleştirir.',[8,0,3])
      const slides=part('slides','Ek borular','Her pistonun ayrı bir borusu vardır. Üçüncü pistonun borusu en uzunudur.',[-11,0,15])
      const bell=part('bell','Kalak','Boru yavaşça genişler ve ses bu geniş uçtan dışarı yayılır.',[4,4,-8])
      rest(0,7,9)
      for(let i=0;i<3;i++){
        const x=(i-1)*2.5
        pole(valves,x,7,18.6,1.04,brass)
        for(const y of [7.2,8,17.65,18.45])ring(valves,[x,y,0],1.07,.135,chrome)
        const stem=group(pistons,[x,18.6,0])
        stem.userData.piston=i
        pole(stem,0,-10,0,.83,chrome)
        for(const y of [-8.5,-6,-3.7]) rod(stem,[0,y,.63],[0,y,.84],.38,black)
        pole(stem,0,0,2.38,.43,chrome)
        pole(stem,0,2.38,2.9,1.01,gold)
        pole(stem,0,2.9,3,.8,ivory)
      }
      rod(valves,[-2.5,14,0],[2.5,14,0],.61,brass)
      cup(mouth,[-18,17,2.1],[-1,0,0])
      rod(pipe,[-18,17,2.1],[12,17,2.1],.69,brass)
      rod(pipe,[-18,17,2.1],[-15,17,2.1],.88,chrome)
      rod(pipe,[7,17,2.1],[12,17,2.1],.77,gold)
      for(const x of [-2.5,2.5])rod(pipe,[x,17,1],[x,17,1.58],.35,brass)
      curve(pipe,[[-7,17.6,2.1],[-7.3,19.6,2.1],[-8.8,19.9,2.1],[-9.5,19.4,2.1]],.24,gold)
      curve(tuning,[[12,17,2.1],[14.5,16,2],[15.6,13.4,1.5],[14.1,10.8,.5],[12,10,0]],.68,brass)
      rod(tuning,[12,10,0],[3.53,10,0],.71,brass)
      for (const x of [6.5,11.8])ring(tuning,[x,10,0],.73,.12,chrome,X)
      rod(tuning,[10,10.6,.1],[10,16.5,2],.23,gold)
      curve(slides,[[2.5,15,1],[6,14.9,3],[10.6,14.8,3],[11.9,13.5,3],[10.6,12.2,3],[6,12.2,3],[2.5,12,1]],.59,brass)
      curve(slides,[[-2.5,12.6,1],[-6,13,2],[-8.4,12.5,2],[-8.7,10.8,2],[-7,9.9,2],[-2.5,10,1]],.6,brass)
      curve(slides,[[0,14.8,1],[0,14,3],[0,12,3],[0,11.7,1]],.6,brass)
      ring(slides,[7.5,16.7,3.72],1.36,.22,gold,Z)
      rod(slides,[7.5,15,3],[7.5,15.4,3.72],.25,brass)
      curve(bell,[[-3.52,14.6,0],[-7,13,-2],[-15,13,-2.35],[-18.2,14.7,-2.35],[-19,17.7,-2.35],[-17.7,20.4,-2.35],[-15,21.5,-2.35]],.75,brass)
      rod(bell,[-15,21.5,-2.35],[3,21.5,-2.35],.75,brass,1.06)
      flare(bell,[3,21.5,-2.35],X,23.5,1.06,6.4,brass,gold,bronze)
      for(const x of [-12,5])rod(bell,[x,20.84,-2.35],[x,17.5,2.1],.24,gold)
    }

    if(id==='horn'){
      const coils=part('coils','Ana boru','Uzun hava yolu birkaç kez kıvrılır. Korno bu sayede kucağa sığar.',[0,0,0])
      const mouth=part('mouth','Ağızlık','Dar ve derin ağızlığa dayanan dudakların titreşimi sesi başlatır.',[-8,5,0])
      const valves=part('valves','Döner valfler','Kol hareket edince içteki parça döner ve havayı başka bir boruya geçirir.',[0,0,7])
      const levers=part('levers','Valf kolları','Sol elin parmakları bu kollara basarak içerideki valfleri döndürür.',[0,22,10])
      const slides=part('slides','Ek borular','Hava bu kıvrımlara da girdiğinde yol uzar ve daha kalın bir ses elde edilebilir.',[-26,0,-4])
      const bell=part('bell','Kalak','Kornocu genişleyen ucun içine sağ elini koyarak sesin rengini değiştirebilir.',[13,2,3])
      const c=21, circles=(r,z,from,to)=>Array.from({length:23},(_,j)=>{
        const a=from+(to-from)*j/22
        return [Math.cos(a)*r,c+Math.sin(a)*r,z]
      })
      const h=foot(0,12)
      pole(stand,0,h,4.24,3,black)
      const lead=circles(16,-.8,1.88,7.85)
      curve(coils,[[-20,39,0],[-15,39.2,0],[-10,38.2,-.3],...lead,[0,35,0],[2,32,0],[4,26,0]],.74,brass)
      cup(mouth,[-20,39,0],[-1,0,0],.87)
      curve(coils,[[-4,23,0],[-6.8,27,0],[-10,27,0],...circles(12.8,0,2.55,7.63),[1,32,1.2],[-5,31,1.2],[-8,29,1.2]],.9,gold)
      curve(coils,[...circles(15,1.1,2.64,6.55),[13.8,29,1.1],[10,32,1.1],[6,33,1.1]],1.14,brass)
      curve(coils,[[-8,29,1.2],[-11.2,27.5,1.2],[-13.15,28.2,1.1]],1.07,brass)
      for(const a of [2.45,3.6,4.7,5.62]){
        rod(coils,[12*Math.cos(a),c+12*Math.sin(a),0],[16*Math.cos(a),c+16*Math.sin(a),-.8],.34,chrome)
      }
      for(let i=0;i<3;i++){
        const x=(i-1)*4.05, y=24+i*.4
        rod(valves,[x,y,-1.65],[x,y,1.8],1.94,brass)
        ring(valves,[x,y,1.87],1.74,.16,gold,Z)
        rod(valves,[x,y,1.8],[x,y,2.17],1.46,bronze)
        const rotor=group(valves,[x,y,2.17])
        rotor.userData.rotor=i
        rod(rotor,[-1,0,.17],[1,0,.17],.17,chrome)
        bead(rotor,[0,0,.2],.46,gold)
        const arm=group(levers,[x,y+2.2,3.04])
        arm.userData.lever=i
        rod(arm,[0,0,0],[0,5.33,1.15],.26,chrome)
        bead(arm,[0,5.4,1.15],1.1,chrome,1.47,.32)
        rod(arm,[0,0,0],[.88,-2.24,-.62],.17,chrome)
        const d=[9,7,12][i]
        curve(slides,[[x-.96,y-1.52,0],[x-1.2,y-d,0],[x,y-d-1.25,0],[x+1.2,y-d,0],[x+.96,y-1.52,0]],.67,brass)
        for(const dx of [-1.17,1.17])ring(slides,[x+dx,y-d+2,0],.72,.11,chrome)
      }
      rod(levers,[-6,25.96,3.04],[6,27.1,3.04],.28,gold)
      rod(valves,[-4,24,0],[4,24.8,0],.6,brass)
      ring(coils,[-9,31.65,1.85],1.65,.24,gold,Z)
      curve(bell,[[6,33,1.1],[3.9,30,-1],[6,25,-2.8],[9.5,22,-2.6]],1.25,brass)
      flare(bell,[9.5,22,-2.6],[1,.02,.46],23,1.25,15.1,brass,gold,bronze)
      ring(bell,[14,22,-.6],1.66,.22,chrome,[1,.02,.46])
    }

    if(id==='tuba'){
      const coils=part('coils','Ana boru','Geniş, kıvrımlı borudaki uzun hava sütunu tubanın kalın seslerini üretir. Boruyu aşağıdan yukarıya izle.',[0,0,0])
      const bell=part('bell','Kalak','Genişleyen kalak yukarı bakar. Duvardan ve tavandan dönen sesler de dinleyiciye ulaşır.',[-7,24,0])
      const valves=part('valves','Piston gövdeleri','Silindirler, pistonları ve ek boruların açıldığı kanalları bir arada tutar.',[0,0,19])
      const pistons=part('pistons','Pistonlar','Düğmelere basınca hava yolu uzar. Dudaklarının titreşimini değiştirerek aynı tuşlarla farklı sesler çıkarabilirsin.',[0,24,19])
      const slides=part('slides','Ek borular','Her pistonun farklı uzunlukta bir ek borusu var. En kısa ek boru sesi yaklaşık yarım ses kalınlaştırır.',[19,0,29])
      const pipe=part('pipe','Üfleme borusu','Ağızlığın dar ucundan gelen hava bu kıvrımlı borudan piston takımına geçer.',[17,7,8])
      const mouth=part('mouth','Ağızlık','Geniş çanak biçimli ağızlığa dudaklarını hafifçe dayayıp titreştirirsin.',[32,7,8])
      const h=foot(0,15)
      pole(stand,0,h,4.41,5,black)
      curve(coils,[[-16,58,0],[-16,34,0],[-16,18,0],[-14,12,0],[-9,9,0],[0,8,0],[10,9,0],[16,13,0],[18,18,0],[18,37,0],[18,60,0]],3.65,brass)
      curve(coils,[[18,60,0],[17,67,0],[13,71,0],[7,72,0],[1,71,0],[-5,67,0],[-6,62,0],[-6,42,0],[-6,26,0]],2.85,brass)
      curve(coils,[[-6,26,0],[-4,21,0],[1,19,0],[6,21,0],[9,27,0],[9,47,0],[9,56,0],[6,60,0],[2,58,0],[1,54,0],[1,44,0],[4,42,2],[6,42,7]],2,brass)
      for(const [x,y,r] of [[18,60,3.76],[-16,56,3.84],[-6,26,2.91],[9,32,2.06],[9,54,2.06]])ring(coils,[x,y,0],r,.35,gold)
      for(const y of [28,54])for(const [a,b] of [[-16,-6],[9,18]])rod(coils,[a,y,0],[b,y,0],.51,chrome)
      flare(bell,[-16,58,0],[-.06,1,.08],39,3.65,21,brass,gold,bronze)
      cup(mouth,[22,58,7],X,1.95)
      curve(pipe,[[22,58,7],[15,58,7],[12,56,7],[11,51,7],[9,48,10],[3,47,11],[-4,47,11],[-4,47,7]],1.1,brass)
      rod(pipe,[19,58,7],[22,58,7],1.37,chrome)
      rod(pipe,[18,58,7],[18,58,3],.53,gold)
      rod(valves,[-6,43,7],[8,43,7],1.31,brass)
      for(let i=0;i<3;i++){
        const x=5*i-4
        pole(valves,x,35,52,1.97,brass,7)
        for(const y of [35.2,36.5,50.6,51.7])ring(valves,[x,y,7],2.01,.21,chrome)
        const stem=group(pistons,[x,52,7])
        stem.userData.piston=i
        pole(stem,0,-14,0,1.64,chrome)
        for(const y of [-12,-8,-4])rod(stem,[0,y,1.36],[0,y,1.7],.83,black)
        pole(stem,0,0,3.97,.64,chrome)
        pole(stem,0,3.97,4.57,1.71,gold)
        pole(stem,0,4.57,4.76,1.41,ivory)
        const end=[20,26,15][i]
        curve(slides,[[x-.7,40,8.8],[x-1.31,37,11],[x-1.31,end,11],[x,end-1.44,11],[x+1.31,end,11],[x+1.31,37,11],[x+.7,40,8.8]],1.04,brass)
        for(const off of [-1,1])ring(slides,[x+off*1.31,end+5,11],1.09,.18,chrome)
      }
    }

    if(id==='trombone'){
      const body=part('body','Gövde','Destek çubukları boruların arasındaki uzaklığı korur. Sabit iç borular sürgüye kılavuzluk eder.',[0,0,0])
      const mouth=part('mouth','Ağızlık','Tromboncu dudaklarını geniş kenara dayar. Titreşen dudaklar borudaki havayı harekete geçirir.',[-12,0,0])
      const tuning=part('tuning','Akort sürgüsü','Arkada kalan U biçimli parça çalgının genel akordunu ayarlamak içindir.',[-16,2,0])
      const slide=part('slide','El sürgüsü','İç borular üzerinde kayan U biçimli dış boruyu ileri itince hava yolu uzar ve ses kalınlaşabilir.',[57,0,0])
      const bell=part('bell','Kalak','Uzun borunun sonunda genişleyen bölüm titreşimi çevreye yayar.',[6,9,-6])
      rest(9,8.2,12)
      cup(mouth,[-4,17,3],[-1,0,0],1.28)
      for(const y of [9,17]){
        const start=y===9?0:-4
        rod(body,[start,y,3],[63,y,3],.71,chrome)
        rod(body,[start,y,3],[4,y,3],.82,brass)
        ring(body,[4,y,3],.8,.15,gold,X)
        rod(slide,[11,y,3],[71,y,3],.86,brass)
        rod(slide,[11,y,3],[14,y,3],.97,chrome)
        ring(slide,[14,y,3],.98,.12,gold,X)
      }
      rod(stand,[9,7.66,0],[9,7.66,3],.63,black)
      curve(slide,[[71,9,3],[73.8,10.2,3],[75,13,3],[73.8,15.8,3],[71,17,3]],.86,brass)
      rod(slide,[12,9.7,3],[12,16.3,3],.59,chrome)
      rod(body,[1,9.7,3],[1,16.3,3],.52,brass)
      curve(body,[[0,9,3],[-3.8,9,1],[-7,11,-2],[-10,13,-3],[-24,13,-3]],.82,brass)
      curve(tuning,[[-24,13,-3],[-28,14,-3],[-30.5,18.5,-3],[-29,23,-3],[-24,25,-3]],.93,brass)
      rod(tuning,[-25,14,-3],[-25,24,-3],.54,chrome)
      rod(tuning,[-25,19,-4.2],[-25,19,-1.8],2.38,bronze)
      ring(tuning,[-25,19,-1.75],2.25,.19,gold,Z)
      rod(body,[-24,25,-3],[6,25,-3],.94,brass,1.17)
      for(const x of [-22,-19])for(const y of [13,25])ring(body,[x,y,-3],1.02,.17,chrome,X)
      rod(body,[.8,17,3],[.8,25,-3],.61,brass)
      flare(bell,[6,25,-3],X,33,1.17,10.3,brass,gold,bronze)
    }

    batch(T,root)
    const yaw = {trumpet:-.41,trombone:-.36,horn:-.21,sax:-.12}[id] || 0
    // Rotate the complete instrument, including the support and part offsets.
    root.children.forEach((p,index)=>{
      p.children[0].rotation.y=yaw
      parts[index].explode=v(parts[index].explode).applyAxisAngle(v(Y),yaw).toArray()
    })
    const bounds=new T.Box3().setFromObject(root,true)
    const center=bounds.getCenter(new T.Vector3())
    for(const p of root.children) p.children[0].position.set(-center.x,-bounds.min.y,-center.z)
    return {root,parts,yaw}
  }

  // Semitone distances below the closest playable open partial. The first,
  // second and third valves lower the sounding pitch by two, one and three.
  const partials={
    trumpet:[46,53,58,62,65,70,72,74,75,77,79,80,82],
    horn:[29,36,41,45,48,53,55,57,60,62,65,67,69,72,74,77],
    trombone:[34,41,46,50,53,58,60,62,65,67,70,72],
    tuba:[34,41,46,50,53,58]
  }
  const valveMasks=[0,2,1,3,6,5,7]
  // Schematic hole coverage for soprano recorder. 0 denotes the thumb
  // vent, 6–7 and 8–9 the two pairs of holes for the last two fingers.
  const recorderHoles=['0123456789','012345678','01234567','0123456','012345','012346789',
    '0123567','0123','0124567','012','013','01','02','12','2','23456789','12345',
    '12346789','123567','123','124','12','13','145','1245','124567','124']
  const transpose={clarinet:2,sax:9}
  const fingerDepth=[6,5,5,4,4,3,3,2,2,1,1,0]
  ;(globalThis.StageBuilders ||= []).push(function winds(T,id) {
    if(!supported.includes(id)) return
    if(!templates.has(T))templates.set(T,new Map())
    const shelf=templates.get(T)
    if(!shelf.has(id))shelf.set(id,build(T,id))
    const template=shelf.get(id)
    const root=template.root.clone(true)
    const parts=template.parts.map((p,i)=>({...p,node:root.children[i],explode:p.explode.slice()}))
    const actions=[],carriers=[]
    for(const {node,id:key} of parts){
      const carrier=node.children[0]
      if(key!=='stand')carriers.push(carrier)
      const palette=new Map()
      node.traverse(m=>{
        if(m.isMesh) {
          if(!palette.has(m.material))palette.set(m.material,m.material.clone())
          m.material=palette.get(m.material)
          m.castShadow=m.receiveShadow=true
        }
        if(m.userData.hole!=null||m.userData.key||m.userData.piston!=null||m.userData.rotor!=null||m.userData.lever!=null)actions.push(m)
      })
    }
    const slide=parts.find(p=>p.id==='slide')?.node.children[0]
    const home=slide?.position.clone()
    function animate(pitches,time=0,age=0) {
      const playing=pitches.length>0
      const pitch=playing?Math.round(pitches[0]):60
      const natural=partials[id]?.find(n=>n>=pitch)??pitch
      const down=Math.min(6,natural-pitch)
      const mask=playing?valveMasks[down]:0
      const depth=fingerDepth[(pitch+(transpose[id]||0))%12]
      const attack=playing?Math.exp(-Math.max(0,age)*12):0
      const angle=template.yaw+(playing ? .017*Math.sin(time*4)+.012*attack : 0)
      for(const c of carriers)c.rotation.y=angle
      for(const a of actions) {
        const {key,piston,rotor,lever,hole}=a.userData
        if(hole!=null){
          const closed=playing&&recorderHoles[pitch-72]?.includes(String(hole))
          a.visible=!!closed
          a.scale.setScalar(closed?1:.001)
        }
        if(key){
          const [index,count,travel]=key
          const closed=playing&&index>=count-Math.round(depth*count/6)
          a.rotation.y=closed ? -travel : 0
        }
        if(piston!=null)a.position.y=(id==='tuba'?52:18.6)-((mask&(1<<piston))?(id==='tuba'?2.56:1.42):0)
        if(rotor!=null)a.rotation.z=(mask&(1<<rotor))?Math.PI/2:0
        if(lever!=null)a.rotation.x=(mask&(1<<lever))?-.21:0
      }
      if(slide){
        // The slide adds two lengths of tubing. Each semitone increases
        // the length of a B-flat tenor trombone by the twelfth root of two.
        const extension=playing?Math.min(50,137*(2**(down/12)-1)):0
        slide.position.set(home.x+extension*Math.cos(angle),home.y,home.z-extension*Math.sin(angle))
      }
    }
    animate([])
    return {root,parts,animate}
  })
})()
