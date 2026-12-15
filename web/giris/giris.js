
'use strict';
const el=id=>document.getElementById(id);
const icon=(p)=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9">'+p+'</svg>';
const prev=icon('<path d="M20 12H4m7-7-7 7 7 7"/>'),next=icon('<path d="M4 12h16m-7-7 7 7-7 7"/>'),start=icon('<path fill="currentColor" d="m5 3 15 9-15 9Z"/>'),square=icon('<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>'),info=icon('<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>'),undo=icon('<path d="M4 4v6h6M4.5 9A8.5 8.5 0 1 1 5 17"/>');
const pages=[
['Üç sesi tanı','Do, Mi ve Sol tuşlarına sırayla bas. Duyduğun seslerin notalarını beş çizgide takip et.','Bu beş çizgiye porte denir. Ses inceldikçe nota yukarı çıkar. Sol anahtarı, alttan ikinci çizginin Sol olduğunu gösterir.'],
['Bir akor kur','Do, Mi ve Sol tuşlarını tek tek seç. Üçünü seçtiğinde sesleri birlikte duyacaksın.','Birlikte duyulan bu üç ses Do majör akorunu oluşturur. Aynı anda çalınan notaları portede üst üste yazarız.'],
['Tek tuşluk fark','Mi’nin hemen solundaki siyah tuşa bas. Sonra tekrar Mi’ye dön. İki akoru karşılaştır.','Bemol, sesi yarım ses kalınlaştırır. Mi yerine Mi bemol çalınca Do majör, Do minör olur. Do ve Sol yerinde kalır.'],
['Kulağını sına','İki akoru dinle. İkincisinde sadece ortadaki ses değişiyor. Bu ses inceldi mi, kalınlaştı mı?','Önce ilk akorun ortasındaki sesi mırıldan. İkinci akor çalınca aynı sesi takip et. Ses yukarı mı gidiyor, aşağı mı?'],
['Sesleri paylaştır','Çello, viyola ve kemanı dinle. Her geçişte bir çalgı yarım ses ilerliyor. Sonra topluluğu dinle.','Altı akordan sonra başa dönüyoruz. Buna heksatonik döngü denir. Hangi sesi hangi çalgının çalacağını seçmek orkestrasyonun bir parçasıdır.'],
['Dört vuruş senin','Dört tuşa istediğin sırayla bas. Aynı tuşu tekrar seçebilirsin. Ezgini dinle, son sesini değiştir.','Vuruş, müziğin düzenli nabzıdır. Burada her ses bir vuruş sürer. Dört vuruş sayarak ezgine eşlik et.']
];
let large=false,chunk=0;
const smallCopy=[
['Bas ve dinle. Do, Mi, Sol.','Beş çizgiye porte denir.','İnce sesler yukarı yazılır.','Sol, alttan ikinci çizgide.'],
['Do, Mi ve Sol’u seç.','Bu üç ses birlikte bir akor.','Adı Do majör.','Sesler üst üste yazılır.'],
['Mi’nin solundaki siyah tuşa bas.','Mi, Mi bemole indi.','Bu iniş yarım sestir.','Do majör, Do minör oldu.'],
['Orta ses hangi yöne gitti?','İki akoru dinle.','Ortadaki sesi mırıldan.','İnceliyor mu, kalınlaşıyor mu?'],
['Yaylıları ve topluluğu dinle.','Her adımda bir ses değişir.','Altı akorla başa döneriz.','Adı heksatonik döngü.'],
['Dört tuşa bas ve dinle.','Bir tuş bir vuruş sürüyor.','Yeni tuş son sesi değiştirir.','Ezgine dört vuruşla eşlik et.']
];
let step=0,detail=false,sequence=[],chosen=[],flat=false,changed=false,back=false,answered=false,heard=false,full=false,position=0,melody=[],playing=false,flash=[],handle=0,stopAt=0,context,voices=[],read=0;
const mp3=el('recording'),ink='#212225',red='#bc3d10';
const names=['Do','Do♯','Re','Mi♭','Mi','Fa','Fa♯','Sol','Sol♯','La','Si♭','Si','Do'];
const spoken=['Do','Do diyez','Re','Mi bemol','Mi','Fa','Fa diyez','Sol','Sol diyez','La','Si bemol','Si','İnce Do'];
const noteY=[150,150,140.5,131,131,121.5,121.5,112,112,102.5,93,93,83.5];
const task=[0,4,7],chord=()=>flat?[0,3,7]:task;
const steps=['Do majör','Do minör','La♭ majör','La♭ minör','Mi majör','Mi minör','Do majör'];
const trio=[['Keman','Sol','Sol','La♭','La♭','Sol♯','Sol','Sol'],['Viyola','Mi','Mi♭','Mi♭','Mi♭','Mi','Mi','Mi'],['Çello','Do','Do','Do','Do♭','Si','Si','Do']];
function say(t){el('hint').textContent=t}
function text(x,y,s,size=24,col=ink){return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" fill="'+col+'">'+s+'</text>'}
function draw(){
 const staff=el('staff');
 let a='',alt='';
 if(step===4){
  const j=position;
  for(let i=0;i<7;i++){
   const x=48+84*i;
   if(i===j)a+='<rect x="'+(x-39)+'" y="9" width="78" height="180" rx="10" fill="#ffdec6"/>';
   a+=text(x,47,['C','Cm','A♭','A♭m','E','Em','C'][i],25,i===j?red:ink);
  }
  [[0,0,1,1,1,0,0],[0,-1,-1,-1,0,0,0],[0,0,0,-1,-1,-1,0]].forEach((ps,r)=>{
   const points=ps.map((p,i)=>[48+84*i,87+36*r-p*15]);
   a+='<polyline fill="none" stroke="#a59c8b" stroke-width="3" points="'+points.map(b=>b.join(',')).join(' ')+'"/>';
   points.forEach(([x,y],i)=>{a+='<circle cx="'+x+'" cy="'+y+'" r="'+(i===j?9:6)+'" fill="'+(i===j?red:ink)+'"/>'})
  });
  alt=steps.join(', ');el('paperMeta').textContent=steps[j];el('paperName').textContent=full?'Topluluk':'Yaylı üçlüsü';
  el('ensemble').querySelector('.voices').innerHTML=trio.map(row=>'<span>'+row[0]+'</span><span class="line" aria-hidden="true">'+steps.map((s,i)=>'<i class="'+(i===j?'now':'')+'"></i>').join('')+'</span><b>'+row[j+1]+'</b>').join('');
  el('trio').setAttribute('aria-pressed',!full);el('tutti').setAttribute('aria-pressed',full);
 } else if(step===3&&!answered){
  for(let i=0;i<2;i++){
   let x=176+248*i;
   for(let j=-8;j<=8;j++){
    const h=6+Math.abs(Math.sin((j+1.3)*.82))*Math.max(4,70-8*Math.abs(j));
    a+='<path d="M'+(x+j*11)+' '+(91-h)+'v'+(2*h)+'" stroke="'+(playing&&position===i?red:ink)+'" stroke-linecap="round" stroke-width="6"/>'
   }
   a+=text(x,190,i+1+'. akor',25);
  }
  alt='İki akorun sırasını dinle';
 }else{
  for(let i=0;i<5;i++)a+='<path d="M12 '+(55+i*19)+'H588" stroke="#343331" stroke-width="1.7"/>';
  a+='<path d="M12 55v76M588 55v76" stroke="'+ink+'" stroke-width="2.4"/><path transform="translate(27 131) scale(.076 -.076)" fill="'+ink+'" d="M314 801Q300 854 291.0 906.0Q282 958 282 1012Q282 1059 288.5 1100.5Q295 1142 307 1177Q320 1217 341.0 1252.5Q362 1288 385.5 1311.0Q409 1334 427 1334Q451 1334 493 1249Q514 1206 524.0 1156.0Q534 1106 534 1049Q534 978 515.0 907.5Q496 837 459.5 775.0Q423 713 372 666L407 498Q422 500 432.0 501.0Q442 502 447 502Q508 502 556.0 467.5Q604 433 632.5 377.0Q661 321 661 254Q661 177 621.5 115.5Q582 54 503 25Q508 8 532 -117Q538 -147 541.0 -164.5Q544 -182 545.0 -195.0Q546 -208 546 -225Q546 -275 521.5 -314.5Q497 -354 455.5 -376.0Q414 -398 363 -398Q311 -398 271.0 -378.5Q231 -359 208.0 -324.5Q185 -290 185 -245Q185 -197 211.5 -165.0Q238 -133 287 -133Q329 -133 355.5 -163.5Q382 -194 382 -236Q382 -272 357.0 -299.0Q332 -326 292 -326H282Q308 -365 364 -365Q433 -365 472.0 -320.0Q511 -275 511 -205Q511 -188 507.0 -159.5Q503 -131 493 -91Q483 -51 477.5 -25.0Q472 1 470 12Q436 2 390 2Q304 2 222 52Q142 102 96.0 184.0Q50 266 50 361Q50 451 91 530Q132 609 192.5 675.0Q253 741 314 801ZM341 826Q364 838 390.0 870.5Q416 903 440.0 945.0Q464 987 479.0 1029.5Q494 1072 494 1106Q494 1142 483.0 1163.0Q472 1184 445 1184Q421 1184 398.5 1162.0Q376 1140 358.5 1103.5Q341 1067 331.0 1022.0Q321 977 321 930Q321 898 327.5 872.0Q334 846 341 826ZM398 379Q371 373 347.0 353.5Q323 334 308.5 306.5Q294 279 294 248Q294 223 307.0 196.5Q320 170 339 154Q352 142 365 136Q380 129 380 123Q380 120 370 117Q332 126 301.5 151.0Q271 176 253.5 211.5Q236 247 236 287Q236 330 253.5 370.0Q271 410 302.5 442.0Q334 474 374 490L345 641Q229 547 174.5 456.5Q120 366 120 277Q120 212 154.0 156.0Q188 100 247.0 65.5Q306 31 380 31Q400 31 420.5 35.0Q441 39 464 45ZM495 55Q593 97 593 227Q593 270 571.0 305.5Q549 341 512.0 362.0Q475 383 429 383Z"/>';
  const seen=new Map();
  function entry(x,ns,label,active){
   const col=active?red:ink;
   if(ns.length){
    const yy=ns.map(n=>noteY[n]);let lo=Math.max(...yy),hi=Math.min(...yy);
    if(lo===150)a+='<path d="M'+(x-22)+' 150h44" stroke="'+ink+'" stroke-width="2.2"/>';
    a+='<path d="M'+(x+11.3)+' '+(lo-2)+'V'+(hi-62)+'" stroke="'+col+'" stroke-width="2.8"/>';
    ns.forEach((n,i)=>{
     const accidental=[1,3,6,8,10].includes(n)?([3,10].includes(n)?'♭':'♯'):'';
     if(accidental!== (seen.get(yy[i])||''))a+=text(x-27,yy[i]+10,accidental||'♮',36,col);
     seen.set(yy[i],accidental);
     a+='<ellipse cx="'+x+'" cy="'+yy[i]+'" rx="13" ry="8.7" transform="rotate(-22 '+x+' '+yy[i]+')" fill="'+col+'"/>';
    })
   }else a+='<path d="M'+(x-13)+' 115h26" stroke="#b8aa97" stroke-width="5" stroke-linecap="round"/>';
   a+=text(x,194,label,ns.length>1?23:26,col)
  }
  if(step===0){task.forEach((n,i)=>entry(168+i*166,[n],names[n],playing?i===position:sequence.includes(n)));alt='Sol anahtarında sırayla Do, Mi, Sol'}
  else if(step===1){
   entry(334,chosen.length&&!playing?chosen:task,chosen.length&&!playing?chosen.slice().sort((a,b)=>a-b).map(n=>names[n]).join(' + '):'Do majör',playing||chosen.length===3);
   alt='Do, Mi, Sol. Do majör akoru'
  }else if(step===2||step===3){
   const rev=step===3&&back;
   [rev,!rev].forEach((minor,i)=>entry(211+244*i,[0,minor?3:4,7],minor?'Do minör':'Do majör',playing?i===position:(step===2?minor===flat:i===1)));
   alt=rev?'Do minör, Do majör':'Do majör, Do minör'
  }else{
   for(let i=0;i<4;i++)entry(133+i*131,i<melody.length?[melody[i]]:[],i<melody.length?names[melody[i]]:String(i+1),playing&&position===i);
   alt=melody.map(n=>spoken[n]).join(', ')||'Dört vuruş için boş porte'
  }
 }
 staff.innerHTML=a;staff.setAttribute('aria-label',alt);light();
}
function light(){
 const target=step===0?task:step===1?task:step===2?[0,3,4,7]:[];
 for(const [n,k] of buttons.entries()){
  k.classList.toggle('target',target.includes(n));k.classList.toggle('sounding',flash.includes(n)||(!playing&&(step===1?chosen.includes(n):step===0?sequence.includes(n):step===2?chord().includes(n):false)));
 }
}
function labelPlay(){
 let title=['Örneği dinle','Akoru dinle','İkisini dinle','Dinle','Dinle','Ezgimi dinle'][step];
 el('play').innerHTML=playing?square+'Durdur':start+title;
 el('play').disabled=step===5&&!melody.length
}
function ensure(){
 if(!context)context=new (window.AudioContext||window.webkitAudioContext)();
 if(context.state==='suspended')context.resume();
 return context
}
function tone(n,len=.85,amp=.18){
 const c=ensure(),t=c.currentTime;
 [1,.4,.19,.08,.05].forEach((r,i)=>{
  const osc=c.createOscillator(),gain=c.createGain();
  osc.frequency.value=440*2**((n-9)/12)*(i+1);
  gain.gain.setValueAtTime(.00001,t);gain.gain.exponentialRampToValueAtTime(amp*r,t+.012);gain.gain.exponentialRampToValueAtTime(.32*amp*r,t+len*.5);gain.gain.exponentialRampToValueAtTime(.00001,t+len);
  osc.connect(gain);gain.connect(c.destination);osc.start(t);osc.stop(t+len+.01);
  voices.push([osc,gain]);osc.onended=()=>{voices=voices.filter(v=>v[0]!==osc);gain.disconnect()}
 })
}
function hush(){
 for(const [osc,g] of voices){const t=context.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(.00001,t,.007);osc.stop(t+.05)}voices=[]
}
function stop(){
 clearTimeout(handle);mp3.pause();hush();playing=false;flash=[];labelPlay();draw()
}
function group(ns){ns.forEach(n=>tone(n,1.4,.115))}
function trigger(n){
 if(playing)stop();
 if(step===0){
  tone(n);if(sequence.length===3)sequence=[];
  if(task[sequence.length]===n){sequence.push(n);say(sequence.length===3?'Do, Mi, Sol. Üçünü de buldun.':'Sırada '+spoken[task[sequence.length]]+' var.')}
  else say('Bu '+spoken[n]+'. Şimdi '+spoken[task[sequence.length]]+' tuşunu bul.')
 }else if(step===1){
  if(chosen.length===3)chosen=[];
  if(!task.includes(n)){tone(n);say('Do, Mi veya Sol’u dene.')}
  else{
   if(!chosen.includes(n))chosen.push(n);
   if(chosen.length===3){hush();group(task);say('Üçü bir arada. İşte Do majör!')}
   else{tone(n);say('Kalan tuşlar · '+task.filter(t=>!chosen.includes(t)).map(t=>names[t]).join(' ve '))}
  }
 }else if(step===2){
  if(n===3||n===4){flat=n===3;changed=changed||flat;hush();group(chord());say(flat?'Mi bemol ile Do minör.':'Mi ile Do majör.')}
  else {tone(n);say('Mi ile solundaki siyah tuşu dene.')}
 }else if(step===5){
  if(melody.length===4)melody.pop();
  melody.push(n);tone(n);say(melody.length===4?'Ezgin hazır. Son sesi değiştirebilirsin.':melody.length+' / 4 vuruş');labelPlay()
 }
 flash=[n];draw();clearTimeout(handle);handle=setTimeout(()=>{flash=[];light()},350)
}
const buttons=[];
let whites=0;
names.forEach((s,n)=>{
 const k=document.createElement('button'),black=[1,3,6,8,10].includes(n);
 k.className='key'+(black?' black':'');k.setAttribute('aria-label',spoken[n]);
 if(black)k.style.left='calc('+whites*12.5+'% - var(--half,4.2%))';else whites++;
 k.textContent=!black||n===3?s:'';k.addEventListener('click',()=>trigger(n));
 el('keys').append(k);buttons.push(k)
});
function play(){
 if(playing){stop();return}
 clearTimeout(handle);hush();flash=[];playing=true;labelPlay();
 if(step===5||step===3){
  const quiz=step===3;if(quiz){heard=false;answered=false;say('Dinle ve karşılaştır.')}
  const sets=quiz?(back?[[0,3,7],task]:[task,[0,3,7]]):melody.map(n=>[n]);
  const run=i=>{
   if(i===sets.length){if(quiz){heard=true;say('İkinci akorda orta ses nasıl değişti?')}stop();return}
   position=i;flash=sets[i];if(quiz)group(sets[i]);else tone(sets[i][0],.71);draw();handle=setTimeout(()=>run(i+1),quiz?1500:750)
  };run(0);return
 }
 const [a,b]=[[0,3],[4,5.98],[4,7.99],[],full?[22,38]:[8,21.99]][step];
 position=0;mp3.currentTime=a;stopAt=b;
 const tick=()=>{
  if(!playing)return;
  if(mp3.currentTime>=stopAt||mp3.ended){stop();return}
  const delta=Math.max(0,mp3.currentTime-a);
  position=Math.min(step===4?6:step===0?2:1,Math.floor(delta/(step===0?1:2)));
  if(step===4)say((position+1)+' / 7 · '+steps[position]);
  if(step===0)flash=[task[position]];
  if(step===1)flash=task;
  if(step===2)flash=position?[0,3,7]:task;
  draw();handle=setTimeout(tick,45)
 };
 mp3.play().then(tick).catch(e=>{if(e.name!=='AbortError'){stop();say('Ses açılamadı. Tarayıcında tekrar dene.')}})
}
function choose(up){
 if(playing&&step===3)return;
 if(!heard){say('Önce iki akoru sonuna kadar dinle.');return}
 answered=up===back;
 say(answered?(back?'Evet, Mi bemolden Mi’ye çıktı.':'Evet, Mi’den Mi bemole indi.'):'Tekrar dinle. Ortadaki sese odaklan.');draw()
}
function reset(){
 stop();chunk=0;detail=false;
 if(step===0)sequence=[];
 if(step===1)chosen=[];
 if(step===2){flat=false;changed=false}
 if(step===3){heard=answered=false;back=!back}
 if(step===4){full=false;position=0}
 if(step===5){melody.pop()}
 show()
}
function explain(){
 el('title').textContent=pages[step][0];el('copy').textContent=large?smallCopy[step][chunk]:pages[step][detail?2:1];
 el('explain').innerHTML=large&&chunk?next+'<span>'+(chunk+1)+' / 4</span>':detail?prev+'<span>Görev</span>':info+'<span>Açıkla</span>';
 el('explain').setAttribute('aria-label',large&&chunk?'Sonraki açıklama, '+(chunk+1)+' / 4':detail?'Görev metnine dön':'Açıklamayı göster')
}
function show(){
 el('stepLabel').textContent=(step+1)+' / 6';
 document.querySelector('.rail').innerHTML=pages.map((p,i)=>'<i class="'+(i<=step?'on':'')+'"></i>').join('');
 el('prev').innerHTML=prev+'<span>Geri</span>';el('prev').disabled=false;
 el('next').innerHTML=step===5?'Dersler'+next:'Devam'+next;
 el('keys').hidden=step===3||step===4;
 el('quiz').hidden=step!==3;el('ensemble').hidden=step!==4;
 const resetLabel=['Sıfırla','Sıfırla','Sıfırla','Yeni soru','Sıfırla','Geri al'][step];el('reset').innerHTML=undo+'<span>'+resetLabel+'</span>';el('reset').setAttribute('aria-label',resetLabel);
 el('paperName').textContent=['Porte','Akor','Karşılaştırma','Kulak çalışması','Yaylı üçlüsü','Ezgim'][step];
 el('paperMeta').textContent=step===5?'4/4 · 80 BPM':step===3?'2 akor':'Piyano';
 say([sequence.length===3?'Üçünü de buldun.':'Önce '+spoken[task[sequence.length]??0]+' tuşuna bas.',chosen.length===3?'Do majör':'Do, Mi ve Sol’u seç.',flat?'Do minör':'Mi’nin solundaki siyah tuşu bul.','Önce dinle, sonra seç.',(position+1)+' / 7 · '+steps[position],melody.length+' / 4 vuruş'][step]);
 buttons[3].textContent=step===2?'Mi♭':'';
 explain();labelPlay();draw()
}
function go(d){stop();if((d===1&&step===5)||(d===-1&&step===0)){if(melody.length===4){try{localStorage.setItem("pdm.phrase", JSON.stringify(melody.map(p=>p+60)))}catch{}} location.href="../index.html"+(melody.length===4?"?ezgi="+melody.map(p=>p+60).join(","):"");return;}step=(step+d)%6;detail=false;chunk=0;position=0;if(step===3)heard=answered=false;show();el('title').focus({preventScroll:true})}
el('prev').onclick=()=>go(-1);el('next').onclick=()=>go(1);
el('explain').onclick=()=>{if(large){chunk=(chunk+1)%4}else detail=!detail;explain()};
el('reset').onclick=reset;el('play').onclick=play;el('up').onclick=()=>choose(true);el('down').onclick=()=>choose(false);
function listen(which){stop();full=which;position=0;play()}
el('trio').onclick=()=>listen(false);el('tutti').onclick=()=>listen(true);
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
 if(e.key==='Escape')stop();
 const index='awsedftgyhujk'.indexOf(e.key.toLowerCase());
 if(index>=0&&e.key.length===1&&!el('keys').hidden)trigger(index)
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
show();
const unit=document.createElement('div');unit.id='unit';document.body.append(unit);
new ResizeObserver(()=>{const big=unit.clientWidth>=22;if(big!==large){large=big;chunk=0;detail=false;document.body.classList.toggle('large',large);explain()}}).observe(unit);
