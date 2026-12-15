// Original short scores. Each bar has four quarter-note beats. The examples
// model player decisions and picture cues on an ordinary editable timeline.
;(() => {
  'use strict'
  const n=(n,d=1,v=.7)=>({n,d,v})
  const rest=d=>n(0,d)
  const eighths=(...notes)=>notes.map(p=>n(p,.5,.62))
  const score=(bpm,tracks)=>({bpm,tracks:Object.entries(tracks)})
  const game='Oyun müziği', film='Film müziği'
  const sweet='Berklee · Oyun', picture='Berklee · Film'
  const shore=[62,65,69,67,65,64,n(62,2)]
  const clock=[50,57,50,57,50,57,50,57]
  const path=[62,65,67,69]
  const night=[...path,72,69,67,64]
  const island=[...path,72,69,67,0]
  const light=[n(36,.5),n(42,.5,.45),n(38,.5),n(42,.5,.4),n(36,.5),n(42,.5,.45),n(38,.5),n(42,.5,.4)]
  const dock={
    harp:[50,57,65,69,48,55,64,67],
    viola:[n(65,2,.6),n(69,2,.6),n(67,2,.6),n(64,2,.6)]
  }
  const bell=[rest(4),...eighths(76,79),n(84,1,.76),rest(2)]
  const flight=[...eighths(69,67,65,64,62,64,65,67),...eighths(69,72,69,67,65,64,62,64)]
  const gameBed={
    // D minor | C | B flat | A7, followed by an answering line.
    harp:[
      50,57,65,69, 48,55,64,67, 46,53,62,65, 45,52,61,67,
      50,57,65,69, 48,55,64,67, 46,53,62,65, 45,52,61,67
    ],
    cello:[50,0,n(45,2,.43),48,0,n(43,2,.43),46,0,n(41,2,.43),45,0,n(40,2,.43),
      n(38,2,.66),45,50, n(36,2,.66),43,48, n(46,2,.66),41,46, n(45,2,.66),40,45],
    flute:[
      0,...eighths(74,77),n(81,2), 79,76,n(72,1.5),rest(.5),
      0,...eighths(77,74),n(70,2), 73,76,79,0,
      ...eighths(81,79),77,74,81, n(84,1.5),...eighths(79),76,0,
      n(82,1.5),...eighths(81),77,74, 76,79,73,0
    ]
  }
  const pursuit={
    ...gameBed,
    horn:[rest(4),rest(4),rest(4),rest(4),n(62,3,.56),0,n(60,3,.55),0,n(58,3,.54),0,n(57,2,.6),n(55,2,.52)],
    drums:[rest(4),rest(4),rest(4),rest(4),...light,...light,...light,...light]
  }
  const theme=[67,72,n(71,2),69,67,n(64,2)]
  const spoken=[n(48,4,.44),n(43,4,.47)]
  const knocking=[60,64,67,64,60,64,67,64]
  const signal=[n(60,2,.43),n(67,2,.48),n(64,2,.5),n(62,2,.54)]
  const locate=[rest(4),n(72,.5),rest(3.5)]
  // 96 BPM gives 2.5 seconds per bar. The light comes on at 10 s (bar 5)
  // and the characters recognise each other at 15 s (bar 7).
  const pier={
    piano:[
      n(48,2,.5),n(55,2,.42), n(45,2,.5),n(52,2,.44),
      n(41,2,.56),n(48,2,.5), n(43,2,.62),n(50,2,.58),
      n([45,52,60],2,.67),n([45,52,60],2,.54), n([41,48,57],2,.58),n([43,50,59],2,.66),
      n([48,55,60],2,.59),n([52,55,59],2,.48), n([41,48,57],1,.52),n([43,50,59],1,.52),n([48,55,60],2,.45)
    ],
    clarinet:[
      67,72,n(71,2,.61),69,67,n(64,2,.53),
      n(65,3,.51),0, n(62,2,.58),0,0,
      n(64,2,.57),n(69,2,.61), n(65,2,.64),n(67,1.5,.66),rest(.5),
      67,72,n(71,2,.64),69,67,n(72,2,.58)
    ]
  }
  const recognition={
    ...pier,
    vibes:[rest(4),rest(4),rest(4),rest(4),n([76,81],1,.84),rest(3),rest(4),rest(4),rest(4)],
    cello:[n(36,3,.38),0,n(45,3,.4),0,n(41,3,.44),0,n(43,3,.48),0,
      n(45,4,.62),n(41,2,.63),n(43,2,.67),n(36,4,.58),41,43,n(36,2,.52)],
    violin:[rest(4),rest(4),rest(4),rest(4),n(72,4,.43),n(69,2,.5),n(71,2,.57),
      n(76,2,.6),n(79,2,.54),77,74,n(76,2,.5)]
  }

  globalThis.ScreenLessons=[
    {
      id:'game-place',group:game,unit:'Oyunu dinle',title:'Bir adanın sesi',
      why:'Oyuncu adaya her döndüğünde aynı kısa ezgiyi duyarsa burayı sesiyle de tanıyabilir. Çalgıları birbirinden ayıran ses rengine tını denir.',
      listen:'A’da flüt, B’de viyola aynı notaları aynı hızda çalıyor. Birini kıyıya, ötekini mağaraya yakıştırır mıydın?',
      task:'Stüdyo’da Araçlar → Çalgıyı değiştir ile klarneti seç. Ekrana bakmadan mırıldan. Hangi üç sesi korursan adayı hâlâ tanırsın?',
      question:'İki kayıtta ne değişti?',choices:['Çalgının tınısı','Notaların sırası'],answer:0,
      explain:'İki ezgi de Re, Fa, La ile başlıyor. Aynı ezgiye iki farklı çalgı rengi verdik.',ref:sweet,
      a:score(92,{flute:shore}),b:score(92,{viola:shore})
    },
    {
      id:'game-motion',group:game,unit:'Oyunu dinle',title:'Adımlarını sıklaştır',
      why:'Oyuncu koşmaya başlayınca müziği de hareketlendirebilirsin. Vuruş, elinle düzenli tuttuğun sayımdır. Aynı sürede daha çok nota çalmayı dene.',
      listen:'Kalın çelloya elinle eşlik et. B’de viyola hızla hareket ederken çellonun adımları değişiyor mu?',
      task:'B’de Mikser’i aç. Viyolayı susturup tekrar aç. Çelloyla birlikte kesintisiz sekize kadar saymayı dene.',
      question:'Hangi değişiklik koşu hissini destekliyor?',choices:['Çelloyu hızlandırmak','Viyolaya ara sesler eklemek'],answer:1,
      explain:'İki örnekte de dakikada 108 vuruş var. B’de viyola her vuruşta bir yerine iki nota çalıyor.',ref:sweet,
      a:score(108,{cello:clock,viola:[69,65,62,65,69,69,65,62]}),b:score(108,{cello:clock,viola:flight})
    },
    {
      id:'game-loop',group:game,unit:'Döngü kur',title:'Başa dönüşü duy',
      why:'Oyuncu adada ne kadar kalacak, bilmiyoruz. Döngü, seçilen bölümün sonuna gelince yeniden başlamasıdır. Burada dört vuruş bir ölçü. İki ölçüyü iki kez dinleyeceksin.',
      listen:'Sekiz vuruş say. A’da yeni turun önündeki boşluğu, B’de son Mi’den ilk Re’ye geçişi dinle.',
      task:'Stüdyo’da Döngü’yü açıp 1. ve 2. ölçüleri tekrarla. Son Mi’yi Re’ye indir ve üç tur boyunca dönüşü dinle.',
      question:'Hangi örnekte sekizinci vuruş boş?',choices:['A','B'],answer:0,
      explain:'A’daki boşluk dönüşü belirginleştiriyor. B’de Mi çalıyor. Boşluğu kaldırmak tek başına her ses dosyasında pürüzsüz bir döngü sağlamaz.',ref:'Godot · Döngü',
      a:score(120,{harp:[...island,...island]}),b:score(120,{harp:[...night,...night]})
    },
    {
      id:'game-variation',group:game,unit:'Döngü kur',title:'İkinci turda bir sürpriz',
      why:'Aynı bölüm defalarca çalınacaksa küçük bir değişiklikle ikinci turu ayırt edebilirsin. Birkaç notayı değiştirirken dönüşün zamanını koru.',
      listen:'Her iki tur da Re, Fa, Sol, La diye başlıyor. B’de ikinci turun sonunda flütün izlediği yolu dinle.',
      task:'B’de 4. ölçünün ilk üç notasını değiştir. Sondaki Mi kalsın. İlk dört ölçüyü döngüye alıp ezgiyi tekrar mırıldan.',
      question:'B’nin 4. ölçüsünde ne değişti?',choices:['Ölçüye bir vuruş eklendi','Ezginin izlediği yol'],answer:1,
      explain:'B’de son dört ses La, Sol, Fa, Mi. Her tur sekiz vuruş sürüyor. İlk sesler hâlâ aynı adayı hatırlatabilir.',ref:sweet,
      a:score(112,{flute:[...night,...night]}),b:score(112,{flute:[...night,...path,69,67,65,64]})
    },
    {
      id:'game-layers',group:game,unit:'Katman ve işaret',title:'Dalga yükselirken',
      why:'Arp, viyola ve davulu ayrı birer katman gibi düşün. Oyuncu dalgaya yaklaşınca davulu açıp uzaklaşınca kapatabilirsin. Aynı anda ilerleyen katmanları böyle yönetmeye dikey düzenleme denir.',
      listen:'A’da arpla viyolayı izle. B’de davul eklenince öbür ikisinin zamanlamasını karşılaştır.',
      task:'B’yi Stüdyo’da döngüye al. Mikser’de davulun Sustur düğmesiyle iki kez açıp kapat. Bunu oyunda bir koşul tetikleyebilir.',
      question:'Hangi kanalı susturursan A’ya dönersin?',choices:['Davul','Arp'],answer:0,
      explain:'Diğer iki kanal aynı notaları aynı zamanda çalıyor. Davulun sesini açıp kapatarak müziğin yoğunluğunu değiştiriyorsun.',ref:'Godot · Katmanlar',
      a:score(110,dock),b:score(110,{...dock,drums:[...light,...light]})
    },
    {
      id:'game-stinger',group:game,unit:'Katman ve işaret',title:'Anahtarı buldun',
      why:'Oyunda anahtarı bulma gibi tek bir olayı kısa bir müzik işaretiyle duyurabilirsin. Alttaki müzik sürerken bir kez çalan bu işarete stinger denir.',
      listen:'A’daki arpı izle. B’de beşinci vuruşta vibrafonun pırıltısı geliyor. Ne zaman bittiğini duyabiliyor musun?',
      task:'B’de Mikser ile vibrafonu Solo dinle. Sonra Solo’yu kapat. İlk kısa notayı değiştir ve işareti arpla tekrar dinle.',
      question:'İşaret girince arp ne yapıyor?',choices:['Baştan çalmaya başlıyor','Çalmayı sürdürüyor'],answer:1,
      explain:'İşaret ayrı kanalda. Zaman çizelgesinde girişi önceden yazdık. Gerçek oyunda anahtar bulunduğu anda çaldırmak için oyun motoruna bağlamalısın.',ref:sweet,
      a:score(120,dock),b:score(120,{...dock,vibes:bell})
    },
    {
      id:'game-branch',group:game,unit:'Yollar ve geçişler',title:'Hangi kapı açıldı?',
      why:'Bir yol ayrımında oyuncunun tercihine göre sıradaki müzik bölümünü seçebilirsin. Bölümlerin zaman içindeki sırasını değiştirmeye yatay düzenleme denir.',
      listen:'İlk dört vuruş kapıya yürüyüş. Sonraki dört vuruş A’da iskeleye, B’de mağaraya çıkan yol. İki yolu da mırıldan.',
      task:'İkinci ölçüye üçüncü bir yol yaz. İlk ölçünün son La’sından sonra kendi bölümünü söyleyip notalarını gir.',
      question:'İlk ayrım ne zaman duyuluyor?',choices:['İlk vuruşta','İkinci ölçü başında'],answer:1,
      explain:'İki örnekte de ilk dört ses aynı. Sonra farklı bir bölüm başlıyor. Burada iki olası yolu ayrı ayrı dinliyoruz.',ref:sweet,
      a:score(96,{clarinet:night}),b:score(96,{clarinet:[...path,65,64,61,62]})
    },
    {
      id:'game-sync',group:game,unit:'Yollar ve geçişler',title:'Geçişi ne zaman yapmalı?',
      why:'Kapı 1,25 saniye sonra açılıyor. Dakikada 120 vuruşta her yarım saniyede bir vuruş var. Oyunda yeni bölümü bir sonraki vuruşa veya sonraki ölçüye erteleyebilirsin.',
      listen:'Piyanoyla dörde kadar say. Korno A’da dördüncü vuruşta, B’de sonraki ölçünün başında giriyor.',
      task:'Stüdyo’da kornonun başlama zamanını 1,25 saniyeye, süresini 0,5 saniyeye ayarla. Hemen yanıt vermek müziği nasıl etkiledi?',
      question:'Bu olaydan sonraki ilk ölçü ne zaman başlar?',choices:['2 saniyede','1,5 saniyede'],answer:0,
      explain:'İlk vuruş sıfırda. Olaydan sonraki ilk vuruş 1,5 saniyede, sonraki dört vuruşluk ölçünün başı 2 saniyede gelir.',ref:'Godot · Geçişler',
      a:score(120,{piano:knocking,horn:[rest(3),n(60,1),rest(4)]}),b:score(120,{piano:knocking,horn:[rest(4),n(60,1),rest(3)]})
    },
    {
      id:'game-stems',group:game,unit:'Proje · Kıyı feneri',title:'Katmanları ayrı teslim et',
      why:'Bir çalgının ya da çalgı grubunun ayrı kaydedilen ses dosyasına stem denir. Birlikte çalacak dosyaları aynı andan başlat. Başında bekleyen davulun sessizliğini de sakla.',
      listen:'A’da tek başına ikinci ölçüyü bekleyen davul var. B’de aynı girişi arpla birlikte say. Davul kaç saniye bekliyor?',
      task:'B’de İndir → Tek çalgı · WAV ile davulu seç ve Hazırla’ya dokun. Arp için tekrarla. İki dosyanın süresini karşılaştır.',
      question:'Davul dosyasını nereden başlatmalısın?',choices:['İlk davul sesinden','Arpla aynı sıfır anından'],answer:1,
      explain:'İlk dört vuruş iki saniye sürer. O sessizliği silersen iki dosya aynı anda başlatıldığında davul iki saniye erken girer.',ref:'Godot · Katmanlar',
      a:score(120,{drums:[rest(4),...light]}),b:score(120,{harp:dock.harp,drums:[rest(4),...light]})
    },
    {
      id:'game-finale',group:game,unit:'Proje · Kıyı feneri',title:'Fırtınayı yönet',
      why:'Sekiz ölçülük kıyı yolunda ilk dört ölçü keşif, son dört ölçü fırtına. Müzik hangi anda değişsin? Burada zamanını sen seçiyorsun. Oyunda ise bir karar kuralı gerekir.',
      listen:'A’da kıyının müziği var. B’de flütü izlerken beşinci ölçüde korno ve davulun girişini bul.',
      task:'B’de son dört ölçüyü döngüye al. Fırtına geçince hangi kanalları susturacağını dene. Kendi flüt bitişini yazıp tüm parçayı WAV olarak indir.',
      question:'120 vuruş/dakikada ilk dört ölçü kaç saniye?',choices:['8 saniye','16 saniye'],answer:0,
      explain:'16 vuruş × 0,5 saniye = 8 saniye. Stüdyo’daki döngü dinleme içindir. Oyundaki geçişi kurarken oyun motorunda sekizinci saniyeyi de dene.',ref:'Unity · Zamanlama',
      a:score(120,gameBed),b:score(120,pursuit)
    },
    {
      id:'film-story',group:film,unit:'Sahneyi yorumla',title:'İskelede kimi bekliyor?',
      why:'İskelede biri ufka bakıyor. Birini özlemiş mi, yoksa bir şeyden mi kuşkulanıyor? Aynı görüntüye eşlik eden müzik, kişinin niyetini nasıl yorumladığını etkileyebilir.',
      listen:'A’daki uzun çello seslerini, B’deki kısa tekrarları dinle. Her örnekle sahnenin devamını birer cümleyle anlat.',
      task:'B’de kısa çello seslerini tek bir uzun Do’ya dönüştür. Aynı sahneyi tekrar hayal et. İlk yorumun değişti mi?',
      question:'Başka biri sahneyi farklı yorumladı. Ne çıkarabiliriz?',choices:['Yanıtı yanlış','Dinleyenlerin yorumları ayrışabilir'],answer:1,
      explain:'Bir araştırmada farklı müziklerle izlenen aynı sahnenin yorumları değişti. Tek bir notanın herkeste aynı duyguyu doğuracağını söyleyemeyiz.',ref:'Ansani vd. 2020',
      a:score(84,{piano:signal,cello:[n(48,4,.54),n(48,4,.54)]}),
      b:score(84,{piano:signal,cello:Array.from({length:8},()=>[n(48,.5,.54),rest(.5)]).flat()})
    },
    {
      id:'film-source',group:film,unit:'Sahneyi yorumla',title:'Radyoyu kim duyuyor?',
      why:'İskeledeki radyodan gelen müziği karakter de duyabilir. Buna öykü içi müzik denir. Kişinin düşüncelerini anlatmak için yalnız seyirciye duyurduğun eşlik öykü dışıdır.',
      listen:'A’da radyoda bir akordeon çalıyor. B’de ona yaylılar ekleniyor. Radyoyu kapatsalar hangi sesleri sürdürürdün?',
      task:'B’de Mikser’den akordeonu sustur. Kalan seslere bir viyola notası ekle. Radyonun kapandığı anı bir arkadaşına tarif et.',
      question:'Kamera radyoyu göstermese de karakter sesi duyabiliyor. Bu müzik nereden geliyor?',choices:['Öykünün içinden','Yalnız seyirciye verilen eşlikten'],answer:0,
      explain:'Kaynağın kadrajda görünmesi gerekmez. Aynı akordeonu başka bir filmde yalnız seyirciye duyurmayı da seçebilirsin.',ref:'Yale · Ses',
      a:score(92,{accordion:theme}),b:score(92,{accordion:theme,cello:spoken,violin:[n(76,4,.37),n(74,4,.39)]})
    },
    {
      id:'film-spot',group:film,unit:'Zamanı hesapla',title:'Müzik nerede girsin?',
      why:'Müzik giriş ve çıkışlarını sahnedeki olaylara göre belirlemeye spotting denir. Kişi önce bekliyor, iki saniye sonra vapuru fark ediyor. Beklemeyi mi, fark edişi mi vurgulamak istiyorsun?',
      listen:'A’da piyano hemen girer. B’de önce iki saniye sessizlik var. Sesi duyana kadar yarımşar saniye say.',
      task:'Stüdyo’da B’nin ilk notasını seç. Başlangıcı 1,5 saniye yap. Vapur görünmeden yarım saniye önce başlayan müzik neyi haber veriyor?',
      question:'Fark edişle aynı anda başlayan örnek hangisi?',choices:['B','A'],answer:0,
      explain:'Dakikada 120 vuruşta dört vuruş iki saniye sürer. B’deki ilk dört vuruşluk sessizlik, müziği tam o ana getirdi.',ref:picture,
      a:score(120,{piano:[...path,rest(4)]}),b:score(120,{piano:[rest(4),...path]})
    },
    {
      id:'film-frame',group:film,unit:'Zamanı hesapla',title:'Tek kareyi yakala',
      why:'Film saniyede 24 kare gösteriyor. İlk karenin numarası 0. Vapurun ışığı 60 numaralı karede yanıyor. 60’ı 24’e böl. Bulduğun 2,5 saniye, müzikte vurgulamak istediğin an.',
      listen:'Her piyano sesi yarım saniyelik bir adım. Vibrafonun tınladığı yerde el çırp. A’da 2 saniyede, B’de 2,5 saniyede geliyor.',
      task:'Işığı 66 numaralı kareye kaydırdığını düşün. Vibrafon notasının başlangıcını 2,75 saniyeye taşı. Aradaki farkı dinle.',
      question:'Sıfırdan sayarken 24 kare/s hızında 72 numaralı kare ne zaman başlar?',choices:['2,75 saniyede','3 saniyede'],answer:1,
      explain:'72 ÷ 24 = 3. Stüdyo’da nota zamanını saniyeyle ayarladın. Görüntüyle tam eşleşmeyi filmi düzenlediğin programda da denetle.',ref:picture,
      a:score(120,{piano:knocking,vibes:locate}),b:score(120,{piano:knocking,vibes:[rest(4),0,n(72,.5),rest(2.5)]})
    },
    {
      id:'film-theme',group:film,unit:'Karakter teması',title:'Görünmeden tanıt',
      why:'Bir kişiyi, yeri ya da fikri tekrar tekrar hatırlatan kısa müzik düşüncesine leitmotif denir. Vapur görünmeden tanıdık bir ezgiyle yolcuyu hatırlatmayı dene.',
      listen:'Klarnette Sol, Do, Si’yi mırıldan. Çelloda aynı ezgiyi bir oktav aşağıdan, yani bir sonraki kalın Sol’den başlayarak dinle.',
      task:'B’nin ilk üç notasını koru. Son iki notasını değiştir. Yolcuyu hâlâ tanıyabiliyor musun?',
      question:'İki örnekte ilk üç sesin hangi özelliği aynı kaldı?',choices:['İncelikleri','Önce yükselip sonra inmeleri'],answer:1,
      explain:'Klarnet Sol4, Do5, Si4 çalıyor. Çello Sol3, Do4, Si3 çalıyor. Sesler kalınlaşsa da aralarındaki uzaklık ve ritim korunuyor.',ref:'Learn About Film',
      a:score(96,{clarinet:theme}),b:score(96,{cello:[55,60,n(59,2),57,55,n(52,2)]})
    },
    {
      id:'film-reharm',group:film,unit:'Karakter teması',title:'Aynı kişi, başka bir an',
      why:'Birlikte çalınan ses topluluğu bir akordur. Aynı ezginin altındaki akorları değiştirerek onu yeni bir sahneye uyarlayabilirsin. Yolcu şimdi yıllar önceki bir günü hatırlıyor.',
      listen:'Klarnet aynı kalıyor. Piyano A’da Do, Mi, Sol ile, B’de La, Do, Mi ile başlıyor. Hangisini anı sahnesine koyardın?',
      task:'B’de klarneti Solo dinle. Sonra piyanoyu da aç. İlk akorun en kalın sesini La’dan Sol notasına indirip bir kez daha karşılaştır.',
      question:'Aynı temayı burada nasıl dönüştürdük?',choices:['Alttaki akorları değiştirdik','İlk üç ezgi notasını sildik'],answer:0,
      explain:'Kişiyi hatırlatan ses dizisi korunuyor. Altında başka sesler duyunca aynı notalar farklı bir anlam kazanabilir.',ref:picture,
      a:score(96,{clarinet:theme,piano:[n([48,52,55],4,.55),n([43,50,55],4,.52)]}),
      b:score(96,{clarinet:theme,piano:[n([45,48,52],4,.55),n([41,48,53],4,.52)]})
    },
    {
      id:'film-dialogue',group:film,unit:'Kurgu ve konuşma',title:'Söze yer bırak',
      why:'Bir karakter “Onu bir daha görmedim” diyor. Konuşma altındaki müzikte kısa sesler dikkati çekebilir. Kelimeleri rahat duyurmak için önce hangi sesleri kaldırabileceğini ara.',
      listen:'Her iki örneğin ilk dört vuruşunda cümleyi sesli söyle. B’de flütün bekleyip cümle bittiğinde cevap vermesini dinle.',
      task:'B’de flütün ilk notasını bir vuruş erkene taşı. Cümleyi yeniden söyle. Sözlerle en rahat örtüşen girişi seç.',
      question:'B’de konuşma sırasında çalmaya devam eden çalgı hangisi?',choices:['Flüt','Çello'],answer:1,
      explain:'Çello uzun sesi taşır. Flüt ancak ikinci ölçüde girer. Kendi sesini kullanarak yaptığın bu denemeyi sonrasında gerçek konuşma kaydıyla da kontrol et.',ref:picture,
      a:score(94,{flute:flight,cello:spoken}),b:score(94,{flute:[rest(4),...flight.slice(8)],cello:spoken})
    },
    {
      id:'film-bridge',group:film,unit:'Kurgu ve konuşma',title:'Görüntüden önce duy',
      why:'Bir sahnenin sesini ötekine taşıyarak aralarında bağ kurmaya ses köprüsü denir. Kamera iki saniyede iskeleden vapurun içine geçsin. İçeride bir gitar çalıyor.',
      listen:'A’da gitar kesmeyle birlikte giriyor. B’de son piyano sesi sürerken gitarı duyuyorsun. Geçişi hangisi önceden sezdiriyor?',
      task:'B’de gitarın ilk notasını 1. saniyeye taşı, süresini 1 saniye yap. Üst üste geldiklerinde piyano ve gitarın seslerini dinle.',
      question:'B’de gitar, görüntü değişmeden ne kadar önce başlıyor?',choices:['Yarım saniye','İki saniye'],answer:0,
      explain:'Kesme 2 saniyede, gitar 1,5 saniyede giriyor. Aradaki yarım saniyede iki sahnenin sesleri buluşuyor.',ref:'Yale · Ses',
      a:score(120,{piano:[60,64,n(67,2),rest(4)],guitar:[rest(4),55,59,62,67]}),
      b:score(120,{piano:[60,64,n(67,2),rest(4)],guitar:[rest(3),55,55,59,62,67]})
    },
    {
      id:'film-map',group:film,unit:'Proje · İskele',title:'Yirmi saniyeyi planla',
      why:'Sekiz ölçüde bir kavuşma anlat. Her ölçüde dört vuruş var. Toplam 32 vuruşu 20 saniyeye sığdırmak için 32’yi 20’ye bölüp 60 ile çarp. Dakikada 96 vuruş gerekir.',
      listen:'A ve B’de notalar aynı. A’yı dakikada 120, B’yi 96 vuruşla dinle. Hangisinde ışık beşinci ölçünün başında 10. saniyeye denk gelebilir?',
      task:'B’de Stüdyo’nun saatine 10 saniye yaz. Git’e dokun. O noktaya bir vibrafon sesi ekle. İlk dört ölçü boyunca ışık bekleniyor.',
      question:'96 vuruş/dakikada dört vuruşluk bir ölçü kaç saniye?',choices:['2 saniye','2,5 saniye'],answer:1,
      explain:'Bir vuruş 60 ÷ 96 = 0,625 saniye sürer. Dört vuruş 2,5 saniye, dört ölçü 10 saniye eder. Filmine göre ölçü sayısını da değiştirebilirsin.',ref:picture,
      a:score(120,pier),b:score(96,pier)
    },
    {
      id:'film-finale',group:film,unit:'Proje · İskele',title:'Kavuşmayı bestele',
      why:'İlk 10 saniyede iskelede bekliyoruz. Sonra vapurun ışığı yanıyor. 15. saniyede kalabalıkta yolcuyu tanıyoruz. Son beş saniyede klarnetin baştaki ezgiye nasıl döndüğünü dinle.',
      listen:'A’da piyano ve klarnet var. B’de ışığı vibrafonla duyurduk. Yaylılar eklenince kavuşma sana nasıl geliyor?',
      task:'B’de son iki ölçüye farklı bir bitiş yaz. Işık vurgusu 10. saniyede kalsın. WAV indir, 20 saniyelik görüntünün altına kurgu programında yerleştir.',
      question:'15. saniyedeki tanıma anı hangi ölçünün başı?',choices:['7. ölçü','6. ölçü'],answer:0,
      explain:'Altı ölçü × 2,5 saniye = 15 saniye. Yedinci ölçüde Sol, Do, Si geri gelir. Dosyayı görüntüyle birleştirince başlangıcı ve bitişi de kontrol et.',ref:picture,
      a:score(96,pier),b:score(96,recognition)
    }
  ]
})()
