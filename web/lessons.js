globalThis.lessons = [
  {
    unit: 'Ses ve nota', title: 'İnce ve kalın sesler',
    body: 'Bir sesin ne kadar ince ya da kalın olduğuna perde denir. İnce sese tiz, kalın sese pes deriz.',
    detail: 'Do, Sol, Do diye mırıldan. Aynı üç sesi bir kez de çok hafif söyle ve sesin nerede inceldiğine dikkat et.',
    task: 'İlk Do ile son Do’yu karşılaştır. Son ses daha uzun sürünce perdesi ne oluyor?',
    choices: ['Pesleşiyor', 'Aynı kalıyor', 'Tizleşiyor'], answer: 1,
    why: 'İlk ve son ses aynı Do tuşundan geliyor. Son Do’yu daha uzun duysan da ikisi aynı incelikte.',
    notes: [60, 67, {n: 60, d: 2}], bpm: 76
  },
  {
    unit: 'Ses ve nota', title: 'Yedi nota adı ve oktav',
    body: 'Soldaki Do’dan sağa doğru beyaz tuşları çal. Do, Re, Mi, Fa, Sol, La, Si’den sonra aynı adlar daha ince seslerle yeniden başlar.',
    detail: 'Bir Do’dan bir sonraki Do’ya kadar olan uzaklığa oktav deriz. Bu yedi nota adının harf karşılıkları sırayla C, D, E, F, G, A, B’dir.',
    task: 'İlk Do’dan bir oktav yukarı çıkmak için hangi tuşta durursun?',
    choices: ['Si', 'Re', 'Üst Do'], answer: 2,
    why: 'İlk Do’yu bir diye sayarsan sekizinci beyaz tuş da Do’dur. Bu iki Do aynı adı taşır, sağdaki daha tizdir.',
    notes: [60, 62, 64, 65, 67, 69, 71, 72], bpm: 100
  },
  {
    unit: 'Ses ve nota', title: 'Porteyi okumak',
    body: 'Porte, notaları yazdığımız beş çizgidir. Çizgilerin arasındaki dört boşluğa da nota yazılır ve hepsini aşağıdan yukarı sayarız.',
    detail: 'İlk ses Mi, en alt çizginin üzerinde duruyor. Ezgi Mi, Fa, Sol diye çıkıp geri dönerken notaların yuvarlak kısımlarını takip et.',
    task: 'Örnekte en alt iki çizginin arasındaki boşlukta hangi nota var?',
    choices: ['Fa', 'Sol', 'Re'], answer: 0,
    why: 'Mi birinci çizgide, Fa ilk boşlukta, Sol ikinci çizgide. Geri inerken de aynı boşlukta Fa’yı görürsün.',
    notes: [64, 65, 67, 65, 64], bpm: 84
  },
  {
    unit: 'Ses ve nota', title: 'Sol anahtarı',
    body: 'Portenin başındaki işarete anahtar denir. Sol anahtarının kıvrımı alttan ikinci çizgiyi sarar ve buraya Sol adını verir.',
    detail: 'İlk nota, piyanonun ortalarındaki Do’dur. Bu orta Do’yu yazmak için portenin altında ek çizgi denen kısa bir çizgi kullanırız.',
    task: 'İkinci çizgideki Sol’den başlayıp bir sonraki çizgiye çıkınca hangi nota gelir?',
    choices: ['Fa', 'La', 'Si'], answer: 2,
    why: 'Sol’den yukarı çıkarken önce boşluktaki La’ya, sonra üçüncü çizginin üzerindeki Si’ye gelirsin.',
    notes: [60, 62, 64, 65, 67, 69, {n: 71, d: 2}], bpm: 92
  },
  {
    unit: 'Ses ve nota', title: 'Fa anahtarı',
    body: 'Pes sesleri daha kolay yazmak için Fa anahtarını kullanırız. İki noktanın arasındaki çizgi, orta Do’dan daha pes olan Fa’yı gösterir.',
    detail: 'Örneği dinlerken dördüncü çizgideki Fa’dan başla. Fa, Sol, La, Si diye yükselince portenin üstündeki kısa ek çizgide orta Do’ya varırsın.',
    task: 'Fa’dan başlayıp bir boşluk ve bir çizgi yüksel. En üst çizgide hangi nota var?',
    choices: ['La', 'Sol', 'Si'], answer: 0,
    why: 'Dördüncü çizgide Fa var. Üstündeki boşlukta Sol, beşinci çizgide La yer alıyor.',
    notes: [53, 55, 57, 59, {n: 60, d: 2}], bpm: 80
  },

  {
    unit: 'Ritim ve ölçü', title: 'Vuruş ve tempo',
    body: 'Müzikte düzenli aralıklarla saydığın her adım bir vuruştur. Vuruşların hızına tempo, dakikadaki vuruş sayısına BPM deriz.',
    detail: 'Her Do’yu duyduğunda el çırp. Örnek 60 BPM hızında çalıyor, yani her saniyeye bir alkış düşüyor.',
    task: 'Aynı dört vuruşu 120 BPM’de çalarsan iki alkışın arası ne kadar olur?',
    choices: ['2 saniye', 'Yarım saniye', '1 saniye'], answer: 1,
    why: '60 BPM’de saniyede bir kez el çırptın. 120 BPM’de aynı saniyeye iki alkış sığar, araları yarım saniyedir.',
    notes: [60, 60, 60, 60], bpm: 60
  },
  {
    unit: 'Ritim ve ölçü', title: 'Nota süreleri',
    body: 'Seslerin ve sessizliklerin zaman içindeki düzenine ritim denir. Burada dörtlük nota bir, ikilik iki, sekizlik yarım vuruş sürer.',
    detail: 'Dört kez el çırparken içi boş Do’yu iki vuruş, içi dolu Re’yi bir vuruş söyle. Saplarında birer kanca olan Mi ve Fa son vuruşu paylaşır.',
    task: 'Mi ve Fa’nın toplam süresi hangi tek notanın süresine eşittir?',
    choices: ['Re', 'Do', 'Hiçbiriyle'], answer: 0,
    why: 'Mi ile Fa birer sekizliktir. İki yarım vuruş bir tam vuruş eder, yani bir dörtlük olan Re kadar sürer.',
    notes: [{n: 60, d: 2}, 62, {n: 64, d: 0.5}, {n: 65, d: 0.5}], bpm: 72
  },
  {
    unit: 'Ritim ve ölçü', title: 'Ölçü ve sus',
    body: 'Her vuruş grubuna ölçü denir. 4/4 yazısında alttaki 4 dörtlük notayı, üstteki 4 her ölçüde kaç dörtlük sayacağını gösterir.',
    detail: 'Sus işareti, bir süre ses çıkarmadan beklemeni ister. Do ve Re’den sonra bir vuruş sessiz kal, saymayı sürdür ve Sol’ü zamanında söyle.',
    task: 'Bir, iki, üç, dört diye sayarken Sol hangi vuruşta başlıyor?',
    choices: ['Üçüncü', 'İkinci', 'Dördüncü'], answer: 2,
    why: 'Do ilk vuruşta, Re ikincide başlıyor. Üçüncü vuruşu sus işareti doldurduğu için Sol dördüncüde geliyor.',
    notes: [60, 62, 0, 67], bpm: 76
  },
  {
    unit: 'Ritim ve ölçü', title: 'Üçlü ölçü ve nokta',
    body: '3/4’te her ölçü üç dörtlük sürer. Notanın hemen sağına konan nokta, o notanın süresini yarısı kadar uzatır.',
    detail: 'İki kez “bir, iki, üç” say. İlk ölçüde Do, Mi ve Sol için üç kez tuşa basılır, ikincisinde üst Do’ya bir kez basılıp üç vuruş tutulur.',
    task: 'Örneğin sonundaki ikilik Do’ya nokta kaç vuruş ekliyor?',
    choices: ['İki vuruş', 'Bir vuruş', 'Yarım vuruş'], answer: 1,
    why: 'İkilik tek başına iki vuruş sürer. Nokta bunun yarısını, yani bir vuruş daha ekler ve Do tam üç vuruş sürer.',
    notes: [60, 64, 67, {n: 72, d: 3}], bpm: 96, meter: 3
  },
  {
    unit: 'Ritim ve ölçü', title: 'Senkop',
    body: 'Bir sesin öne çıkmasına vurgu deriz. Vurgu beklediğin vuruşun başından iki vuruş arasına kaydığında senkop duyabilirsin.',
    detail: '“Bir ve iki ve üç ve dört ve” diye sayarken sayılarda el çırp. İlk Sol’e “bir” ile “iki” arasındaki “ve”de başla ve “iki”yi söylerken uzat.',
    task: '“İki” diye saydığın anda hangi sesi duyuyorsun?',
    choices: ['Yeni bir Sol', 'Bir sus', 'Süren Sol'], answer: 2,
    why: 'İlk Do yarım vuruş sürer. Ardından gelen Sol bir tam vuruş sürdüğü için ikinci alkış geldiğinde hâlâ duyulur.',
    notes: [{n: 60, d: 0.5}, 67, {n: 60, d: 0.5}, {n: 60, d: 0.5}, 67, {n: 60, d: 0.5}], bpm: 68
  },

  {
    unit: 'Aralık ve dizi', title: 'Yarım ve tam ses',
    body: 'Piyanoda siyah ve beyaz tuşları birlikte say. Hemen yanındaki tuşa geçmek yarım ses, aynı yönde iki adım atmak bir tam sestir.',
    detail: 'Önce Mi’den Fa’ya, sonra Fa’dan Sol’e geç. Mi ile Fa arasında başka tuş yok, Fa ile Sol arasında ise bir siyah tuş var.',
    task: 'Mi–Fa gibi, aralarında başka tuş olmayan iki beyaz tuş daha bulabilir misin?',
    choices: ['Si ile Do', 'Do ile Re', 'Sol ile La'], answer: 0,
    why: 'Si’den sağa giderken hemen Do’ya ulaşırsın. Diğer çiftlerde iki beyaz tuşun arasında bir siyah tuş var.',
    notes: [64, 65, 0, 65, 67], bpm: 78
  },
  {
    unit: 'Aralık ve dizi', title: 'Diyez, bemol ve bekar',
    body: 'Diyez (♯) notayı yarım ses yukarı, bemol (♭) yarım ses aşağı taşır. Bekar (♮), diyez ya da bemolün etkisini kaldırır.',
    detail: 'Do’dan sağa bir tuş gidince Do♯, Re’den sola bir tuş gidince Re♭ bulursun. İkisi aynı siyah tuşa denk gelir, burada ikisini de Do♯ yazdık.',
    task: 'Fa’nın sağındaki siyah tuşa Fa♯ deriz. Sol’ü yarım ses indirince ne yazarsın?',
    choices: ['Fa♭', 'Sol♭', 'Sol♯'], answer: 1,
    why: 'Sol’ü yarım ses pesleştirdiğinde Sol♭ elde edersin. Bu, piyanoda Fa♯ ile aynı siyah tuştur.',
    notes: [60, 61, 62, 61, 60], bpm: 76
  },
  {
    unit: 'Aralık ve dizi', title: 'Aralıkları saymak',
    body: 'İki sesin incelik ve kalınlık bakımından uzaklığına aralık denir. Aralığa ad verirken başlangıç ve bitiş dâhil nota adlarını say.',
    detail: 'Do, Re, Mi diye üç ad saydığın için Do ile Mi arasına üçlü dersin. Örneğin sonunda Do ile Sol’ü önce sırayla, sonra birlikte dinle.',
    task: 'Do’dan yukarıdaki Sol’e kadar nota adlarını sayarsan hangi aralığı bulursun?',
    choices: ['Dörtlü', 'Altılı', 'Beşli'], answer: 2,
    why: 'Do, Re, Mi, Fa, Sol diye sayınca beş ad bulursun. İki sesi aynı anda çalsan da aralarında bir beşli vardır.',
    notes: [60, 64, 0, 60, 67, [60, 67]], bpm: 84
  },
  {
    unit: 'Aralık ve dizi', title: 'Büyük ve küçük üçlü',
    body: 'Üçlülerin genişliğini karşılaştırmak için yarım sesleri say. Büyük üçlü dört yarım ses, küçük üçlü üç yarım ses genişliğindedir.',
    detail: 'Önce Do–Mi çiftini, sessizlikten sonra Do–Mi♭ çiftini dinle. İkisinde de Do, Re, Mi diye üç ad sayarsın ama ikinci çiftte Mi yarım ses daha pestir.',
    task: 'Do’dan başlayıp üç yarım ses yukarı çıkarsan hangi sesi ve aralığı bulursun?',
    choices: ['Mi♭, küçük üçlü', 'Mi, büyük üçlü', 'Mi♭, büyük üçlü'], answer: 0,
    why: 'Do’dan sağa doğru her tuşu say. Do♯, Re, Mi♭ diye üç adım attın, yani bir küçük üçlü çıktın.',
    notes: [60, 64, [60, 64], 0, 60, 63, [60, 63]], bpm: 88
  },
  {
    unit: 'Aralık ve dizi', title: 'Majör dizi',
    body: 'Sesleri belirli adımlarla sıralayınca bir dizi kurarsın. Majör dizide adımlar tam, tam, yarım, tam, tam, tam, yarım sestir.',
    detail: 'Dizinin her basamağına derece deriz. Do’yu ilk derece sayıp beyaz tuşlarda üst Do’ya çıkarken yedi adımın toplam on iki yarım ses ettiğini kontrol et.',
    task: 'Do majörde 3 ile 4 dışında hangi iki basamağın arası yarım sestir?',
    choices: ['5 ile 6', '7 ile 8', '1 ile 2'], answer: 1,
    why: 'Yedinci basamak Si, sekizinci üst Do. Aralarında siyah tuş yok, dolayısıyla aralık yarım ses.',
    notes: [60, 62, 64, 65, 67, 69, 71, 72], bpm: 108
  },

  {
    unit: 'Tonalite ve modlar', title: 'Merkez sesi bulmak',
    body: 'Ezginin dönüp dinlenebildiği merkez sese tonik deriz. Tonik dizinin ilk derecesidir, burada ilk ve son Do bu merkezi duyurur.',
    detail: 'Do, Mi, Sol, Si diye söyleyip dur, sonra üst Do’yu da söyleyerek bitişleri karşılaştır. Toniğe yarım ses aşağıdan yaklaşan Si’ye yeden ses deriz.',
    task: 'Sol’ü merkez seçersen hangi tuş yarım ses alttan ona yaklaşır?',
    choices: ['La', 'Fa', 'Fa♯'], answer: 2,
    why: 'Sol’ün hemen solundaki siyah tuş Fa♯’dir. Bu yüzden Sol majör dizisinde yeden ses Fa♯ olur.',
    notes: [60, 64, 67, 71, {n: 72, d: 2}], bpm: 82
  },
  {
    unit: 'Tonalite ve modlar', title: 'Doğal minör',
    body: 'Do majörün beyaz tuşlarında bu kez La’yı merkez yap. La’dan bir üst La’ya çıkınca La doğal minör dizisini duyarsın.',
    detail: 'La ile Do arasındaki küçük üçlüyü dinle. La doğal minör ve Do majör aynı yedi sesi paylaştığı için birbirinin ilgili dizisidir.',
    task: 'La doğal minörün ilk üç sesini dinle. Hangi iki ses arasında yarım ses var?',
    choices: ['Si ve Do', 'La ve Si', 'La ve Do'], answer: 0,
    why: 'La ile Si arasında bir siyah tuş var. Si ile Do yan yana olduğu için aralarındaki uzaklık yarım ses.',
    notes: [57, 59, 60, 62, 64, 65, 67, 69], bpm: 96
  },
  {
    unit: 'Tonalite ve modlar', title: 'Armonik minör',
    body: 'Doğal minör dizide yedinci sesi yarım ses yükseltince armonik minör elde edersin. Son adım yarım sese iner, yedinci ses yeden olur.',
    detail: 'Fa, Sol, La ve ardından Fa, Sol♯, La duyacaksın. Sol♯ ikinci çıkışta Fa’dan uzaklaşırken La’ya yaklaşır, iki adımın da değişimini dinle.',
    task: 'İkinci çıkışta Fa’dan Sol♯’e ulaşmak için kaç yarım ses ilerlersin?',
    choices: ['İki', 'Üç', 'Bir'], answer: 1,
    why: 'Fa ile Sol arası iki, Fa ile Sol♯ arası üç yarım ses. Bu üç yarım seslik ikiliye artık ikili denir.',
    notes: [65, 67, 69, 0, 65, 68, {n: 69, d: 2}], bpm: 84
  },
  {
    unit: 'Tonalite ve modlar', title: 'Doryen modu',
    body: 'Mod, bir merkez çevresindeki seslerin aralık düzenidir. Doğal minörün altıncı derecesini yarım ses yükselterek Doryen modunu kur.',
    detail: 'İki iniş de La, Fa, Re ile bitiyor. Yalnız ilk ses değişiyor, Re doğal minörde Si♭, Re Doryen’de Si duyuyorsun.',
    task: 'La doğal minörden La Doryen’e geçerken altıncı ses nasıl değişir?',
    choices: ['Sol → Sol♯', 'Do → Do♯', 'Fa → Fa♯'], answer: 2,
    why: 'La, Si, Do, Re, Mi, Fa diye say. Altıncı ses Fa’dır ve onu yarım ses yükseltince Fa♯ elde edersin.',
    notes: [70, 69, 65, 62, 71, 69, 65, 62], bpm: 92
  },
  {
    unit: 'Tonalite ve modlar', title: 'Pentatonik dizi',
    body: 'Bir oktavda beş farklı ses kullanan dizilere pentatonik denir. Majör dizinin dördüncü ve yedinci seslerini çıkararak birini kur.',
    detail: 'Ezgiyi Do, Re, Mi, Sol ve La ile söyle. Mi’den Sol’e ve La’dan üst Do’ya geçerken birer beyaz tuş atlarsın, üst Do da ilk sesin daha tizidir.',
    task: 'Do majörün beyaz tuşlarından hangilerini atladın?',
    choices: ['Fa ve Si', 'Fa ve La', 'Mi ve Si'], answer: 0,
    why: 'Do, Re, Mi’den sonra dördüncü ses Fa’yı atladın. Sol, La’dan sonra da yedinci ses Si’yi atladın.',
    notes: [60, 62, 64, 67, 69, 72, 69, 67], bpm: 102
  },

  {
    unit: 'Akorlar', title: 'Üç sesli akor',
    body: 'Birlikte çalındığında bütün gibi duyulan seslere akor deriz. Akora adını veren, üzerine diğer sesleri kurduğun nota kök sestir.',
    detail: 'Do’yu kök seç, beyaz tuşlarda birer nota atlayarak Mi’ye ve Sol’e ulaş. Üç sesi önce sırayla dinle, en sonda üçü birlikte çalınca akoru duy.',
    task: 'Bu kez Re’yi kök seçip beyaz tuşlarda birer nota atlarsan hangi üç ses gelir?',
    choices: ['Re–Mi–Fa', 'Re–Fa–La', 'Re–Sol–Si'], answer: 1,
    why: 'Re’den sonra Mi’yi atlayınca Fa’ya, Fa’dan sonra Sol’ü atlayınca La’ya varırsın.',
    notes: [60, 64, 67, {n: [60, 64, 67], d: 2}], bpm: 78
  },
  {
    unit: 'Akorlar', title: 'Majörden minöre',
    body: 'Üç sesli majör akorda kökten dört yarım ses, minörde üç yarım ses yukarı çık. İkisinde de kökten yedi yarım ses yukarıdaki sesi ekle.',
    detail: 'Do–Mi–Sol ve Do–Mi♭–Sol akorlarını karşılaştır. Do ile Sol arasındaki yedi yarım seslik tam beşli sabit kalır, Mi yarım ses iner.',
    task: 'Fa–La–Do akorunu Fa minöre çevirmek için ne yaparsın?',
    choices: ['La’yı La♭ yaparım', 'Do’yu Do♭ yaparım', 'Fa’yı Fa♯ yaparım'], answer: 0,
    why: 'Fa’dan La’ya dört yarım ses vardır. La’yı yarım ses indirince minör için gereken üç yarım sesi elde edersin.',
    notes: [{n: [60, 64, 67], d: 2}, {n: [60, 63, 67], d: 2}], bpm: 74
  },
  {
    unit: 'Akorlar', title: 'Arpej',
    body: 'Bir akorun seslerini art arda çalmaya arpej denir. La minör akorunu dinle, sonra aynı seslerin sırayla nasıl bir ezgi kurduğuna bak.',
    detail: 'Örneğin başında La, Do ve Mi aynı anda duyulur. Sonra La, Do, Mi, üst La diye çıkıp aynı yoldan geri in.',
    task: 'La minör akorunun sesleriyle yeni bir arpej kur. Hangi dizilişi seçebilirsin?',
    choices: ['La–Do–Fa–Mi', 'Mi–Re–Do–La', 'Mi–Do–La–Do'], answer: 2,
    why: 'La minör akorunun sesleri La, Do ve Mi’dir. Diğer iki seçenekte bu seslerin arasına Fa ya da Re karışır.',
    notes: [[57, 60, 64], 57, 60, 64, 69, 64, 60, 57], bpm: 102
  },
  {
    unit: 'Akorlar', title: 'Akor çevrimleri',
    body: 'Akorun en pes sesine bas denir. Kök yerine akorun başka bir sesini basa alıp aynı sesleri yeniden dizmeye çevrim denir.',
    detail: 'Do–Mi–Sol akorunda önce Do’yu, sonra Mi’yi birer oktav yukarı taşı. Basta Mi varsa birinci, Sol varsa ikinci çevrimi duyarsın.',
    task: 'La–Do–Mi akorunda La’yı bir oktav yukarı alırsan yeni bas sesi ne olur?',
    choices: ['Mi', 'Do', 'La'], answer: 1,
    why: 'Do, Mi ve üst La kaldı. Artık en pes ses Do, yani akorun üçlüsüdür. Bu yüzden birinci çevrimi duyarsın.',
    notes: [{n: [60, 64, 67], d: 2}, {n: [64, 67, 72], d: 2}, {n: [67, 72, 76], d: 2}], bpm: 90
  },
  {
    unit: 'Akorlar', title: 'Yedili akor',
    body: 'Üç sesli bir akora kökten sayarak yedinci nota adını ekleyince yedili akor oluşur. Sol’den başlayıp Sol, La, Si, Do, Re, Mi, Fa say.',
    detail: 'Sol majör akoruna kökten on yarım ses yukarıdaki Fa’yı ekle. Böyle kurulan akora dominant yedili deriz ve Sol için G7, Do için C7 yazarız.',
    task: 'G7 gibi bir dominant yedili kurmak için Do–Mi–Sol’e hangi sesi eklersin?',
    choices: ['Si', 'La', 'Si♭'], answer: 2,
    why: 'Do’dan üst Do’ya on iki yarım ses var. İki yarım ses geri inince Do’nun on yarım ses üstündeki Si♭’e gelirsin.',
    notes: [55, 59, 62, 65, {n: [55, 59, 62, 65], d: 2}], bpm: 86
  },

  {
    unit: 'Tonal armoni', title: 'Akorların görevleri',
    body: 'Armoni, seslerin ve akorların nasıl bağlandığını inceler. I, IV ve V işaretleri birinci, dördüncü ve beşinci dereceyi gösterir.',
    detail: 'Do majörde I (Do) tonik, IV (Fa) alt dominant ve V (Sol) dominanttır. IV’ün V’e geçişi hazırlayışını ve V’ten I’e dönüşü dinle.',
    task: 'Sol majörde I, IV, V ve yeniden I çalsan akorların kökleri ne olur?',
    choices: ['Sol–Do–Re–Sol', 'Sol–Si–Do–Sol', 'Sol–Re–Do–Sol'], answer: 0,
    why: 'Sol majörde Sol, La, Si, Do, Re diye say. Birinci ses Sol, dördüncü Do ve beşinci Re’dir.',
    notes: [[60, 64, 67], [65, 69, 72], [67, 71, 74], {n: [60, 64, 67], d: 2}], bpm: 78
  },
  {
    unit: 'Tonal armoni', title: 'Kadans ve çözülme',
    body: 'Ezginin sonunda durak hissi yaratan harekete kadans deriz. Gergin seslerin daha durgun seslere ilerlemesine de çözülme denir.',
    detail: 'Önce Si ile Fa’yı, sonra Do ile Mi’yi birlikte duy. Aradan sonra aynı hareketi Sol yediliden (V7) Do majöre (I) geçerken akorun içinde ara.',
    task: 'Si yükselip Do’ya varırken Fa’nın Mi’ye çözülmesi için ne gerekir?',
    choices: ['Bir tam ses çıkması', 'Yarım ses inmesi', 'Bir tam ses inmesi'], answer: 1,
    why: 'Fa ile Mi komşu beyaz tuşlardır. Fa yarım ses inerken Si yarım ses çıkar ve iki ses birbirine yaklaşır.',
    notes: [[59, 65], [60, 64], 0, {n: [55, 59, 65, 74], d: 2}, {n: [48, 60, 64, 67], d: 2}], bpm: 80
  },
  {
    unit: 'Tonal armoni', title: 'Aldatıcı kadans',
    body: 'Sol majörden sonra beklediğin Do majör yerine başka bir akor gelirse aldatıcı kadans duyabilirsin. İkinci bitişi ilkiyle kıyasla.',
    detail: 'İlk bitişte V’ten I’e, Sol majörden Do majöre dön. İkinci bitişte Sol majörden altıncı derecenin minör akoruna (vi), yani La minöre git.',
    task: 'İki bitişi dinle. Do majör ve La minör akorlarında hangi iki ses aynı kalıyor?',
    choices: ['Mi ve Sol', 'Do ve La', 'Do ve Mi'], answer: 2,
    why: 'Do–Mi–Sol ile La–Do–Mi akorlarını yan yana yazınca Do ve Mi’nin her iki akorda da bulunduğunu görürsün.',
    notes: [[55, 59, 62], {n: [60, 64, 67], d: 2}, 0, [55, 59, 62], {n: [57, 60, 64], d: 2}], bpm: 76
  },
  {
    unit: 'Tonal armoni', title: 'Cazda ii–V–I',
    body: 'Romen rakamlarını büyük yazınca majör, küçük yazınca minör akorları gösteririz. Cazda ii–V–I, ikinci, beşinci ve ilk derecedir.',
    detail: 'Do majörde Re minör, Sol majör ve Do majör akorlarını yedilileriyle dinle. En tiz sesi söyleyerek Do’dan Si’ye inişini ve Si’de kalışını takip et.',
    task: 'Aynı ii–V–I sırasını Fa majörde çalmak için hangi kökleri seçersin?',
    choices: ['Sol–Do–Fa', 'Sol–Re–Fa', 'La–Do–Fa'], answer: 0,
    why: 'Fa, Sol, La, Si♭, Do diye sayınca ikinci ses Sol, beşinci Do ve ilk ses Fa’dır.',
    notes: [{n: [50, 65, 69, 72], d: 2}, {n: [55, 62, 65, 71], d: 2}, {n: [60, 64, 67, 71], d: 2}], bpm: 78
  },
  {
    unit: 'Tonal armoni', title: 'Yeni bir merkeze geçiş',
    body: 'Bir parça çalarken başka bir sesi yeni merkez hâline getirmeye modülasyon denir. Burada Do majörden Sol majöre geçiyoruz.',
    detail: 'Do ve Sol majördeki La minör akoruna ortak akor deriz. Ardından Re yedili ve Sol majör çiftini iki kez dinle, bitişteki yeni merkezi mırıldan.',
    task: 'La’yı Do’dan ve Sol’den say. La minör akoru bu iki dizide kaçıncı derecede?',
    choices: ['2 ve 6', '6 ve 2', '3 ve 4'], answer: 1,
    why: 'Do, Re, Mi, Fa, Sol, La diye sayınca altıncı, Sol, La diye sayınca ikinci ses La’dır.',
    notes: [[60, 64, 67], [57, 60, 64], [50, 60, 66, 69], [55, 59, 67, 71], [50, 60, 66, 69], {n: [55, 59, 62, 67], d: 2}], bpm: 76
  },

  {
    unit: 'Ezgi ve biçim', title: 'Motif ve tekrar',
    body: 'Ezgi, art arda gelen seslerin oluşturduğu müzik çizgisidir. Tekrar duyduğunda tanıyabileceğin kısa bir müzik fikrine motif denir.',
    detail: 'İki kısa sese ve onları izleyen uzun sese odaklan. Do, Re, Mi fikrinin tekrarını duyduğunda ritmi iki parmağınla masaya vur.',
    task: 'Do, Re ve Mi’yi örnekteki sürelerle iki kez söylemek kaç vuruş sürer?',
    choices: ['Üç', 'İki', 'Dört'], answer: 2,
    why: 'Do ve Re yarımşar, Mi bir vuruş sürer. Bu iki vuruşluk motifi iki kez çaldığında toplam dört vuruş sayarsın.',
    notes: [{n: 60, d: 0.5}, {n: 62, d: 0.5}, 64, {n: 60, d: 0.5}, {n: 62, d: 0.5}, 64], bpm: 84
  },
  {
    unit: 'Ezgi ve biçim', title: 'Aktarma',
    body: 'Bir ezginin her sesini aynı aralıkla başka bir yüksekliğe taşımaya aktarma ya da transpozisyon denir. Ritim yerinde kalır.',
    detail: 'Do–Mi–Sol seslerini birer tam ses yukarı taşıyıp Re–Fa♯–La seslerini elde et. Mi’den Fa’ya yarım ses, bir sonraki siyah tuşa tam ses çıkarsın.',
    task: 'İkinci ezgide Re–Fa–La çalsaydın hangi ses bir tam sesten daha az yükselirdi?',
    choices: ['Mi', 'Do', 'Sol'], answer: 0,
    why: 'Mi ile Fa yan yana iki tuş. Mi’yi de diğer sesler gibi bir tam ses yükseltmek için Fa♯’e çıkmak gerekir.',
    notes: [60, 64, 67, 0, 62, 66, 69], bpm: 94
  },
  {
    unit: 'Ezgi ve biçim', title: 'Sekans',
    body: 'Bir motifi farklı seslerden başlatıp art arda tekrarlamaya sekans denir. Burada her seferinde bir beyaz tuş atlayarak üçlü çıkıyorsun.',
    detail: 'Do–Mi, Re–Fa, Mi–Sol ve Fa–La çiftlerini dinle. Her çifti çalarken siyah tuşları da hesaba katıp kaç yarım ses ilerlediğini say.',
    task: 'Hangi iki çiftte üçer yarım ses, yani birer küçük üçlü duyuyorsun?',
    choices: ['Do–Mi ve Re–Fa', 'Re–Fa ve Mi–Sol', 'Mi–Sol ve Fa–La'], answer: 1,
    why: 'Re–Fa ve Mi–Sol çiftlerinin ikisinde de bir tam ve bir yarım ses var. Do–Mi ve Fa–La ise dörder yarım ses.',
    notes: [60, 64, 62, 65, 64, 67, 65, 69], bpm: 98
  },
  {
    unit: 'Ezgi ve biçim', title: 'Ritmik büyütme',
    body: 'Bir motifin bütün sürelerini aynı oranda uzatmaya ritmik büyütme denir. Tempoyu değiştirmeden ezgiye daha çok yer açarsın.',
    detail: 'Ayağınla eşit aralıklarla tempo tut. Do–Re–Mi ilk seferinde iki sekizlik ve bir dörtlük, ikinci seferinde iki dörtlük ve bir ikilik sürer.',
    task: 'Vuruşların hızı aynı kalırken ikinci Do–Re–Mi’nin toplam süresi nasıl değişti?',
    choices: ['Üç katına çıktı', 'Aynı kaldı', 'İki katına çıktı'], answer: 2,
    why: 'İlk motif iki, ikinci motif dört vuruş sürer. Bütün notaların süresi ikiye katlandığı için oranları korunur.',
    notes: [{n: 60, d: 0.5}, {n: 62, d: 0.5}, 64, 60, 62, {n: 64, d: 2}], bpm: 82
  },
  {
    unit: 'Ezgi ve biçim', title: 'A–B–A biçimi',
    body: 'Bir parçanın bölümlerinin düzenine biçim denir. İlk bölüme A, farklı bir bölüme B dersek A–B–A, ilk bölüme geri döndüğümüzü anlatır.',
    detail: 'A bölümünde Do, Mi, Sol diye çıkarken ilk iki ses kısa. Ortada Fa ve Re ile in, ardından ilk kısa notaları yeniden duyunca A’ya katıl.',
    task: 'İlk fikri arka arkaya iki kez çalıp sonra B’ye geçersen sıra nasıl yazılır?',
    choices: ['A–A–B', 'A–B–A', 'A–B–B'], answer: 0,
    why: 'Aynı harf aynı fikri gösterir. İlk iki bölüm aynı, sonuncu farklı olduğundan biçim A–A–B olur.',
    notes: [{n: 60, d: 0.5}, {n: 64, d: 0.5}, 67, 65, 62, {n: 60, d: 0.5}, {n: 64, d: 0.5}, 67], bpm: 78
  },

  {
    unit: 'Kontrpuan', title: 'İki bağımsız çizgi',
    body: 'Aynı anda çalarken de ayrı ayrı izleyebildiğin ezgiler kurmaya kontrpuan denir. Biri yükselip diğeri alçalırsa hareket karşıttır.',
    detail: 'İlk dinleyişte Do, Re, Mi diye yükselen alt ezgiyi söyle. İkincisinde üstteki Do, Si, Sol inişini izle ve iki ses arasındaki uzaklığa dikkat et.',
    task: 'İki ezgi karşıt yönde ilerliyor. Örnekte aralarındaki uzaklık nasıl değişiyor?',
    choices: ['Genişliyor', 'Daralıyor', 'Değişmiyor'], answer: 1,
    why: 'İki Do bir oktav uzakta başlar. Pes ses yükselip tiz ses alçalınca Mi ve Sol arasında küçük üçlü kalır.',
    notes: [[60, 72], [62, 71], {n: [64, 67], d: 2}], bpm: 68
  },
  {
    unit: 'Kontrpuan', title: 'Eğik ve paralel hareket',
    body: 'Bir ezgi tek sesi tekrarlarken diğeri ilerliyorsa eğik hareket duyarsın. İki ses aynı aralığı koruyarak ilerlerse hareket paraleldir.',
    detail: 'İlk iki çifti dinle ve sabit kalan Do’yu söyle. Sus işaretinden sonra Do–Mi çifti Re–Fa♯ olurken iki ses de bir tam ses yükseliyor.',
    task: 'Alt çizgi Re’yi tekrarlarken üst çizgi La’dan Fa’ya inerse ne duyarsın?',
    choices: ['Eğik hareket', 'Paralel hareket', 'Karşıt hareket'], answer: 0,
    why: 'Re aynı perdede kalır. Yalnızca üst çizgi hareket ettiği için bu örnekte eğik hareket duyarsın.',
    notes: [[60, 64], [60, 67], 0, [60, 64], [62, 66]], bpm: 70
  },
  {
    unit: 'Kontrpuan', title: 'Geçiş sesi',
    body: 'İki akor sesi arasını küçük adımlarla dolduran sese geçiş sesi denir. Do majör akorunda Mi’den Sol’e geçerken araya Fa’yı ekle.',
    detail: 'Üstte Mi, Fa, Sol derken alttaki Do ve Sol aynı kalır. Fa’yı atlayıp ezgiyi yeniden mırıldan ve son sese ulaşmanın iki yolunu karşılaştır.',
    task: 'Do majör akoru üzerinde Do–Re–Mi çıkışındaki geçiş sesi hangisidir?',
    choices: ['Do', 'Mi', 'Re'], answer: 2,
    why: 'Do ve Mi akorun sesleri. Re, bu iki sesi aynı yönde birer adımla birbirine bağlar.',
    notes: [{n: [48, 55, 64], d: 0.5}, {n: [48, 55, 65], d: 0.5}, {n: [48, 55, 67], d: 2}], bpm: 66
  },
  {
    unit: 'Kontrpuan', title: 'Taklit ve kanon',
    body: 'Bir ezgiyi başka bir ses tekrarladığında taklit duyarsın. İkinci ses ilkini belli bir kuralla baştan sona izliyorsa buna kanon denir.',
    detail: 'Üstte Do–Re–Mi–Sol diye başla ve iki vuruş sonra bir oktav aşağıdan giren ikinci sesi izle. İlk ezgi susunca ikincisi sürüyor.',
    task: 'İkinci çizginin ilk Do’su duyulduğunda ilk çizgi hangi notayı çalıyor?',
    choices: ['Re', 'Mi', 'Sol'], answer: 1,
    why: 'İlk çizgi iki vuruşta Do ve Re’yi tamamlar. Üçüncü vuruşta üstte Mi, altta Do birlikte duyulur.',
    notes: [72, 74, [60, 76], [62, 79], 64, 67], bpm: 84
  },
  {
    unit: 'Kontrpuan', title: 'Ezginin aynası',
    body: 'Bir ezgiyi ters çevirirken her çıkışı iniş, her inişi çıkış yaparsın. Burada her adımın yarım ses cinsinden uzaklığını koru.',
    detail: 'Do, Re, Mi, Re diye söylerken elini önce iki kez kaldır, sonra bir kez indir. Şimdi Mi, Re, Do, Re derken tersini dene.',
    task: 'Sol’den bir büyük üçlü çıkan motif, ters çevrilince Sol’den nereye iner?',
    choices: ['Mi', 'Re', 'Mi♭'], answer: 2,
    why: 'Büyük üçlü dört yarım sestir. Sol’den aşağı Fa♯, Fa, Mi, Mi♭ diye dört adım inersin.',
    notes: [60, 62, 64, 62, 64, 62, 60, 62], bpm: 94
  },

  {
    unit: 'Orkestrasyon', title: 'Tını ve ses bölgesi',
    body: 'Sesin kendine özgü rengine tını denir. Aynı ses bölgesinde, yani benzer yüksekliklerde bile kemanla flütü tınılarından ayırabilirsin.',
    detail: 'Sesleri çalgılara dağıtmaya orkestrasyon deriz. Ezgiyi Sandbox’a gönderip Parti ayarları’ndan önce flüt, sonra keman seç ve uzun Do’yu dinle.',
    task: 'İki çalgının tınısını karşılaştırmak için hangi deneme daha uygun?',
    choices: ['Aynı ezgi ve oktav', 'İki ayrı tempo', 'İki ayrı ritim'], answer: 0,
    why: 'Ezgi, oktav, tempo ve ses düzeyini benzer tutunca çalgı değişikliğinin etkisini ayırt etmek kolaylaşır.',
    notes: [67, 69, 71, {n: 72, d: 2}, 67], bpm: 84
  },
  {
    unit: 'Orkestrasyon', title: 'Dinamik ve denge',
    body: 'Sesin hafif ya da güçlü çalınmasına dinamik denir. Notada p (piano) hafif, f (forte) güçlü çalmayı, crescendo giderek güçlenmeyi ister.',
    detail: 'Çalgının çalacağı bölüme parti denir. Üstteki Mi–Sol–La–Si–Do ezgisini mırıldan ve altta ona destek olan sesleri, yani eşliği dinle.',
    task: 'Eşlik, ezginin üstünü örtüyorsa perdeyi koruyarak ilk neyi deneyebilirsin?',
    choices: ['Ezgiye sus eklemek', 'Eşliği hafifletmek', 'Eşliği tizleştirmek'], answer: 1,
    why: 'Eşliğin şiddetini azaltmak, yazdığın notaları ve zamanlamayı koruyarak dengenin değişmesini sağlar.',
    notes: [[48, 55, 64], [48, 55, 67], [53, 60, 69], [55, 62, 71], {n: [48, 55, 72], d: 2}], bpm: 76
  },
  {
    unit: 'Orkestrasyon', title: 'Oktav katlaması',
    body: 'Bir oktavda on iki yarım ses vardır. Bir ezginin aynısını bir oktav yukarıdan veya aşağıdan eklemeye oktav katlaması denir.',
    detail: 'İlk üç notayı Do, Mi, Sol diye söyle. Kısa bir sessizlikten sonra aynı notaları dinle ve onlarla birlikte gelen daha kalın sesleri izle.',
    task: 'Üstteki Mi sesini alttan katlamak için hangi notayı eklersin?',
    choices: ['Bir oktav alttaki Re', 'Aynı Mi tuşu', 'Bir oktav alttaki Mi'], answer: 2,
    why: 'Bir oktav on iki yarım sestir. Üstteki Mi’den on iki tuş sola gidersen yine Mi adına ulaşırsın.',
    notes: [72, 76, 79, 0, [60, 72], [64, 76], {n: [67, 79], d: 2}], bpm: 88
  },
  {
    unit: 'Orkestrasyon', title: 'Yazılan ve duyulan ses',
    body: 'Bazı çalgılarda yazılan nota farklı bir perdeden duyulur. Si♭ klarnette yazılı Do, bir tam ses aşağıdaki Si♭ olarak duyulur.',
    detail: 'Piyano önce Si♭ klarnet için yazılan Do–Re–Mi’yi, sonra gerçekten duyulan Si♭–Do–Re’yi çalıyor. Sandbox’ta duyulacak sesleri seç.',
    task: 'Si♭ klarnet partisinde duyulan Sol için hangi notayı yazmak gerekir?',
    choices: ['La', 'Sol', 'Fa'], answer: 0,
    why: 'Kâğıtta La yazarsan klarnetten bir tam ses aşağıdaki Sol duyulur. Yazarken bir tam ses yukarı çıkarsın.',
    notes: [60, 62, 64, 0, 58, 60, 62], bpm: 90
  },
  {
    unit: 'Orkestrasyon', title: 'Akoru dağıtmak',
    body: 'Akor seslerini araya başka bir akor sesi sığmayacak biçimde dizersen yakın konum, daha aralıklı dizersen açık konum elde edersin.',
    detail: 'İlk akorda Do, Mi ve Sol yan yana duruyor. İkinci akorda Do ile Sol arasındaki Mi’nin hangi bölgeye taşındığını dinle.',
    task: 'İlk akordaki Do–Mi–Sol sırası Do–Sol–Mi oldu. Hangi ses bir oktav yukarı gitti?',
    choices: ['Do', 'Mi', 'Sol'], answer: 1,
    why: 'Pes Do ve Sol yerinde kaldı. Mi’yi bir oktav yükseltince üst ses oldu. Kök hâlâ en altta, bu yüzden çevrim değişmedi.',
    notes: [{n: [48, 52, 55], d: 2}, 0, {n: [48, 55, 64], d: 2}], bpm: 74
  },

  {
    unit: 'İleri beste teknikleri', title: 'Aksak ölçü',
    body: 'Kısa ve uzun vuruşları birleştirerek aksak ölçü kurabilirsin. Örneğin 7/8’lik ölçüde yedi sekizliği iki, iki, üç diye grupla.',
    detail: 'Her pes Do’da el çırparak önce 2+2+3, sonra 3+2+2 gruplarını duy. Sandbox’ta iki 7/8 kalıbını tek bir 7/4 ölçüsüne sığdırdık.',
    task: '2+2+3 düzeninde grup başları hangi sekizliklere denk gelir?',
    choices: ['1, 4 ve 6', '1, 3 ve 6', '1, 3 ve 5'], answer: 2,
    why: 'İlk grup 1 ve 2, ikincisi 3 ve 4, son grup 5, 6 ve 7’yi kapsar. Başlangıçlar 1, 3 ve 5 olur.',
    notes: [
      {n: 60, d: 0.5}, {n: 67, d: 0.5}, {n: 60, d: 0.5}, {n: 67, d: 0.5}, {n: 60, d: 0.5}, {n: 67, d: 0.5}, {n: 67, d: 0.5},
      {n: 60, d: 0.5}, {n: 67, d: 0.5}, {n: 67, d: 0.5}, {n: 60, d: 0.5}, {n: 67, d: 0.5}, {n: 60, d: 0.5}, {n: 67, d: 0.5}
    ], bpm: 78, meter: 7
  },
  {
    unit: 'İleri beste teknikleri', title: 'İzoritmin mantığı',
    body: 'İzoritm tekniğinde bir süre kalıbını tekrarlarsın. Üç notayı sırayla bir uzun bir kısa çalarsan her seferinde başka bir nota uzar.',
    detail: 'Do, Re, Mi diye tekrar ederken uzun, kısa diye ritim tut. İlk Do uzun, ikincisi kısa gelir ve sonraki uzun Do’da iki kalıp birlikte başa döner.',
    task: 'İlk ses 1 ise iki kalıp ilk kez kaçıncı seste birlikte başa döner?',
    choices: ['7', '6', '4'], answer: 0,
    why: 'Üçlü perde dizisi iki kez, ikili süre kalıbı üç kez döner. Yedinci seste yeniden uzun bir Do duyarsın.',
    notes: [60, {n: 62, d: 0.5}, 64, {n: 60, d: 0.5}, 62, {n: 64, d: 0.5}, 60], bpm: 76
  },
  {
    unit: 'İleri beste teknikleri', title: 'Tam ton dizisi',
    body: 'Tam ton dizisinde her adım bir tam sestir. Altı adımda bir oktav çıkıp aynı nota adına dönersin, bu sesler aynı perde sınıfındadır.',
    detail: 'Do, Re, Mi, Fa♯, Sol♯, Si♭ ve Do diye çıkarken eşit adımları dinle. Son siyah tuşu Si♭ ya da La♯ adıyla okuyabilirsin.',
    task: 'Mi’den başlayıp aynı yönde üç tam ses çıkarsan örnekte hangi notaya gelirsin?',
    choices: ['La', 'Si♭', 'Si'], answer: 1,
    why: 'Mi’den Fa♯, Sol♯ ve Si♭ diye üç adım çıkarsın. Bu üç tam seslik uzaklık altı yarım sese eşittir ve triton adını alır.',
    notes: [60, 62, 64, 66, 68, 70, {n: 72, d: 2}], bpm: 94
  },
  {
    unit: 'İleri beste teknikleri', title: 'Heksatonik döngü',
    body: 'Heksatonik, altı farklı perde sınıfı kullanan demektir. Bu döngüde her akor değişiminde iki ses sabit kalır, biri yarım ses kayar.',
    detail: 'Do majörden Mi minöre geçerken yalnızca Do, Si’ye iniyor. İkinci akoru üçüncüyle karşılaştırıp yerinde kalan iki sesi bul.',
    task: 'İkinci akor Mi minörden üçüncü akor Mi majöre geçerken hangi ses değişiyor?',
    choices: ['Mi → Fa', 'Si → Do', 'Sol → Sol♯'], answer: 2,
    why: 'Mi ve Si ortak seslerdir. Küçük üçlüyü büyük üçlüye çevirmek için Sol’ü yarım ses yukarı taşırsın.',
    notes: [[60, 64, 67], [59, 64, 67], [59, 64, 68], [59, 63, 68], [60, 63, 68], [60, 63, 67], [60, 64, 67]], bpm: 68
  },
  {
    unit: 'İleri beste teknikleri', title: 'Motiften topluluğa',
    body: 'İlk ölçüde keman Mi, Sol, Re, Do çalıyor. İkinci ölçüde viyola ve çello girerken değişmeyen keman ezgisini mırıldan.',
    detail: 'Örneği Sandbox’a gönderip çello partisinde Solo’yu aç ve bası tek başına dinle. Sonra Solo’yu kapatıp üç çalgının bitişini karşılaştır.',
    task: 'Son iki vuruşta Sol–Si–Re’den Do–Mi–Do’ya geçiyorsun. Do majörde bu ne demek?',
    choices: ['V’ten I’e dönüş', 'IV’ten I’e dönüş', 'V’ten vi’ya geçiş'], answer: 0,
    why: 'Basta Sol’den Do’ya, yani beşinci dereceden birinciye dönersin. Sondaki Mi de Do majörün büyük üçlüsünü verir.',
    notes: [76, 79, 74, 72, [48, 60, 76], [48, 64, 79], [55, 59, 74], [48, 64, 72]], bpm: 84
  }
];
