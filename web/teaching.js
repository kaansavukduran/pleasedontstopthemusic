'use strict';
// The first explanation follows the notes already on the staff, including after a reload.
globalThis.Teaching=(()=>{
 const intro={
  unit:'İlk adımlar',title:'Ezgi nedir?',notes:[67,64,62,60],bpm:80,
  body:'Bir şarkıyı sözsüz mırıldan. Art arda söylediğin sesler bir ezgi oluşturur. Örneği dinle, sonra bir tuşa dokun.',
  detail:'Sol, Mi, Re ve Do seslerini duyacaksın. Her ses geldiğinde bir tuş yanacak. Sıra sana gelince istediğin tuşu seçebilirsin.',
  task:'Bir şarkıyı “la la la” diye mırıldandığında neyi söylersin?',
  choices:['Şarkının ezgisini','Şarkının sözlerini','Şarkıcının adını'],answer:0,
  why:'Sözleri çıkarsan da şarkıyı seslerin sırasından ve ne kadar sürdüklerinden tanırsın. Mırıldandığın bu müzik cümlesine ezgi ya da melodi denir.'
 }
 function first(ns){
  const n=ns.length
  if(!n)return {...intro,hint:'İlk ses için bir tuşa dokun.',label:'Örnek',play:'Örneği dinle'}
  const p=ns[n-1],name=Notation.name(p),spoken=name.replace('♯',' diyez').replace('♭',' bemol')
  const change=p===ns[n-2]?'Aynı sesi yineledin.':p>ns[n-2]?'İkinci ses daha ince.':'İkinci ses daha kalın.'
  const direction=p===ns[n-2]?'Aynı sesle bitirdin.':p>ns[n-2]?'Son ses inceldi.':'Son ses kalınlaştı.'
  const stages=[null,
   ['Bu işaret bir nota', 'Duyduğun sesin adı '+spoken+'. Sesi yazmak için kullandığımız işarete nota denir. Hangi sesi ne kadar çalacağını gösterir. Bir tuş daha seç.',
    'Aynı tuşa bir kez daha basarsan işaret aynı yükseklikte görünür. Sağındaki bir tuşu seçersen daha ince bir ses duyarsın.', 'İkinci sesi seç.'],
   ['Beş çizgiye bak',change+' Notaları yazdığımız beş çizgiye porte denir. Ses inceldikçe nota yukarı çıkar. Üçüncü sesi seç.',
    'Notaları soldan sağa okuruz. Aynı çizgiye rastlayan iki notadan birinin yanında ek işaret varsa sesleri farklı olabilir.', 'Üçüncü sesi seç.'],
   ['Bir, iki, üç, dört','Düzenli aralıklarla el çırp. Her çırpış bir vuruş. Burada her ses bir vuruş sürüyor. Dördüncü ses için bir tuş seç.',
    'Tuşlara istediğin hızda dokun. Dinlerken uygulama seslerini eşit aralıklarla çalacak. Her sesle birlikte bir kez el çırp.', 'Son sesi seç.'],
   ['Kendi ezgini dinle','Dört sesi dinle ve “la la la la” diye mırıldan. Mırıldandığın bölüm senin ezgin. Son sesi değiştirmek için başka bir tuş seç.',
    'Bir tuşa daha basınca yalnız son ses değişir. Yeniden dinle. Başlangıç aynı kaldığı hâlde bitiş nasıl değişti? Sandbox’ta başka çalgılar ekleyebilirsin.',direction]
  ]
  const [title,body,detail,hint]=stages[n]
  return {title,body,detail,hint:n+' / 4 · '+hint,label:n===1?'İlk sesin':n<4?'Seçtiğin sesler':'Senin ezgin',play:n===4?'Ezgimi dinle':n===1?'Sesi dinle':'Sesleri dinle'}
 }
 const ex=(name,notes,bpm=90,instrument='piano')=>({name,notes,bpm,instrument})
 const long=(n,d=2)=>({n,d})
 const short=n=>long(n,.5)
 function piece(e){
   const length=e.notes.reduce((t,n)=>t+(n.d??1),0)
   const meter=Math.min(7,Math.max(2,Math.ceil(length)))
   const p=Score.fromLesson({title:e.name,notes:e.notes,bpm:e.bpm,meter},e.instrument)
   if(e.volumes)p.tracks[0].notes.forEach((note,i)=>note.velocity=e.volumes[i])
   return p
 }
 const contrast=[ex('Sırayla',[60,64,67]),ex('Birlikte',[long([60,64,67],3)])]
 const C=[60,64,67],G=[55,59,62],F=[53,57,60],Am=[57,60,64],G7=[55,59,62,65]
 // Explicitly named comparisons keep listening tasks tied to what the student hears.
 const pairs={}
 function pair(title,tip,a,b){pairs[title]={tip,a,b}}
 pair('Ezgi nedir?','İlk örnekte bir ses duyacaksın. İkincisi de aynı sesle başlıyor. Dört sesi sırayla “la la la la” diye mırıldan. Bu kısa dizi bir ezgi.',ex('Tek ses',[long(67)],intro.bpm),ex('Bir ezgi',intro.notes,intro.bpm))
 pair('İnce ve kalın sesler','İki sesin adı da Do. İlkini dinlerken elini aşağıda tut, ikincide yukarı kaldır. Daha ince söylemeyi denediğinde sesini zorlamadan hafifçe mırıldan.',ex('Kalın Do',[long(60)]),ex('İnce Do',[long(72)]))
 pair('Yedi nota adı ve oktav','İlk Do’yu bir say, beyaz tuşları izleyerek sekize kadar say. İkinci örnekte yalnızca ilk ve son Do var. Bu iki sesin arasına bir oktav deriz.',ex('Sekiz tuş',[60,62,64,65,67,69,71,72].map(short),48),ex('İki Do',[60,72],80))
 pair('Porteyi okumak','İlkinde Mi, Fa, Sol diye çık, ikincide Sol, Fa, Mi diye geri in. Mırıldanırken elini de seslerle birlikte yukarı ve aşağı hareket ettir.',ex('Mi Fa Sol',[64,65,67]),ex('Sol Fa Mi',[67,65,64]))
 pair('Sol anahtarı','Sol anahtarında alttan ikinci çizgi Sol notasını gösterir. İki örnekte de Sol’ü bul. Önce altındaki boşluktan Fa gelir, sonra Sol’den üstteki La’ya çıkarsın.',ex('Fa ve Sol',[65,67]),ex('Sol ve La',[67,69]))
 pair('Fa anahtarı','Fa anahtarında iki noktanın arasındaki çizgide Fa bulunur. Önce bu tek sesi dinle. Ardından Fa, Sol, La, Si, Do diye yukarı çıkarken sesleri say.',ex('Çizgideki Fa',[53]),ex('Fa’dan Do’ya',[53,55,57,59,60]))
 pair('Vuruş ve tempo','İkisinde de aynı tuşa dört kez basılıyor. Her Do’da parmağınla masaya vur. İlk örnekte saniyede bir, ikincide iki kez vurduğunu fark edeceksin.',ex('Yavaş',[60,60,60,60],60),ex('Hızlı',[60,60,60,60],120))
 pair('Nota süreleri','İki örnekte de aynı hızda dörde kadar say. İlkinde her sayıda yeni bir Do başlıyor. İkincide Do yalnızca bir ve üçte başlıyor, iki vuruş sürüyor.',ex('Dört kısa',[60,60,60,60]),ex('İki uzun',[long(60),long(60)]))
 pair('Ölçü ve sus','Do, Re, Mi, Sol derken dört kez el çırp. İkinci örnekte Mi’nin yerinde bir vuruşluk sessizlik var. Üçüncü alkışı da duyur, dördüncüde Sol’e katıl.',ex('Kesintisiz',[60,62,64,67]),ex('Arada sus',[60,62,0,67]))
 pair('Üçlü ölçü ve nokta','İki örnekte de “bir, iki, üç” diye say. Önce üç ayrı Do, sonra üç vuruş süren tek Do var. İkilik notanın yanındaki nokta, süreyi ikiden üç vuruşa çıkarır.',ex('Üç vuruş',[60,60,60]),ex('Tek uzun Do',[long(60,3)]))
 pair('Senkop','İki örnekte de dört kez el çırp. İlkinde Sol ikinci ve dördüncü alkışla başlıyor. İkincide aynı Sol sesleri yarım vuruş erken başlıyor ve alkış sırasında sürüyor.',ex('Vuruşta',[60,short(67),short(60),60,short(67),short(60)],72),ex('Arada',[short(60),67,short(60),short(60),67,short(60)],72))
 pair('Yarım ve tam ses','Mi’den Fa’ya giderken arada başka tuş yok. Fa’dan Sol’e giderken bir siyah tuşu atlıyorsun. İkinci örnekte iki ses arasındaki uzaklığın artışını dinle.',ex('Yarım ses',[64,65]),ex('Tam ses',[65,67]))
 pair('Diyez, bemol ve bekar','Do’dan sağa gidince Do diyez, Re’den sola gidince Re bemol bulursun. Piyanoda aynı siyah tuşa varıyorsun. İki örneğin son sesini karşılaştır.',ex('Do → Do♯',[60,61]),ex('Re → Re♭',[62,61]))
 pair('Aralıkları saymak','İlkinde Do’dan Mi’ye çıkarken Do, Re, Mi diye üç ad say. İkincide Do’dan Sol’e beş ad say. Hangi sıçrama daha geniş geliyor?',ex('Üçlü',[60,64]),ex('Beşli',[60,67]))
 pair('Büyük ve küçük üçlü','Önce Do ile Mi’yi, sonra Do ile Mi bemolü dinle. Alt ses değişmiyor. Üst sesin bir tuş sola kaydığını iki notayı birlikte duyarken de ayırt etmeye çalış.',ex('Büyük',[60,64,[60,64]]),ex('Küçük',[60,63,[60,63]]))
 pair('Majör dizi','İlk beş sesi adlarıyla söyle. İkinci örnekte yalnızca üçüncü ses değişiyor. Mi yerine Mi bemol geldiğinde Re ile arasındaki uzaklık nasıl değişiyor?',ex('Do majör',[60,62,64,65,67]),ex('Mi bemol',[60,62,63,65,67]))
 pair('Merkez sesi bulmak','İlk örnek Si’de durunca devamında duyacağını düşündüğün sesi mırıldan. İkinci örneğin son sesini tahmininle karşılaştır. Hangi bitiş sana daha durgun geldi?',ex('Si’de dur',[60,64,67,71]),ex('Do’ya dön',[60,64,67,71,72]))
 pair('Doğal minör','Önce Do’dan, sonra La’dan başlayıp sekiz beyaz tuş çal. İki örnekte de Si’den Do’ya yarım ses çıkıyorsun. Bu küçük adım ilkinde sonda, ikincide başa yakın.',ex('Do’dan',[60,62,64,65,67,69,71,72].map(short),48),ex('La’dan',[57,59,60,62,64,65,67,69].map(short),48))
 pair('Armonik minör','İki örnekte de Fa’dan başlayıp La’da dur. Ortadaki Sol yarım ses yükselince Fa’dan uzaklaşıyor, La’ya yaklaşıyor. Son adımı mırıldanarak karşılaştır.',ex('Doğal',[65,67,69]),ex('Armonik',[65,68,69]))
 pair('Doryen modu','İlkinde Si bemolden, ikincide Si’den başla. İkisi de La, Fa, Re diye devam ediyor. İlk sesten La’ya geçiş hangi örnekte daha geniş?',ex('Re minör',[70,69,65,62]),ex('Re Doryen',[71,69,65,62]))
 pair('Pentatonik dizi','İlk örnekte Do, Re, Mi, Fa, Sol, La, Si, Do diye say. İkincide Fa ve Si yok. İki uçtaki Do’ları tek ad sayarsan geriye beş farklı nota adı kalır.',ex('Yedi ad',[60,62,64,65,67,69,71,72].map(short),48),ex('Beş ad',[60,62,64,67,69,72].map(short),48))
 pair('Üç sesli akor','Do, Mi ve Sol önce tek tek duyuluyor. İkinci örnekte üçü aynı anda başlayınca bir akor oluşuyor. Akoru dinlerken içinden tek bir ses seçip mırıldan.',...contrast)
 pair('Majörden minöre','İki akorun en kalın sesi Do, en ince sesi Sol. Ortadaki Mi’yi yarım ses indirince Mi bemol olur. Yalnız bu değişikliği dinle.',ex('Majör',[long(C)]),ex('Minör',[long([60,63,67])]))
 pair('Arpej','İlk örnekte La, Do ve Mi sesleri birlikte başlar. İkincide aynı sesler birer birer gelir. Akorun seslerini böyle sırayla çalmaya arpej denir.',ex('Akor',[long(Am,3)]),ex('Arpej',Am))
 pair('Akor çevrimleri','Önce en pes sesi mırıldan. Do’yu bir oktav yukarı taşıdığımızda en altta Mi kalıyor. Bu ilk çevrimde akorun kökü hâlâ Do.',ex('Altta Do',[long(C)]),ex('Altta Mi',[long([64,67,72])]))
 pair('Yedili akor','İlk akorda Sol, Si ve Re var. İkinci akorda en üste Fa ekleniyor. Önce bu yeni sesi mırıldan, sonra ilk akoru yeniden dinle.',ex('Üç ses',[long(G)]),ex('Dört ses',[long(G7)]))
 pair('Akorların görevleri','Do, Fa ve Sol majör akorlarını dinle. İkinci örnekte aynı sıranın sonuna Do majör ekleniyor. Bir parçayı bitirmek için hangisini seçerdin?',ex('Sol’de dur',[C,F,G]),ex('Do’ya dön',[C,F,G,C]))
 pair('Kadans ve çözülme','Si ve Fa ile başla. İkinci örnekte Si yarım ses yukarı, Fa yarım ses aşağı gidiyor. Seslerin birbirine yaklaşmasını dinle.',ex('Gerilim',[long([59,65])]),ex('Çözülme',[long([59,65]),long([60,64])]))
 pair('Aldatıcı kadans','İlk örnek Sol majörden Do majöre gidiyor. İkincisi aynı yerden başlıyor ama La minörde duruyor. Hangisinden sonra bir akor daha duymak istersin?',ex('Do’ya',[G,long(C)]),ex('La minöre',[G,long(Am)]))
 pair('Cazda ii–V–I','İki örnek de Re minör yedili ve Sol yedili ile başlar. İkincide Do majör yedili eklenir. Son iki akorda aynı kalan en tiz sesi takip et.',ex('İki akor',[[50,65,69,72],[55,62,65,71]]),ex('Üç akor',[[50,65,69,72],[55,62,65,71],[60,64,67,71]]))
 pair('Yeni bir merkeze geçiş','İki örnek de Do majör ve La minör ile başlıyor. İkincide Re yedilinin içindeki Fa diyez, yeni merkez olan Sol’e yükseliyor. Son akorları karşılaştır.',ex('Do’ya dön',[C,Am,G7,C]),ex('Sol’e git',[C,Am,[50,60,66,69],[55,59,62,67]]))
 pair('Motif ve tekrar','İki kısa, bir uzun ses duyacaksın. Do, Re, Mi diye mırıldan. İkinci örnekte motif yeniden başladığı anda el çırp.',ex('Bir kez',[short(60),short(62),64]),ex('İki kez',[short(60),short(62),64,short(60),short(62),64]))
 pair('Aktarma','İlk örnekte Do, Mi ve Sol duyarsın. İkincide her sesi bir tam ses yukarı taşıdık. Re, Fa diyez, La diye söylerken aynı ritmi koru.',ex('Do’dan',[60,64,67]),ex('Re’den',[62,66,69]))
 pair('Sekans','Do’dan Mi’ye çıkarken aradaki beyaz tuşu atla. Re’den, Mi’den ve Fa’dan başlayıp aynı hareketi tekrarla. Hangi iki çiftin sesleri daha yakın?',ex('İlk çift',[60,64],96),ex('Dört çift',[60,64,62,65,64,67,65,69].map(short),48))
 pair('Ritmik büyütme','İki örnekte de aynı hızda el çırp. İlkinde Do, Re ve Mi iki vuruşa sığıyor. İkincide her ses iki kat uzun sürdüğünden toplam dört vuruş sayıyorsun.',ex('Kısa',[short(60),short(62),64]),ex('İki kat',[60,62,long(64)]))
 pair('A–B–A biçimi','Do, Mi, Sol diye çıkan ilk fikri mırıldan. Uzun örneğin ortasında Fa ve Re’yi dinle. İlk fikir geri geldiğinde ona katıl.',ex('A',[short(60),short(64),67]),ex('A–B–A',[short(60),short(64),67,65,62,short(60),short(64),67]))
 pair('İki bağımsız çizgi','Önce alttaki Do, Re, Mi çıkışını mırıldan. İkinci örnekte de bu ezgiyi sürdür. Sen yukarı çıkarken üstteki ezginin aşağı indiğini duymaya çalış.',ex('Alt ses',[60,62,64]),ex('İki ses',[[60,72],[62,71],[64,67]]))
 pair('Eğik ve paralel hareket','İlkinde Do sabitken Mi’den Sol’e çıkıyorsun. İkincide iki ses birlikte birer tam ses yükseliyor. En kalın sesi izlersen aradaki farkı duyabilirsin.',ex('Eğik',[[60,64],[60,67]]),ex('Paralel',[[60,64],[62,66]]))
 pair('Geçiş sesi','İlkinde Mi’den doğrudan Sol’e çıkıyorsun. İkincide Mi’yi kısa tutup araya Fa’yı ekliyorsun. İki örnekte de Sol aynı anda, ikinci vuruşta başlıyor.',ex('Atlayarak',[64,67]),ex('Fa ile',[short(64),short(65),67]))
 pair('Taklit ve kanon','Önce Do, Re, Mi, Sol diye mırıldan. İkinci örnekte sen Mi’ye vardığında bir oktav alttan yeni bir Do başlayacak. Bu kez ikinci ezgiyi sonuna kadar izle.',ex('Tek çizgi',[72,74,76,79]),ex('Taklit',[72,74,[60,76],[62,79],64,67]))
 pair('Ezginin aynası','İki örnek de Do ile başlar. İlkinde iki kez birer tam ses çıkarsın. İkincide aynı adımları aşağı atıp önce Si bemole, sonra La bemole inersin.',ex('Yukarı',[60,62,64]),ex('Aşağı',[60,58,56]))
 pair('Tını ve ses bölgesi','İki çalgı da Sol, La, Si, Do çalıyor. Özellikle sondaki uzun Do’ya kulak ver. Flütte ve kemanda sesin başlangıcı ve devamı nasıl farklı geliyor?',ex('Flüt',[67,69,71,long(72)],80,'flute'),ex('Keman',[67,69,71,long(72)],80,'violin'))
 pair('Dinamik ve denge','Dört kez aynı Do duyuluyor. İlk örnekte seslerin hepsi aynı güçte. İkincide her Do bir öncekinden daha güçlü. Sesin giderek güçlenmesine crescendo denir.',ex('Eşit',[60,60,60,60]),{...ex('Güçlenerek',[60,60,60,60]),volumes:[.2,.45,.7,1]})
 pair('Oktav katlaması','Önce Do, Mi, Sol diye mırıldan. İkinci örnekte aynı ezgiyi bir oktav aşağıdan gelen sesler de çalıyor. Üst seslerin değişmediğine dikkat et.',ex('Tek',[72,76,79]),ex('Çift',[[60,72],[64,76],[67,79]]))
 pair('Yazılan ve duyulan ses','İki çalgıcıya da Do, Re, Mi yazdık. Piyanoda yazılanı duyarsın. Si bemol klarnette her ses bir tam ses daha pes çıkar. Si bemol, Do ve Re’yi dinle.',ex('Piyano',[60,62,64]),ex('Klarnet',[58,60,62],90,'clarinet'))
 pair('Akoru dağıtmak','Do, Mi ve Sol birlikte başlıyor. İkinci akorda Mi bir oktav yukarı çıkıyor. En pes ses Do olarak kalıyor. En üstteki ses nasıl değişti?',ex('Yakın',[long([48,52,55])]),ex('Açık',[long([48,55,64])]))
 pair('Aksak ölçü','İki örnekte de yedi eşit adım say ve her kalın Do’da el çırp. Üç adım süren uzun grup ilkinde sonda, ikincide başta.',ex('2 + 2 + 3',[60,67,60,67,60,67,67].map(short)),ex('3 + 2 + 2',[60,67,67,60,67,60,67].map(short)))
 pair('İzoritmin mantığı','İlk örnekte Do’yu bir uzun bir kısa söyle. İkincide aynı ritimle Do, Re, Mi tekrarlanıyor. Başlangıçtaki uzun Do’yu yeniden duyduğunda kaç ses saydın?',ex('Ritim',[60,short(60),60,short(60),60,short(60),60]),ex('Üç ses',[60,short(62),64,short(60),62,short(64),60]))
 pair('Tam ton dizisi','İki örnek de Do, Re, Mi diye başlıyor. İlkinde Mi’nin yanındaki Fa’ya, ikincide Fa diyez tuşuna geçiyorsun. Hangisinde bütün adımlar eşit?',ex('Do majör',[60,62,64,65,67]),ex('Tam ton',[60,62,64,66,68]))
 pair('Heksatonik döngü','İlk geçişte Do, Si’ye inerken Mi ve Sol aynı kalır. Sonraki geçişte Sol, Sol diyeze çıkarken Si ve Mi değişmez. Hareket eden tek sesi takip et.',ex('İlk geçiş',[C,[59,64,67]],72),ex('İkinci geçiş',[[59,64,67],[59,64,68]],72))
 pair('Motiften topluluğa','Önce Mi, Sol, Re, Do ezgisini tek başına öğren. İkinci örnekte iki ayrı ses bu ezgiye alttan eşlik ediyor. Üstteki dört notayı yeniden mırıldan.',ex('Ezgi',[76,79,74,72]),ex('Eşlikle',[[48,60,76],[48,64,79],[55,59,74],[48,64,72]]))
 const compare=lesson=>pairs[lesson.title]
 const guides={
  studio:[
   ['Sandbox nedir?','Burada kendi müziğini yazarsın. Akor düğmesi kapalıyken boş bir yerde Do, Mi, Sol tuşlarına sırayla dokun. Çal düğmesine basıp üç sesi mırıldan.'],
   ['Vuruş ve ölçü','Eşit aralıklarla “bir, iki, üç, dört” diye say. Her sayı bir vuruş. 4/4’te dört vuruş bir ölçü eder. Bir vuruşa gitmek için çizgilerin altındaki sayıyı seç.'],
   ['Süre ve sus','Bir sesin iki sayım boyunca sürmesi için tuşa basmadan önce “2 vuruş” seç. Sus düğmesi o anda başlayan notaları seçili çalgıdan siler.'],
   ['Bir akor yaz','Do, Mi ve Sol birlikte duyulduğunda Do majör akoru oluşur. Piyanoda boş bir vuruş seç. Akor düğmesini aç. Üç tuşa tek tek dokun. Hepsi aynı vuruşa yazılır.'],
   ['Akoru dinle','Her dokunuşta eklediğin sesi duyarsın. Üçünü birlikte duymak için “Akoru dinle” düğmesine bas. Mi’ye tekrar dokunursan akordan Mi’yi silersin. Farkı dinle.'],
   ['Sonraki vuruş','Tek sesle devam etmek için önce yeni vuruşa geç, sonra Akor düğmesini kapat. Aynı yerde kalırsan yazacağın tek nota akorun yerini alır.'],
   ['İkinci çalgı','Bir müzisyenin çalacağı notalara parti denir. Çalgı ekle menüsünde Yaylılar’ı aç. Keman’ı seçip Ekle’ye bas. İlk vuruşa bir Sol yaz ve ikisini birlikte dinle.'],
   ['Sesleri ayır','Kemanı seç ve Solo’yu aç. Yalnız kemanı dinledikten sonra Solo’yu kapat. Sustur’u açıp bu kez keman olmadan dinle. Seviye ile sesin gücünü ayarla.'],
   ['Hız ve oktav','BPM, dakikadaki vuruş sayısıdır. 60 BPM’de her saniye bir vuruş sayarsın. Klavyede Do4 yerine Do5 seçersen sesler bir oktav incelir.'],
   ['Bir sıra programla','Piyanoda Programla’yı aç. Ana ses Do, dizi Majör olsun. Ezgi’yi seç. Sıra adımında “1 · 2 · 3 · 1” seçip dinle. Bu rakamlar Do, Re, Mi, Do seslerini gösterir.'],
   ['Ne zaman çalsın?','Ritim adımında “Kaç vuruşta bir?” için 1, ses süresi için 0,5 seç. Seslerin arasında yarım vuruş boşluk kalır. Kontrol adımında dinleyip “Besteye yaz”a bas.'],
   ['Bas ve ritim','Stüdyo → Kalıplar → Davul ve kontrbas → Dinle ile başla. Davulun tekrar eden vuruşları ritmi belirginleştirir. Kontrbasın çaldığı kalın notalara bas denir.'],
   ['Zaman çizelgesi','Stüdyo’da her satıra kanal denir. Soldan sağa ilerledikçe zaman geçer. Nota ekle ile bir sesin kaçıncı saniyede başlayacağını ve ne kadar süreceğini yaz.'],
   ['Orkestra kur','Sandbox → Gelişmiş → 3B Sahne yolunu izle. Bir çalgıya dokun. Ezgi’yi seçip sesleri sırayla ekle. İleri ile çalma şeklini ve zamanını ayarla. Son kontrolde Birlikte dinle’ye dokun.'],
   ['Yerini değiştir','Çalgıyı sahnede sağa sürükle. Çal’a bas. Kulaklıkla sesin de sağa kaydığını duyabilirsin. Notayı değiştirmek için Geri’ye dokun.'],
   ['Birlikte çal','Tek flütçü genellikle bir anda bir ses çalar. Bir akor yaz. Düzenle → 3B Sahne → Diğer → Akoru dağıt ile her sesi ayrı bir müzisyene ver.'],
   ['Sesi ölç','Diğer → Ses hesabı ile iki notayı karşılaştır. Saniyedeki titreşim sayısı iki katına çıkınca aynı adlı notanın bir oktav incesini duyarsın.'],
   ['Çalgıyı incele','Sahnede bir çalgı seç. Parçalar’ı açıp Ayır’a bas. Bir parçaya dokunarak onu incele. Sahne’ye dön ve Dene ile kısa bir dinleme alıştırması yap.'],
   ['Kaydet ve paylaş','Geri ile notalara dön. Düzenleyebileceğin bir kopya için Proje menüsünden “Projeyi indir”i seç. İndir menüsünden ses için MP3, nota sayfası için Yazdır / PDF seç.']
  ],
  instrument:[
   ['Çalgı nedir?','Müzik yapmak için ses çıkardığımız araca çalgı ya da enstrüman denir. Çalgı seç menüsünde Yaylılar’ı aç. Keman’ı seç. Dinle’ye, ardından İncele’ye dokun.'],
   ['Nasıl çalınır?','Teknik, gerçek çalgıda sesi nasıl çıkaracağını anlatır. Parçalar çalgıyı oluşturan bölümleri, Görev ise toplulukta ne çaldığını gösterir.'],
   ['Hangi sesleri çalar?','Ses aralığı bir çalgının çıkarabildiği en kalın ve en ince seslerin arasını gösterir. Tuşların ilkini Do4 yerine Do3 seçersen daha kalın sesler çalarsın.'],
   ['Çalgında dene','Dene’ye dokun. Dört vuruşu dinle. İkinci adımda Yavaş dinle’yi seç. Gerçek çalgında hareketleri dene ya da masaya her sesle birlikte bir kez vur.'],
   ['Sesleri karşılaştır','Kemanı seçtiysen Karşılaştır adımında kemanı ve piyanoyu sırayla dinle. Aynı notaları çalsalar bile onları ayırt etmeni sağlayan ses rengine tını denir.'],
   ['Kulağını sına','Önce dinle, sonra yanıtını seç. Kararsız kaldıysan tekrar dinle. Son adımda “Sandbox’ta aç” düğmesiyle ilk dört vuruşu yeni bir beste olarak düzenleyebilirsin.'],
   ['Birlikte çal','Bestene bir çalgı katmak için Enstrümanlar’da “Çalgı ekle” düğmesine bas. Bu çalgının çalacağı notalara parti denir. Sandbox’ta yeni partiye notalar yaz.']
  ]
 }
 return {intro,first,compare,piece,contrast,guides}
})()
