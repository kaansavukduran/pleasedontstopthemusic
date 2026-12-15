// Dimensions in centimetres. Y is vertical and the soundboard faces +Z.
;(function () {
  'use strict'
  // Corpus length, lower bout width, rib depth, speaking length, open strings.
  const sizes = {
    violin: [35.6,20.8,3.4,32.8,[55,62,69,76]],
    viola: [41,24.5,4.1,37.2,[48,55,62,69]],
    cello: [75.5,44.8,11.5,69,[36,43,50,57]],
    bass: [111,67,20,105,[28,33,38,43]],
    guitar: [49,37,9.7,65,[40,45,50,55,59,64]],
    electricbass: [48,33,4.3,86.4,[28,33,38,43]],
    electricguitar: [43,32,4.2,64.8,[40,45,50,55,59,64]],
    // Re-entrant tuning. The fourth string sounds above the third.
    ukulele: [24,17.8,6,34.5,[67,60,64,69]]
  }
  ;(globalThis.StageBuilders ||= []).push(function (T,id) {
    const uke=id==='ukulele', lead=id==='electricguitar'
    const harp=id==='harp', electric=id==='electricbass'||lead, acoustic=id==='guitar'||uke
    const large=id==='cello'||id==='bass'
    const bowed=!electric&&!acoustic&&!harp
    if (!harp&&!Object.hasOwn(sizes,id)) return
    const root=new T.Group(), parts=[], wires=[]
    const [length,width,depth,scale,open] = sizes[id]||[168,84,18]
    const black=0x211b19, brass=0xe6ad4a, silver=0xc2c7c6, bone=0xffebc0, walnut=0x642e1b
    const varnish={violin:0xd86a19,viola:0xb44e1a,cello:0xc76324,bass:0x8e4423,guitar:0xe6a04d,electricbass:0x136367,electricguitar:0xc43232,ukulele:0xc87830}
    const V=(...p)=>new T.Vector3(...p)
    const axis=V(0,1,0)
    const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.37,metalness:.13})
    const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.41})
    const batches=new Map()
    // Merge decorative details per physical assembly, retaining separate picking targets.
    function part(name,plain,explode) {
      const node=new T.Group()
      node.name=name
      root.add(node)
      parts.push({node,name,plain,explode})
      return node
    }
    function add(node,geo,color,x=0,y=0,z=0,rotation){
      if (rotation) geo.applyQuaternion(rotation)
      geo.translate(x,y,z)
      if (!batches.has(node)) batches.set(node,{position:[],normal:[],color:[]})
      const out=batches.get(node), c=new T.Color(color)
      const pos=geo.attributes.position.array,norm=geo.attributes.normal.array,indices=geo.index?.array
      for(let i=0,n=indices?.length??pos.length/3;i<n;i++){
        const j=3*(indices?indices[i]:i)
        out.position.push(pos[j],pos[j+1],pos[j+2])
        out.normal.push(norm[j],norm[j+1],norm[j+2])
        out.color.push(c.r,c.g,c.b)
      }
      geo.dispose()
    }
    function block(g,color,x,y,z,w,h,d) {
      add(g,new T.BoxGeometry(w,h,d),color,x,y,z)
    }
    function stick(g,c,a,b,r,r2=r,steps=9) {
      const center=V(...a).lerp(V(...b),.5), delta=V(...b).sub(V(...a))
      const q=new T.Quaternion().setFromUnitVectors(axis,delta.clone().normalize())
      add(g,new T.CylinderGeometry(r2,r,delta.length(),steps),c,...center.toArray(),q)
    }
    function oval(g,c,x,y,z,a,b,d) {
      add(g,new T.SphereGeometry(1,10,6).scale(a,b,d),c,x,y,z)
    }
    function plate(g,color,points,z,d,edge=0) {
      const shape=points instanceof T.Shape?points:new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
      const geo=new T.ExtrudeGeometry(shape,{depth:d,curveSegments:7,steps:1,bevelEnabled:edge>0,bevelThickness:edge,bevelSize:edge,bevelSegments:1})
      add(g,geo,color,0,0,z)
    }
    function ring(g,c,x,y,z,r,t){
      add(g,new T.TorusGeometry(r,t,5,36),c,x,y,z)
    }
    function wire(a,b,r,color,midi) {
      wires.push({a,b,r,color,midi})
    }
    let bow, stringPart, lacquer
    if (harp) {
      const stand=part('Kaide ve pedallar','Kaide arpı dengede tutar. Yedi pedal aynı nota adını taşıyan tellerin sesini değiştirir.',[0,0,0])
      block(stand,black,-21,0.6,0,49,1.2,21)
      plate(stand,walnut,[[-47,1],[-45,9],[-13,13],[1,9],[5,1]],-11,22,1)
      block(stand,brass,-21,3,0,53,1.15,24)
      for(let i=0;i<7;i++) stick(stand,brass,[-42+i*6,6,11],[-42+i*6,3,19],.76,1.04)
      const box=part('Ses kutusu','Tellerin titreşimleri eğik yüzeyi hareket ettirir. Geniş yüzey sesin havaya yayılmasına yardım eder.',[-27,0,-18])
      plate(box,0x924419,[[-41,9],[-21,9],[43,134],[36,136]],-8,16)
      plate(box,0xffcc76,[[-43,9],[-39,9],[40,136],[35,136]],-8.2,16.4)
      stick(box,brass,[-39,10,8.2],[37,134,8.2],.74)
      const column=part('Sütun','Teller boynu ses kutusuna doğru çeker. Dikey sütun bu yüke karşı çerçeveyi destekler.',[-27,0,16])
      stick(column,0xb86020,[-41,9,0],[-41,158,0],3.8,3.25,16)
      for(let i=0;i<8;i++){
        const x=-41+3.42*Math.cos(i*Math.PI/4), z=3.42*Math.sin(i*Math.PI/4)
        stick(column,brass,[x,21,z],[x,145,z],.38)
      }
      for(const [h,r,k] of [[9,6,8],[17,5,4],[142,4.6,4],[146,6,6],[152,5,5]]) {
        stick(column,brass,[-41,h,0],[-41,h+k,0],r,r*.93,16)
      }
      const neck=part('Boyun ve akort pimleri','Kıvrımlı boyun tellerin üst uçlarını taşır. Her pimi çevirerek o telin gerginliğini ayarlarsın.',[0,31,0])
      const curve=t=>155-23*t-12*Math.sin(2*Math.PI*t)
      const profile=Array.from({length:31},(_,i)=>[-44+i*2.9,curve(i/30)])
      plate(neck,0xb96822,[...profile,...profile.slice().reverse().map(([x,y])=>[x,y+11])],-4.7,9.4,.6)
      plate(neck,brass,[...profile.map(([x,y])=>[x,y+2]),...profile.slice().reverse().map(([x,y])=>[x,y+8])],5,.5)
      stringPart=part('Arp telleri','Her tel ayrı bir ses verir. Kırmızı teller Do, mavi teller Fa sesini bulmana yardım eder.',[0,0,31])
      for(let i=0;i<47;i++){
        const x=-34+1.52*i, bottom=9+(x+41)*127/78, top=curve((x+44)/87)+5
        stick(neck,black,[x,top,5.5],[x,top,7],.52,.61,6)
        const tone=(i+6)%7, midi=12+12*Math.floor((i+6)/7)+[0,2,4,5,7,9,11][tone]
        wire([x,bottom,7],[x,top,7],.161,tone===0?0xd82326:tone===3?0x174598:bone,midi)
      }
    } else {
      const h=length,w=width/2,d=depth/2,u=h/36
      const foot=large?h*.215:h*.085, y=t=>foot+t*h
      const stand=part(large?'Pik ve destek':'Çalgı sehpası',large?'Alt uçtaki metal çubuk çalgının ağırlığını zemine aktarır. Arkadaki sehpa çalgıyı dik tutar.':
        'Arkadan uzanan destek ve iki yumuşak dayanak çalgıyı kullanılmadığı zaman dik tutar.',[0,0,0])
      const body=part('Gövde',electric?'Masif ahşap gövde, köprüyü ve tellerin hareketini algılayan manyetikleri taşır.':
        'Tellerin hareketi köprüden ahşap yüzeye geçer. İçerideki hava ve ahşap birlikte titreşerek sesi güçlendirir.',[0,0,-h*.36])
      lacquer=new T.Group()
      body.add(lacquer)
      const post=-d-1.6*u
      stick(stand,0x292824,[0,0,0],[0,u*.88,0],w*.69,w*.65,26)
      stick(stand,brass,[0,u*.88,0],[0,u,0],w*.61,w*.61,26)
      stick(stand,black,[0,u,post],[0,y(.68),post],.6*u)
      stick(stand,black,[0,y(.68),post],[0,y(.68),-d],.85*u)
      if(large)stick(stand,silver,[0,u,0],[0,foot,0],.41*u)
      else {
        for(const sign of [-1,1]){
          const x=w*.24*sign
          stick(stand,black,[0,1*u,post],[x,foot-.44*u,-d],.43*u)
          stick(stand,black,[x,foot-.44*u,-d],[x,foot-.44*u,d+.72*u],.57*u)
          stick(stand,black,[x,foot-.44*u,d+.72*u],[x,foot+.8*u,d+.72*u],.47*u)
        }
      }
      if (electric) {
        const s=new T.Shape()
        s.moveTo(0,foot)
        const c=(a,b,k,l,m,n)=>s.bezierCurveTo(a*w,y(b),k*w,y(l),m*w,y(n))
        c(-1,.01,-1.26,.26,-.85,.53)
        if(lead)c(-.64,.73,-.99,.88,-.65,.98)
        else c(-.55,.72,-.96,.87,-.67,1.14)
        c(-.36,lead?1.12:1.38,-.65,.85,-.1,.91)
        c(.28,.90,.26,.66,.61,.91)
        c(1.05,1.13,.55,.68,.82,.49)
        c(1.22,.21,1.05,0,0,0)
        plate(lacquer,varnish[id],s,-d+.38,depth-.76,.38)
        plate(body,bone,[[-.56*w,y(.62)],[-.21*w,y(.35)],[.34*w,y(.29)],[.66*w,y(.39)],[.41*w,y(.64)],[.49*w,y(.8)],[-.36*w,y(.86)]],d,.19,.08)
      } else {
        // Continuous outline, mirrored about the centre seam. Sloped shoulders on double bass.
        function outline(factor=1) {
          const s=new T.Shape()
          const x=t=>w*t*factor, v=t=>y(.5+factor*(t-.5))
          s.moveTo(0,v(0))
          const segments=acoustic?[
            [.64,0,1,.104,1,.28],[1,.48,.61,.48,.61,.61],
            [.61,.70,.79,.735,.765,.834],[.74,.95,.45,1,0,1]
          ]:[
            [.66,0,1,.085,1,.215],[1,.34,.65,.34,.79,.394],
            [.47,.367,.415,.641,.705,.63],[.54,.68,.82,.704,.82,.82],
            id==='bass'?[.82,.92,.34,.91,.19,1]:[.82,.953,.39,1,.19,1],
            [.12,1,.08,1,0,1]
          ]
          let prev=[0,0]
          const mirror=[]
          for(const [a,b,c,e,m,n] of segments) {
            s.bezierCurveTo(x(a),v(b),x(c),v(e),x(m),v(n))
            mirror.unshift([x(-c),v(e),x(-a),v(b),x(-prev[0]),v(prev[1])])
            prev=[m,n]
          }
          for(const row of mirror)s.bezierCurveTo(...row)
          return s
        }
        const rib=outline(.971),inner=outline(.927)
        rib.holes.push(inner)
        plate(body,walnut,rib,-d+.20*u,depth-.4*u)
        plate(body,0x88421d,outline(),-d,.21*u)
        const face=outline(), trim=outline(.979)
        trim.holes.push(outline(.962))
        plate(body,acoustic?bone:0x542e18,trim,d,.035*u)
        if(acoustic){
          const a=new T.Path()
          const rosette=uke?.54:1
          a.absarc(0,y(.626),4.4*rosette,0,2*Math.PI,true)
          face.holes.push(a)
          for(const [r,c] of [[4.55,walnut],[4.85,brass],[5.08,black],[5.39,bone],[5.62,walnut]])ring(body,c,0,y(.626),d,r*rosette,.13*rosette)
          stick(body,black,[0,y(.626),-d+.24],[0,y(.626),-d+.28],6*rosette,6*rosette,32)
        } else {
          for(const side of [-1,1]) {
            const p=new T.Path(), X=k=>w*(.42+k)*side, Y=k=>y(.47+k)
            p.moveTo(X(-.09),Y(.083))
            p.bezierCurveTo(X(.04),Y(.14),X(-.01),Y(-.116),X(.14),Y(-.076))
            p.bezierCurveTo(X(.0),Y(-.158),X(-.04),Y(.094),X(-.09),Y(.083))
            face.holes.push(p)
            for(const [a,b] of [[-.091,.082],[.136,-.075]])stick(body,black,[X(a),Y(b),d],[X(a),Y(b),d+.045*u],u*.41)
            block(body,black,side*.44*w,y(.47),-d+.24*u,w*.44,h*.29,.04*u)
          }
        }
        plate(lacquer,varnish[id],face,d-.205*u,.205*u)
      }
      const bridgeY=y(bowed?.46:lead?.227:electric?.196:.337), nutY=bridgeY+scale
      const height=bowed?u*3.04:electric?1.65:uke?.86:1.23, bridgeZ=d+height
      const nutZ=d+(bowed?u*1.18:electric?1.37:uke?.74:1.0)
      const surf=v=>bridgeZ+(nutZ-bridgeZ)*(v-bridgeY)/scale
      const nutWidth=bowed?(large?1.94:2.52)*u:electric?4.28:uke?3.55:5.32
      const spread=bowed?3.16*u:lead?5.28:electric?5.75:uke?4.05:5.88
      const neckEnd=bowed?y(.587):lead?y(.595):electric?y(.777):uke?y(.897):y(.77)
      const neck=part('Sap ve tuşe','Parmağınla teli tuşeye bastırınca titreşen bölüm kısalır ve ses incelir.',[0,h*.24,h*.16])
      const fingerEnd=nutWidth*1.35
      const nw=nutWidth/2
      const start=y(electric?.88:.978)
      const neckDepth=bowed?1.46*u:uke?1.54:2.12
      stick(neck,walnut,[0,start,d-neckDepth*.55],[0,nutY,nutZ-neckDepth*.72],neckDepth*.79,neckDepth*.68,12)
      const gap=bowed?.30*u:.34
      const s=surf(neckEnd)-gap
      const tilt=Math.atan2(nutZ-s,nutY-neckEnd)
      const fingerboard=new T.ExtrudeGeometry(new T.Shape([
        new T.Vector2(-fingerEnd/2,0),new T.Vector2(fingerEnd/2,0),
        new T.Vector2(nw,(nutY-neckEnd)/Math.cos(tilt)), new T.Vector2(-nw,(nutY-neckEnd)/Math.cos(tilt))
      ]),{depth:gap*1.72,bevelEnabled:false})
      add(neck,fingerboard.rotateX(tilt),black,0,neckEnd,s-gap*1.72)
      block(neck,bone,0,nutY-.107*u,nutZ-.12*u,nutWidth,.22*u,.26*u)
      if (!bowed) {
        for(let i=1;i<=(lead?24:electric?21:uke?15:19);i++){
          const v=bridgeY+scale*2**(-i/12)
          if(v<neckEnd)break
          const frac=(nutY-v)/(nutY-neckEnd)
          const z=surf(v)-frac*gap
          block(neck,silver,0,v,z,nutWidth+(fingerEnd-nutWidth)*frac,.11,.065)
          if(electric&&[3,5,7,9,12,15,17,19,21,24].includes(i)){
            const mid=v+(v-bridgeY)*.029
            for(const x of i%12===0?[-1,1]:[0]) stick(neck,bone,[x,mid,z-.05],[x,mid,z+.04],.30)
          }
        }
      }
      const tuners=part('Burgular','Burguyu çevirdiğinde telin gerginliği değişir. Daha gergin bir tel daha ince ses verir.',[h*.36,h*.15,0])
      const headH=bowed?u*(large?9.7:8.57):uke?9.6:lead?16.5:electric?19:17.7
      const hw=nw*(bowed?1.07:lead?1.31:electric?1.53:1.14)
      const pegZ=nutZ-.53*u
      plate(neck,bowed?0xa5481f:electric?0xd79548:walnut,[
        [-nw,nutY],[-hw,nutY+.25*headH],[-hw,nutY+.85*headH],
        [electric?-hw*.62:-hw*.8,nutY+headH],[hw*.77,nutY+headH],[hw,nutY+headH*.84],
        [hw,nutY+.3*headH],[nw,nutY]
      ],pegZ-(bowed?2.7*u:1.8),bowed?2.65*u:1.8,.055*u)
      if(bowed){
        const top=nutY+headH*.89
        const scroll=hw*1.29
        stick(neck,0xb9511a,[-scroll,top,pegZ-u],[scroll,top,pegZ-u],scroll,scroll,15)
        for(const side of [-1,1]){
          for(let i=1;i<=3;i++){
            const x=side*scroll*(1+(i-1)*.168)
            stick(neck,i===2?walnut:0xc26229,[x,top,pegZ-u],[x+side*scroll*.168,top,pegZ-u],scroll*(1-.22*i),scroll*(.97-.22*i),14)
          }
        }
        block(neck,black,0,nutY+.36*headH,pegZ-.006*u,1.48*hw,.646*headH,.1*u)
      }
      if(id==='guitar'){
        for(const side of [-1,1])block(neck,black,side*1.54,nutY+headH*.497,pegZ,.88,13.1,.09)
      }
      const nuts=[]
      for (let i=0;i<open.length;i++) {
        const side=i<open.length/2?-1:1, index=Math.min(i,open.length-1-i)
        const a=nutY+headH*(bowed?.122+[0,2,3,1][i]*.157:uke?.30+index*.39:acoustic||lead?.196+index*.289:.161+i*.208)
        const b=side
        const z=pegZ-(bowed?.65*u:.78)
        const knob=bowed&&!large?black:acoustic?bone:silver
        const end=hw+(bowed?u:1.23)
        stick(tuners,brass,[b*.1*hw,a,z],[b*end,a,z],.17*u)
        oval(tuners,knob,b*(end+.33*u),a,z,.49*u,.61*u,.33*u)
        const x=hw*(bowed?.46:acoustic?.51:.65)*b
        stick(tuners,silver,[x,a,z],[x,a,pegZ+.39*u],.219*u)
        nuts.push([x,a,pegZ+.39*u])
      }
      if (bowed) {
        const tail=part('Kuyruk','Tellerin alt uçlarını gövdeye bağlar. Üstteki küçük vidalar akortta ince ayar yapmaya yarar.',[-w*1.07,0,.33*h])
        stick(tail,black,[0,y(.002),d],[0,y(.118),d+.83*u],.29*u)
        plate(tail,0x221813,[[-.64*u,y(.04)],[-1.04*u,y(.19)],[-1.8*u,y(.282)],[0,y(.305)],[1.8*u,y(.282)],[1.04*u,y(.19)],[.64*u,y(.04)]],d+.42*u,.65*u,.07*u)
        if(!large){
          oval(tail,black,-.424*w,y(.102),d+.81*u,4.36*u,2.45*u,.71*u)
          stick(tail,silver,[-.37*w,y(.047),-d],[-.37*w,y(.047),d+.4*u],.16*u)
        }
        for(let i=0;i<4;i++)oval(tail,silver,(i-1.5)*.81*u,y(.264),d+1.2*u,.18*u,.18*u,.18*u)
      }
      const bridge=part('Köprü','Telleri yüzeyden yukarıda tutar. Köprüyle telin bastığın noktası arasında kalan bölüm titreşir.',[.66*h,0,.31*h])
      // Crown the string side of a bowed bridge so the hair can reach one course at a time.
      const crown=f=>bowed?u*(.235-.94*f*f):0
      if(bowed){
        for(const side of [-1,1]){
          const x=side*1.58*u
          block(bridge,bone,x,bridgeY,d+.185*u,1.33*u,.42*u,.37*u)
          stick(bridge,0xefd085,[x,bridgeY,d+.31*u],[x*.61,bridgeY,bridgeZ-.48*u],.32*u)
        }
        block(bridge,0xf4cd84,0,bridgeY,bridgeZ-.62*u,4.26*u,.39*u,.96*u)
        for(let i=-6;i<=6;i++){
          const offset=crown(i/12)
          block(bridge,0xf4cd84,spread*i/12,bridgeY,bridgeZ+(offset-.14*u)/2,spread/12,.39*u,.14*u+offset)
        }
      } else {
        block(bridge,electric?silver:walnut,0,bridgeY,d+height*.366,electric?8.12:uke?9.1:17.5,lead?3.1:electric?5:uke?2:3.45,height*.732)
        block(bridge,electric?black:bone,0,bridgeY,d+height*.856,uke?4.85:7.05,.41,height*.288)
        if(electric){
          const pickups=part('Manyetikler','Metal tellerin hareketini elektrik sinyaline dönüştürür. Düğmelerle bu sinyalin seviyesini ayarlarsın.',[-w*1.4,0,h*.22])
          for(const fraction of lead?[.326,.434,.54]:[.38,.565]){
            block(pickups,black,0,y(fraction),d+.55,8,lead?1.91:2.84,.72)
            for(let i=0;i<open.length;i++){
              const x=(i/(open.length-1)-.5)*spread
              stick(pickups,silver,[x,y(fraction),d+.91],[x,y(fraction),d+1.04],.24)
            }
          }
          for(const [x,q] of [[7,.20],[10,.24],[11,.32]]){
            stick(pickups,silver,[x,y(q),d],[x,y(q),d+1.05],1,1,14)
            stick(pickups,black,[x,y(q),d+1.05],[x,y(q),d+1.16],.82)
          }
        }
      }
      stringPart=part('Teller',uke?'Bu ukulelenin açık telleri Sol, Do, Mi, La. İlk telin Sol sesi, yanındaki Do’dan daha incedir.':bowed?'Yayın kılları teli art arda tutup bırakır. Telleri parmakla çekerek de ses çıkarabilirsin.':
        'Teli parmağınla çekip bıraktığında titreşim başlar. İnce ve kalın tellerin seslerini karşılaştır.',[0,0,h*.50])
      for(let i=0;i<open.length;i++){
        const f=i/(open.length-1)-.5,r=(uke&&i===0?.056:.080-.006*i)*u
        const a=[spread*f,bridgeY,bridgeZ+r+crown(f)],b=[nutWidth*.82*f,nutY,nutZ+r]
        const tint=i<open.length/2?0xe6b988:0xffedcf
        wire(a,b,r,tint,open[i])
        stick(stringPart,tint,b,nuts[i],r,r,5)
        if(bowed)stick(stringPart,tint,[(i-1.5)*.81*u,y(.27),d+1.2*u],a,r,r,5)
      }
      if(bowed){
        const node=part('Yay','Yayın kıllarını köprüye paralel sür. Yön değiştirirken telin titreşimini yeni bir hareketle sürdür.',[0,0,h*.86])
        const pivot=new T.Group(),carrier=new T.Group()
        node.add(pivot);pivot.add(carrier)
        const span={violin:74,viola:74,cello:72,bass:70}[id]/2
        const t=large?1.44:1
        stick(carrier,0x703119,[-span,0,1.55*t],[span,0,1.36*t],.38*t,.21*t)
        block(carrier,bone,0,0,.077*t,span*2-1,.74*t,.15*t)
        block(carrier,black,-span+2,0,.85*t,4,.95*t,1.6*t)
        block(carrier,silver,-span+3.8,0,.77*t,.46,1*t,1.43*t)
        block(carrier,0x773d1a,span-.45,0,.71*t,1.14,.73*t,1.48*t)
        oval(carrier,bone,-span+1.68,0,1.68*t,.23*t,.23*t,.12*t)
        const z=surf(bridgeY+2*u)+.13*u
        const restX=width*.64,restZ=z+.41+.85*t,seat=u*1.30
        // Padded socket attached to the weighted foot. The frog rests in it.
        stick(stand,black,[w*.22,.57*u,0],[restX,.57*u,restZ],.27*u)
        stick(stand,black,[restX,.1*u,restZ],[restX,seat,restZ],1.19*t,1.13*t)
        stick(stand,brass,[restX,seat-.28*u,restZ],[restX,seat-.14*u,restZ],1.14*t)
        const travel=2*u/scale
        const contacts=wires.map(({a,b,r})=>{
          const v=V(...a).lerp(V(...b),travel)
          return {x:v.x,z:v.z+r}
        })
        bow={pivot,carrier,span,bridgeY:bridgeY+2*u,z,contacts,restX,restY:span+seat}
      }
    }
    function varnishedFace(geo){
      // Continuous grain across the carved top, including both sides of the sound holes.
      const n=128, pixels=new Uint8Array(n*n*4), uv=[]
      for(let i=0;i<n*n;i++){
        const x=i%n/n-.5, y=Math.floor(i/n)/n-.5
        const grain=7*Math.sin(373*x+.87*Math.sin(17*y)+3*Math.sin(49*x))+3*Math.cos(132*x+6*y)
        const edge=Math.min(1,Math.pow(3.7*(x*x+y*y),1.55))
        const amber=bowed?edge*80:edge*38
        pixels.set([Math.min(255,250+grain-amber*.62),243+grain-amber,231+grain-amber,255],4*i)
      }
      const tex=new T.DataTexture(pixels,n,n)
      tex.colorSpace=T.SRGBColorSpace
      tex.generateMipmaps=true
      tex.minFilter=T.LinearMipmapLinearFilter
      tex.magFilter=T.LinearFilter
      tex.needsUpdate=true
      const p=geo.attributes.position, normal=geo.attributes.normal
      for(let i=0;i<p.count;i++){
        const x=p.getX(i)/width, y=p.getY(i)/length-(large?.215:.085)
        uv.push(.5+x,y)
        if(bowed&&normal.getZ(i)>.99){
          const v=V(.44*x,.32*(y-.5),1).normalize()
          normal.setXYZ(i,v.x,v.y,v.z)
        }
      }
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      const top=finish.clone()
      top.map=tex
      top.addEventListener('dispose',()=>tex.dispose())
      return top
    }
    for (const [g,batch] of batches){
      const geo=new T.BufferGeometry()
      for(const [attr,data] of Object.entries(batch))geo.setAttribute(attr,new T.Float32BufferAttribute(data,3))
      g.add(new T.Mesh(geo,g===lacquer?varnishedFace(geo):finish))
    }
    // All speaking lengths share one indexed mesh. Only the middle of a
    // selected string moves. The bridge and nut stay fixed during a stroke.
    const positions=[], colors=[], normals=[], indices=[], steps=10, facets=5
    for(const s of wires){
      const color=new T.Color(s.color)
      const start=positions.length/3
      s.offset=positions.length
      for(let i=0;i<=steps;i++){
        const v=V(...s.a).lerp(V(...s.b),i/steps)
        for(let j=0;j<facets;j++){
          const q=2*Math.PI*j/facets,nx=Math.cos(q),nz=Math.sin(q)
          positions.push(v.x+s.r*nx,v.y,v.z+s.r*nz)
          normals.push(nx,0,nz);colors.push(color.r,color.g,color.b)
          if(i<steps){
            const a=start+i*facets+j,b=start+i*facets+(j+1)%facets
            indices.push(a,a+facets,b,b,a+facets,b+facets)
          }
        }
      }
    }
    const stringGeometry=new T.BufferGeometry(), moving=new T.Float32BufferAttribute(positions,3)
    moving.setUsage(T.DynamicDrawUsage)
    stringGeometry.setAttribute('position',moving)
    stringGeometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    stringGeometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    stringGeometry.setIndex(indices)
    stringPart.add(new T.Mesh(stringGeometry,metal))
    let wasPlaying=true,lastChord,grip
    function animate(pitches,time,age,pluck=false) {
      const playing=pitches.length>0
      if(!playing&&!wasPlaying)return
      wasPlaying=playing
      const active=new Map()
      // Keep the strings shown here in sync with the fingering in the editor.
      if((uke||lead||id==='guitar')&&pitches.length>1){
        const key=pitches.join(',')
        if(key!==lastChord){
          grip=globalThis.PlayerEditor?.fingering(id,pitches)
          lastChord=key
        }
      }else {grip=null;lastChord=null}
      if(grip)grip.forEach(({string},j)=>active.set(wires.length-string,pitches[j]))
      else for(const pitch of pitches){
        if(uke||lead){
          // Pick the closest available open string below the target, including high G.
          let best=-1
          for(let k=0;k<wires.length;k++){
            const fret=pitch-open[k]
            if(fret<0||fret>(uke?15:24)||active.has(k))continue
            if(best===-1||open[k]>open[best])best=k
          }
          if(best>=0)active.set(best,pitch)
          continue
        }
        let i=0
        while(i+1<wires.length&&pitch>=wires[i+1].midi)i++
        if(harp&&i+1<wires.length&&pitch-wires[i].midi>wires[i+1].midi-pitch)i++
        while(!harp&&active.has(i)&&i>0)i--
        active.set(i,pitch)
      }
      const sec=Number.isFinite(age)?Math.max(0,age):0
      for(const [i,s] of wires.entries()){
        const a=active.has(i)?s.r*4.6*(bowed&&!pluck?1:Math.exp(-3*sec)):0
        // The left hand shortens the sounding length by a factor of two per octave.
        // Vibration is slowed down so individual strokes remain visible on screen.
        const semitones=harp?0:Math.max(0,(active.get(i)??s.midi)-s.midi)
        const sounding=steps*Math.max(.20,2**(-semitones/12))
        const sweep=a*Math.cos(time*(41+i*.47+semitones*.61))
        for(let k=1;k<steps;k++){
          const dx=k<sounding?sweep*Math.sin(Math.PI*k/sounding):0
          const start=s.offset+3*k*facets
          for(let j=start;j<start+3*facets;j+=3)moving.array[j]=positions[j]+dx
        }
      }
      moving.needsUpdate=true
      if(bow){
        const {pivot,carrier,span,bridgeY,z,contacts,restX,restY}=bow
        pivot.visible=!pluck
        if(!playing||pluck) {
          pivot.rotation.set(0,0,Math.PI/2)
          pivot.position.set(restX,restY,z+.4)
          carrier.position.x=0
        } else {
          const n=active.keys().next().value, point=contacts[n]
          const l=contacts[Math.max(0,n-1)], r=contacts[Math.min(n+1,contacts.length-1)]
          const angle=Math.atan2(l.z-r.z,r.x-l.x)
          pivot.rotation.set(0,n===0?angle-.067:n===3?angle+.067:angle,.015*Math.sin(time*4))
          pivot.position.set(point.x,bridgeY,point.z)
          carrier.position.x=span*.36*Math.sin(time*4.4)
        }
      }
    }
    animate([],0,0)
    return {root,parts,animate}
  })
})()
