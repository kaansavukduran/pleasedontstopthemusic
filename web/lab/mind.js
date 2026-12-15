// Original listening pairs. We test observable edits, never the listener's personal response.
;(() => {
  'use strict'
  const mind = 'Müzik psikolojisi'
  const systems = 'Müzik sistemleri'
  const cues = 'Eerola vd. 2013'
  const rhythm = 'Witek vd. 2014'
  const expectancy = 'Cheung vd. 2019'
  const solo = (id, notes, bpm=90) => ({bpm,tracks:[[id,notes]]})
  const piano = (notes, bpm) => solo('piano', notes, bpm)
  const hit = (n,d=1,v=.72) => ({n,d,v})

  globalThis.MindLessons = [
    {
      id:'mind-feel',group:mind,unit:'Duygu ve hareket',title:'İki ayrı soru',
      why:'Bir parça sana hüzünlü gelebilir. Onu dinlemekten keyif de alabilirsin. Müziğin anlattığı duyguyla sende uyandırdığı duyguyu ayrı ayrı tarif etmeyi dene.',
      listen:'Her örnekte önce “Bu parça ne anlatıyor?”, sonra “Ben ne hissettim?” diye sor.',
      task:'Dört ses yaz. Duyguyu söylemeden birine dinlet. Parçayı nasıl bulduğunu ve dinlerken ne hissettiğini ayrı ayrı sor.',
      question:'“Bu ezgiyi dinlemek içimi rahatlattı” neyi anlatır?',
      choices:['Dinleyenin hissettiğini','Bestecinin niyetini'],answer:0,
      explain:'Dinleyenin yaşadığı duyguyu öğreniyoruz. Müziği hüzünlü bulup bulmadığını anlamak için ikinci bir soru gerekir.',
      ref:'Kawakami vd. 2013',
      a:piano([69,67,65,64,65,64,hit(62,2)],76),
      b:piano([69,67,66,64,66,64,hit(62,2)],76)
    },
    {
      id:'mind-tempo',group:mind,unit:'Duygu ve hareket',title:'Yürüyüşten koşuya',
      why:'Elinle düzenli vuruşlar yap. Bu vuruşların hızına tempo denir. Hızlanınca müzik daha hareketli gelebilir. Hem bir kutlamaya hem de bir kaçışa hızlı müzik yazabilirsin.',
      listen:'Her notayla bir kez el çırp. Aynı dört sesi dakikada önce 72, sonra 132 vuruşta duyacaksın.',
      task:'Aynı ezgiyi iki hızda çal. Hız ayarını 96 yap. Hangisi yürüyüşe, hangisi koşuya daha iyi uyuyor?',
      question:'İkinci örneğin daha kısa sürmesini ne sağladı?',
      choices:['Daha az nota','Daha hızlı tempo'],answer:1,
      explain:'İki örnekte de dört nota var. Her vuruş ikinci örnekte daha az zaman kaplıyor.',
      ref:cues,
      a:piano([60,64,62,67],72),b:piano([60,64,62,67],132)
    },
    {
      id:'mind-length',group:mind,unit:'Duygu ve hareket',title:'Sekerek mi, akarak mı?',
      why:'Notaları birbirinden ayırarak kısa çalmaya staccato denir. Bir sonraki sesin girişini değiştirmeden ilk sesi erken kesebilirsin. Arada sessizlik kalır.',
      listen:'İki örnekte de dört eşit vuruş say. İkinci örnekte sesin bittiği anla sonraki sesin girişi arasına kulak ver.',
      task:'Stüdyo’da her sesin süresini yarım vuruşa ayarla. Giriş yerlerini koru. Aynı müziği önce bir yürüyüş, sonra bir sıçrayış için dene.',
      question:'İkinci örnekte ne değişti?',
      choices:['Notaların süresi','Vuruşların hızı'],answer:0,
      explain:'Her iki örnekte yeni sesler aynı anlarda giriyor. İkincide her nota bir vuruşun dörtte biri sürüyor.',
      ref:cues,
      a:solo('clarinet',[64,67,69,67],104),
      b:solo('clarinet',[64,67,69,67].flatMap(n=>[hit(n,.25),hit(0,.75)]),104)
    },
    {
      id:'mind-register',group:mind,unit:'Korku ve sevinç',title:'Aynı ezgi, iki yükseklik',
      why:'Do’dan bir sonraki ince Do’ya kadar olan uzaklık bir oktavdır. Bazı dinleme deneylerinde kalın sesler daha ürkütücü, ince sesler daha neşeli bulundu. Sende nasıl?',
      listen:'İki örnekte de piyanoyu dinle. İkinci örnekte bütün notalar iki oktav yukarı taşınıyor.',
      task:'Bir kapının açıldığını düşün. Önce kalın, sonra ince seslerle eşlik et. Kapının ardında ne olmasını beklediğini iki kez yaz.',
      question:'Hangi özellik aynı kaldı?',
      choices:['Seslerin yüksekliği','Seslerin giriş zamanı'],answer:1,
      explain:'İkinci ezgide her notayı piyanoda 24 tuş aralığı sağa taşıdık. Çalma hızı ve seslerin sırası aynı kaldı.',
      ref:cues,
      a:piano([40,43,42,40],88),b:piano([64,67,66,64],88)
    },
    {
      id:'mind-third',group:mind,unit:'Korku ve sevinç',title:'Sevinci bir tuşla dene',
      why:'Do, Mi ve Sol birlikte çalınca Do majör akoru oluşur. Mi’yi hemen solundaki siyah tuşa, Mi bemole indirince Do minör olur. Bu küçük değişiklikle akor bazı dinleyicilere daha hüzünlü gelir.',
      listen:'Önce üç sesi sırayla, sonra birlikte duy. Üç sesin ortasındakine odaklan.',
      task:'Aynı üç sesle bir kutlama yaz. Yalnızca Mi’yi Mi bemolle değiştir. Ardından ikinci sürümü hızlandır. İlk izlenimin değişti mi?',
      question:'İkinci akoru minör yapan değişiklik hangisi?',
      choices:['Sol’ü uzatmak','Mi’yi yarım ses indirmek'],answer:1,
      explain:'Piyanoda komşu tuşların arası yarım sestir. Do ve Sol sabitken Mi, Mi bemole indi. Dinleyenin duygusu kişiye göre değişebilir.',
      ref:'Hamm 2021 · Eerola vd. 2013',
      a:piano([60,64,67,[60,64,67]]),b:piano([60,63,67,[60,63,67]])
    },
    {
      id:'mind-level',group:mind,unit:'Korku ve sevinç',title:'Yaklaşan ayak sesleri',
      why:'Notaları giderek daha güçlü çalmaya crescendo denir. Ses şiddetindeki bu artış, bir şeyin yaklaştığını düşündürebilir.',
      listen:'Sesi rahat bir düzeye ayarla. Aynı dört vuruşu dinle. Hangisinde son adım ilkinden daha güçlü?',
      task:'Stüdyo’da dört notanın şiddetini sırayla %75, %60, %45 ve %30 yap. Adımlar bu kez hangi yöne gidiyor gibi?',
      question:'Hangi örnekte vuruşların şiddeti artıyor?',
      choices:['İkincide','İlkinde'],answer:0,
      explain:'İlk örnekte dört nota aynı güçte. İkincide her notanın şiddeti öncekinden fazla. Vuruşlar hızlanmıyor.',
      ref:cues,
      a:piano([.5,.5,.5,.5].map(v=>hit(45,1,v)),80),b:piano([.22,.4,.6,.82].map(v=>hit(45,1,v)),80)
    },
    {
      id:'mind-color',group:mind,unit:'Korku ve sevinç',title:'Sesi kim çıkarıyor?',
      why:'Bir flütle bir obua aynı notayı çalsa da onları ayırt edebilirsin. Sesin bu ayırt edici rengine tını denir. Bir karaktere çalgı seçerken aynı ezgiyi birkaç çalgıyla dene.',
      listen:'İlkinde flüt, ikincisinde obua var. Her sesin ilk başladığı ana odaklan. Hangisi karakterine daha iyi uydu?',
      task:'Dört sesi bu kez piyanoya ver. Birinin yaklaşmasını hangi tınıyla anlatırdın? Sesler çok farklı güçte gelirse mikserden dengele.',
      question:'Bu iki kayıtta çalgıyla birlikte ne değişti?',
      choices:['Tını','Nota sırası'],answer:0,
      explain:'İki çalgı da Sol, La, Mi, Sol çalıyor. Seslerin başlaması ve içerdikleri titreşimlerin dağılımı farklı.',
      ref:cues,
      a:solo('flute',[67,69,64,67]),b:solo('oboe',[67,69,64,67])
    },
    {
      id:'mind-beat',group:mind,unit:'Beklenti ve ritim',title:'Vuruşun arasına gir',
      why:'Bir, iki, üç, dört diye say. İki ile üç arasındaki “ve”de bastığın sesi üçün üstüne taşı. Güçlü vuruşa gelmesini beklediğin vurguyu erkene aldın. Buna senkop denir.',
      listen:'Bas davulunu ayağınla izle. İkincide klarnet üçüncü vuruştan yarım vuruş önce giriyor. Ayağın düzeni koruyabiliyor mu?',
      task:'Bas davulunu sabit tut. Stüdyo’da ilk klarnet sesini yarım vuruş ileri ya da geri taşı. Dans etme isteğini karşılaştır.',
      question:'İki örnekte de ne düzenli kaldı?',
      choices:['Klarnetin girişleri','Bas davulunun vuruşları'],answer:1,
      explain:'Bas davulu dört kez eşit aralıkla çalıyor. İkincide klarnet ikinci vuruştan hemen sonra, “ve”de girdi.',
      ref:rhythm,
      a:{bpm:92,tracks:[['drums',[36,36,36,36]],['clarinet',[0,0,67,64]]]},
      b:{bpm:92,tracks:[['drums',[36,36,36,36]],['clarinet',[0,hit(0,.5),hit(67,1.5),64]]]}
    },
    {
      id:'mind-density',group:mind,unit:'Beklenti ve ritim',title:'Ritim ne kadar dolu?',
      why:'Bir araştırmada dinleyenler, vurguları yer yer kaydırılmış ritimlerde hareket etmeyi daha çok istedi. Her boşluğu doldurmak ayrı bir seçimdir. Nota sayısını artırarak etkisini dene.',
      listen:'Bas davulu ve trampeti izle. İkincide üstlerine eklenen ince zil seslerini say. Hızlanmış gibi geldi mi?',
      task:'İkinci ritimde yalnızca iki zil vuruşunu kaldır. İlk ve son denemelerini karşılaştır. Hangisinde ana vuruşu takip etmek daha kolay?',
      question:'Ziller eklenince tempo ne oldu?',
      choices:['Aynı kaldı','İki katına çıktı'],answer:0,
      explain:'İki örnekte de dakikada 100 vuruş var. Her vuruşa iki yeni ses eklendi. Daha çok nota duymak ve temponun artması ayrı değişiklikler.',
      ref:rhythm,
      a:solo('drums',[36,38,36,38],100),
      b:{bpm:100,tracks:[['drums',[36,38,36,38]],['drums',Array.from({length:8},()=>hit(42,.5,.45))]]}
    },
    {
      id:'mind-close',group:mind,unit:'Beklenti ve ritim',title:'Cümle bitti mi?',
      why:'Ezgiyle ona eşlik eden akorların bir durak noktasına gelmesine kadans denir. Batı tonal müziğinde bir cümleyi ana akorda bitirmek çoğu kez tamamlanma hissi verir.',
      listen:'Önce iki bitişi dinle. Son akordan sonra sürdürme isteği duyduğun ezgiyi mırıldan.',
      task:'Do majörde bir soru ve bir yanıt yaz. Soruyu Sol majör akorunda bırak. Yanıtın sonunda Sol majörden Do majöre dön.',
      question:'Hangi örneğin son akoru Do majör?',
      choices:['İlkinin','İkincinin'],answer:1,
      explain:'İlki Sol, Si, Re seslerinde kalıyor. İkincisi Sol majörden Do, Mi, Sol seslerine dönüyor. En üstte bir Do daha var.',
      ref:'Peterson 2021',
      a:piano([[48,60,64,67],[53,60,65,69],hit([43,59,62,67],2)]),
      b:piano([[48,60,64,67],[53,60,65,69],[43,59,62,67],[48,60,64,67,72]])
    },
    {
      id:'mind-surprise',group:mind,unit:'Beklenti ve ritim',title:'Beklediğin akor',
      why:'Önceki akorlardan yola çıkarak sonraki sesi tahmin edersin. Bir değişikliğin ne kadar hoş geleceği, tahmininden ne kadar emin olduğuna da bağlı olabilir.',
      listen:'İlk örnekte iki akor sırayla geliyor. İkinci örnek başlamadan son akoru tahmin et.',
      task:'İki akoru sırayla tekrarla. Son seferinde birini değiştir. Birine dinlet. Değişikliği fark edip etmediğini ve beğenip beğenmediğini ayrı ayrı sor.',
      question:'İkinci örnek hangi akorla bitiyor?',
      choices:['La minör','Do majör'],answer:0,
      explain:'Sol majörden sonra bu kez La, Do ve Mi duyuluyor. Do ve Mi, beklenebilecek Do majör akorunda da var.',
      ref:expectancy,
      a:piano([[55,59,62],[60,64,67],[55,59,62],[60,64,67]],76),
      b:piano([[55,59,62],[60,64,67],[55,59,62],[57,60,64]],76)
    },
    {
      id:'mind-consonance',group:mind,unit:'Dinleyici ve bağlam',title:'Uyum kime göre?',
      why:'İki sesin birlikte ne kadar hoş duyulduğu, alıştığın müzikle ilişkili olabilir. Bolivya ve ABD’de yapılan bir araştırmada farklı toplulukların ses tercihleri değişiyordu.',
      listen:'İlkinde Do ile Sol, ikincisinde Do ile yanındaki siyah tuş birlikte çalıyor. Hangisi kulağına daha pürüzlü geliyor? Hangisini seçerdin?',
      task:'İki ses çiftini iki kişiye dinlet. Birine ikinci örnekle başla. Sesi nasıl tarif ettiklerini, sonra da hangi çifti tercih ettiklerini sor.',
      question:'İki dinleyici farklı ses çiftlerini seçerse ne biliyoruz?',
      choices:['Biri yanlış duydu','Tercihleri farklı'],answer:1,
      explain:'Bir sesin pürüzlü duyulmasıyla ondan hoşlanmak ayrı yargılardır. İki kişiden bir toplumun zevkini çıkaramayız.',
      ref:'McDermott vd. 2016',
      a:piano([60,67,hit([60,67],2)],84),b:piano([60,61,hit([60,61],2)],84)
    },
    {
      id:'mind-door',group:mind,unit:'Dinleyici ve bağlam',title:'Kapıyı kim çaldı?',
      why:'Bir filmde müzik, izleyicinin bir karakterin niyetini nasıl yorumladığını etkileyebilir. Bunu denemek için görüntüyü sabit tutup eşliği değiştir.',
      listen:'Birisi kapının önünde bekliyor. Aynı dört piyano sesi alttaki viyola değişince sana bir ziyaret mi, bir tehlike mi düşündürüyor?',
      task:'Aynı kısa görüntüyü iki müzikle izle. Her seferinde karakterin sonra ne yapacağını yaz. Eşliği kapatıp bir kez daha dene.',
      question:'İki sürümde hangi çalgının notaları değişti?',
      choices:['Viyolanın','Piyanonun'],answer:0,
      explain:'Piyano aynı dört notayı çaldı. Viyola ilkinde Do’yu uzattı. İkincide Do ile hemen yanındaki Do diyez arasında gidip geldi.',
      ref:'Ansani vd. 2020',
      a:{bpm:82,tracks:[['piano',[67,64,62,60]],['viola',[hit(48,4,.52)]]]},
      b:{bpm:82,tracks:[['piano',[67,64,62,60]],['viola',[48,49,48,49].map(n=>hit(n,1,.52))]]}
    },
    {
      id:'mind-cue',group:mind,unit:'Dinleyici ve bağlam',title:'Kutlama mı, kaçış mı?',
      why:'Bir oyunda koşan karakter ödüle yaklaşıyor da olabilir, tehlikeden kaçıyor da. Hızı sabit tutup ses bölgesini ve aralıkları birlikte değiştir. Sonra hangi seçimin ne yaptığını ayır.',
      listen:'İki örnekte de aynı davulu takip et. Hangisinde piyano daha kalın ve birbirine daha yakın sesler çalıyor?',
      task:'İlk örnekte piyanoyu iki oktav aşağı taşı. Davula dokunma. İkinci örnekle karşılaştır. Başka hangi farkı duyuyorsun?',
      question:'İkinci örnekte piyanoda neler değişti?',
      choices:['Yalnız hız','Ses bölgesi ve aralıklar'],answer:1,
      explain:'İkisi de dakikada 128 vuruş. İkincide daha kalın sesler ve yan yana piyano tuşları kullanılıyor. Etkilerini ayırmak için tek tek değiştir.',
      ref:cues,
      a:{bpm:128,tracks:[['piano',[72,76,79,76,72,76,79,84]],['drums',[36,42,38,42,36,42,38,42]]]},
      b:{bpm:128,tracks:[['piano',[48,49,48,49,48,49,48,47]],['drums',[36,42,38,42,36,42,38,42]]]}
    },
    {
      id:'mind-tablet',group:systems,unit:'Tarihsel kanıtlar',title:'İlk sistem hangisiydi?',
      why:'Mezopotamya’da yaklaşık MÖ 1800’e ait çivi yazılı metinler, telli bir çalgının akordunu adımlarla anlatır. İlk sistemi kimin kurduğunu bilmiyoruz. Batı müziğine “ilk” demek için dayanak yok.',
      listen:'Modern bir arpla aynı ses çiftini dinle. İkincide bir ses değişiyor. Bu örneği akort fikrini göstermek için yazdık.',
      task:'Arpta önce iki ses çal. İlkini sabit tutup ikinciyi komşu tuşa taşı. Bir başkasının sonucu tekrarlayabilmesi için yaptığını iki adımda yaz.',
      question:'Mezopotamya metinleri neyi belgeliyor?',
      choices:['Akort için izlenen adımları','Dünyanın ilk bestesini'],answer:0,
      explain:'Tellerin nasıl ayarlanacağını anlatan bir metin, o dönemde sistemli düşünme olduğuna kanıttır. Daha önceki sözlü uygulamaların tarihini vermez.',
      ref:'Rahn 2022',
      a:solo('harp',[55,62,hit([55,62],2)]),b:solo('harp',[55,61,hit([55,61],2)])
    },
    {
      id:'mind-bells',group:systems,unit:'Tarihsel kanıtlar',title:'Bir çalgıdan iki ses',
      why:'Eski Çin’de Shang döneminden kalma bazı bronz çanlar iki ayrı ses verebiliyordu. Bir çalgıyı incelemek bize ses olanakları hakkında bilgi verir. Çalınan bütün ezgileri bilmek ayrı bir konudur.',
      listen:'Modern vibrafonla önce tek bir sesi, sonra dönüşümlü iki sesi dinle. Bu alıştırma eski çanların akordunu taklit etmiyor.',
      task:'Yalnızca iki farklı nota kullanarak bir çağrı işareti yaz. Notaları aynı tut, sürelerini değiştir ve ikinci bir işaret üret.',
      question:'İkinci örnekte kaç farklı nota var?',
      choices:['Dört','İki'],answer:1,
      explain:'Dört vuruş duydun ama Do ve Mi tekrarlandı. Bir çalgının verebildiği ses sayısı, çalabileceğin ritim sayısını belirlemez.',
      ref:'Moore 2009',
      a:solo('vibes',[72,72,72,72],104),b:solo('vibes',[72,76,72,76],104)
    },
    {
      id:'mind-step',group:systems,unit:'Perde ve seyir',title:'İki tuşun arası',
      why:'Bir sesin ne kadar ince ya da kalın duyulduğuna perde denir. Bu piyanoda yan yana iki tuş yarım ses aralıklıdır. İki yarım ses bir tam ses eder. Siyah tuşları da say.',
      listen:'İlkinde Do ile Re arasında gidip gel. İkincide Do’dan hemen sağındaki siyah tuşa git. Hangi adım daha küçük?',
      task:'Piyanoda Mi ve Fa’yı bul. Aralarında siyah tuş var mı? Sonra Fa ve Sol’ü çal. İki örnekte kaç yarım ses ilerlediğini say.',
      question:'Mi ve Fa arasındaki uzaklık nedir?',
      choices:['Yarım ses','Tam ses'],answer:0,
      explain:'Mi ve Fa komşu tuşlardır. Fa ve Sol arasında ise bir siyah tuş vardır. Fa’dan Sol’e iki yarım sesle ulaşırsın.',
      ref:'Hamm 2021',
      a:piano([60,62,60,62]),b:piano([60,61,60,61])
    },
    {
      id:'mind-seyir',group:systems,unit:'Perde ve seyir',title:'Aynı seslerle iki yol',
      why:'Türk makam müziğinde ezginin nasıl ilerleyip nerede durduğuna seyir denir. Makamı tanımada kullanılan perdeler de seyir de rol oynar. Burada piyanoda yalnızca ezginin yönünü karşılaştırıyoruz.',
      listen:'Her iki örnekte de Do, Re, Mi ve Sol var. Hangi sesle başlayıp nerede durduklarını mırıldan.',
      task:'Dört tuş seç. Bir kez kalından inceye, bir kez de ortadan başlayıp kalına dönerek çal. Bitişteki durak hissini tarif et.',
      question:'İki örneğin ortak yanı hangisi?',
      choices:['Başlangıç sesi','Kullanılan perdeler'],answer:1,
      explain:'Aynı sesler farklı sırada çalındı. Bu, ezginin yolunu duymak için bir deneme. Makam icrası için geleneksel perde ayrıntılarını da çalışmak gerekir.',
      ref:'Akkoç vd. 2015',
      a:piano([60,62,64,67]),b:piano([64,67,62,60])
    }
  ]
})()
