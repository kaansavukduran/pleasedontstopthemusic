// Dimensions and separation vectors are in centimetres. +Z faces the audience.
;(() => {
  'use strict';
  (globalThis.StageBuilders ||= []).push(function keyboardsAndPercussion(T,id) {
    if (!['piano','organ','drums','xylophone','vibes','accordion','marimba'].includes(id)) return;
    const root = new T.Group(), parts = [], motions = [];
    const pi = Math.PI, V = T.Vector3, up = new V(0,1,0);
    const group = (parent,x=0,y=0,z=0) => {
      const g = new T.Group();
      g.position.set(x,y,z); parent.add(g);
      return g;
    };
    function part(name,plain,explode) {
      const node = group(root);
      node.name = name;
      parts.push({node,name,plain,explode});
      return node;
    }
    const base = [0,0,0];
    const paint = (color,metalness=.05,roughness=.44) =>
      new T.MeshStandardMaterial({color,metalness,roughness});
    const black = paint(0x24252c,.26,.19), ebony = paint(0x101116,.08,.34);
    const brass = paint(0xe8ad51,.67,.3), steel = paint(0xb9c7d5,.65,.32);
    const copper = paint(0xb8713b,.48,.36), chrome = paint(0xf6e3bd,.54,.29);
    const oak = paint(0xa25427), walnut = paint(0x562a1d), maple = paint(0xe2ab65);
    const felt = paint(0x941d24), ivory = paint(0xfff4d8), rubber = paint(0x282a31);
    const cube = new T.BoxGeometry(), shaft = new T.CylinderGeometry(1,1,1,16);
    const bead = new T.SphereGeometry(1,16,10);
    const batches = new Map();
    // Group repeated hardware within each independently selectable assembly.
    function fixed(parent,geo,mat,x,y,z,w,h,d,rotation) {
      const k = parent.id+'/'+geo.id+'/'+mat.id;
      if (!batches.has(k)) batches.set(k,{parent,geo,mat,matrices:[]});
      const q = rotation instanceof T.Quaternion ? rotation :
        new T.Quaternion().setFromEuler(new T.Euler(...(rotation || [])));
      batches.get(k).matrices.push(new T.Matrix4().compose(new V(x,y,z),q,new V(w,h,d)));
    }
    const box = (parent,mat,...args) => fixed(parent,cube,mat,...args);
    const ball = (parent,mat,x,y,z,r,h=r,d=r) => fixed(parent,bead,mat,x,y,z,r,h,d);
    const cyl = (parent,mat,x,y,z,r,h,rotation) => fixed(parent,shaft,mat,x,y,z,r,h,r,rotation);
    function rod(parent,mat,r,a,b) {
      const u = new V(...a), v = new V(...b), mid = u.clone().lerp(v,.5);
      const dir = v.sub(u);
      fixed(parent,shaft,mat,mid.x,mid.y,mid.z,r,dir.length(),r,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
    }
    function mesh(parent,geo,mat,x=0,y=0,z=0) {
      const m = new T.Mesh(geo,mat);
      m.position.set(x,y,z); parent.add(m);
      return m;
    }
    const accidental = n => [1,3,6,8,10].includes(n%12);
    function scaleNotes(low,high,spacing) {
      const keys = [];
      let white = 0;
      for (let n=low;n<=high;n++) {
        const dark = accidental(n);
        keys.push({n,dark,x:white+(dark?0:.5)});
        if (!dark) white++;
      }
      for (const k of keys) k.x = (k.x-white/2)*spacing;
      return keys;
    }
    const glow = new T.Color(0xff7026);
    // A single draw per pipe rank or bar row. Keep pitch feedback local to each instance.
    function bank(parent,geo,capacity,metalness){
      const row=new T.InstancedMesh(geo,paint(0xffffff,metalness,.35),capacity);
      parent.add(row);
      let index=0;
      return (x,y,z,sx,sy,sz,color)=>{
        const i=index++, atRest=new T.Color(color);
        const transform=new T.Matrix4().makeScale(sx,sy,sz).setPosition(x,y,z);
        row.setMatrixAt(i,transform);
        row.setColorAt(i,atRest);
        let lit=false,previous=0;
        return (hit,dy=0)=>{
          if(dy!==previous){
            row.setMatrixAt(i,transform.setPosition(x,y+dy,z));
            row.instanceMatrix.needsUpdate=true;
            previous=dy;
          }
          if(hit!==lit){
            row.setColorAt(i,hit?glow:atRest);
            row.instanceColor.needsUpdate=true;
            lit=hit;
          }
        };
      };
    }
    // White and black levers turn about their back edge, about 10 mm at the front.
    function manual(parent,low,high,y,z,allowed=()=>true) {
      const keys = scaleNotes(low,high,2.35);
      const keybed = new T.InstancedMesh(cube,paint(0xffffff,.06,.28),keys.length);
      parent.add(keybed);
      const tmp = new T.Object3D();
      keys.forEach((k,i)=>{
        k.color=(k.dark?ebony:ivory).color;
        k.pos=i;
      });
      function move(k,down) {
        const d = k.dark?9.2:15.2;
        const angle = down?(k.dark?.077:.062):0;
        tmp.position.set(k.x,y+(k.dark?1.55:0)-Math.sin(angle)*d/2,z+Math.cos(angle)*d/2);
        tmp.rotation.x = angle;
        tmp.scale.set(k.dark?1.3:2.26,k.dark?1.36:1.7,d);
        tmp.updateMatrix();
        keybed.setMatrixAt(k.pos,tmp.matrix);
        keybed.setColorAt(k.pos,down?glow:k.color);
        k.down = down;
      }
      keys.forEach(k=>move(k,false));
      motions.push(pitches=>{
        let changed=false;
        for (const k of keys) {
          const down = allowed(k.n)&&pitches.includes(k.n);
          if(k.down!==down){move(k,down);changed=true}
        }
        if(changed) {
          keybed.instanceMatrix.needsUpdate=true;
          keybed.instanceColor.needsUpdate=true;
        }
      });
    }

    function grand() {
      const casework = part('Gövde ve ayaklar','Kavisli gövde ses tahtasını çevreler, üç ayak piyanonun ağırlığını taşır.',base);
      const sound = part('Ses tahtası','Tellerin titreşimini köprüden alan ince ahşap yüzey daha çok havayı titreştirir.',[0,35,0]);
      const strings = part('Teller ve döküm çerçeve','Tuşa basınca bir çekiç tellere vurur. Metal çerçeve gerili tellerin çekme kuvvetine dayanır.',[0,68,0]);
      const keys = part('Klavye','52 beyaz ve 36 siyah tuşun her biri içerideki bir çekici harekete geçirir.',[0,0,43]);
      const lid = part('Kapak ve dayanak','Dayanak kapağı açık tutar, kapak sesi dinleyiciye doğru yansıtır.',[-20,98,0]);
      const pedals = part('Pedallar','Sağ pedala basınca susturucular tellerden kalkar ve tuşları bıraksan bile ses sürer.',[0,0,58]);

      // The rim is hollow, built around the same bent outline as the board and lid.
      function outline(s) {
        const a = new T.Shape();
        a.moveTo(-73*s,-79*s);
        a.lineTo(-73*s,59*s);
        a.bezierCurveTo(-73*s,123*s,-4*s,112*s,14*s,73*s);
        a.bezierCurveTo(41*s,20*s,20*s,-17*s,73*s,-42*s);
        a.lineTo(73*s,-79*s);
        a.closePath();
        return a;
      }
      function panel(parent,m,y,s,height,hole=0) {
        const contour = outline(s);
        if (hole) contour.holes.push(outline(hole));
        const g = new T.ExtrudeGeometry(contour,{depth:height,bevelSize:.25,bevelThickness:.15,bevelSegments:2,curveSegments:18});
        g.rotateX(-pi/2);
        mesh(parent,g,m,0,y,0);
      }
      panel(casework,black,66,1,27,.942);
      panel(casework,brass,93,1,.55,.942);
      panel(casework,black,64,1.009,2,.926);
      panel(sound,maple,77,.935,2.5);
      panel(casework,walnut,75,.953,1.95,.9);
      panel(strings,brass,80,.926,3.6,.855);
      const points=outline(.85).getPoints(50);
      function backEdge(x) {
        let far = 65;
        for(let i=1;i<points.length;i++){
          const a=points[i-1],b=points[i];
          if((a.x<=x)!==(b.x<=x)) far=Math.min(far,-a.y-(x-a.x)*(b.y-a.y)/(b.x-a.x));
        }
        return far;
      }
      for(let j=0;j<88;j++){
        const x=-58+j*1.32, z=backEdge(x)+1;
        const count=j<12?1:j<29?2:3;
        for(let k=0;k<count;k++){
          const X=x+(k-(count-1)/2)*.35;
          rod(strings,j<25?copper:chrome,j<12?.17:.075,[X,84.5,z],[X,84.5,64]);
        }
        for(const end of [z,64])cyl(strings,steel,x,84,end,.4,1.8);
      }
      for(const x of [-48,-20,10,40]){
        const z=backEdge(x);
        box(strings,brass,x,86.5,(z+66)/2,3.2,4.8,66-z);
      }
      for(const x of [-67.75,67.75]){
        box(casework,black,x,75,92,10.5,20,26);
        box(casework,brass,x,84,105.1,10.4,.55,.5);
      }
      box(casework,black,0,66,92,146,6,26);
      box(casework,brass,0,68.8,105,142,.7,.6);
      box(keys,ebony,0,69.8,91,124,1.6,24);
      box(keys,felt,0,72,80.4,123,1.3,1.4);
      manual(keys,21,108,71.45,81.2);
      for(const [x,z] of [[-62,76],[62,76],[-44,-80]]){
        cyl(casework,brass,x,5,z,3.9,4);
        cyl(casework,ebony,x,2.5,z,2.5,4,[0,0,pi/2]);
        const foot=new T.CylinderGeometry(8.8,4,55,4,1,false,pi/4);
        mesh(casework,foot,black,x,34.5,z);
        for(const y of [8,12,56])cyl(casework,brass,x,y,y<20?4.35:7,.65);
        box(casework,black,x,61,z,17,6,17);
      }
      for(const x of [-10,10]){
        box(pedals,black,x,37,77,4.5,54,6);
        rod(pedals,brass,.64,[x,11,75],[x,63,37]);
      }
      box(pedals,black,0,10,77,32,7,11);
      for(const x of [-8,0,8]){
        cyl(pedals,brass,x,39,80,.63,51);
        box(pedals,brass,x,7,87,3.3,1.8,14);
        ball(pedals,brass,x,7,94,2.1,1,3.4);
      }
      // The lyre is mounted under the keybed.
      box(pedals,black,0,64,77,31,2,10);
      const pivot=group(lid,-73,94,0);
      pivot.rotation.z=.56;
      const cover=group(pivot,73,0,0);
      panel(cover,black,0,1.013,3);
      panel(cover,brass,-.4,1.016,.35,.997);
      rod(lid,black,1.45,[67,93,50],[-73+133*Math.cos(.56),94+133*Math.sin(.56),50]);
      for(const z of [-40,4,52])cyl(lid,brass,-73,94,z,1.4,11,[pi/2,0,0]);
    }

    function organ() {
      const body = part('Ahşap gövde','Ahşap iskelet klavyeleri ve boruları taşır.',base);
      const wind = part('Hava sandığı','Bir tuşa bastığında içindeki valf açılır ve seçili borulara hava gider.',[0,23,0]);
      const pipes = part('Borular','Borudaki hava titreşerek ses üretir. Aynı tür borulardan uzun olanı daha kalın ses verir.',[0,62,0]);
      const manuals = part('Klavyeler','İki el klavyesi farklı boru gruplarını ayrı ayrı çalmana izin verir.',[0,0,38]);
      const feet = part('Pedal klavyesi','Ayaklarınla çaldığın bu uzun tuşlar genellikle en kalın sesleri verir.',[0,0,55]);
      const stops = part('Ses seçim düğmeleri','Bir düğmeyi çekince o boru grubu devreye girer ve sesin rengi değişir.',[0,0,25]);
      box(body,walnut,0,57,-22,136,114,39);
      for(const side of [-1,1]){
        const x=side*59;
        box(body,oak,x,56,12,16,112,29);
        box(body,walnut,x,52,27,12,83,1);
        box(body,oak,x,3,12,19,6,32);
        box(body,brass,x,6,12,18,1,31);
        for(let row=0;row<4;row++)for(let col=0;col<2;col++){
          const a=x+col*5-2.5,b=74+row*8;
          cyl(stops,brass,a,b,29.3,.95,4,[pi/2,0,0]);
          cyl(stops,ebony,a,b,31.5,2.2,2.8,[pi/2,0,0]);
          cyl(stops,ivory,a,b,33,1.8,.4,[pi/2,0,0]);
        }
        for(const k of [-1,1])box(body,maple,x+6.7*k,54,27,.7,96,1);
      }
      box(body,oak,0,113,10,135,8,34);
      box(body,brass,0,117,10,134,.7,34);
      box(body,oak,0,69,13,102,5,32);
      box(body,walnut,0,75,11,101,5,6);
      box(body,walnut,0,83,2,95,29,6);
      for(let i=0;i<2;i++){
        const y=72+i*6,z=19-i*10;
        box(manuals,walnut,0,y,z+7,101,1,17);
        manual(manuals,36,96,y+1.35,z,n=>i?n>71:n<=71);
        for(const x of [-47,47])box(manuals,oak,x,y+2.6,z+7,7,5,17);
        box(manuals,felt,0,y+2,z-.6,87,1,.8);
      }
      box(feet,walnut,0,1.4,22,96,2.8,45);
      for(const {x,dark} of scaleNotes(36,67,4.6))
        box(feet,dark?ebony:maple,x,dark?6:4,dark?11:22,dark?2:3,2.4,dark?16:42);
      box(wind,oak,0,120,-9,142,6,65);
      box(wind,walnut,0,124,-9,148,2,69);
      box(wind,brass,0,125.7,-9,146,1.4,67);
      const cone=new T.CylinderGeometry(1,.23,1,16);
      // A symmetrical façade with taller side towers. Mouth and upper lip face +Z.
      const rank=[],pipe=bank(pipes,shaft,40,.6);
      for(let row=0;row<2;row++){
        const N=row?23:17, spacing=139/N, r=spacing*.42;
        for(let j=0;j<N;j++){
          const x=(j-(N-1)/2)*spacing, z=row?-17:10;
          const height=row ? 98-42*Math.abs(x)/69 :
            49+Math.max(0,33-Math.abs(x)*1.25,70-Math.abs(Math.abs(x)-52)*3.2);
          fixed(pipes,cone,steel,x,135.4,z,r,18,r);
          rank.push(pipe(x,144.4+height/2,z,r,height,r,row?0x94a6b5:0xe6d6b8));
          for(const y of [144.4,155,144.4+height])cyl(pipes,brass,x,y,z,r+.22,1);
          cyl(pipes,ebony,x,144.98+height,z,r*.83,.2);
          box(pipes,ebony,x,151,z+r,r*1.23,3,.25);
          box(pipes,brass,x,153,z+r,r*1.38,1,.55);
        }
      }
      motions.push(pitches=>{
        rank.forEach((light,i)=>light(pitches.some(p=>(p-36)%rank.length===i)));
      });
    }

    // Piano accordion, treble on the player's right. Only the bass end
    // moves as the bellows open. Keep the disassembly handles stationary.
    function accordion(){
      const casework=part('Tiz gövde','Sağ elin çaldığı bölümde hava, tuşlarla açılan kanallardan metal dilciklere ulaşır.',base);
      const keys=part('Piyano tuşları','Tuşa basınca bir hava yolu açılır. Ses duyabilmek için aynı anda körüğü de hareket ettirmen gerekir.',[-17,0,6]);
      const grille=part('Ses ızgarası','Delikli kapak içerideki mekanizmayı korurken sesin dışarı yayılmasını sağlar.',[0,6,16]);
      const folds=part('Körük','Körüğü açıp kapatınca hava metal dilcikleri titreştirir. Hava basıncını değiştirerek sesi güçlendirebilirsin.',[12,0,0]);
      const bass=part('Bas gövde','Sol elinle bu gövdeyi hareket ettirerek körüğü çalıştırırsın. Yanındaki kayış eline destek olur.',[24,0,0]);
      const buttons=part('Bas düğmeleri','Bu düzende bazı düğmeler tek bas sesi, bazıları tek dokunuşla bir akor verir.',[24,0,14]);
      const red=paint(0xae282a,.25,.24), burgundy=paint(0x621b24), cream=paint(0xf1cca3);
      const bellows=group(folds,-6), chest=group(bass), bassKeys=group(buttons);
      for(const [end,x,w] of [[casework,-15.5,19],[chest,20,12]]){
        box(end,red,x,22.5,0,w,43,18);
        for(const side of [-1,1]){
          const edge=x+side*(w/2-.43);
          box(end,chrome,edge,22.5,0,.43,43,18.3);
          for(const z of [-6,6])cyl(end,rubber,edge, .5,z,.88,1);
          for(const y of [2,43])box(end,brass,x,y,0,w+.14,.39,18.25);
        }
      }
      const keyboard=group(keys,-13,22.5,9.75);
      keyboard.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(
        new V(0,-1,0),new V(0,0,1),new V(-1,0,0)));
      keyboard.scale.setScalar(.73);
      box(keys,ebony,-18.6,22.5,9.1,12.4,38.7,.42);
      manual(keyboard,53,89,0,0);
      box(grille,ebony,-10,22.5,9.25,5.5,35,.45);
      for(let row=0;row<24;row++){
        const y=6.75+row*1.36;
        box(grille,chrome,-10,y,9.56,5,.42,.38,[0,0,.16]);
      }
      for(const y of [8,22.5,37])ball(grille,brass,-10,y,9.92,.76,.76,.31);
      // Folded cloth and the reinforcing edges of sixteen pleats.
      box(bellows,burgundy,10,22.5,0,20,37.8,14.2);
      for(let i=0;i<16;i++){
        const x=.625+1.25*i;
        for(const sign of [-1,1]){
          box(bellows,ebony,x,22.5,sign*7.88,.68,40.5,1.64);
          box(bellows,ebony,x,22.5+sign*19.5,0,.68,1.5,17.4);
          box(bellows,cream,x,22.5,sign*8.73,.22,40.5,.15);
          box(bellows,cream,x,22.5+sign*20.26,0,.22,.15,17.5);
        }
      }
      box(bassKeys,ebony,20,22.5,9.22,10.4,36,.55);
      for(let col=0;col<6;col++)for(let row=0;row<16;row++){
        const x=16+col*1.6,y=22.5+(row-7.5)*1.91+(col-2.5)*.65;
        cyl(bassKeys,ivory,x,y,9.87,.51,.8,[pi/2,0,0]);
      }
      box(chest,ebony,28.8,22.5,-1,1,33,6);
      for(const y of [6.5,38.5])box(chest,ebony,27.2,y,-1,3.3,1,6);
      let last=null, elapsed=0;
      motions.push((pitches,time,age)=>{
        if(!pitches.length){last=null;elapsed=0}
        else {
          elapsed+=last===null?Math.min(age,.2):Math.max(0,Math.min(time-last,.2));
          last=time;
        }
        const span=3.5*(1-Math.cos(elapsed*2.7));
        bellows.scale.x=1+span/20;
        chest.position.x=bassKeys.position.x=span;
      });
    }

    function striker(parent,soft,index) {
      const stick=group(parent);
      const r=soft===null?.87:soft?2:1.48;
      cyl(stick,maple,0,0,-18,.58,36,[pi/2,0,0]);
      ball(stick,maple,0,0,-36,.58);
      ball(stick,soft===null?maple:soft?ivory:ebony,0,0,0,r,r,soft===null?1.3:r);
      if(soft)for(const off of [-.72,0,.72])cyl(stick,oak,0,0,off,2.02-Math.abs(off)*.29,.22,[pi/2,0,0]);
      return (x,y,z,age,rest)=>{
        const rebound=rest?0:Math.sin(Math.min(1,age*6)*pi*.75);
        stick.position.set(x,y+r+rebound*8,z);
        stick.rotation.y=rest?pi/2:(index%2?-1:1)*.38;
        stick.rotation.x=rest?0:.44-rebound*.32;
      };
    }

    function bars() {
      const vibes=id==='vibes', marimba=id==='marimba';
      const body=part('Taşıyıcı iskelet','Ayaklar çubukları çalabileceğin yükseklikte tutar. Askılar çubukların serbestçe titreşmesini sağlar.',base);
      const whites=part('Doğal ses çubukları',vibes?'Alt sıradaki metal çubuklar piyanodaki beyaz tuşların seslerini verir.':'Alt sıradaki ahşap çubuklar piyanodaki beyaz tuşların seslerini verir.',[0,27,12]);
      const blacks=part('Değiştirilmiş ses çubukları','Üst sıradaki çubuklar piyanodaki siyah tuşlar gibi aradaki sesleri verir.',[0,43,-10]);
      const tubes=part('Rezonatörler','Her çubuğun altındaki borunun içinde hava titreşir ve ses daha güçlü duyulur.',[0,0,53]);
      const sticks=part('Tokmaklar',marimba?'İplik sarılı tokmaklar ahşap çubukları titreştirir. Her elde iki tokmakla dört sesli bir akor çalabilirsin.':vibes?'Yumuşak iplik sarılı başlık metale vurduğunda yuvarlak bir ses çıkarır.':'Sert tokmak başı ahşap çubuktan parlak ve kısa bir ses çıkarır.',[13,70,13]);
      const low=marimba?45:vibes?53:65, high=marimba?96:vibes?89:108, gap=marimba?5.7:vibes?5.3:4.6;
      const keys=scaleNotes(low,high,gap), w=keys.at(-1).x+gap/2+3;
      const length=x=>marimba?39-19*x/w:32-12*x/w;
      const zAt=(x,dark)=>(dark?-1:1)*(length(x)/2+1);
      const resonator=new T.CylinderGeometry(1,1,1,18,1,true);
      const gold=paint(0xd4a450,.62,.32), cart=vibes?steel:walnut;
      const notes=[];
      const natural=bank(whites,cube,keys.filter(k=>!k.dark).length,vibes?.52:.07);
      const altered=bank(blacks,cube,keys.filter(k=>k.dark).length,vibes?.52:.07);
      for(const side of [-1,1]){
        const x=side*w,span=length(x)+2;
        box(body,cart,x,82,0,5,7,span*2);
        for(const k of [-1,1]){
          const z=k*(span-6);
          box(body,ebony,x,4,z,4,4,4);
          cyl(body,rubber,x,3,z,3,2,[0,0,pi/2]);
          cyl(body,steel,x,3,z,1.1,2.4,[0,0,pi/2]);
          rod(body,cart,2.1,[x,6,z],[x,81,z*.76]);
          rod(body,steel,1.6,[x,21,z*.96],[x*.7,21,0]);
        }
        box(body,cart,x,21,0,4,4,(span-6)*2);
      }
      box(body,cart,0,21,0,w*2,4,4);
      for(const dark of [false,true]){
        const sign=dark?-1:1, h=dark?92:87;
        for(const ratio of [.2,.8]){
          const at=x=>sign*(length(x)*ratio+1);
          rod(body,cart,1.18,[-w,83,at(-w)],[w,83,at(w)]);
          rod(body,ebony,.3,[-w,h-1.45,at(-w)],[w,h-1.45,at(w)]);
          for(const k of keys.filter(k=>k.dark===dark)){
            const x=k.x+gap/2;
            cyl(body,steel,x,(h+82)/2,at(x),.22,h-82);
          }
        }
      }
      for(const {n,x,dark} of keys){
        const l=length(x),z=zAt(x,dark),y=dark?92:87;
        // The low A of this marimba has a roughly 78 cm quarter-wave resonator.
        const h=marimba?78*2**(-(n-low)/12):6+54*2**(-(n-low)/12), r=gap*.413;
        fixed(tubes,resonator,marimba?black:vibes?gold:copper,x,83-h/2,z,r,h,r);
        for(const v of [83,83-h])cyl(tubes,brass,x,v,z,r+.1,.65);
        cyl(tubes,ebony,x,83.4,z,r-.19,.1);
        const color=vibes?(dark?0xca9d58:0xedd196):n%2?0x98482c:0x763623;
        const update=(dark?altered:natural)(x,y,z,gap-.51,2.3,l,color);
        notes.push({n,update,x,y,z});
      }
      const tools=(marimba?[0,1,2,3]:[0,1]).map(i=>striker(sticks,vibes||marimba,i));
      // Webbing rails carry both ranks of resonators.
      for(const side of [-1,1])rod(tubes,cart,.88,[-w,82,zAt(-w,side<0)],[w,82,zAt(w,side<0)]);
      // Rest the mallets on a felt-lined tray behind the bars.
      const tray=marimba?-55:-38, depth=marimba?18:9;
      box(body,cart,0,89,tray,44,2,depth);
      box(body,rubber,0,90.25,tray,44,.5,depth);
      for(const x of [-20,20])rod(body,cart,1,[x,83,-length(x)*.8-1],[x,89,tray]);
      if(vibes){
        const pedal=part('Susturma pedalı','Pedala bastığında keçe çubuklardan ayrılır. Pedalı bırakınca keçe sesi keser.',[0,0,42]);
        box(pedal,ebony,0,3,16,9,2,28,[.09,0,0]);
        rod(pedal,steel,.8,[0,4,9],[0,83,0]);
        box(pedal,rubber,0,84.9,0,w*1.94,2,4);
        const motor=part('Titreşim motoru','Motor boru ağızlarındaki diskleri döndürerek sesin düzenli aralıklarla güçlenip zayıflamasını sağlar.',[23,0,0]);
        box(motor,black,w+5,78,0,7,12,15);
        for(const s of [-1,1]){
          const wheel=group(motor,w+9,78,s*3.8);
          cyl(wheel,brass,0,0,0,3.4,1,[0,0,pi/2]);
          box(wheel,ebony,.6,0,0,.4,5.3,.7);
          motions.push((p,time)=>{wheel.rotation.x=p.length?time*9:0});
        }
      }
      motions.push((pitches,time,age)=>{
        let count=0;
        for(const note of notes){
          const {n,update,x,y,z}=note;
          const hit=pitches.some(p=>{
            if(!Number.isFinite(p))return false;
            if(p<low)p+=12*Math.ceil((low-p)/12);
            if(p>high)p-=12*Math.ceil((p-high)/12);
            return p===n;
          });
          const dy=hit?.29*Math.sin(age*138)*Math.exp(-age*13):0;
          update(hit,dy);
          if(hit&&count<tools.length)tools[count++](x,y+dy+1.15,z,age,false);
        }
        for(;count<tools.length;count++)tools[count](18,90.5,tray+(count-(tools.length-1)/2)*4.3,0,true);
      });
    }

    function drums() {
      const kick=part('Bas davul','Ayağınla pedala basınca tokmak büyük deriye vurur ve kalın bir ses çıkar.',base);
      const snare=part('Trampet','Alt deriye değen ince teller her vuruşta titreşerek cızırtılı bir ses katar.',[40,14,-28]);
      const toms=part('Tomlar','Çapları farklı davullar arasında geçiş yaparak ince ve kalın sesleri art arda çalabilirsin.',[-10,54,-17]);
      const hats=part('Hi-hat','Pedal iki zili birbirine yaklaştırır. Açıkken uzun, kapalıyken daha kısa bir ses duyarsın.',[44,0,-23]);
      const cymbals=part('Ziller','Bagetin metal diskin kenarına veya ortasındaki kubbeye vurması farklı sesler çıkarır.',[0,70,14]);
      const sticks=part('Bagetler','Bageti çok sıkmadan tutarsan ucu deriye vurduktan sonra geri seker.',[22,72,-34]);
      const finish=paint(0x923726,.26,.26);
      const targets = new Map();
      const hoop=new T.TorusGeometry(1,.031,6,40);
      function drum(parent,name,x,y,z,r,h) {
        const bass=parent===kick;
        const assembly=group(parent,x,y,z);
        if(bass)assembly.rotation.x=pi/2;
        cyl(assembly,parent===snare?steel:finish,0,0,0,r,h);
        const headMat=paint(bass?0x2c2e33:0xeedec6,.08,.57);
        const skin=mesh(assembly,shaft,headMat,0,h/2+.12,0);
        skin.scale.set(r-.4,.25,r-.4);
        cyl(assembly,ivory,0,-h/2-.1,0,r-.4,.2);
        for(const sign of [-1,1]){
          fixed(assembly,hoop,chrome,0,sign*h/2,0,r,r,r,[pi/2,0,0]);
          cyl(assembly,bass?maple:steel,0,sign*(h/2-1),0,r+.52,1.8);
          cyl(assembly,brass,0,sign*(h/2-2.5),0,r+.1,.55);
        }
        for(let i=0;i<10;i++){
          const a=i*pi/5,c=Math.cos(a)*(r+.87),s=Math.sin(a)*(r+.87);
          cyl(assembly,steel,c,0,s,.28,h+1);
          for (const e of [-1,1]){
            cyl(assembly,chrome,c,e*h*.25,s,.91,3);
            cyl(assembly,steel,c,e*h*.5,s,.67,1.5);
          }
        }
        if(parent===snare)for(let i=-5;i<=5;i++)
          box(assembly,steel,i*.6,-h/2-.4,0,.22,.2,2*r-1);
        targets.set(name,{x,y:y+h/2+.25,z,move(hit,age){
          const pulse=hit?Math.exp(-12*age):0;
          skin.position.y=h/2+.12+pulse*Math.sin(142*age)*.24;
          skin.material.emissive.setRGB(pulse*.86,pulse*.23,.025*pulse);
        }});
      }
      function stand(parent,x,z,h,r) {
        cyl(parent,steel,x,h/2+2,z,1.05,h-4);
        cyl(parent,chrome,x,h*.35,z,1.41,h*.56);
        for(const y of [10,25,h*.63])cyl(parent,ebony,x,y,z,1.96,2.4);
        for(let i=0;i<3;i++){
          const dx=Math.sin(i*2*pi/3)*r,dz=Math.cos(i*2*pi/3)*r;
          rod(parent,steel,1.1,[x,26,z],[x+dx,1.5,z+dz]);
          rod(parent,steel,.65,[x,11,z],[x+dx*.62,11,z+dz*.62]);
          ball(parent,rubber,x+dx,1.5,z+dz,2.1,1.5,2.1);
        }
      }
      drum(kick,'kick',0,30,7,28,40);
      for(const s of [-1,1]){
        rod(kick,steel,1,[s*23,18,21],[s*31,1.6,28]);
        ball(kick,rubber,s*31,1.6,28,2,1.6,2);
      }
      box(kick,ebony,0,1,-24,10,2,26);
      box(kick,steel,0,3,-25,7,1,22,[.15,0,0]);
      const beater=group(kick,0,4,-16);
      cyl(beater,steel,0,11,0,.65,22);
      ball(beater,ivory,0,22,0,3);
      drum(toms,'high',16,73,0,13,20);
      drum(toms,'mid',-16,73,0,15,23);
      rod(toms,steel,1.45,[0,58,2],[0,69,2]);
      rod(toms,steel,1.3,[-16,69,2],[16,69,2]);
      drum(toms,'floor',-51,42,-1,19,36);
      for(let i=0;i<3;i++){
        const x=-51+Math.cos(i*2*pi/3)*19,z=-1+Math.sin(i*2*pi/3)*19;
        cyl(toms,steel,x,20,z,.92,38);
        ball(toms,rubber,x,1.4,z,1.4);
      }
      stand(snare,35,-27,51,16);
      drum(snare,'snare',35,58,-27,17,14);
      const disc=new T.LatheGeometry([[0,.14],[.15,.132],[.24,.066],[.5,.035],[1,0],[1,-.012],[.24,.05],[0,.12]].map(v=>new T.Vector2(...v)),48);
      function cymbal(parent,name,x,y,z,r,tilt){
        const pair=parent===hats;
        stand(parent,x,z,y+6,pair?15:18);
        const m=paint(0xe0a348,.65,.32);
        const disk=mesh(parent,disc,m,x,y,z);
        disk.scale.setScalar(r);
        if(pair){
          fixed(parent,disc,brass,x,y-3,z,r,r,r,[pi,0,0]);
          box(parent,ebony,x,2.05,z-8,6,1.5,21,[.12,0,0]);
        }
        cyl(parent,ebony,x,y+r*.14+1,z,1.85,1.8);
        cyl(parent,steel,x,y+r*.14+2.6,z,1.55,1.4);
        targets.set(name,{x:x+r*.46,y:y+r*.04,z,move(hit,age,pitches){
          const pulse=hit?Math.exp(-age*6):0;
          disk.rotation.x=tilt+pulse*Math.cos(age*51)*.11;
          disk.position.y=y+(pair&&hit&&!pitches.includes(46)?-2.3:0);
          disk.material.emissive.setRGB(pulse*.65,pulse*.17,0);
        }});
      }
      cymbal(hats,'hat',66,94,-23,17,0);
      cymbal(cymbals,'ride',-57,105,24,24,.15);
      cymbal(cymbals,'crash',47,113,18,21,.22);
      const tools=[0,1].map(i=>striker(sticks,null,i));
      const midi={kick:[35,36],snare:[37,38,39,40],hat:[42,44,46],floor:[41,43],mid:[45,47],high:[48,50],ride:[51,53,59],crash:[49,52,55,57]};
      const names=Object.keys(midi);
      motions.push((pitches,time,age)=>{
        const active=pitches.map(p=>names.find(k=>midi[k].includes(p))||names[p%names.length]);
        beater.rotation.x=active.includes('kick')?-.45*(1-Math.exp(-age*13)):-.45;
        let count=0;
        for (const [name,t] of targets) {
          const hit=active.includes(name);
          t.move(hit,age,pitches);
          if(hit&&name!=='kick'&&count<2)tools[count++](t.x,t.y,t.z,age,false);
        }
        for(;count<2;count++)tools[count](53,65.97,-29+count*5,0,true);
      });
    }

    if(id==='piano')grand();
    else if(id==='organ')organ();
    else if(id==='drums')drums();
    else if(id==='accordion')accordion();
    else bars();
    for (const {parent,geo,mat,matrices} of batches.values()) {
      if(matrices.length===1){
        const m=mesh(parent,geo,mat);
        matrices[0].decompose(m.position,m.quaternion,m.scale);
      }else{
        const row=new T.InstancedMesh(geo,mat,matrices.length);
        matrices.forEach((matrix,i)=>row.setMatrixAt(i,matrix));
        parent.add(row);
      }
    }
    batches.clear();
    // Isolate materials so fading one part never affects another.
    for (const {node} of parts){
      const local=new Map();
      node.traverse(obj=>{
        if(!obj.isMesh)return;
        if(!local.has(obj.material))local.set(obj.material,obj.material.clone());
        obj.material=local.get(obj.material);
      });
    }
    let resting=false;
    function animate(pitches=[],time=0,age=0) {
      if(resting&&!pitches.length)return;
      resting=!pitches.length;
      const t=Number.isFinite(age)?Math.max(0,age):0;
      for(const motion of motions)motion(pitches,time,t);
    }
    animate([],0,0);
    return {root,parts,animate};
  });
})();
