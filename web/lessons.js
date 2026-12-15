globalThis.lessons = [
  {
    unit: 'Ses ve nota', title: 'İnce ve kalın sesler',
    body: 'Bir sesin ne kadar ince ya da kalın olduğuna perde denir. İnce sese tiz, kalın sese pes deriz.',
    detail: 'Üç sesi sırayla mırıldan. İkincide sesin yukarı çıkıyor, üçüncüde başladığın yere dönüyor.',
    task: 'İlk sesten ikinciye geçerken perde nasıl değişiyor?',
    choices: ['Pesleşiyor', 'Tizleşiyor', 'Aynı kalıyor'], answer: 1,
    why: 'İkinci ses daha ince. Aynı ezgiyi daha hafif söylesen de hangi notanın daha tiz olduğu değişmez.',
    notes: [60, 67, {n: 60, d: 2}], bpm: 76
  },
  {
    unit: 'Ses ve nota', title: 'Yedi nota adı ve oktav',
    body: 'Nota, bir sesin perdesini ve süresini yazıya geçirir. Piyanonun beyaz tuşlarında Do, Re, Mi, Fa, Sol, La, Si diye ilerle.',
    detail: 'Si’den sonra ilk Do’nun bir oktav üstündeki Do gelir. Harfli gösterimde yedi notanın sırası C, D, E, F, G, A, B diye yazılır.',
    task: 'Do’dan başlayıp beyaz tuşlarda sırayla sekiz ses çıkarsan nerede bitirirsin?',
    choices: ['Si', 'Re', 'Üst Do'], answer: 2,
    why: 'İlk Do’yu da sayarsan Si yedinci, üst Do sekizinci sestir. Üst Do’da adlar yeniden başlar.',
    notes: [60, 62, 64, 65, 67, 69, 71, 72], bpm: 100
  },
  {
    unit: 'Ses ve nota', title: 'Porteyi okumak',
    body: 'Porte, notaları üzerine yazdığımız beş çizgidir. Çizgileri ve dört aralığı alttan üste sayarız.',
    detail: 'Bir çizgiden hemen üstündeki aralığa çıkınca sıradaki nota adına geçersin. Örnekte Mi, Fa, Sol yan yana üç konumda duruyor.',
    task: 'Mi bir çizgideyse hemen üstündeki aralıkta hangi nota olur?',
    choices: ['Fa', 'Sol', 'Re'], answer: 0,
    why: 'Mi’den sonra Fa gelir. Sol’a ulaşmak için aralıktan bir üst çizgiye daha çıkarsın.',
    notes: [64, 65, 67, 65, 64], bpm: 84
  },
  {
    unit: 'Ses ve nota', title: 'Sol anahtarı',
    body: 'Portenin başındaki anahtar, notaların yerini belirler. Sol anahtarı, alttan ikinci çizgiye orta Do’nun üzerindeki Sol’ü yerleştirir.',
    detail: 'Orta Do, piyanonun ortalarındaki Do’dur. Sol anahtarında portenin hemen altına kısa bir ek çizgi çizip orta Do’yu oraya yazarsın.',
    task: 'Sol anahtarında ikinci çizgiden bir çizgi yukarı çıkınca hangi nota gelir?',
    choices: ['Fa', 'La', 'Si'], answer: 2,
    why: 'İkinci çizgide Sol, üstündeki aralıkta La, üçüncü çizgide Si var.',
    notes: [60, 62, 64, 65, 67, 69, {n: 71, d: 2}], bpm: 92
  },
  {
    unit: 'Ses ve nota', title: 'Fa anahtarı',
    body: 'Pes sesleri okumak için çoğu zaman Fa anahtarını kullanırız. İki noktasının arasındaki dördüncü çizgi, orta Do’nun altındaki Fa’dır.',
    detail: 'Fa, Sol, La, Si, Do diye çık. Üstteki ilk ek çizgide sol anahtarından tanıdığın orta Do’yu bulursun.',
    task: 'Fa anahtarında en üst çizgiye hangi nota yazılır?',
    choices: ['La', 'Sol', 'Si'], answer: 0,
    why: 'Dördüncü çizgideki Fa’dan başlayıp üst aralıktaki Sol’u geçince beşinci çizgide La’ya gelirsin.',
    notes: [53, 55, 57, 59, {n: 60, d: 2}], bpm: 80
  },

  {
    unit: 'Ritim ve ölçü', title: 'Vuruş ve tempo',
    body: 'Müziğin düzenli nabzına vuruş, bu nabzın hızına tempo denir. BPM, bir dakikadaki vuruş sayısını gösterir.',
    detail: 'Her sese bir kez el çırp. Örnekte tempo 60 BPM olduğu için iki alkışın arasından bir saniye geçer.',
    task: 'Aynı dört sesi 120 BPM ile çalarsan vuruşlar kaç saniye arayla gelir?',
    choices: ['2 saniye', 'Yarım saniye', '1 saniye'], answer: 1,
    why: 'Bir dakikanın 60 saniyesini 120 eşit parçaya bölersen her vuruşa yarım saniye düşer.',
    notes: [60, 60, 60, 60], bpm: 60
  },
  {
    unit: 'Ritim ve ölçü', title: 'Nota süreleri',
    body: 'Ritim, ses ve sessizliklerin zaman içindeki düzenidir. Dörtlüğü bir vuruş sayarsan ikilik iki, sekizlik yarım vuruş sürer.',
    detail: 'Ayağınla tempo tutarken Do’yu iki vuruş uzat. Re’yi bir vuruş söyle ve son vuruşa Mi ile Fa’yı eşit paylaştır.',
    task: 'Bir ikilik notanın süresine kaç sekizlik sığar?',
    choices: ['Dört', 'İki', 'Sekiz'], answer: 0,
    why: 'İkilik iki dörtlük sürer. Her dörtlüğe iki sekizlik sığdığı için toplam dört sekizlik eder.',
    notes: [{n: 60, d: 2}, 62, {n: 64, d: 0.5}, {n: 65, d: 0.5}], bpm: 72
  },
  {
    unit: 'Ritim ve ölçü', title: 'Ölçü ve sus',
    body: 'Ölçü çizgileri zamanı gruplara ayırır. 4/4’te üstteki dört, her ölçüye kaç tane dörtlük süre sığdığını gösterir.',
    detail: 'Sus, belirli bir süre boyunca sessiz kalma işaretidir. Do, Re, sus, Sol çalarken üçüncü vuruşta yalnızca ayağınla tempo tut.',
    task: 'Örnekte Sol kaçıncı vuruşta başlar?',
    choices: ['Üçüncü', 'İkinci', 'Dördüncü'], answer: 2,
    why: 'Bir dörtlük sus, üçüncü vuruşun tamamını kaplar. Sol’u çalmak için dördüncü vuruşu beklersin.',
    notes: [60, 62, 0, 67], bpm: 76
  },
  {
    unit: 'Ritim ve ölçü', title: 'Üçlü ölçü ve nokta',
    body: '3/4’lük ölçüye üç dörtlük sığar. Notanın sağına konan nokta, kendi süresinin yarısını notaya ekler.',
    detail: 'İlk ölçüde üç dörtlük, ikincisinde bir ikilik ve bir dörtlük çal. Tek bir noktalı ikilik de üç vuruşu doldurur.',
    task: 'Dörtlük bir vuruşsa noktalı dörtlük ne kadar sürer?',
    choices: ['İki vuruş', 'Bir buçuk vuruş', 'Üç vuruş'], answer: 1,
    why: 'Bir vuruşluk dörtlüğe yarım vuruş eklenir. Noktalı dörtlük toplam üç sekizlik sürer.',
    notes: [60, 64, 67, {n: 72, d: 2}, 69], bpm: 96, meter: 3
  },
  {
    unit: 'Ritim ve ölçü', title: 'Senkop',
    body: 'Senkop, beklediğin güçlü vuruşun vurgusunu başka bir zamana kaydırır. Bir sesi vuruş arası başlatıp sonraki vuruşa taşıyabilirsin.',
    detail: '“Bir ve iki ve üç ve dört ve” diye say. İlk Sol’ü ilk “ve”de söyle, “iki”den geçir ve ikinci “ve”de Do’ya dön.',
    task: 'Örnekte ikinci vuruşun tam başında ne duyarsın?',
    choices: ['Yeni bir Sol', 'Bir sus', 'Süren Sol'], answer: 2,
    why: 'Sol ilk vuruşun yarısında başlar ve bir tam vuruş sürer. İkinci vuruş geldiğinde Sol hâlâ çalıyordur.',
    notes: [{n: 60, d: 0.5}, 67, {n: 60, d: 0.5}, {n: 60, d: 0.5}, 67, {n: 60, d: 0.5}], bpm: 68
  },

  {
    unit: 'Aralık ve dizi', title: 'Yarım ve tam ses',
    body: 'Piyanoda araya başka tuş girmeyen iki komşu tuşun uzaklığı yarım sestir. İki yarım ses bir tam ses eder.',
    detail: 'Mi’den Fa’ya doğrudan geçersin ama Fa ile Sol arasında bir siyah tuş var. Önce küçük, sonra büyük adımı dinle.',
    task: 'Beyaz tuşlarda aşağıdaki çiftlerden hangisinin arası yarım sestir?',
    choices: ['Si ile Do', 'Do ile Re', 'Sol ile La'], answer: 0,
    why: 'Si ile hemen üstündeki Do arasında siyah tuş yoktur. Diğer iki çiftin arasında birer siyah tuş bulunur.',
    notes: [64, 65, 0, 65, 67], bpm: 78
  },
  {
    unit: 'Aralık ve dizi', title: 'Diyez, bemol ve bekar',
    body: 'Diyez (♯) notayı yarım ses tizleştirir, bemol (♭) yarım ses pesleştirir. Bekar (♮) notayı doğal hâline döndürür.',
    detail: 'Do’dan yarım ses çıkınca Do♯, Re’den yarım ses inince Re♭ bulursun. Aynı tuşa denk gelen bu iki sesi portede Do♯ ile gösterdik.',
    task: 'Piyanoda Fa♯ ile aynı sesi hangi nota verir?',
    choices: ['Fa♭', 'Sol♭', 'Sol♯'], answer: 1,
    why: 'Fa’nın yarım ses üstü ve Sol’ün yarım ses altı, Fa ile Sol arasındaki tek siyah tuştur.',
    notes: [60, 61, 62, 61, 60], bpm: 76
  },
  {
    unit: 'Aralık ve dizi', title: 'Aralıkları saymak',
    body: 'İki perdenin uzaklığına aralık denir. Aralığın sayısını bulmak için ilk ve son nota adlarını da say.',
    detail: 'Do’dan Mi’ye giderken Do, Re, Mi diye üç ad saydığın için bu aralığa üçlü dersin. Şimdi Do ile Sol arasındaki adları say.',
    task: 'Do ile yukarıdaki en yakın Sol hangi aralığı oluşturur?',
    choices: ['Dörtlü', 'Altılı', 'Beşli'], answer: 2,
    why: 'Do, Re, Mi, Fa, Sol sırasındaki beş ad iki uçtaki notaları da kapsar.',
    notes: [60, 64, 0, 60, 67, [60, 67]], bpm: 84
  },
  {
    unit: 'Aralık ve dizi', title: 'Büyük ve küçük üçlü',
    body: 'Aralığın niteliğini bulmak için yarım sesleri de say. Büyük üçlü dört, küçük üçlü üç yarım ses genişliğindedir.',
    detail: 'Do–Mi ile Do–Mi♭ çiftlerini dinle. İkisinde de üç nota adı sayarsın ama Mi’yi yarım ses indirdiğinde aralık daralır.',
    task: 'Re’den Fa’ya üç yarım ses çıkarsan hangi aralığı duyarsın?',
    choices: ['Küçük üçlü', 'Büyük üçlü', 'Büyük ikili'], answer: 0,
    why: 'Re, Mi, Fa üç nota adıdır. Re–Mi arasındaki iki yarım sese Mi–Fa arasındaki bir yarım sesi ekleyince üç eder.',
    notes: [60, 64, [60, 64], 0, 60, 63, [60, 63]], bpm: 88
  },
  {
    unit: 'Aralık ve dizi', title: 'Majör dizi',
    body: 'Dizi, perdelerin belirli adımlarla sıralanışıdır. Majör dizinin çıkış kalıbı tam, tam, yarım, tam, tam, tam, yarımdır.',
    detail: 'Dizinin her basamağına derece deriz. Do majörü beyaz tuşlarda çalarken 3 ile 4 ve 7 ile 8 arasındaki yarım sesleri dinle.',
    task: 'Sol majörde son adımın yarım ses olması için Sol’den önce ne çalarsın?',
    choices: ['Fa', 'Fa♯', 'Mi'], answer: 1,
    why: 'Fa ile Sol arasında bir tam ses var. Fa’yı yarım ses yükseltince Sol’e kalan mesafe yarım ses olur.',
    notes: [60, 62, 64, 65, 67, 69, 71, 72], bpm: 108
  },

  {
    unit: 'Tonalite ve modlar', title: 'Merkez sesi bulmak',
    body: 'Bir ezginin çevresinde kurulduğu, dönüşte durulma hissi verebilen sese tonik denir. Tonal müzikte tonik birinci derecedir.',
    detail: 'Do, Mi, Sol, Si diye söyle ve üst Do’ya çıkarken Si’nin ona yönelmesini dinle. Toniğin yarım ses altındaki bu Si’ye yeden ses denir.',
    task: 'Sol majör dizisinde toniğe yarım ses alttan yaklaşan yeden hangisidir?',
    choices: ['La', 'Fa', 'Fa♯'], answer: 2,
    why: 'Tonik Sol’dür. Fa♯ bu merkezin yarım ses altında, La ise bir tam ses üzerindedir.',
    notes: [60, 64, 67, 71, {n: 72, d: 2}], bpm: 82
  },
  {
    unit: 'Tonalite ve modlar', title: 'Doğal minör',
    body: 'La doğal minör ile Do majör aynı yedi sesi paylaşır. Merkezleri farklı olan bu iki diziye birbirinin ilgili dizisi denir.',
    detail: 'Beyaz tuşlarda La’dan La’ya çıkarken üçüncü derece Do’ya üç yarım seste varırsın. Bu küçük üçlüyü Do majördeki Do–Mi ile karşılaştır.',
    task: 'La doğal minörde hangi iki derecenin arasında yarım ses vardır?',
    choices: ['2 ve 3', '1 ve 2', '7 ve 8'], answer: 0,
    why: 'La, Si, Do diye çıkınca ikinci derece Si, üçüncü derece Do olur. Si ile Do piyanoda komşu tuşlardır.',
    notes: [57, 59, 60, 62, 64, 65, 67, 69], bpm: 96
  },
  {
    unit: 'Tonalite ve modlar', title: 'Armonik minör',
    body: 'Doğal minörün yedinci derecesini yarım ses yükseltince armonik minör elde edersin. Böylece toniğin altında bir yeden oluşur.',
    detail: 'Önce Fa–Sol–La, sonra Fa–Sol♯–La duyacaksın. İkinci örnekte son adım küçülürken ondan önceki adımın ne kadar açıldığına dikkat et.',
    task: 'La armonik minörde Fa’dan Sol♯’e kaç yarım ses çıkarsın?',
    choices: ['İki', 'Üç', 'Bir'], answer: 1,
    why: 'Fa ile Sol arası iki yarım sestir. Sol♯ bir yarım ses daha yukarıdadır. Bu aralığa artık ikili denir.',
    notes: [65, 67, 69, 0, 65, 68, {n: 69, d: 2}], bpm: 84
  },
  {
    unit: 'Tonalite ve modlar', title: 'Doryen modu',
    body: 'Mod, bir merkez ses çevresindeki aralık düzenidir. Doryen modunda altıncı derece, aynı kökten doğal minöre göre yarım ses yukarıdadır.',
    detail: 'Re doğal minörde Si♭, Re Doryen’de Si duyarsın. İki inişi karşılaştırırken altıncı derecenin değişimine dikkat et.',
    task: 'La doğal minörü La Doryen’e çevirmek için hangi sesi değiştirirsin?',
    choices: ['Sol → Sol♯', 'Do → Do♯', 'Fa → Fa♯'], answer: 2,
    why: 'La, Si, Do, Re, Mi, Fa diye say. Altıncı derece Fa’yı yükseltince Fa♯ elde edersin.',
    notes: [70, 69, 65, 62, 71, 69, 65, 62], bpm: 92
  },
  {
    unit: 'Tonalite ve modlar', title: 'Pentatonik dizi',
    body: 'Pentatonik dizi bir oktav içinde beş farklı ses kullanır. Majör pentatonik için majör dizinin dördüncü ve yedinci derecelerini çıkar.',
    detail: 'Do, Re, Mi, Sol ve La ile kısa bir ezgi söyle. Mi’den Sol’e geçtiğinde Fa’yı, La’dan üst Do’ya çıktığında Si’yi atladığını duy.',
    task: 'Sol majör pentatonikte hangi iki ses dışarıda kalır?',
    choices: ['Do ve Fa♯', 'Si ve Fa♯', 'Do ve Mi'], answer: 0,
    why: 'Sol majör sırası Sol, La, Si, Do, Re, Mi, Fa♯ biçimindedir. Dördüncü ses Do, yedinci ses Fa♯ olur.',
    notes: [60, 62, 64, 67, 69, 72, 69, 67], bpm: 102
  },

  {
    unit: 'Akorlar', title: 'Üç sesli akor',
    body: 'Bir bütün gibi duyulan ses grubuna akor deriz. Dizinin birinci, üçüncü ve beşinci derecelerini birleştirerek üç sesli akor kur.',
    detail: 'Kök sesin Do olsun. Bir nota atlayıp Mi’ye, bir nota daha atlayıp Sol’e ulaş ve bu sesleri önce sırayla, sonra birlikte dinle.',
    task: 'Do majör dizisinde Re’den başlayıp birer nota atlarsan hangi akoru kurarsın?',
    choices: ['Re–Mi–Fa', 'Re–Fa–La', 'Re–Sol–Si'], answer: 1,
    why: 'Re’den sonra Mi’yi atlayınca Fa’ya, Fa’dan sonra Sol’ü atlayınca La’ya varırsın.',
    notes: [60, 64, 67, {n: [60, 64, 67], d: 2}], bpm: 78
  },
  {
    unit: 'Akorlar', title: 'Majörden minöre',
    body: 'Majör akorda kökün üstüne büyük üçlü, minör akorda küçük üçlü kur. İkisinde de kökün yedi yarım ses üzerine tam beşliyi ekle.',
    detail: 'Do–Mi–Sol çalarken Do ile Sol’ü yerlerinde tut, aralarındaki Mi’yi yarım ses indir. Do minöre geçişi tek bir sesle yaptın.',
    task: 'Fa–La–Do akorunu Fa minöre çevirmek için ne yaparsın?',
    choices: ['La’yı La♭ yaparım', 'Do’yu Do♭ yaparım', 'Fa’yı Fa♯ yaparım'], answer: 0,
    why: 'Fa–La dört yarım sestir. La’yı yarım ses indirince Fa–La♭ küçük üçlüsünü kurarsın.',
    notes: [{n: [60, 64, 67], d: 2}, {n: [60, 63, 67], d: 2}], bpm: 74
  },
  {
    unit: 'Akorlar', title: 'Arpej',
    body: 'Bir akorun seslerini art arda çalmaya arpej denir. Aynı akorla hem yükselen hem alçalan bir ezgi kurabilirsin.',
    detail: 'La minör akorunu dinledikten sonra La, Do, Mi, üst La diye çıkan sesleri takip et. İnişte yine aynı akorun seslerini kullan.',
    task: 'Hangi ezginin bütün sesleri Do majör akoruna aittir?',
    choices: ['Do–Mi–La–Sol', 'Mi–Re–Do–Sol', 'Sol–Mi–Do–Mi'], answer: 2,
    why: 'Do, Mi ve Sol istediğin sırada gelebilir. La veya Re eklediğinde üç sesli Do majör akorunun dışına çıkarsın.',
    notes: [[57, 60, 64], 57, 60, 64, 69, 64, 60, 57], bpm: 102
  },
  {
    unit: 'Akorlar', title: 'Akor çevrimleri',
    body: 'En pes ses, bas sesidir. Üç sesli akorun üçlüsünü basa alınca birinci, beşlisini basa alınca ikinci çevrimi duyarsın.',
    detail: 'Do–Mi–Sol, Mi–Sol–Do, Sol–Do–Mi sırasını dinle. Bas her seferinde değişse de akorun kökü üç durumda da Do kalır.',
    task: 'La minör akorunun birinci çevriminde basta hangi ses vardır?',
    choices: ['Mi', 'Do', 'La'], answer: 1,
    why: 'La–Do–Mi akorunun kökü La, üçlüsü Do ve beşlisi Mi’dir. Birinci çevrimde Do en altta yer alır.',
    notes: [{n: [60, 64, 67], d: 2}, {n: [64, 67, 72], d: 2}, {n: [67, 72, 76], d: 2}], bpm: 90
  },
  {
    unit: 'Akorlar', title: 'Yedili akor',
    body: 'Bir üç sesli akorun üstüne bir üçlü daha ekleyince yedili akor kurarsın. Yeni ses, kökten saydığında yedinci nota adıdır.',
    detail: 'Sol–Si–Re akoruna Sol’ün on yarım ses üstündeki Fa’yı ekle. Bu küçük yediliyi içeren Sol dominant yedili akoru G7 yazılır.',
    task: 'Do–Mi–Sol akoruna hangi sesi ekleyince C7 olur?',
    choices: ['Si', 'La', 'Si♭'], answer: 2,
    why: 'Do’dan Si’ye on bir yarım ses var. Si♭’e on yarım ses çıkarak C7 için gereken küçük yediliyi bulursun.',
    notes: [55, 59, 62, 65, {n: [55, 59, 62, 65], d: 2}], bpm: 86
  },

  {
    unit: 'Tonal armoni', title: 'Akorların görevleri',
    body: 'Armoni, akorların nasıl bağlandığını inceler. Majör akorları göstermek için kökün derecesini büyük Romen rakamlarıyla yazarız.',
    detail: 'Do majörde I (Do) tonik, IV (Fa) alt dominant, V (Sol) dominant adını alır. I’den IV’e ve V’e git, ardından I’e dönüşü dinle.',
    task: 'Sol majörde I–IV–V–I yürüyüşünün kökleri hangi sıradadır?',
    choices: ['Sol–Do–Re–Sol', 'Sol–Si–Do–Sol', 'Sol–Re–Do–Sol'], answer: 0,
    why: 'Sol majörün ilk beş derecesi Sol, La, Si, Do, Re’dir. IV için Do’yu, V için Re’yi seçersin.',
    notes: [[60, 64, 67], [65, 69, 72], [67, 71, 74], {n: [60, 64, 67], d: 2}], bpm: 78
  },
  {
    unit: 'Tonal armoni', title: 'Kadans ve çözülme',
    body: 'Bir müzik cümlesinin durak noktasını belirginleştiren harekete kadans denir. V7’den I’e geçiş, tonal müzikte yaygın bir bitiştir.',
    detail: 'Sol yediliden Do majöre geçerken iki iç sesi izle. Si bir adım yukarı Do’ya, Fa bir adım aşağı Mi’ye çözülüyor.',
    task: 'Re7’den Sol majöre giderken yeden Fa♯ hangi sese yönelir?',
    choices: ['Mi', 'Sol', 'Re'], answer: 1,
    why: 'Sol majörün yedeni Fa♯’dir. Yarım ses yukarı çıkarak tonik Sol’e ulaşır.',
    notes: [[59, 65], [60, 64], 0, {n: [55, 59, 65, 74], d: 2}, {n: [48, 60, 64, 67], d: 2}], bpm: 80
  },
  {
    unit: 'Tonal armoni', title: 'Aldatıcı kadans',
    body: 'Do majörde V’ten sonra beklenen I yerine vi gelirse aldatıcı kadans duyabilirsin. Küçük yazılan vi, altıncı derecenin minör akorudur.',
    detail: 'İlk kez Sol majörden Do majöre, sonra aynı Sol majörden La minöre git. İki varış akorunun ortak seslerini dinle.',
    task: 'Do majör ve La minör akorlarında hangi iki ses ortaktır?',
    choices: ['Mi ve Sol', 'Do ve La', 'Do ve Mi'], answer: 2,
    why: 'Do–Mi–Sol ile La–Do–Mi akorlarını yan yana yazınca Do ve Mi’nin her iki akorda da bulunduğunu görürsün.',
    notes: [[55, 59, 62], {n: [60, 64, 67], d: 2}, 0, [55, 59, 62], {n: [57, 60, 64], d: 2}], bpm: 76
  },
  {
    unit: 'Tonal armoni', title: 'Cazda ii–V–I',
    body: 'Cazda sık duyulan ii–V–I yürüyüşü, ikinci derecenin minör akorundan dominanta, oradan toniğe gider. Yedililer akorlara renk katar.',
    detail: 'Re minör yedili, Sol yedili ve Do majör yedili akorlarını dinle. Üstteki Do’nun Si’ye inip son akorda aynı perdede kaldığını izle.',
    task: 'Bu yürüyüşü Fa majöre taşırsan kök sesler neler olur?',
    choices: ['Sol–Do–Fa', 'Sol–Re–Fa', 'La–Do–Fa'], answer: 0,
    why: 'Fa majörde ikinci derece Sol, beşinci derece Do, birinci derece Fa’dır.',
    notes: [{n: [50, 65, 69, 72], d: 2}, {n: [55, 62, 65, 71], d: 2}, {n: [60, 64, 67, 71], d: 2}], bpm: 78
  },
  {
    unit: 'Tonal armoni', title: 'Yeni bir merkeze geçiş',
    body: 'Bir müzik parçasında yeni bir ton merkezine yerleşmeye modülasyon denir. Her dizi dışı ses kendi başına yeni bir ton kurmaz.',
    detail: 'Do majörden Sol majöre geçerken ortak La minör akorunu kullan. Re7 içindeki Fa♯, Sol’e yönelir ve Re7–Sol tekrarı yeni tonu pekiştirir.',
    task: 'La minör akorunun Do majör ve Sol majördeki dereceleri hangileridir?',
    choices: ['ii ve vi', 'vi ve ii', 'iii ve iv'], answer: 1,
    why: 'La, Do majörün altıncı, Sol majörün ikinci derecesidir. Ortak akor iki ton arasında geçiş sağlar.',
    notes: [[60, 64, 67], [57, 60, 64], [50, 60, 66, 69], [55, 59, 67, 71], [50, 60, 66, 69], {n: [55, 59, 62, 67], d: 2}], bpm: 76
  },

  {
    unit: 'Ezgi ve biçim', title: 'Motif ve tekrar',
    body: 'Ezgi, art arda gelen seslerin oluşturduğu müzik çizgisidir. Tekrar duyduğunda tanıyabileceğin kısa bir müzik fikrine motif denir.',
    detail: 'İki kısa sesin ardından uzun bir ses söyle. Do–Re–Mi fikrini bir daha duyduğunda, birlikte söylemeye çalış.',
    task: 'İki sekizlik ve bir dörtlükten oluşan motif iki kez çalınırsa kaç dörtlük eder?',
    choices: ['Üç', 'İki', 'Dört'], answer: 2,
    why: 'İki sekizlik bir dörtlük eder. Uzun sesi de ekleyince motif iki dörtlük, iki tekrar toplam dört dörtlük sürer.',
    notes: [{n: 60, d: 0.5}, {n: 62, d: 0.5}, 64, {n: 60, d: 0.5}, {n: 62, d: 0.5}, 64], bpm: 84
  },
  {
    unit: 'Ezgi ve biçim', title: 'Aktarma',
    body: 'Bir ezginin her sesini aynı aralıkla başka bir yüksekliğe taşımaya aktarma ya da transpozisyon denir. Ritim yerinde kalır.',
    detail: 'Do–Mi–Sol motifini bir tam ses yukarı taşırsan Re–Fa♯–La elde edersin. Mi’den Fa’ya geçmek yalnızca yarım ses kazandırır.',
    task: 'Aynı Do–Mi–Sol motifini bir tam beşli yukarı taşırsan ne olur?',
    choices: ['Sol–Si–Re', 'Sol–Si♭–Re', 'Fa–La–Do'], answer: 0,
    why: 'Her notayı yedi yarım ses yükselt. Do, Sol’e gider. Mi, Si’ye ve Sol de üst Re’ye taşınır.',
    notes: [60, 64, 67, 0, 62, 66, 69], bpm: 94
  },
  {
    unit: 'Ezgi ve biçim', title: 'Sekans',
    body: 'Kısa bir fikri başka derecelerden başlayarak peş peşe yinelemeye sekans denir. Dizi içinde kalırken aralıkların niteliği değişebilir.',
    detail: 'İlk üç sıçramada Do–Mi, Re–Fa ve Mi–Sol duyacaksın. Ortadaki üçlünün diğerlerinden daha dar olduğuna dikkat et.',
    task: 'Do majör dizisinde aynı sekansı bir basamak daha sürdürürsen hangi çift gelir?',
    choices: ['Fa–La♭', 'Fa–La', 'Sol–Si'], answer: 1,
    why: 'Mi’den sonraki başlangıç Fa’dır. Do majör içinde Fa’dan bir üçlü çıkarsan La’ya ulaşırsın.',
    notes: [60, 64, 62, 65, 64, 67, 65, 69], bpm: 98
  },
  {
    unit: 'Ezgi ve biçim', title: 'Ritmik büyütme',
    body: 'Bir motifin bütün sürelerini aynı oranda uzatmaya ritmik büyütme denir. Tempoyu değiştirmeden ezgiye daha çok yer açarsın.',
    detail: 'Do–Re–Mi önce iki sekizlik ve bir dörtlük, ardından iki dörtlük ve bir ikilik olarak gelir. İki seferde de aynı hızda el çırp.',
    task: 'Bu örnekte ikinci motifin süresi ilkine göre nasıl değişti?',
    choices: ['Üç katına çıktı', 'Aynı kaldı', 'İki katına çıktı'], answer: 2,
    why: 'İlk motif iki, ikinci motif dört vuruş sürer. Bütün notaların süresi ikiye katlandığı için oranları korunur.',
    notes: [{n: 60, d: 0.5}, {n: 62, d: 0.5}, 64, 60, 62, {n: 64, d: 2}], bpm: 82
  },
  {
    unit: 'Ezgi ve biçim', title: 'A–B–A biçimi',
    body: 'Biçim, bölümlerin sırasını ve ilişkisini anlatır. A–B–A biçiminde ilk fikirden uzaklaşır, karşıt bir bölümden sonra ona dönersin.',
    detail: 'İki vuruşluk Do–Mi–Sol çıkışını A say, B’de iki uzun sesle aşağı in. Kısa notalar geri geldiğinde A’nın sınırını duyabilirsin.',
    task: 'İlk fikri arka arkaya iki kez çalıp sonra B’ye geçersen sıra nasıl yazılır?',
    choices: ['A–A–B', 'A–B–A', 'A–B–B'], answer: 0,
    why: 'Aynı harf aynı fikri gösterir. İlk iki bölüm aynı, sonuncu farklı olduğundan biçim A–A–B olur.',
    notes: [{n: 60, d: 0.5}, {n: 64, d: 0.5}, 67, 65, 62, {n: 60, d: 0.5}, {n: 64, d: 0.5}, 67], bpm: 78
  },

  {
    unit: 'Kontrpuan', title: 'İki bağımsız çizgi',
    body: 'Kontrpuan, birden çok ezgiyi kendi çizgileri seçilebilecek biçimde bir araya getirir. Aynı anda tınlayan aralıkları da hesaba katar.',
    detail: 'Önce Do–Re–Mi diye yükselen alt çizgiyi söyle. Yeniden dinle ve üst Do’dan Si’ye, sonra Sol’e inen çizgiyi takip et.',
    task: 'Biri yükselirken diğeri alçalan iki ezginin hareketi nasıl adlandırılır?',
    choices: ['Paralel hareket', 'Karşıt hareket', 'Tek seslilik'], answer: 1,
    why: 'İki çizgi ters yönde ilerlediği için karşıt hareket duyulur. İlk oktav giderek daralır.',
    notes: [[60, 72], [62, 71], {n: [64, 67], d: 2}], bpm: 68
  },
  {
    unit: 'Kontrpuan', title: 'Eğik ve paralel hareket',
    body: 'Bir ses yerinde kalıp diğeri ilerlerse eğik hareket duyarsın. İki sesin aynı aralığı koruyarak aynı yöne gitmesi paralel harekettir.',
    detail: 'Önce basta Do tekrarlanırken üstte Mi’den Sol’e çık. Ardından Do–Mi çiftini Re–Fa♯ çiftine taşıyıp büyük üçlüyü koru.',
    task: 'Alt çizgi Re’yi tekrarlarken üst çizgi La’dan Fa’ya inerse ne duyarsın?',
    choices: ['Eğik hareket', 'Paralel hareket', 'Karşıt hareket'], answer: 0,
    why: 'Re aynı perdede kalır. Yalnızca üst çizgi hareket ettiği için bu örnekte eğik hareket duyarsın.',
    notes: [[60, 64], [60, 67], 0, [60, 64], [62, 66]], bpm: 70
  },
  {
    unit: 'Kontrpuan', title: 'Geçiş sesi',
    body: 'İki akor sesinin arasını aynı yönde küçük adımlarla dolduran sese geçiş sesi denir. Bu ses kısa süreli bir gerilim yaratabilir.',
    detail: 'Altta Do–Sol tekrarlanırken üstte Mi ile Sol arasına kısa bir Fa koy. Fa’nın Sol’e nasıl bağlandığını duy.',
    task: 'Do majör akoru üzerinde Do–Re–Mi çıkışındaki geçiş sesi hangisidir?',
    choices: ['Do', 'Mi', 'Re'], answer: 2,
    why: 'Do ve Mi akorun sesleri. Re, bu iki sesi aynı yönde birer adımla birbirine bağlar.',
    notes: [{n: [48, 55, 64], d: 0.5}, {n: [48, 55, 65], d: 0.5}, {n: [48, 55, 67], d: 2}], bpm: 66
  },
  {
    unit: 'Kontrpuan', title: 'Taklit ve kanon',
    body: 'Bir çizginin sunduğu ezgiyi başka bir çizginin yinelemesine taklit denir. Kanonda bu takip belirli bir kurala göre sürer.',
    detail: 'İlk çizgi Do–Re–Mi–Sol çalıyor. İki vuruş sonra aynı ezgiye bir oktav aşağıdan başlayan ikinci çizgiyi takip et.',
    task: 'İkinci çizginin ilk Do’su duyulduğunda ilk çizgi hangi notayı çalıyor?',
    choices: ['Re', 'Mi', 'Sol'], answer: 1,
    why: 'İlk çizgi iki vuruşta Do ve Re’yi tamamlar. Üçüncü vuruşta üstte Mi, altta Do birlikte duyulur.',
    notes: [72, 74, [60, 76], [62, 79], 64, 67], bpm: 84
  },
  {
    unit: 'Kontrpuan', title: 'Ezginin aynası',
    body: 'Bir motifin çıktığı aralıkları inip indiği aralıkları çıkarsan ezgiyi tersine çevirmiş olursun. Burada yarım ses uzaklıklarını koru.',
    detail: 'Do–Re–Mi–Re motifini Mi’den başlayarak ters çevir. İkinci yarıda iki kez tam ses inip ardından bir tam ses çıkan yanıtı dinle.',
    task: 'Sol’den bir büyük üçlü çıkan motif, ters çevrilince Sol’den nereye iner?',
    choices: ['Mi', 'Re', 'Mi♭'], answer: 2,
    why: 'Büyük üçlü dört yarım sestir. Sol’den aşağı Fa♯, Fa, Mi, Mi♭ diye dört adım inersin.',
    notes: [60, 62, 64, 62, 64, 62, 60, 62], bpm: 94
  },

  {
    unit: 'Orkestrasyon', title: 'Tını ve ses bölgesi',
    body: 'Tını, aynı perdeyi benzer şiddette çalan çalgıları ayırt etmene yardım eder. Orkestrasyon, müziğin seslerini çalgılara dağıtma işidir.',
    detail: 'Bu ezgiyi Sandbox’ta önce flüte, sonra kemana ver. Ses bölgesini sabit tutarak notaların başlangıcında ve uzarken duyduğun farkları dinle.',
    task: 'İki çalgının tınısını karşılaştırmak için hangi deneme daha uygun?',
    choices: ['Aynı ezgi ve oktav', 'İki ayrı tempo', 'İki ayrı ritim'], answer: 0,
    why: 'Ezgi, oktav, tempo ve ses düzeyini benzer tutunca çalgı değişikliğinin etkisini ayırt etmek kolaylaşır.',
    notes: [67, 69, 71, {n: 72, d: 2}, 67], bpm: 84
  },
  {
    unit: 'Orkestrasyon', title: 'Dinamik ve denge',
    body: 'Dinamik, müziğin ses şiddetini anlatır. p (piano) hafif çalmayı, f (forte) güçlü çalmayı, crescendo giderek güçlenmeyi belirtir.',
    detail: 'Bir çalgının çalacağı çizgiye parti denir. Üst ezgiyi kemana, alttaki iki sesi piyanoya ver ve eşliği kısınca ezgiyi yeniden dinle.',
    task: 'Eşlik, ezginin üstünü örtüyorsa perdeyi koruyarak ilk neyi deneyebilirsin?',
    choices: ['Ezgiye sus eklemek', 'Eşliği hafifletmek', 'Eşliği tizleştirmek'], answer: 1,
    why: 'Eşliğin şiddetini azaltmak, yazdığın notaları ve zamanlamayı koruyarak dengenin değişmesini sağlar.',
    notes: [[48, 55, 64], [48, 55, 67], [53, 60, 69], [55, 62, 71], {n: [48, 55, 72], d: 2}], bpm: 76
  },
  {
    unit: 'Orkestrasyon', title: 'Oktav katlaması',
    body: 'Aynı ezgiyi iki çalgıya bir oktav arayla verirsen oktav katlaması elde edersin. Çalgılar farklı bölgelerde birlikte hareket eder.',
    detail: 'Önce Do–Mi–Sol tek başına gelir, ikinci geçişte aynı çizgiye bir oktav alttan eşlik eklenir. Sandbox’ta üstü kemana, altı çelloya verebilirsin.',
    task: 'Kemanın Mi sesini çello bir oktav alttan katlarsa aradaki uzaklık kaç yarım ses?',
    choices: ['Yedi', 'Sekiz', 'On iki'], answer: 2,
    why: 'Piyanoda iki komşu Mi arasında on iki yarım ses vardır. Çello aynı nota adını daha pes bir bölgede çalar.',
    notes: [72, 76, 79, 0, [60, 72], [64, 76], {n: [67, 79], d: 2}], bpm: 88
  },
  {
    unit: 'Orkestrasyon', title: 'Yazılan ve duyulan ses',
    body: 'Bazı çalgılarda yazılan nota farklı bir perdeden duyulur. Si♭ klarnette yazılı Do, bir tam ses aşağıdaki Si♭ olarak duyulur.',
    detail: 'Örnekte önce yazılı Do–Re–Mi dizisini, ardından klarnetten çıkacak Si♭–Do–Re seslerini dinle. Sandbox’ta duyulacak perdeyi doğrudan seç.',
    task: 'Si♭ klarnet partisinde duyulan Sol için hangi notayı yazmak gerekir?',
    choices: ['La', 'Sol', 'Fa'], answer: 0,
    why: 'Kâğıtta La yazarsan klarnetten bir tam ses aşağıdaki Sol duyulur. Yazarken bir tam ses yukarı çıkarsın.',
    notes: [60, 62, 64, 0, 58, 60, 62], bpm: 90
  },
  {
    unit: 'Orkestrasyon', title: 'Akoru dağıtmak',
    body: 'Akor seslerini farklı oktavlara yerleştirerek dokuyu değiştirebilirsin. Pes bölgede seslerin arasını açmak ayrımı kolaylaştırabilir.',
    detail: 'Do majörü önce yakın, sonra açık konumda dinle. İkinci akorda çello Do’yu, viyola Sol’ü, keman Mi’yi çalabilir.',
    task: 'İlk akordaki Do–Mi–Sol sırası Do–Sol–Mi oldu. Hangi ses bir oktav yukarı gitti?',
    choices: ['Do', 'Mi', 'Sol'], answer: 1,
    why: 'Do ve Sol yerinde kaldı. Mi bir oktav çıkınca üst sese dönüştü. Bas hâlâ Do olduğu için akor kök konumda.',
    notes: [{n: [48, 52, 55], d: 2}, 0, {n: [48, 55, 64], d: 2}], bpm: 74
  },

  {
    unit: 'İleri beste teknikleri', title: 'Aksak ölçü',
    body: '7/8’lik bir ölçüyü iki, iki, üç sekizlikten oluşan gruplara ayırabilirsin. Uzun grubun yerini değiştirmek yürüyüşü değiştirir.',
    detail: 'Sandbox’ta iki 7/8 kalıbını tek bir 7/4 ölçüsüne sığdırdık. Pes Do’lar önce 2+2+3, sonra 3+2+2 gruplarının başlangıçlarını duyuruyor.',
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
    body: 'İzoritm tekniğinde bir süre kalıbı tekrarlanır. Kalıbı farklı uzunluktaki bir perde dizisiyle birleştirirsen eşleşmeler değişir.',
    detail: 'Perdeler Do–Re–Mi, süreler uzun–kısa diye döner. İlk Do uzun, ikinci Do kısa gelir ve son Do’da iki kalıbın başı yeniden buluşur.',
    task: 'İlk ses 1 ise iki kalıp ilk kez kaçıncı seste birlikte başa döner?',
    choices: ['7', '6', '4'], answer: 0,
    why: 'Üçlü perde dizisi iki kez, ikili süre kalıbı üç kez döner. Yedinci seste yeniden uzun bir Do duyarsın.',
    notes: [60, {n: 62, d: 0.5}, 64, {n: 60, d: 0.5}, 62, {n: 64, d: 0.5}, 60], bpm: 76
  },
  {
    unit: 'İleri beste teknikleri', title: 'Tam ton dizisi',
    body: 'Her adımda bir tam ses ilerlersen altı farklı perde sınıfından oluşan bir dizi kurarsın. Oktav aralıklı sesler aynı perde sınıfındadır.',
    detail: 'Do’dan Re, Mi, Fa♯, Sol♯ ve La♯ üzerinden üst Do’ya çık. Portede La♯ için piyanoda aynı tuşa denk gelen Si♭ adını kullandık.',
    task: 'Mi’den başlayıp üç tam ses yukarı çıkınca hangi tuşa gelirsin?',
    choices: ['La', 'La♯', 'Si'], answer: 1,
    why: 'Mi’den Fa♯’e, oradan Sol♯’e, sonra La♯’e çıkarsın. Üç tam ses altı yarım ses eder. Buna triton denir.',
    notes: [60, 62, 64, 66, 68, 70, {n: 72, d: 2}], bpm: 94
  },
  {
    unit: 'İleri beste teknikleri', title: 'Heksatonik döngü',
    body: 'Altı farklı perde sınıfı kullanan bu döngüde majör ve minör akorlar sırayla gelir. Her geçişte iki ses kalır, biri yarım ses kayar.',
    detail: 'Do majör, Mi minör, Mi majör, La♭ minör, La♭ majör ve Do minörden sonra başa dön. La♭ ve Do♭ burada eşdeğerleri Sol♯ ve Si ile gösterilir.',
    task: 'Mi minör akorundan Mi majöre geçerken hangi ses değişiyor?',
    choices: ['Mi → Fa', 'Si → Do', 'Sol → Sol♯'], answer: 2,
    why: 'Mi ve Si ortak seslerdir. Küçük üçlüyü büyük üçlüye çevirmek için Sol’ü yarım ses yukarı taşırsın.',
    notes: [[60, 64, 67], [59, 64, 67], [59, 64, 68], [59, 63, 68], [60, 63, 68], [60, 63, 67], [60, 64, 67]], bpm: 68
  },
  {
    unit: 'İleri beste teknikleri', title: 'Motiften topluluğa',
    body: 'İlk ölçüde keman tek başına çalsın, ikinci ölçüde viyola ve çello girsin. Aynı ezginin eşlikle nasıl değiştiğini dinle.',
    detail: 'Sandbox’ta üstte Mi–Sol–Re–Do’yu iki kez yaz. İkinci ölçüye viyolada Do–Mi–Si–Mi, çelloda Do–Do–Sol–Do ekle ve her partiyi ayrı da dinle.',
    task: 'Son iki vuruşta Sol–Si–Re’den Do–Mi–Do’ya geçerken hangi kapanış duyulur?',
    choices: ['V–I', 'IV–I', 'V–vi'], answer: 0,
    why: 'Sol majörden Do majöre dönüyorsun. Son akorda beşli yok, ama bas Do ve büyük üçlü Mi tonik işlevini duyuruyor.',
    notes: [76, 79, 74, 72, [48, 60, 76], [48, 64, 79], [55, 59, 74], [48, 64, 72]], bpm: 84
  }
];
