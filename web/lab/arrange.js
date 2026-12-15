/* Original listening examples. All pitches are sounding MIDI pitches, all
   lengths are in beats. See docs/kaynaklar-armoni.md for reading notes. */
;(() => {
  'use strict';
  const lessons = [];
  function unit(group, unit, items) {
    for (const item of items) lessons.push({group, unit, ...item});
  }
  const note = (n, d = 2, v = .75) => ({n, d, v});
  const bars = (...pitches) => pitches.map(n => note(n, 4, .55));
  const halfBars = (...pitches) => pitches.map(n => note(n));
  const rest = count => Array(count).fill(0);
  const play = (...tracks) => ({bpm:96, tracks});
  const piano = (...notes) => play(['piano', notes]);

  unit('Armoni', 'Akor kurmak', [
    {
      id:'arm-birlikte', title:'Üç sesi birleştir',
      why:'Bir şarkıyı mırıldanırken izlediğin ses sırası ezgidir. Armoni, birlikte duyulan seslerin ilişkisidir. Birlikte çaldığın üç farklı ses bir akor kurabilir. Do, Mi ve Sol’a Do majör akoru denir.',
      listen:'A’da üç sesi tek tek söyle. B’de üçü birden başlarken içlerinden Mi’yi duymaya çalış.',
      task:'Do, Mi ve Sol’u aynı vuruşa koy. Sonra yalnız Sol’u bir vuruş geciktir. Üç ses ilk kez ne zaman bir araya geliyor?',
      question:'B’de ilk vuruşta kaç farklı ses başlıyor?', choices:['Üç','Bir'], answer:0,
      explain:'Üç nota aynı anda başlıyor. A’da ise Do biterken Mi, Mi biterken Sol başlıyor.',
      ref:'Hamm · OMT',
      a:piano(60,64,note(67)), b:piano(note([60,64,67],4))
    },
    {
      id:'arm-uc', title:'Tek tuşla renk değiştir',
      why:'Bir piyano tuşundan hemen yanındaki siyah ya da beyaz tuşa geçmek yarım sestir. Do majördeki Mi’yi yarım ses indirince Mi bemol olur. Akorun adı artık Do minördür.',
      listen:'İki örnekte de kalın Do ile ince Sol’u takip et. Yalnızca ortalarındaki ses değişiyor.',
      task:'Do, Mi ve Sol’u birlikte çal. Mi yerine hemen solundaki siyah tuşu seç. İki akoru sırayla dinleyip farkı kendi sözlerinle anlat.',
      question:'Do majörü Do minöre dönüştüren değişiklik hangisi?', choices:['Sol’u uzatmak','Mi’yi Mi bemole indirmek'], answer:1,
      explain:'Do ile Mi arasında dört yarım ses var. Mi bemolü seçince bu uzaklık üç yarım sese düşüyor.',
      ref:'Hamm · OMT',
      a:piano(...halfBars([60,64,67],[60,64,67])), b:piano(...halfBars([60,63,67],[60,63,67]))
    },
    {
      id:'arm-cevrim', title:'En altta kim var?',
      why:'Duyduğun en kalın ses bastır. Akora adını veren ses köktür. Do majörde kök Do’dur. Basta Mi veya Sol olursa aynı akoru farklı bir dizilişte, yani çevrimde duyarsın.',
      listen:'A’nın en kalın Do’sunu mırıldan. B’de bu Do bir üst Do’ya taşınıyor ve altta Mi kalıyor.',
      task:'Mi, Sol, Do dizilişinde en alttaki Mi’yi üstteki Mi’ye taşı. Yeni bası bul. Akoru oluşturan nota adlarını say.',
      question:'B’de Do majörün basında hangi nota var?', choices:['Mi','Do'], answer:0,
      explain:'Mi en kalın nota. Do üstte olsa da akor hâlâ Do majör. Buna birinci çevrim denir.',
      ref:'Brady ve Hamm · OMT',
      a:piano(note([60,64,67]),60,0), b:piano(note([64,67,72]),64,0)
    }
  ]);

  unit('Armoni', 'Akorları bağlamak', [
    {
      id:'arm-ortak', title:'Ortak sesi koru',
      why:'Bir akordan ötekine geçerken her notanın izlediği yola ses yürüyüşü denir. İki akorda aynı nota varsa onu yerinde tutup kalan sesleri en yakın akor seslerine taşıyabilirsin.',
      listen:'Çello aynı bası çalıyor. Piyanoda A’da üç ses de sıçrıyor. B’de Do aynı yerde kalırken Mi ve Sol birer basamak çıkıyor.',
      task:'Do, Mi, Sol’dan sonra Do, Fa, La yaz. Ardından ilk akora dön. Üstteki iki notanın gidip geldiğini dinle.',
      question:'Do majör ile Fa majörün ortak sesi hangisi?', choices:['Mi','Do'], answer:1,
      explain:'Fa majörün sesleri Fa, La ve Do. İki akorda da Do bulunduğu için piyanoda bu tuşu değiştirmeden geçiş yapabilirsin.',
      ref:'Hutchinson §26.7',
      a:play(['piano',halfBars([60,64,67],[65,69,72])],['cello',halfBars(48,41)]),
      b:play(['piano',halfBars([60,64,67],[60,65,69])],['cello',halfBars(48,41)])
    },
    {
      id:'arm-eslik', title:'Bir sese iki eşlik',
      why:'Bir ezginin altına akor seçmeye armonileştirme denir. Aynı ezgi sesi birden fazla akorda bulunabilir. Örneğin Mi hem Do majörün hem de La minörün seslerinden biridir.',
      listen:'Flütün uzun Mi’sine odaklan. Altında önce Do, Mi, Sol duyacaksın. B’de aynı Mi’ye La, Do, Mi eşlik ediyor.',
      task:'Flütte Mi’yi tut. Piyanoda iki vuruş Do majör, iki vuruş La minör çal. Bu kez akorların sırasını tersine çevir.',
      question:'Flütün Mi’si hangi akora ait?', choices:['İki akora da','Yalnız Do majöre'], answer:0,
      explain:'Do majörde Mi, Do’nun iki basamak üstünde. La minörde ise La’nın dört basamak üstünde. Aynı nota iki ayrı görev alabiliyor.',
      ref:'Hamm · OMT',
      a:play(['flute',bars(76)],['piano',bars([48,52,55])]),
      b:play(['flute',bars(76)],['piano',bars([45,48,52])])
    },
    {
      id:'arm-hiz', title:'Akor ne zaman değişsin?',
      why:'Düzenli saydığın her sayı bir vuruş. Burada dört vuruş bir ölçü oluşturuyor. Akorların ne sıklıkla değiştiğine armonik ritim denir. Sayma hızın aynı kalırken bu sıklığı değiştirebilirsin.',
      listen:'Kemanın Sol sesleriyle dörde kadar say. A’da piyano dört vuruşta bir, B’de iki vuruşta bir akor değiştiriyor.',
      task:'İlk ölçüde Do majörü dört vuruş tut. İkinci ölçüyü ikişer vuruş Sol majör ve Do majörle doldur. Değişim nerede hızlandı?',
      question:'B’de ikinci akor ne zaman başlıyor?', choices:['İkinci ölçüde','İlk ölçünün üçüncü vuruşunda'], answer:1,
      explain:'İlk iki vuruşta Do majör duyuluyor. Daha ilk ölçü bitmeden üçüncü vuruşta Sol majör geliyor. Vuruşların hızı aynı kaldı.',
      ref:'Hutchinson §9.2',
      a:play(['violin',Array(8).fill(67)],['piano',bars([48,52,55],[43,50,59])]),
      b:play(['violin',Array(8).fill(67)],['piano',halfBars([48,52,55],[43,50,59],[48,52,55],[43,50,59])])
    }
  ]);

  unit('Armoni', 'Cümleyi bitirmek', [
    {
      id:'arm-kadans', title:'Durak mı, bitiş mi?',
      why:'Bir müzik cümlesinin sonundaki duraklama kalıbına kadans denir. Do majörde ana akor Do majördür. Sol majörde durmak devamı için yer açar. Sol’dan Do’ya dönüş ise bitiş duygusu verebilir.',
      listen:'İlk üç akor aynı. A’da Sol majörden sonra bekle. B’de son iki vuruşa gelen Do majörle bitişi karşılaştır.',
      task:'Do majör, Fa majör, Sol majör çal. Bir nefes bekle. Aynı sırayı tekrarla ve bu kez Sol majörün ardından Do majör ekle.',
      question:'Hangisi Sol majörde yarım kadansla duruyor?', choices:['B','A'], answer:1,
      explain:'A’da son duyulan akor Sol majör. B’de Sol majörden ana akora dönüyoruz. Bu ikinci bitişe otantik kadans denir.',
      ref:'Peterson · OMT',
      a:piano(...halfBars([48,55,64],[41,57,65],[43,55,59]),0,0),
      b:piano(...halfBars([48,55,64],[41,57,65],[43,55,59],[48,52,60]))
    },
    {
      id:'arm-yedili', title:'İki ses birbirine yaklaşsın',
      why:'Sol majörün Sol, Si, Re seslerine Fa eklenince Sol yedili akoru oluşur. Do majöre dönerken Si yukarı Do’ya, Fa aşağı Mi’ye yürüyebilir. Gerilimin böyle dinmesine çözülme denir.',
      listen:'A’da Si ile Fa’nın Do ile Mi’ye yaklaştığını dinle. B’de bu iki yolun altına kalın akor sesleri ekleniyor.',
      task:'Si ve Fa’yı birlikte başlat. İki vuruş sonra Do ve Mi’ye geçir. Şimdi bu iki vuruşluk çiftlerin altına sırasıyla Sol ve Do ekle.',
      question:'Sol yedilinin Fa’sı burada nereye çözülüyor?', choices:['Mi’ye','Sol’a'], answer:0,
      explain:'Fa, akorun yedinci sesidir. Bu örnekte bir basamak aşağı inerek Mi’ye varıyor. Si ise yukarı çıkıp Do’ya ulaşıyor.',
      ref:'Hutchinson §27.1',
      a:piano(...halfBars([59,65],[60,64])), b:piano(...halfBars([43,50,59,65],[48,55,60,64]))
    },
    {
      id:'arm-aldatici', title:'Beklenen dönüşü ertele',
      why:'Do majörde Sol majörden sonra Do majör bekleyebilirsin. Burada araya La minör giriyor. Beklentiyi başka bir akora yönlendiren bu bitişe aldatıcı kadans denir.',
      listen:'İki örneğin de en üst sesi Si’den Do’ya çıkıyor. Son akorun en kalın sesini dinle. A’da Do, B’de La.',
      task:'B’nin sonuna Sol majör ve Do majör ekle. Önce La minörde dur, sonra eklediğin iki akorla birlikte çal.',
      question:'Hangi akor beklenen Do majörün yerine geçti?', choices:['Fa majör','La minör'], answer:1,
      explain:'La minör, Do ve Mi seslerini Do majörle paylaşır. Üstte aynı Do’ya varıp bası La’ya götürmek bu sürprizi sağlar.',
      ref:'Hutchinson §7.4',
      a:piano(...halfBars([43,55,59],[48,52,60])), b:piano(...halfBars([43,55,59],[45,52,60]))
    }
  ]);

  const opening = () => [64,67,72,71, note(69),64,69, 65,69,65,64, note(62,3),0];
  const firstChords = () => [[48,55,60],[45,52,60],[50,57,62],[43,55,59]];
  unit('Armoni', 'Sekiz ölçü yazmak', [
    {
      id:'arm-hedef', title:'Sol’a bir geçit aç',
      why:'Diyez bir sesi yarım ses yükseltir. Do majörde Re, Fa, La akorunun Fa’sını Fa diyez yap. Bu yeni Re majör, hemen ardından gelen Sol majörü kısa süreli hedef yapar. Buna geçici tonikleştirme denir.',
      listen:'A’da Fa’dan Sol’a çıkışı dinle. B’de Fa diyez, Sol’un hemen altından ona yaklaşıyor. Sonunda iki örnek de Do’ya dönüyor.',
      task:'Do majör, Re minör, Sol majör, Do majör yaz. Sadece Re minörün Fa’sını bir piyano tuşu sağa taşı. Hedefe girişi dinle.',
      question:'Re majördeki hangi ses Sol’un yarım ses altında?', choices:['Fa diyez','Fa'], answer:0,
      explain:'Fa diyezden Sol’a arada başka tuş olmadan geçersin. Burada Re majör, Sol majörün ikincil dominantı denen hazırlayıcı akordur.',
      ref:'Hutchinson §17.3',
      a:piano(...halfBars([48,55,64],[50,57,65],[43,59,67],[48,60,64])),
      b:piano(...halfBars([48,55,64],[50,57,66],[43,59,67],[48,60,64]))
    },
    {
      id:'arm-gecikme', title:'Bir notayı geç bırak',
      why:'Bas değişirken üstteki eski notayı tutabilirsin. Yeni basla sürtüşen bu ses bir basamak aşağı indiğinde uyum geri gelir. Buna gecikme denir.',
      listen:'Çello Fa’dan Do’ya geçiyor. A’da keman hemen Mi’ye iner. B’de Fa bir vuruş daha sürer, sonra Mi gelir.',
      task:'Kemanın Fa’sını üç vuruşa uzat. Çellonun Do’su üçüncü vuruşta başlasın. Kemanın Mi’sini dördüncü vuruşa yerleştir.',
      question:'B’de hangi iki ses bir vuruş boyunca sürtüşüyor?', choices:['Do ve Mi','Do ve Fa'], answer:1,
      explain:'Üçüncü vuruşta bas Do’ya ulaşmışken yukarıda hâlâ Fa var. Fa’nın Mi’ye inmesiyle bu gecikme çözülür.',
      ref:'Gotham ve Shaffer · OMT',
      a:play(['violin',halfBars(65,64)],['cello',halfBars(53,48)]),
      b:play(['violin',[note(65,3),64]],['cello',halfBars(53,48)])
    },
    {
      id:'arm-donem', title:'Dört ölçü sor, dört ölçü yanıtla',
      why:'Birbiriyle ilişkili iki müzik cümlesi bir dönem kurabilir. İlk cümle Sol majörde açık kalıyor. Aynı başlangıcı tekrarlayan ikinci cümle Do majörde daha kesin bitiyor.',
      listen:'A ilk dört ölçü. B’de beşinci ölçüde aynı giriş geri dönüyor. Çellonun katıldığı yanıtın en son notasını mırıldan.',
      task:'B’nin ilk ve beşinci ölçülerinde aynı iki notayı değiştir. Dördüncü ölçünün Sol majörünü koru. Son ölçüde akoru ve ezgiyi Do’da buluştur.',
      question:'İkinci cümleyi daha kesin kapatan geçiş hangisi?', choices:['Sol yediliden Do majöre','Re minörden Sol majöre'], answer:0,
      explain:'İlk cümle Sol majörde bekliyor. İkinci cümlenin sonunda hem bas hem ezgi Do’ya varıyor. Bu iki kapanış soru ve yanıt gibi çalışıyor.',
      ref:'Hutchinson §13.3',
      a:play(['violin',opening()],['piano',bars(...firstChords())]),
      b:play(
        ['violin',[...opening(),64,67,72,71, note(69),72,69, 67,65,67,71, note(72,4)]],
        ['piano',bars(...firstChords(),[48,55,60],[41,57,60],[43,53,59],[48,52,60])],
        ['cello',[...rest(16),...bars(48,41,43,48)]]
      )
    }
  ]);

  const tune = () => [67,69,71,74, note(72),71,67];
  const pulse = (...sounds) => sounds.flatMap(n => [note(n,.5),note(0,.5)]);
  const between = (...sounds) => sounds.flatMap(n => [note(0,.5),note(n,.5)]);
  unit('Aranjörlük', 'Eşlik yazmak', [
    {
      id:'arr-bas', title:'Ezginin altına bas yaz',
      why:'Bir parçayı düzenlemek, hangi çalgının ne zaman ne çalacağını seçmektir. Bu işi aranjör yapar. İlk kararın, mırıldanabildiğin ezginin altına kalın bir ses, yani bas eklemek olsun.',
      listen:'A’da flüt tek başına. B’de çello uzun seslerle eşlik ediyor. Flüt pek çok nota çalarken çellonun değiştiği yerleri say.',
      task:'Çelloda ilk ölçü boyunca Sol’u tut. İkinci ölçüde iki vuruş Do, iki vuruş Sol çal. Flütü tek başına ve çelloyla birlikte dinle.',
      question:'B’de ilk ölçü boyunca kaç çello notası başlıyor?', choices:['Dört','Bir'], answer:1,
      explain:'Bir uzun Sol, flütün dört kısa sesine eşlik ediyor. İki çalgının farklı hızlarda hareket ettiğini duyabilirsin.',
      ref:'Brady ve Hamm · OMT',
      a:play(['flute',tune()]),
      b:play(['flute',tune()],['cello',[note(43,4),...halfBars(48,43)]])
    },
    {
      id:'arr-arpej', title:'Akoru sırayla çal',
      why:'Bir akorun seslerini art arda çalmaya arpej denir. Ezgi uzun bir nota tutarken eşlikteki arpej, aradaki vuruşları işitmeni sağlar.',
      listen:'Keman iki uzun ses çalıyor. A’da gitarın her akoru bir kez duyuluyor. B’de gitarı dinleyerek dörde kadar say.',
      task:'Gitarda Do, Mi, Sol, Mi yaz. İkinci ölçüde La, Do, Mi, Do dene. Sonra her ölçüde ikinci ve üçüncü notanın yerini değiştir.',
      question:'B’de her ölçüde hangi çalgı dört ayrı nota çalıyor?', choices:['Gitar','Keman'], answer:0,
      explain:'Gitar, aynı akorun seslerini dört vuruşa yayıyor. Keman ise her ölçünün başında tek bir uzun nota alıyor.',
      ref:'Hutchinson §14.3',
      a:play(['violin',bars(76,72)],['guitar',bars([48,52,55],[45,48,52])]),
      b:play(['violin',bars(76,72)],['guitar',[48,52,55,52,45,48,52,48]])
    },
    {
      id:'arr-ara', title:'Vuruşların arasına gir',
      why:'“Bir ve iki ve üç ve dört ve” diye eşit aralıklarla say. Sayılarda ayağını yere vur. “Ve” dediğin yerde el çırp. Elin tam iki vuruşun arasına denk gelir.',
      listen:'Kontrbas sayılarda kalıyor. A’da piyano onunla birlikte, B’de her sayıdan yarım vuruş sonra giriyor.',
      task:'Piyanoda her kısa akorun önüne yarım vuruş sessizlik koy. Kontrbasın yerini koru. Çalarken piyanoyla birlikte el çırp.',
      question:'B’de ilk piyano akoru ne zaman giriyor?', choices:['“Bir” derken','İlk “ve” derken'], answer:1,
      explain:'Kontrbas birinci vuruşta başlıyor. Piyano yarım vuruş bekliyor. Böylece bas ve akor dönüşümlü duyuluyor.',
      ref:'Hutchinson §14.5',
      a:play(['bass',pulse(36,36,43,43)],['piano',pulse([60,64],[60,64],[59,62],[59,62])]),
      b:play(['bass',pulse(36,36,43,43)],['piano',between([60,64],[60,64],[59,62],[59,62])])
    }
  ]);

  unit('Aranjörlük', 'Kontrpuan', [
    {
      id:'arr-ters', title:'İki ezgiyi ayır',
      why:'Kontrpuan, birlikte çalarken ayrı ayrı da izlenebilen ezgiler yazma sanatıdır. Çizgileri ayırt etmenin bir yolu ters harekettir. Bir ezgi incelirken diğeri kalınlaşır.',
      listen:'Keman iki örnekte de Do’dan Mi’ye çıkıyor. Viyola A’da kemanla yükseliyor, B’de La’dan Sol’a iniyor.',
      task:'İki çalgıyı ayrı dinle. B’de kemana Mi’den sonra Fa, viyolaya Sol’dan sonra Fa yaz. İki Fa arasındaki uzaklığı dinle.',
      question:'Hangi örnekte iki çalgı ters yönde ilerliyor?', choices:['B','A'], answer:0,
      explain:'B’de keman yükselirken viyola alçalıyor. Her çizgiyi tek başına mırıldanmak ikisini birlikte takip etmeyi kolaylaştırır.',
      ref:'Gotham ve Shaffer · OMT',
      a:play(['violin',halfBars(72,76)],['viola',halfBars(57,60)]),
      b:play(['violin',halfBars(72,76)],['viola',halfBars(57,55)])
    },
    {
      id:'arr-gecis', title:'Aradaki sesi bul',
      why:'Bir ezginin iki notasının arasını doldurabilirsin. Do’dan Mi’ye giderken araya gelen Re’ye geçiş sesi denir. Re, iki komşusu arasında aynı yönde ilerler.',
      listen:'A’da keman Do’dan Mi’ye atlıyor. B’de ikinci vuruştaki Re’ye ve çellonun altta tuttuğu Do’ya kulak ver.',
      task:'Çelloda dört vuruş Do tut. Kemanda iki vuruşluk Do ve Mi yaz. İlk Do’yu kısaltıp boşalan ikinci vuruşa Re ekle.',
      question:'B’de hangi ses iki nota arasını basamakla dolduruyor?', choices:['Re','Mi'], answer:0,
      explain:'Re’ye Do’dan bir basamak çıkarak geliyoruz. Bir basamak daha çıkınca Mi’ye varıyoruz. Re’nin yarattığı sürtüşme kısa sürüyor.',
      ref:'Gotham ve Shaffer · OMT',
      a:play(['violin',halfBars(72,76)],['cello',bars(48)]),
      b:play(['violin',[72,74,note(76)]],['cello',bars(48)])
    },
    {
      id:'arr-taklit', title:'İkinci ses cevap versin',
      why:'Tanıyıp tekrar edebildiğin kısa bir müzik fikrine motif denir. Bir çalgı aynı fikri biraz sonra başka bir yükseklikten çalarsa buna taklit denir.',
      listen:'İlk dört notayı söyle. B’de keman devam ederken viyola aynı dört notayı bir alt oktavdan, yani aynı adlarla daha kalın çalıyor.',
      task:'Kemanın ilk dört notasını viyolaya kopyala. Bir ölçü geciktir ve on iki yarım ses indir. İkinci ölçüde iki çizgiyi birlikte dinle.',
      question:'Viyola kemanın hangi bölümünü tekrarlıyor?', choices:['Son iki uzun notayı','İlk dört kısa notayı'], answer:1,
      explain:'Viyola ikinci ölçünün başında giriyor. Aynı Do, Mi, Re, Sol sırasını daha kalından çalıyor. Keman o sırada başka notalara geçmiş oluyor.',
      ref:'Hutchinson §30.7',
      a:play(['violin',[72,76,74,79,...halfBars(76,71)]]),
      b:play(['violin',[72,76,74,79,...halfBars(76,71)]],['viola',[0,0,0,0,60,64,62,67]])
    }
  ]);

  const wind = () => [72,76,79,77,note(76),74,0];
  unit('Aranjörlük', 'Çalgı seçmek', [
    {
      id:'arr-tini', title:'Aynı notayı iki çalgıda duy',
      why:'Aynı yükseklikte ve aynı sürede çalınan bir notanın hangi çalgıdan geldiğini anlamanı sağlayan ses özelliklerine tını denir. Orkestrasyon, müziği çalgıların özelliklerine göre paylaştırmaktır.',
      listen:'A’da flüt, B’de obua aynı notaları çalıyor. İlk Do’nun nasıl başladığını ve uzun Mi’nin rengini karşılaştır.',
      task:'Örneğin çalgısını klarnet yap. Nota sırasını ve süreleri koru. Üç çalgıdan hangisinin sesini girişte kullanmak istediğine karar ver.',
      question:'A’dan B’ye geçerken ne değişti?', choices:['Nota sırası','Çalgının tınısı'], answer:1,
      explain:'Flüt ve obua aynı ses yüksekliklerini aynı sırada çalıyor. Çalgının değişmesi ezgiyi başka bir renkte duymana yetiyor.',
      ref:'Philharmonia Orchestra',
      a:play(['flute',wind()]), b:play(['oboe',wind()])
    },
    {
      id:'arr-nefes', title:'Nefes için yer aç',
      why:'Üflemeli çalgı çalan kişi nefes almak için ara verir. Uzun bir ezgiyi iki çalgı arasında devredersen biri dinlenirken öteki müziği sürdürebilir.',
      listen:'A’da iki ölçüyü flüt çalıyor. B’de dördüncü vuruştan sonra flüt susuyor. Sıradaki Mi’yi klarnet devralıyor.',
      task:'B’de klarnetin ilk Mi’sini flüte geçir. Klarnet sonraki Re’den başlasın. Sesler arasında boşluk bırakmadan devir yerini değiştir.',
      question:'B’de ikinci ölçüde hangi çalgıcı nefes alabilir?', choices:['Flütçü','Klarnetçi'], answer:0,
      explain:'Flüt ilk dört vuruştan sonra susuyor. Klarnet ikinci ölçüye tam zamanında girerek ezgiyi sürdürüyor.',
      ref:'Rimski-Korsakov · I',
      a:play(['flute',[72,76,79,77,76,74,note(72)]]),
      b:play(['flute',[72,76,79,77,...rest(4)]],['clarinet',[...rest(4),76,74,note(72)]])
    },
    {
      id:'arr-aciklik', title:'Kalın seslere alan bırak',
      why:'Çok kalın sesler birbirine yakın olduğunda notaları ayırmak güçleşebilir. En alttaki iki sesin arasını açmak, aynı akorun içindeki sesleri daha belirgin duyurabilir.',
      listen:'A’da Do, Mi ve Sol kalın bölgede yan yana. B’de çello Mi’yi bir üst oktava taşıyor. En alttaki Do’yu takip et.',
      task:'Kontrbasın Do’sunu koru. Çellonun Mi’sini on iki yarım ses yükselt. Ardından Sol’u da yükseltip hangi dağılımı seçtiğini dinleyerek belirle.',
      question:'B’de en kalın iki ses hangileri oldu?', choices:['Do ve Mi','Do ve Sol'], answer:1,
      explain:'Çello Mi’yi üstte çalınca Do’nun hemen üstünde Sol kalıyor. Üç nota adı da korunurken basın üzerindeki aralık genişliyor.',
      ref:'Gotham · OMT',
      a:play(['bass',bars(36)],['cello',bars(40)],['bassoon',bars(43)]),
      b:play(['bass',bars(36)],['cello',bars(52)],['bassoon',bars(43)])
    }
  ]);

  const line = () => [67,71,74,72, note(71),69,67];
  const first = () => [71,74,79,78, note(76),74,0];
  const reply = () => [71,76,79,76, note(72),71,67];
  const returnLine = () => [71,74,79,78, note(76),72,0];
  const close = () => [74,72,69,78,note(79,4)];
  unit('Aranjörlük', 'Orkestrasyon', [
    {
      id:'arr-oktav', title:'Bir ezgiyi oktavda katla',
      why:'İki çalgı aynı ezgiyi aynı anda çaldığında buna katlama denir. Biri aynı nota adlarını on iki yarım ses yukarıdan çalırsa bir oktavlık katlama duyarsın.',
      listen:'A’da klarneti tek başına dinle. B’de flüt ona daha ince bir Sol ile katılıyor. İki çalgının sesleri birlikte yön değiştiriyor.',
      task:'Klarnetin notasını flüte kopyala. Flütte her sesi bir oktav yükselt. Son iki notada flütü susturup bitişte tek çalgının kaldığını dinle.',
      question:'B’de flüt hangi anda başlıyor?', choices:['Bir ölçü sonra','Klarnetle aynı anda'], answer:1,
      explain:'Flüt ritmi ve nota adlarını koruyor. Aynı anlarda başlayan iki ayrı yükseklikteki ses, tek bir ezgiyi belirginleştiriyor.',
      ref:'Gotham · OMT',
      a:play(['clarinet',line()]),
      b:play(['clarinet',line()],['flute',[79,83,86,84,note(83),81,79]])
    },
    {
      id:'arr-katman', title:'Topluluğu adım adım büyüt',
      why:'Aynı anda duyulan müzik çizgileri birlikte bir doku oluşturur. Önce ezgiyi, sonra bası, ardından iç sesleri ekleyerek dokuyu kademeli olarak yoğunlaştırabilirsin.',
      listen:'A’da üç çalgı da baştan duyuluyor. B’de kemanı dinle. Üçüncü vuruşta çello, ikinci ölçünün başında arp katılıyor.',
      task:'Arpı ikinci ölçünün üçüncü vuruşuna kadar sustur. Çellonun girişini sabit bırak. Üç çalgının buluştuğu anı karşılaştır.',
      question:'B’de topluluğa en son kim katılıyor?', choices:['Arp','Çello'], answer:0,
      explain:'Keman tek başına başlıyor. Çello üçüncü, arp beşinci vuruşta ekleniyor. Ezgi aynı kalırken eşlik katmanları birer birer duyuluyor.',
      ref:'Gotham · OMT',
      a:play(['violin',line()],['cello',bars(43,43)],['harp',[55,59,62,59,55,59,62,59]]),
      b:play(['violin',line()],['cello',[0,0,note(43),note(43,4)]],['harp',[...rest(4),55,59,62,59]])
    },
    {
      id:'arr-final', title:'Sekiz ölçülük topluluğunu yönet',
      why:'Düzenlemeye önce ezgiyi kimin taşıyacağına karar vererek başla. Sonra bası ve eşliği yerleştir. Çalgıları farklı anlarda eklemek, tanıdık bir fikrin geri dönüşünü belirginleştirir.',
      listen:'A’daki kemanı mırıldan. B’de flüt başlıyor, üçüncü ölçüde keman devralıyor. Beşinci ölçüde aynı girişe bu kez korno eşlik ediyor.',
      task:'B’nin ilk iki ölçüsünü obuaya ver. Korno girişini bir ölçü ertele. Son ölçüde bütün çalgıları birlikte bitir. İki düzenlemeyi karşılaştır.',
      question:'B’nin üçüncü ölçüsünde ezgiyi kim devralıyor?', choices:['Keman','Korno'], answer:0,
      explain:'Flüt iki ölçü sonra dinlenirken keman ve çello giriyor. Beşinci ölçüde flütün ilk fikrine korno ve arp katılıyor. Son ölçüde beş çalgı buluşuyor.',
      ref:'Gotham · OMT',
      a:play(['violin',[...first(),...reply(),...returnLine(),...close()]]),
      b:play(
        ['flute',[...first(),...rest(8),...returnLine(),...rest(4),note(79,4)]],
        ['violin',[...rest(8),...reply(),...rest(8),...close()]],
        ['cello',[...rest(8),...bars(40,48,43,45,38,43)]],
        ['horn',[...rest(16),note(59,3,.5),0,note(60,3,.5),0,note(57,3,.5),0,note(59,4,.5)]],
        ['harp',[...rest(16),55,59,62,59,57,60,64,60,54,57,62,57,note([55,59,62],4,.6)]]
      )
    }
  ]);

  globalThis.ArrangeLessons = lessons;
})();
