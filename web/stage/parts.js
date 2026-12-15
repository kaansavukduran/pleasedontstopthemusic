// The sequence shows the relationships in the teaching model. Acoustic
// assemblies and repairs belong with a technician, not this stage simulation.
;(function(){
  'use strict'
  const wind = {
    recFoot:['recorder foot joint','Alt parça, gövdedeki en alt çift deliğin hemen altına oturur. Biraz döndürünce küçük parmak deliklere daha rahat yetişir.','Gövdenin alt ucundaki bağlantı çapı blok flütün boyuna göre değişir.','recBody'],
    recBody:['recorder middle joint','Orta bölüm başlık ile ayak arasındaki hava sütununu taşır. Arka delik sol başparmağın altına gelir.','Deliklerin sırası ve çapı parmak sistemine göre değişir.','recHead'],
    recHead:['recorder head joint','Gövdeye bağlanan başlıktaki dar kanal havayı pencereye taşır.','Soprano boyunda ve gövdeye uygun bir başlık gerekir.','recBody'],
    recBlock:['windway block','Blok, başlığın üst bölümüne tam oturur ve üzerinde ince bir hava geçidi bırakır.','Blok ve kanalın uyumunu bir blok flüt yapımcısı kontrol eder.','recHead'],
    // English trade name, connection in the model, compatibility, neighbour.
    stand:['instrument stand','Sehpanın ayakları zemine basar. Destek, çalgının ağırlığını taşır.','Taşıma kapasitesi ve destek yüzeyi çalgıya uygun olmalı.'],
    body:['body','Ana boruyu sehpa üzerinde izle. Tuşların altında hava yoluna açılan delikler vardır.','Deliklerin yeri, boru çapı ve bağlantı uçları modele göre değişir.','keys'],
    head:['headjoint','Başlık, gövdenin üst ucundaki yuvaya girer. Hava burada ses üretmeye başlar.','Başlık çapı ve dudak plakasının biçimi önemlidir.','body'],
    lip:['lip plate','Dudak plakası başlığın üfleme deliğini çevreler. Flütçü havayı deliğin karşı kenarına yöneltir.','Plaka başlıkla birlikte seçilir.','head'],
    foot:['footjoint','Ayak eklemi, gövdenin alt ucundaki hava yolunu uzatır.','Do ve Si ayak eklemlerinin uzunlukları ve tuşları farklıdır.','body'],
    lower:['lower joint','Alt gövde üst parçayla birleşir. İki bölümün tuşları bağlantı kollarıyla birlikte çalışır.','Eklem çapını ve tuş düzenini kontrol ettir.','upper'],
    bell:['bell','Boru, sesin dışarı yayıldığı geniş uca doğru açılır. Bu uç kalaktır.','Boğaz çapı ve kalak şekli ses rengini etkiler.'],
    upper:['upper joint','Üst gövdenin alt ucu, alt gövdenin yuvasına oturur.','Köprü kolları ve delikler diğer gövdeyle uyumlu olmalı.','lower'],
    barrel:['barrel','Baril, bek ile üst gövde arasındaki kısa bağlantıdır.','Baril uzunluğu akordu etkiler. Öğretmeninle karşılaştırarak seç.','upper'],
    mouth:['mouthpiece and reed','Kamış, bekin düz yüzünde bir bilezikle tutulur. Uçta havanın geçebileceği küçük bir açıklık kalır.','Kamışın eni ve sertliği beke uygun olmalı.','barrel'],
    reed:['double reed','Karşılıklı iki ince yaprak, havayla birlikte titreşir. Bağlı oldukları tüp sesi çalgıya iletir.','Tüp ve yaprak ölçüleri her çalgıya özgüdür.'],
    keys:['keywork','Miller üzerindeki kollar, delikleri kapatan küçük yastıklara hareket iletir.','Tuş düzeni, mil ve delik ölçüleri modele özgüdür.'],
    boot:['boot joint','İki ayrı boru, alt bölümde U biçiminde bir kanalla birleşir.','İki borunun yuvası aynı modele ait olmalı.','bass'],
    bass:['long joint','Kalın boru çizmedeki geniş yuvadan yukarı, kalağa doğru uzanır.','Alt yuvanın çapı ve kalak bağlantısı eşleşmeli.','boot'],
    wing:['wing joint','Kanat, çizmenin dar kanalına bağlanır. Hava önce bu yoldan aşağı iner.','Kavisli giriş borusu ve çizme bu parçayla uyumlu olmalı.','boot'],
    bocal:['bocal','İnce kıvrımlı borunun geniş ucu kanada, dar ucu kamışa bağlanır.','Boru uzunluğu ve kıvrımı çalmayı ve akordu etkiler.','wing'],
    bow:['bow joint','Alt dirsek, gövdenin alt ucundaki hava yolunu kalağa doğru döndürür.','Gövde ve kalakla aynı çapta bağlantı gerekir.','body'],
    neck:['neck','Boynun geniş ucu gövdenin üst yuvasına girer. İnce uç, beki taşır.','Oktav kolu ile gövde üzerindeki karşılığı uyuşmalı.','body'],
    valves:['valve block','Piston gövdelerindeki kanallar ana boruya ve ek borulara açılır.','Kanal aralıkları ve piston sırası modele özgüdür.','pipe'],
    pistons:['valve pistons','Her piston kendi gövdesinde yukarı aşağı hareket eder ve havanın yolunu değiştirir.','Yuvasına uymayan piston hava kaçırabilir.','valves'],
    pipe:['leadpipe','Ağızlıktan gelen hava bu borudan akort sürgüsüne ilerler.','Ağızlık sapı ve sürgü çapları eşleşmeli.','tuning'],
    tuning:['main tuning slide','İki paralel boru, U biçimli bir geçişle birleşir. Böylece hava yolunun toplam uzunluğu değişebilir.','İki bacağın çap ve aralığı eşleşmeli.'],
    slides:['valve slides','Ek borular, ilgili valf açıldığında hava yoluna katılır. Daha uzun yol daha kalın ses verir.','Her valfin ek borusu farklı uzunlukta olabilir.','valves'],
    coils:['main tubing','Ana boru, valfler ile kalak arasındaki uzun hava yolunu kıvrımlar hâlinde taşır.','Boru düzeni ve çalgının akordu birbiriyle uyumlu olmalı.','valves'],
    levers:['valve levers','Tuşlara bağlı kollar, parmak hareketini döner valflere iletir.','Bağlantı tipi, kol boyu ve valf düzeni önemlidir.','valves'],
    slide:['hand slide','İç ve dış boru çiftleri birbirine paralel hareket eder. Aradaki açıklık çok küçüktür.','Çap ve boru aralığı eşleşmeli. Eğilme hareketi engeller.','body']
  }
  const other = {
    'Çalgı sehpası':wind.stand,
    'Pik ve destek':['endpin and support','Pik, gövdenin alt ucundan zemine uzanır. Ucundaki destek kaymayı azaltır.','Pik yuvası ve kaymaz uç çalgının boyuna ve ağırlığına uygun olmalı.','Gövde'],
    'Gövde':['body','Sap, gövdenin üst ucuna bağlanır. Köprü, teller ile gövde arasındaki bağlantıyı kurar.','Gövde boyu ve sap bağlantısını bir çalgı yapımcısı ölçmeli.','Sap ve tuşe'],
    'Sap ve tuşe':['neck and fingerboard','Tuşe, sapın ön yüzündedir. Parmağınla teli bu yüzeye bastığında titreşen bölüm kısalır.','Sap uzunluğunu ve tuşenin eğimini çalgı yapımcısı belirler.','Gövde'],
    'Burgular':['tuning pegs','Tellerin üst uçları, sapın başındaki burgulara sarılır. Burgu döndükçe tel gerilir veya gevşer.','Burgu mili ve yuvası aynı ölçüde olmalı.','Sap ve tuşe'],
    'Kuyruk':['tailpiece','Kuyruk, alt uçta gövdeye tutunur. Teller köprü üzerinden geçerek kuyruğa ulaşır.','Kuyruk boyu ve tel bağlantısı çalgıyla uyumlu olmalı.','Gövde'],
    'Köprü':['bridge','Köprünün ayakları ses tahtasına oturur. Tellerin aşağı yönlü kuvveti köprüyü yerinde tutar.','Ayakları üst kapağa göre bir çalgı yapımcısı biçimlendirir.','Gövde'],
    'Teller':['string set','Teller burgulardan köprünün üzerinden geçerek kuyruğa uzanır.','Çalgının boyuna ve tel boyuna uygun bir takım seç.','Köprü'],
    'Yay':['bow','Yayın kılları tele sürtünür. Yay, çalgıdan ayrıdır ve elinle hareket eder.','Boy ve ağırlık dengesini öğretmeninle dene.','Teller'],
    'Manyetikler':['pickups','Tellerin altındaki manyetikler gövdeye bağlıdır. Tel titreşimini elektrik sinyaline dönüştürür.','Tel aralığı, gövde yuvası ve devre uyumunu kontrol ettir.','Gövde'],
    'Kaide ve pedallar':['pedal base','Kaide, ses kutusu ile sütunu alttan birleştirir. Pedalların hareketi sütunun içinden yukarı taşınır.','Pedal sistemi arpın modeline göre değişir.','Sütun'],
    'Ses kutusu':['soundbox','Eğik ses kutusu kaide ile boyun arasında durur. Tel uçlarından gelen titreşimleri havaya yayar.','Ses tahtası tel gerilimini taşıyacak biçimde yapılmalı.','Kaide ve pedallar'],
    'Sütun':['pillar','Sütun, kaide ile boynun uçlarını birbirinden ayırır. Böylece teller çerçeveyi kapatamaz.','Sütun, kaide ve boyun aynı gövde için tasarlanır.','Kaide ve pedallar'],
    'Boyun ve akort pimleri':['neck and tuning pins','Kavisli boyun, sütunla ses kutusunu birleştirir. Tellerin üst uçları pimlere sarılır.','Pim aralığı ve pedal bağlantıları arpın modeline özgüdür.','Sütun'],
    'Arp telleri':['pedal harp strings','Teller ses tahtası ile boyundaki pimler arasında uzanır.','Teli nota adı ve oktavına göre seç. Arpın tel çizelgesine bak.','Boyun ve akort pimleri'],
    'Gövde ve ayaklar':['case and legs','Ayaklar gövdeyi taşır. Ses tahtası ve metal çerçeve gövdenin içine oturur.','Ayak bağlantıları ve gövde yükü modele özgüdür.','Ses tahtası'],
    'Ses tahtası':['soundboard','Tahta, gövdenin içinde yer alır. Köprü, tellerin titreşimini bu geniş yüzeye iletir.','Tahtanın biçimi ve gerginliği gövdeye göre ayarlanır.','Gövde ve ayaklar'],
    'Teller ve döküm çerçeve':['strings and cast iron plate','Metal çerçeve, tellerin çekme kuvvetini taşır. Teller, köprü üzerinden ses tahtasına titreşim iletir.','Ölçüler ve tellerin gerginliği piyano modeline göre hesaplanır.','Ses tahtası'],
    'Klavye':['piano keyboard','Tuşlar ön bölümdeki yatakta hareket eder. Her tuş bir mekanizma yoluyla çekici tellere gönderir.','Tuş boyu ve mekanizma aralıkları modele özgüdür.','Gövde ve ayaklar'],
    'Kapak ve dayanak':['lid and prop','Kapak menteşelerle gövdenin uzun kenarına bağlıdır. Açık kapağı dayanak taşır.','Dayanağın uzunluğu ve yuvası kapağa uygun olmalı.','Gövde ve ayaklar'],
    'Pedallar':['pedal lyre','Alt bölümdeki kollar pedal hareketini içerideki mekanizmaya iletir.','Bağlantı çubuklarının boyu ve pedal düzeni önemlidir.','Gövde ve ayaklar'],
    'Tiz gövde':['treble casing','Körüğün sağ el tarafında ses ızgarasını ve piyano tuşlarını taşıyan bölümdür.','Körük çevresi ve tuş sayısı modele uygun olmalı.','Körük'],
    'Piyano tuşları':['treble keyboard','Tuşlar sağ el tarafındaki gövdeye oturur. Her biri bir hava kapağını açar.','Bu örnekte 37 tuş var. Tuşların eni ve hareket mesafesi modele bağlıdır.','Tiz gövde'],
    'Ses ızgarası':['treble grille','Izgara, sağ elin kullandığı tuşların yanında gövdeye bağlıdır.','Boy, bağlantılar ve hava açıklıkları modelle eşleşmeli.','Tiz gövde'],
    'Körük':['bellows','Katlar iki gövde arasında açılıp kapanır. İki uçtaki bağlantıların hava kaçırmaması gerekir.','Körüğün iki çerçevesi de gövdelerin boyutlarına uymalı.','Bas gövde'],
    'Bas gövde':['bass casing','Körüğün sol el tarafına bağlı olan bu bölüm bas seslerini üreten dilcikleri de taşır.','Düğme sayısı ile gövdenin eni ve kayışın konumu birbirine bağlıdır.','Körük'],
    'Bas düğmeleri':['bass buttons','Bu akordeonda altı sıra halinde 96 düğme var. Her düğme bas gövde içindeki bir veya birkaç kapağı açar.','Düğme dizilimi ve iç kolların bağlantıları farklılaşabilir.','Bas gövde'],
    'Ahşap gövde':['organ case','Gövde, boru sıralarını ve hava dağıtım sistemini taşır.','Gövde, borulara ve çalgının bulunduğu yere göre tasarlanır.','Hava sandığı'],
    'Hava sandığı':['windchest','Boruların ayakları sandığın üstüne oturur. Sandıktaki kapakçıklar hava akışını yönetir.','Boru dizilimi ve hava basıncı uyumlu olmalı.','Ahşap gövde'],
    'Borular':['organ pipes','Her borunun ayağı, hava sandığındaki kendi yuvasına oturur.','Boru boyu, çapı ve ağız biçimi sese göre değişir.','Hava sandığı'],
    'Klavyeler':['manuals','Üst üste duran klavyelerden her biri, farklı bir boru grubunun hava kapaklarını yönetebilir.','Tuş mekanizması orgun kumanda sistemiyle uyumlu olmalı.','Hava sandığı'],
    'Pedal klavyesi':['pedalboard','Ayak klavyesi, çalan kişinin önünde zemine yakın durur. Tuşlar kalın sesleri yönetir.','Tuş aralığı ve bağlantı düzeni önemlidir.','Hava sandığı'],
    'Ses seçim düğmeleri':['organ stops','Bu düğmeler hangi boru sırasının klavyeden komut alacağını belirler.','Kumanda düzeni ve boru sıraları birbiriyle eşleşmeli.','Klavyeler'],
    'Bas davul':['bass drum','Bas davulun ayakları zemine dayanır. Pedal tokmağı arka yüzdeki deriye vurur.','Çap ve pedal bağlantısı uyumlu olmalı.'],
    'Trampet':['snare drum','Trampet kendi sehpasında durur. Alt deriye değen teller vuruşları hışırtıyla renklendirir.','Sehpa kolları kasnağın çapına göre ayarlanabilmeli.'],
    'Tomlar':['tom set','Tomlar askı kollarında veya ayaklar üzerinde durur. Çap ve deri gerginliği duyulan sesi etkiler.','Askı bağlantısını, çapı ve sehpa yükünü denetle.'],
    'Hi-hat':['hi-hat cymbals','İki zil aynı sehpa üzerindedir. Pedal, üstteki zili aşağıya çeker.','Üst zil bağlantısı sehpa miline uymalı.'],
    'Ziller':['cymbals','Her zil, ortasındaki delikten sehpa miline oturur. Keçeler metal yüzeyleri ayırır.','Zil deliği ile sehpanın koruyucu kılıfı eşleşmeli.'],
    'Bagetler':['drumsticks','Bagetler davula bağlı değildir. Elinle vurup hızla geri çektiğinde deri serbestçe titreşir.','Başlangıçta rahat kavradığın ve dengeli bir çift seç.'],
    'Taşıyıcı iskelet':['frame','Ayaklar, çubukların ve altlarındaki boruların yükünü taşır.','Çerçeve üzerindeki yuvalar çalgının ses aralığına uygun olmalı.'],
    'Doğal ses çubukları':['natural tone bars','Öndeki çubuklar, piyanonun beyaz tuşlarıyla aynı nota adlarını taşır. Uçlarına yakın yerlerden desteklenir.','Yedek çubuk için nota adını, oktavı ve çalgının modelini belirt.','Taşıyıcı iskelet'],
    'Değiştirilmiş ses çubukları':['accidental tone bars','Arkadaki çubuklar, siyah piyano tuşlarına karşılık gelir. Taşıyıcıları öndeki sıradan daha yüksektir.','Çubuk malzemesi, notası ve destek aralığı eşleşmeli.','Taşıyıcı iskelet'],
    'Rezonatörler':['resonator tubes','Her borunun açık ucu ilgili çubuğun altındadır. İçindeki hava, çubuğun sesini güçlendirir.','Boru boyu ve ağzı çubuğun sesine göre seçilir.','Taşıyıcı iskelet'],
    'Tokmaklar':['mallets','Tokmak elde tutulur. Başındaki kaplama çubuğa değdiğinde sesin ilk anını biçimlendirir.','Baş sertliği çubuk malzemesine uygun olmalı.'],
    'Susturma pedalı':['damper pedal','Pedal, çubukların altındaki keçe şeridi hareket ettirir. Keçe geri değince titreşim söner.','Pedal kolu ile keçe çubuğunun boyu uyuşmalı.','Taşıyıcı iskelet'],
    'Titreşim motoru':['vibraphone motor','Motor, boru ağızlarındaki diskleri döndürür. Bu hareket sesin şiddetini düzenli olarak değiştirir.','Göreve uygun motoru ve beslemeyi yetkili servis belirler.','Rezonatörler']
  }
  const suppliers={
    'Yaylılar':['Yaylı çalgı atölyesi','Tel boyu ve gerilimi çalgıya göre ayarlanır.','Gergin telleri ve köprüyü sökme. Çalgı yapımcısından destek al.'],
    'Telli çalgılar':['Telli çalgı atölyesi','Tel gerilimi taşıyan parçalar ölçüye göre seçilir.','Gergin tellere müdahale etme. Bağlantıları ustaya kontrol ettir.'],
    'Tuşlular':['Piyano servisi','Hareketli parçaları bir ustanın birlikte ayarlaması gerekir.','Ağır kapağı, döküm çerçeveyi ve gergin telleri ustaya bırak.'],
    'Vurmalılar':['Vurmalı çalgı mağazası','Vuruş ve titreşim için malzeme seçimi önemlidir.','Yüksek sesten korun. Önce hafif vurarak dene.'],
    'Tahta üflemeliler':['Nefesli çalgı atölyesi','Küçük hava kaçakları bile sesi değiştirebilir.','Ağızlığı ve kamışı paylaşma. Sıkışan parçaları zorlama.'],
    'Bakır üflemeliler':['Bakır üflemeli çalgı atölyesi','Boru çapı ve valf uyumu sesi etkiler.','Ağızlığını paylaşma. Sıkışmış bir sürgüyü çekiştirme.']
  }
  function info(inst,p) {
    const id=inst.id
    if(p.id && wind[p.id]){
      if(p.id==='mouth'&&inst.family==='Bakır üflemeliler')return ['mouthpiece','Ağızlığın dar sapı üfleme borusunun girişine oturur. Dudakların titreyince borudaki hava da titreşir.','Sap çapı ve çanak biçimi çalgıya uygun olmalı.','pipe']
      if(p.id==='body'&&id==='trombone')return ['body','Gövde, el sürgüsü ile kalak arasındaki hava yolunu taşır.','Boruların çapı ve sürgü bağlantısı uyumlu olmalı.','bell']
      if(p.id==='valves'&&id==='horn')return ['rotary valves','Her valfin içindeki döner parça havayı ek boruya yönlendirebilir.','Kanalların çapı ve kol bağlantıları eşleşmeli.','coils']
      return wind[p.id]
    }
    if(inst.family==='Telli çalgılar'&&id!=='harp'){
      const acoustic=id==='guitar'||id==='ukulele'
      if(p.name==='Teller'&&id==='ukulele')return ['ukulele strings','Dört tel, eşikten geçerek burgulara ulaşır. Burada Sol teli Do telinden daha incedir.','Bu model yüksek Sol düzenindeki soprano ukulele tellerini gösterir.','Köprü']
      if(p.name==='Teller'&&id==='electricguitar')return ['electric guitar strings','Altı metal tel köprüyle burgular arasındadır. Her birinin altında manyetiklerin algıladığı bir titreşim oluşur.','Tel kalınlığını ve köprü tipini elektro gitara göre seç.','Köprü']
      if(p.name==='Teller')return ['string set','Her tel burgudan başlayıp sap boyunca uzanır. Köprüdeki bağlantı telin diğer ucunu tutar.',id==='guitar'?'Klasik gitar için uygun naylon tel takımı seç.':'Bas gitarda tel boyunu ve kalınlığını kontrol et.','Köprü']
      if(p.name==='Köprü')return ['bridge',acoustic?'Köprü, gövdenin ince üst kapağına yapışıktır. Tel titreşimlerini kapağa iletir.':'Köprü masif gövdeye sabitlenir. Her tel kendi küçük desteğinin üstünden geçer.','Köprüdeki tel aralıkları sapla uyumlu olmalı.','Gövde']
      if(p.name==='Burgular')return ['tuning machines',...other.Burgular.slice(1)]
    }
    return other[p.name]
  }
  // Links in the schematic follow the air path for each instrument.
  const windLinks={
    flute:{keys:'body'},clarinet:{bell:'lower',keys:'upper'},
    oboe:{bell:'lower',keys:'upper',reed:'upper'},
    bassoon:{bell:'bass',keys:'wing',reed:'bocal'},
    sax:{mouth:'neck',keys:'body',bell:'bow'},
    trumpet:{tuning:'pipe',bell:'valves'},
    tuba:{bell:'coils',coils:'valves',valves:'pipe'},
    horn:{mouth:'coils',bell:'coils'},
    trombone:{mouth:'slide',tuning:'body',bell:'body'}
  }
  const collection=/(lar|ler|leri|ları|takımı|ve ayaklar|ve kamış|ve dayanak|ve destek|ve tuşe|ve döküm çerçeve)$/
  function describe(instrument,parts){
    const id=instrument.id
    const ids=parts.map((p,i)=>p.id||id+'-'+i)
    return parts.map((p,i)=>{
      const record=info(instrument,p)
      if(!record)throw new Error('Bilinmeyen model parçası · '+id+' / '+p.name)
      const [en,joins,spec,link]=record
      const [seller,reason,caution]=id==='accordion'?
        ['Akordeon atölyesi','Körük, dilcikler ve hava kapakları birlikte çalışır.','Körüğü zorlayarak açma. İç düzeneği akordeon ustasına bırak.']:
        suppliers[instrument.family]
      const target=windLinks[id]?.[p.id]||link
      const neighbour=target?parts.findIndex(q=>q.id===target||q.name===target):-1
      const displayStand=['Çalgı sehpası','Sehpa'].includes(p.name)
      const accessory=['Yay','Bagetler','Tokmaklar'].includes(p.name)
      const source={names:[p.name,en],where:[id==='organ'?'Boru orgu atölyesi':id==='harp'?'Arp atölyesi':displayStand?'Çalgı aksesuarları mağazası':seller],
        spec,search:[instrument.name+' '+p.name.toLocaleLowerCase('tr')]}
      const make={
        mode:'buy',difficulty:accessory?1:4,qty:p.name==='Tokmaklar'&&id==='marimba'?'2 çift':['Bagetler','Tokmaklar'].includes(p.name)?'1 çift':collection.test(p.name)?'1 takım':'1 adet',
        why:accessory?'Ağırlık ve dengesi çalmayı kolaylaştırır.':id==='organ'?'Her orgun boruları ve hava yolları birlikte tasarlanır.':reason,
        joins,connects:neighbour>=0?[ids[neighbour]]:[],source,
        safety:id==='organ'||p.name==='Titreşim motoru'?'Elektrikli parçaları ve hareketli mekanizmaları yalnızca yetkili servis açmalı.':
          accessory?'Çevrende hareket için yeterli alan bırak.':caution
      }
      if(displayStand)Object.assign(make,{
        mode:'mod',difficulty:1,time:'5 dakika',why:'Hazır bir sehpaya çalgının adını yazdığın bir kart takabilirsin.',
        materials:['1 hazır sehpa','1 katlanır kart','1 küçük kıskaç'],tools:['Kalem'],
        steps:['Karta çalgının adını yaz.','Çalgıyı tutan yüzeyden uzakta bir nokta seç.','Kartı sehpanın dikmesine kıskaçla tuttur.'],
        check:'Kart okunuyor, çalgıya değmiyor ve sehpa sallanmıyor.',
        safety:'Bu denemeyi boş sehpada yap. Kartı çalgıya tutturma.'
      })
      return {id:ids[i],index:i,name:p.name,plain:p.plain,make,order:p.order??i}
    })
  }

  function setup(container,instrument,parts,onSelect,onStep){
    const list=describe(instrument,parts)
    const stand=p=>/^(Sehpa|Çalgı sehpası|Pik ve destek|Taşıyıcı iskelet)$/.test(p.name)
    const assembly=list.slice().sort((a,b)=>Number(stand(b))-Number(stand(a))||a.order-b.order)
    const panel=document.createElement('section')
    panel.className='partsRead'
    panel.setAttribute('aria-label','Çalgının parçaları')
    panel.innerHTML=`
      <div class="prTabs">
        <button type="button">Parça</button>
        <button type="button" title="Malzeme listesi">Malzeme</button>
        <button type="button" title="Montaj sırası">Montaj</button>
      </div>
      <div class="prSelect">
        <button type="button" aria-label="Önceki parça">‹</button>
        <select aria-label="Parça seç"></select>
        <button type="button" aria-label="Sonraki parça">›</button>
      </div>
      <div class="prBody" aria-live="polite" aria-atomic="true"></div>
      <div class="prPages">
        <button type="button" aria-label="Önceki açıklama">Geri</button>
        <span></span>
        <button type="button" aria-label="Sonraki açıklama">İleri</button>
      </div>`
    container.replaceChildren(panel)
    const [tabs,picker,body,nav]=panel.children
    const [prev,dropdown,next]=picker.children
    const [back,status,forward]=nav.children
    let tab=0,index=0,page=0,pages=[],notifying=false
    function cards(item){
      const m=item.make
      const [seller]=m.source.where
      const rows=[['Görevi',item.plain],['Bağlantı',m.joins],['Güvenlik',m.safety],
        [m.mode==='buy'?'Hazır al':'Uyarla',m.why],
        ['Arama adı',m.source.search[0]+' · '+m.source.names[1]],['Nereden?',seller+'. '+m.source.spec]]
      if(m.mode==='mod')rows.push(['Malzeme',[m.time,...m.materials,...m.tools].join(' · ')],['Adımlar',m.steps.map((s,i)=>i+1+'. '+s).join(' ')],['Kontrol',m.check])
      return rows
    }
    function showPage(){
      const item=pages[page]
      body.textContent=''
      if(!item)return
      if(item.items){
        for (const part of item.items) {
          const row=document.createElement('button')
          row.type='button'
          row.className='prItem'
          const qty=document.createElement('span')
          qty.textContent=part.make.qty
          row.append(part.name,qty)
          row.onclick=()=>{tab=0;go(part.index)}
          body.append(row)
        }
      }else{
        body.textContent=item.text||''
        if(item.title==='Arama adı'){
          const copy=document.createElement('button')
          copy.type='button'
          copy.className='prLink'
          copy.textContent='Arama adını kopyala'
          copy.onclick=async()=>{
            const term=list[index].make.source.search[0]
            try {
              await navigator.clipboard.writeText(term)
              copy.textContent='Kopyalandı'
            }catch{
              const field=document.createElement('input')
              field.setAttribute('aria-label','Arama adını seçip kopyala')
              field.value=term
              field.readOnly=true
              copy.replaceWith(field)
              field.select()
            }
          }
          body.append(copy)
        }
        if(item.link!=null){
          const link=document.createElement('button')
          link.className='prLink'
          link.type='button'
          link.textContent='Bağlı parça · '+list[item.link].name
          link.onclick=()=>go(item.link)
          body.append(link)
        }
      }
      body.classList.toggle('prWarning',item.title==='Güvenlik')
      status.textContent=item.title+' · '+(page+1)+'/'+pages.length
      back.disabled=page===0
      forward.disabled=page===pages.length-1
      nav.hidden=pages.length===1
    }
    // Use rendered text measurements so no line is hidden at narrow widths.
    function paginate(){
      const item=list[index]
      nav.hidden=false
      body.classList.remove('prWarning')
      const old=pages[page]
      pages=[]
      if(tab===1){
        const perPage=Math.max(1,Math.floor(body.clientHeight/37))
        for(let i=0;i<list.length;i+=perPage)pages.push({title:'Gruplar',items:list.slice(i,i+perPage)})
      }else{
        const rows=tab===2?[['Bağlantı',item.make.joins],['Dikkat','Sıra, ekrandaki modeli tanımak içindir. Gerçek montajı bir çalgı yapımcısına bırak.']]:cards(item)
        const probe=body.cloneNode(false)
        probe.classList.add('prMeasure')
        probe.style.width=body.offsetWidth+'px'
        panel.append(probe)
        for(const [title,text] of rows){
          let chunk=''
          const available=body.clientHeight-(title==='Arama adı'?44:0)
          probe.textContent=text
          if(probe.offsetHeight<=available)chunk=text
          else for(const word of text.split(' ')){
            probe.textContent=(chunk+' '+word).trim()
            if(chunk&&probe.offsetHeight>available){
              pages.push({title,text:chunk})
              chunk=word
            }else chunk=probe.textContent
          }
          pages.push({title,text:chunk})
          if(title==='Bağlantı'&&tab===0&&item.make.connects.length){
            pages.push({title:'Komşusu',link:list.findIndex(q=>q.id===item.make.connects[0])})
          }
        }
        probe.remove()
      }
      page=old?Math.max(0,pages.findIndex(q=>q.title===old.title)):0
      showPage()
    }
    function draw(){
      const ordered=tab===2?assembly:list
      for(const [i,button] of Array.from(tabs.children).entries())button.setAttribute('aria-pressed',String(i===tab))
      picker.hidden=tab===1
      const position=ordered.findIndex(p=>p.index===index)
      dropdown.replaceChildren(...ordered.map((p,i)=>new Option((i+1)+'. '+p.name,p.index)))
      dropdown.value=String(index)
      dropdown.setAttribute('aria-label',tab===2?'Montaj adımı':'Parça seç')
      prev.disabled=position===0
      next.disabled=position===ordered.length-1
      prev.setAttribute('aria-label',tab===2?'Önceki montaj adımı':'Önceki parça')
      next.setAttribute('aria-label',tab===2?'Sonraki montaj adımı':'Sonraki parça')
      prev.onclick=()=>go(ordered[position-1].index)
      next.onclick=()=>go(ordered[position+1].index)
      pages=[];page=0
      paginate()
    }
    function go(i,notify=true){
      if(notifying||!Number.isInteger(i)||!list[i])return
      index=i
      draw()
      notifying=true
      try{
        if(notify)onSelect(index)
        onStep(tab===2?assembly.slice(0,assembly.findIndex(p=>p.index===index)+1).map(p=>p.index):null)
      }finally{notifying=false}
    }
    dropdown.onchange=()=>go(+dropdown.value)
    back.onclick=()=>{if(page>0){page--;showPage()}}
    forward.onclick=()=>{if(page+1<pages.length){page++;showPage()}}
    Array.from(tabs.children).forEach((b,i)=>{
      b.onclick=()=>{tab=i;go(i===2?assembly[0].index:index,i===2)}
    })
    draw()
    const observer=new ResizeObserver(()=>paginate())
    observer.observe(panel)
    return {
      select(i){if(notifying||!list[i])return;tab=0;go(i,false)},
      dispose(){observer.disconnect();panel.remove()}
    }
  }
  globalThis.StageParts={setup,describe}
})()
