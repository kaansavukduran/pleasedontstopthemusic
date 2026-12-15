// A short phrase at sounding pitch. Written notes describe one common
// instrument variant and never change playback or the exported score.
;(() => {
  'use strict'
  const studies = {
    piano: {
      start:67,
      sound:'Bir tuşa bastığında içerideki çekiç tele vurur. Sağdaki tuşlar daha ince ses verir. Tuşu basılı tutsan da titreşim yavaşça azalır.',
      hands:'Orta Do’nun sağındaki üç siyah tuşu bul. İlk ikisinin arasındaki beyaz tuş Sol. Sağ elinle baş, işaret, orta, baş sırasını dene.'
    },
    organ: {
      start:67,
      sound:'Tuşa basınca boruya hava girer. Hava akışı sürdükçe ses devam eder. Aynı tipteki kısa borular daha ince ses verir.',
      hands:'Yazıldığı yükseklikte çalan 8 ayaklık bir boru sırası seç. Sol, La, Si, Sol için sağ elinde baş, işaret, orta, baş kullan. Geçişte önceki tuşu bırak.'
    },
    accordion: {
      start:67,
      sound:'Akordeonun ortasındaki katlı bölümü, yani körüğü, açıp kapatınca hava hareket eder. Bastığın tuşa bağlı metal dil titreşir.',
      hands:'Piyano tipi akordeonda sağ elinle üç siyah tuşu bul. İlk ikisinin arasındaki beyaz tuş Sol. Körüğü açarken Sol, La, Si, Sol çal.'
    },
    violin: {
      start:55,
      sound:'Yay, telin üzerinde ilerlerken teli titreştirir. Parmakla bastığın yer köprüye, yani telleri taşıyan parçaya yaklaştıkça ses incelir.',
      hands:'En kalın tel Sol. Teli önce basmadan çal. Aynı telde işaret parmağınla La, orta parmağınla Si bul. Parmaklarını kaldırıp Sol’e dön.'
    },
    viola: {
      start:55,
      sound:'Yayı çektiğinde tel titreşir. Telin titreşen bölümünü parmağınla kısaltırsan ses incelir. Yayı daha uzun çekerek sesi sürdürebilirsin.',
      hands:'Kalından ikinci tel Sol. Önce boş teli çal, sonra aynı telde işaret parmağınla La, orta parmağınla Si bul. Son vuruşta boş tele dön.'
    },
    cello: {
      start:43,
      sound:'Yay teli titreştirir. Parmağını telin üzerinde köprüye doğru kaydırınca titreşen bölüm kısalır, daha ince bir ses duyarsın.',
      hands:'Kalından ikinci tel Sol. Başlangıç konumunda bu teli sırayla boş, işaret parmağınla, yüzük parmağınla ve yeniden boş çal.'
    },
    bass: {
      start:43, written:12,
      sound:'Kontrbasın uzun telleri kalın ses verir. Teli çekip bırakırsan ses söner. Yayı tel üzerinde ilerleterek sesi sürdürebilirsin.',
      hands:'Dört telli kontrbasta en ince tel Sol. Önce boş çal. İlk konumda La için işaret, Si için serçe parmağını kullan. Boş tele dön.'
    },
    guitar: {
      start:55, written:12,
      sound:'Teli çekip bırakınca gövde de titreşir. Sap üzerindeki metal şeritlere perde denir. Gövdeye yaklaştıkça titreşen tel kısalır ve ses incelir.',
      hands:'Standart akortta inceden üçüncü tel Sol. Önce boş çal. Sonra 2. ve 4. perdenin hemen gerisine sırayla basıp teli çek. Boş telle bitir.'
    },
    electricguitar: {
      start:55, written:12,
      sound:'Tellerin altındaki manyetik telin hareketini elektrik sinyaline çevirir. Temiz gitar sesinde penanın ilk vuruşunu ve telin çınlamasını dinle.',
      hands:'Standart akortta inceden üçüncü tel Sol. Teli penayla boş çal. Sonra 2. perdede La, 4. perdede Si çal. Parmağını kaldırıp boş tele dön.'
    },
    ukulele: {
      start:67,
      sound:'İnce Sol akordunda dördüncü tel, üçüncü telden daha ince ses verir. Telleri çalarken en kalın sesin nerede olduğunu dinleyerek bul.',
      hands:'İnce Sol akordunda dördüncü teli boş çal. Birinci teli boş çalarsan La, 2. perdeden çalarsan Si duyarsın. Dördüncü tele dön.'
    },
    electricbass: {
      start:43, written:12,
      sound:'Manyetik denen parça telin titreşimini elektrik sinyaline çevirir. Titreşen kısmı kısaltınca ses incelir. Tele hafifçe dokunarak sesi durdur.',
      hands:'Standart dört telli bas gitarda en ince tel Sol. Boş tel, 2. perde, 4. perde, boş tel sırasını izle. Her vuruşta bir kez çek.'
    },
    harp: {
      start:67,
      sound:'Parmağınla çekip bıraktığın tel titreşir. Farklı yükseklikte sesler için başka tellere geçersin. Avucunla dokunarak titreşimi durdurabilirsin.',
      hands:'Do majöre ayarlı arpta koyu renkli Fa telini bul. İnce seslere doğru sıradaki üç tel Sol, La ve Si. Sırayla çekip Sol’e dön.'
    },
    flute: {
      start:67,
      sound:'Dudaklarından çıkan ince hava akışı üfleme deliğinin kenarına çarpar. Borudaki hava titreşir. Delikleri açınca ses çoğu zaman incelir.',
      hands:'İlk Sol’de sol elinin işaret, orta ve yüzük parmakları kapalı. La için yüzüğü, Si için ortayı kaldır. Sol’e dön. Sağ serçe parmağın yerinde kalsın.'
    },
    recorder: {
      start:79, written:-12,
      sound:'Soprano blok flütte hava, ağızlığın içindeki kanaldan geçip bir kenara çarpar. Delikleri açtıkça ilk seslerinin nasıl inceldiğini dinle.',
      hands:'Sol başparmağınla arka deliği, diğerleriyle öndeki ilk üç deliği kapat. Sol çal. La için yüzük, Si için orta parmağını kaldır. İndirip Sol çal.'
    },
    clarinet: {
      start:55, written:2, variant:'Si bemol klarnet',
      sound:'Ağızlıktaki ince kamış nefesinle titreşir. Delikler ve metal tuşlar havanın titreştiği uzunluğu değiştirir. Üflediğin sürece sesi tutabilirsin.',
      hands:'Yazılı La, Si, Do diyez, La dizisini çal. La’dan Si’ye geçerken sağ orta parmağını kaldır. Do diyez için çalgının parmak tablosuna bak.'
    },
    oboe: {
      start:67,
      sound:'Nefesin iki ince kamış yaprağını birbirine doğru titreştirir. Delikleri açıp kapatan tuşlar sesin inceliğini değiştirir.',
      hands:'Sol için sol elinin ilk üç ana tuşunu kapat. La’da yüzük, Si’de orta parmağını kaldır. Sol’e dönünce iki parmağı da yerine koy.'
    },
    bassoon: {
      start:43,
      sound:'İki ince kamış yaprağı nefesinle titreşir. Katlanmış uzun borudaki hava da titreşir. Delik ve tuşlarla sesin inceliğini değiştirirsin.',
      hands:'Kalın Sol, La, Si, Sol için kendi fagotunun parmak tablosuna bak. Önce üflemeden dört basışı dene. Sonra her sese eşit süre hava ver.'
    },
    sax: {
      start:55, written:9, variant:'Mi bemol alto',
      sound:'Nefesin tek kamışı titreştirir. Parmaklarınla tuşlara bastığında gövdedeki delikler açılıp kapanır ve sesin inceliği değişir.',
      hands:'Yazılı Mi, Fa diyez, Sol diyez, Mi çal. Mi’de sağ işaret ve orta parmakların basılıdır. Fa diyez için sağ işaret parmağını kaldır.'
    },
    trumpet: {
      start:67, written:2, variant:'Si bemol trompet',
      sound:'Dudaklarının titreşimi borudaki havayı harekete geçirir. Bastığın piston havayı daha uzun yola yönlendirir. Aynı dudak ayarında ses kalınlaşır.',
      hands:'Si bemol trompette yazılı La, Si, Do diyez, La için pistonları ağızlıktan say. 1+2, 2, 1+2, 1+2 dene. Son iki ses dudak titreşimiyle ayrılır.'
    },
    horn: {
      start:55, written:7, variant:'Fa korno',
      sound:'Dudakların titreştiğinde kıvrımlı borudaki hava da titreşir. Sol elle bastığın kollar boru yolunu değiştirir. Aynı basışla farklı sesler çıkarabilirsin.',
      hands:'Fa kornoda yazılı Re, Mi, Fa diyez, Re için ilk kola bas, bırak, ikinciye bas, ilkine dön. Sesin inceliğini dudaklarınla da ayarla.'
    },
    trombone: {
      start:55,
      sound:'Dudak titreşimi sesi başlatır. Sürgü denen hareketli boruyu uzatınca aynı dudak ayarında ses kalınlaşır. Hava vererek sesi sürdürebilirsin.',
      hands:'Tenor trombonda sürgünün en yakın konumu 1. Sol, La, Si, Sol için 4, 2, 4, 4 konumlarını dene. Si’den Sol’e dudak titreşimiyle in.'
    },
    tuba: {
      start:43,
      sound:'Tubanın uzun borusundaki havayı dudaklarının titreşimiyle harekete geçirirsin. Bu kalın seslerin nasıl başlayıp güçlendiğine dikkat et.',
      hands:'Dört valfli Si bemol tubada Sol, La, Si, Sol için 1+2, 2, 1+2, 1+2 valflerini dene. Son iki seste basışı koruyup dudak titreşimini değiştir.'
    },
    marimba: {
      start:67,
      sound:'Tokmak ahşap çubuğa vurur. Altındaki boruda hava da titreşir. Tokmağı kaldırdıktan sonra sesin nasıl yavaşça söndüğünü dinle.',
      hands:'Ön sırada Sol, La ve Si çubuklarını bul. Sol elinle Sol, sağ elinle La ve Si, tekrar sol elinle Sol çal. Her vuruşta tokmağı geri kaldır.'
    },
    xylophone: {
      start:67, written:-12,
      sound:'Tokmakla vurunca tahta çubuk eğilip doğrulur ve kısa bir ses çıkarır. Daha ince bir ses için başka bir çubuğa vurursun.',
      hands:'Sol, La ve Si yan yana üç doğal ses. Sol’den başlayıp iki çubuk sağa ilerle ve Sol’e dön. Her vuruştan sonra tokmağı hemen kaldır.'
    },
    vibes: {
      start:67,
      sound:'Metal çubuk vurunca çınlar. Başka bir çubuğa geçerek sesin inceliğini değiştirirsin. Pedala basarsan önceki ses de uzar.',
      hands:'Sol, La, Si, Sol çubuklarına sağ ve sol tokmağınla sırayla vur. Pedalı önce serbest bırak, sonra basılı tutarak seslerin nasıl karıştığını dinle.'
    },
    drums: {
      sound:'Bas davulun ve trampetin gergin yüzeyleri, zilin ise metali titreşir. Bu tuşlar ayrı parçaları çalar. Hangi parçaya ne zaman vuracağını seçersin.',
      hands:'Birde bas davul pedalına bas. İkide kapalı çift zile vur. Üçte trampete vur. Dörtte tekrar pedala bas. Önce dizinde sayarak prova et.'
    }
  }

  const names = notes => notes.map(n=>Notation.name(n).replace('♯',' diyez')).join(' · ')
  function study(instrument,instruments,changed=false) {
    const id=instrument.id, lesson=studies[id], root=lesson.start
    const drums=id==='drums'
    const pitches=drums?[36,42,38,36]:[root,root+2,root+4,root]
    const comparison=id==='piano'?'violin':'piano'
    const other=instruments.find(i=>i.id===comparison)
    const phrase=drums?'Bas davul · Zil · Trampet · Bas davul':names(pitches)
    const challenge=pitches.slice()
    if(changed) challenge[3]=challenge[2]
    const example=(instrumentId,notes,bpm=80)=>Score.fromLesson({
      title:instrument.name+' · Dört vuruş',notes,bpm,meter:4
    },instrumentId)
    const written=lesson.written?pitches.map(n=>n+lesson.written):pitches
    let compare='İki çalgıda aynı sesleri ve süreleri dinle. İkisini gözün kapalı ayırmanı sağlayan ses rengine tını denir.'
    if(drums)compare='Piyano dört eşit vuruşu tek tuşla işaretliyor. Davulda aynı anlarda dört vuruşu üç farklı parçaya dağıtıyoruz.'
    else if(lesson.variant)compare=lesson.variant+' için kâğıda '+names(written)+' yazarsın. Piyanoyla karşılaştır. Sandbox’ta duyulan sesleri gir.'
    else if(lesson.written)compare='Bu çalgının notası duyduğundan bir oktav '+(lesson.written>0?'ince':'kalın')+' yazılır. Oktav, aynı adlı iki komşu ses arasındaki uzaklıktır. Duyduğun sesleri karşılaştır.'
    return {
      sound:lesson.sound,hands:lesson.hands,phrase,written,compare,
      reference:other.name,
      main:example(id,pitches),
      slow:example(id,pitches,54),
      other:example(comparison,drums?[60,60,60,60]:pitches),
      question:example(id,challenge),
      prompt:drums?'Dört vuruşu dinle. Son vuruşta hangi parçayı duyuyorsun?':'Örneği dinle. Son ses ilk sese göre nasıl?',
      answers:drums?['Bas davul','Trampet']:['Aynı','Daha ince'],
      correct:changed?1:0,
      feedback:drums?(changed?'Üçüncü ve dördüncü vuruşta trampetin keskin sesini duydun.':'İlk ve son vuruşta bas davulun tok sesini duydun.'):
        (changed?'Sol ile başladın. Son iki ses Si. Si, Sol’den daha ince.':'Önce Sol’ü duydun. La ve Si’den sonra aynı Sol’e döndün.'),
      edit:drums?'Sandbox’ta 4. vuruşu seç. Re tuşuyla son bas davulun yerine trampet ekle ve yeniden dinle.':'Sandbox’ta 4. vuruşu seç. Son Sol yerine Si’ye basıp yeniden dinle. Bitiş nasıl değişti?'
    }
  }

  function open({instrument,instruments,onListen,onSend,onStop}) {
    const lesson=study(instrument,instruments,Math.random()>=.5)
    const titles=[instrument.name,'Çalgında dene','Karşılaştır','Kulağını sına','Sıra sende']
    const text=[lesson.sound,lesson.hands,lesson.compare,lesson.prompt,'Eşit aralıklarla dörde kadar say. Her sayı bir vuruş. '+lesson.edit]
    let page=0, heard=false, solved=false
    const soundButton=(key,label)=>btn('exercise-'+key,esc(label),'','play')
    const button=key=>dialog.querySelector('[data-action="exercise-'+key+'"]')
    function show(){
      onStop()
      const quiz=page===3,last=page===4
      const sample=quiz?'question':page===1?'slow':'main'
      const label=page===1?'Yavaş dinle':page===2?instrument.name:last?'İlk örnek':'Dinle'
      const comparison=page===2?soundButton('other',lesson.reference):''
      const answers=quiz&&!solved?'<div class="row">'+lesson.answers.map((a,i)=>btn('exercise-answer'+i,a,'','',heard?'':'disabled')).join('')+'</div>':''
      pop(titles[page],'<p aria-live="polite" id="exerciseText">'+esc(quiz&&solved?lesson.feedback:text[page])+'</p>'+
        (quiz?'':'<p class="small">'+esc(lesson.phrase)+'</p>')+
        '<div class="listenPair">'+soundButton('hear',label)+comparison+'</div>'+answers,
        '<div class="guideNav">'+btn('exercise-back','Geri','','prev',page?'':'disabled')+
        '<span class="small">'+(page+1)+' / '+titles.length+'</span>'+
        btn('exercise-next',last?'Sandbox’ta aç':quiz&&!solved?'Geç':'İleri','primary')+'</div>')
      const hear=button('hear')
      hear.onclick=()=>{
        onListen(lesson[sample])
        if(quiz&&!solved){
          heard=true
          lesson.answers.forEach((_,i)=>button('answer'+i).disabled=false)
        }
      }
      if(page===2)button('other').onclick=()=>onListen(lesson.other)
      if(quiz&&!solved)lesson.answers.forEach((_,i)=>{
        button('answer'+i).onclick=()=>{
          if(i===lesson.correct){
            solved=true
            show()
          }else{
            dialog.querySelector('#exerciseText').textContent=instrument.id==='drums'?
              'Bir daha dinle. İlk vuruş bas davul, üçüncü trampet. Son vuruş hangisine benziyor?':
              'Bir daha dinle. İlk sesi mırıldan ve en son sesle karşılaştır.'
            onListen(lesson.question)
          }
        }
      })
      button('back').onclick=()=>{page--;show()}
      button('next').onclick=()=>{
        if(last){onStop();onSend(lesson.main)}
        else {page++;show()}
      }
      const title=dialog.querySelector('#popTitle')
      title.tabIndex=-1
      title.focus({preventScroll:true})
    }
    show()
  }

  globalThis.OrchestraPractice={open,study}
})()
