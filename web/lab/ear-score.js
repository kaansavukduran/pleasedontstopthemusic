// Each entry is one beat. A deliberate rest (0) and an unanswered beat
// (null) sound the same but must never earn the same feedback.
;(() => {
 'use strict'
 const lessons=[
  {
   id:'ear-iki',title:'İki tuşu ayırt et',kind:'melody',bpm:72,
   options:[60,62],answer:[60,62,62,60],
   why:'Düzenli aralıklarla el çırp. Her çırpış bir vuruş. Burada her vuruşta bir piyano sesi duyacaksın.',
   listen:'Do daha kalın, Re daha ince. Her sesi mırıldanıp ona uyan tuşu bul.',
   task:'Ortadaki iki sesten birini değiştir. Yeni sırayı çalmadan önce mırıldan.'
  },
  {
   id:'ear-yon',title:'Sesin yönünü izle',kind:'melody',bpm:72,
   options:[60,62,64],answer:[60,62,64,62],
   why:'Mırıldandığın seslerin sırası bir ezgi oluşturur. Ses inceldikçe piyano tuşlarında sağa gidersin.',
   listen:'Ses incelince elini kaldır, kalınlaşınca indir. Elin ne zaman yön değiştiriyor?',
   task:'Son sesi ilk sesle değiştir. Ezginin bittiğini hangi sürümde daha çok hissediyorsun?'
  },
  {
   id:'ear-tekrar',title:'Aynı sesi tanı',kind:'melody',bpm:76,
   options:[60,62,64,65],answer:[62,65,64,64],
   why:'Aynı tuşa iki kez basınca ikinci sesi başlangıcından tanırsın. Her yeni başlangıç için bir nota yaz.',
   listen:'Aynı yükseklikteki iki sesi ayırt etmek için tuşa yeniden basıldığı anı dinle.',
   task:'Tekrarlanan iki sesi sil. Yerine iki vuruş süren tek bir ses yaz ve farkı dinle.'
  },
  {
   id:'ear-atla',title:'Komşu mu, uzak mı?',kind:'melody',bpm:80,
   options:[60,62,64,65,67],answer:[60,64,67,64],
   why:'İki ses arasındaki uzaklığa aralık denir. Do’dan Mi’ye giderken aradaki beyaz Re tuşunu atlarsın.',
   listen:'Her yeni sese geçerken arada başka bir beyaz tuş olup olmadığını dinle.',
   task:'İlk üç sesi aynı anda çaldır. Sırayla duyduğun sesler şimdi nasıl bir akor oluşturuyor?'
  },
  {
   id:'ear-yakin',title:'Birbirine yakın sesler',kind:'melody',bpm:84,
   options:[60,62,64,65,67,69],answer:[67,69,65,64],
   why:'Mi ve Fa arasında siyah tuş yoktur. Bu iki ses birbirine Do ve Re’den daha yakındır.',
   listen:'Önce baştaki iki sesi, sonra sondaki iki sesi söyle. Hangi ikisi birbirine daha yakın?',
   task:'Bitişteki iki sesi yer değiştir. Son adımın yönü değişince ezgiyi nasıl duyuyorsun?'
  },
  {
   id:'ear-oktav',title:'Hangi Do?',kind:'melody',bpm:88,
   options:[60,62,64,65,67,69,71,72],answer:[72,71,67,60],
   why:'Do’dan başlayıp beyaz tuşlarla sağdaki ilk Do’ya kadar çık. Bu iki Do arasındaki uzaklığa oktav denir.',
   listen:'İlk ve son sesi art arda mırıldan. Hangisi daha kalın? Sonra ortadaki iki sesi bul.',
   task:'Bu ezgiyi flüte ver. Piyanoyla karşılaştırırken aynı kalan aralıkları mırıldan.'
  },
  {
   id:'ear-alkis',title:'Alkışa ara ver',kind:'rhythm',bpm:72,
   options:[1,0],answer:[1,1,0,1],
   why:'Bir, iki, üç, dört diye eşit aralıklarla say. Davulu duyduğun vuruşa Tek, sessiz vuruşa Sus yaz.',
   listen:'Ayağınla her sayıda yere dokun. Yalnız davulu duyunca el çırp.',
   task:'Sessiz vuruşa bir davul sesi ekle. Ara vererek ve ara vermeden el çırpmayı dene.'
  },
  {
   id:'ear-bekle',title:'Saymayı sürdür',kind:'rhythm',bpm:76,
   options:[1,0],answer:[1,0,0,1],
   why:'Seslerin ve sessizliklerin zaman içindeki düzenine ritim denir. Uzun bir arada da vuruşlar sürer.',
   listen:'Davul susunca içinden saymaya devam et. Yeniden duyduğunda kaça geldin?',
   task:'İlk ve son vuruşu koru. Araya tek bir zil sesi koyup el çırparak yerini bul.'
  },
  {
   id:'ear-yarim',title:'Bir vuruşa iki ses',kind:'rhythm',bpm:72,
   options:[1,2],answer:[1,2,1,1],
   why:'“Bir ve iki ve” diye say. Sayıda ve “ve”de birer kez el çırparsan bir vuruşa iki eşit ses sığar.',
   listen:'Sayıda tek ses duyarsan Tek, “ve”de de ses duyarsan İki seç.',
   task:'İki kısa sesi başka bir vuruşa taşı. Aynı hızda sayarken vurgunun yerini dinle.'
  },
  {
   id:'ear-cerceve',title:'İkişer vuruş dinle',kind:'rhythm',bpm:84,
   options:[1,2],answer:[2,1,1,2],
   why:'Dört vuruşu hatırlamak için ikişerli gruplara ayır. Her grubu bir kelime gibi söyle.',
   listen:'Tek ses için “ta”, iki kısa ses için “ta ta” de. İkinci grup ilkine benziyor mu?',
   task:'İlk iki vuruşu son iki vuruşa kopyala. Bu kez iki grubu da aynı hecelerle söyle.'
  },
  {
   id:'ear-kes',title:'Hareket ve durak',kind:'rhythm',bpm:88,
   options:[1,2,0],answer:[1,2,0,2],
   why:'Davul kısa kısa çalarken de susarken de bir vuruşun süresi aynı kalır.',
   listen:'Dört kez parmağınla masaya dokun. Her vuruşta kaç davul sesi duyuyorsun?',
   task:'Sessiz vuruşa kalın bir bas davulu ekle. Ellerinle eski ritmi, ayağınla yeni sesi çal.'
  },
  {
   id:'ear-giris',title:'Girişi yakala',kind:'rhythm',bpm:96,
   options:[1,2,0],answer:[0,2,2,1],
   why:'Ritim başlarken davul hemen girmeyebilir. İlk vuruşu sayarak beklemek de müziğin bir parçasıdır.',
   listen:'İlk vuruştan itibaren say. “Ve” dediğinde duyduğun kısa sesleri de hesaba kat.',
   task:'Ritmi iki kez tekrarla. Her dönüşte ilk davul sesinden önce ne kadar beklediğini dinle.'
  },
  {
   id:'ear-nefes',title:'Ezgiye nefes ver',kind:'mixed',bpm:72,
   options:[60,62,0],answer:[60,0,62,60],
   why:'Bir ezgiyi söylerken nefes almak için durabilirsin. Sessiz geçen vuruş için Sus seç.',
   listen:'Do ve Re’yi mırıldan. Sesin kesildiğinde de elinle vuruş tutmayı sürdür.',
   task:'Ezgiye bir blok flüt ekle. Piyano susarken flüte tek bir ses yazıp cevabını dinle.'
  },
  {
   id:'ear-son',title:'Bitişi say',kind:'mixed',bpm:76,
   options:[60,62,64,0],answer:[64,62,60,0],
   why:'Son sesi duyduktan sonra da saymayı sürdür. Böylece bir tekrarın ne zaman başlayacağını bilirsin.',
   listen:'Sesler inceliyor mu, kalınlaşıyor mu? Dördüncü vuruşu da dinle.',
   task:'Ezginin sonuna bir ölçü daha ekle. Kaldığın yerden başlayıp üç sesle bir cevap yaz.'
  },
  {
   id:'ear-donus',title:'Sesi aklında tut',kind:'mixed',bpm:80,
   options:[60,62,64,65,0],answer:[62,0,65,62],
   why:'Bir aradan sonraki sesi bulmak için önceki sesi içinden söyle. İki sesin yüksekliğini karşılaştır.',
   listen:'Durakladığın yerde son duyduğun sesi hatırla. Sonraki ses ona göre nasıl değişti?',
   task:'Sessiz vuruşa bir Mi yaz. Şimdi ilk sesten üçüncüye geçiş daha akıcı geliyor mu?'
  },
  {
   id:'ear-cevap',title:'Birine cevap ver',kind:'mixed',bpm:84,
   options:[60,62,64,65,67,0],answer:[0,67,64,60],
   why:'İki çalgı sırayla çalınca biri soruyor, diğeri cevap veriyormuş gibi duyulabilir.',
   listen:'İlk vuruştan başlayarak say. Piyanonun ne zaman söze girdiğini bul, sonra sesleri seç.',
   task:'Bir viyolaya ilk vuruşta bir ses ver. Piyanonun cevabını iki farklı viyola sesiyle dene.'
  },
  {
   id:'ear-baglanti',title:'Yakın sesleri bağla',kind:'mixed',bpm:88,
   options:[60,62,64,65,67,69,0],answer:[69,65,0,64],
   why:'Sus işareti iki komşu sesi birbirinden ayırabilir. Arayı içinden söyleyerek geç.',
   listen:'İlk iki sesi bul. Kısa aradan sonra ezgi aynı tuşa mı, komşu tuşa mı geliyor?',
   task:'Aradaki sessizliğe bir çello sesi yerleştir. Çelloyu susturup bitişi yeniden dinle.'
  },
  {
   id:'ear-isaret',title:'Kısa bir işaret yaz',kind:'mixed',bpm:96,
   options:[60,62,64,65,67,69,72,0],answer:[67,72,0,60],
   why:'Bir oyunda kısa bir ezgi bir kapının açıldığını haber verebilir. Bir an susmak son sese dikkat çeker.',
   listen:'Önce sessizliği bul. Sonra en ince ve en kalın sesi ayır. İki Do’yu karıştırdın mı?',
   task:'Son sesi değiştirerek kilitli kapı için ikinci bir işaret yaz. İkisini sırayla dinle.'
  }
 ]

 const tones={60:'Do',62:'Re',64:'Mi',65:'Fa',67:'Sol',69:'La',71:'Si',72:'İnce Do'}
 const beats={1:'Tek',2:'İki'}
 function label(lesson,value){
  if(value===0)return 'Sus'
  if(!Number.isInteger(value))return 'Boş'
  return (lesson.kind==='rhythm'?beats:tones)[value]??'Boş'
 }
 function make(lesson,sequence=lesson.answer){
  const rhythm=lesson.kind==='rhythm'
  const notes=[]
  for(let i=0;i<4;i++){
   const value=sequence[i]
   if(value==null||value===0)notes.push(0)
   else if(!lesson.options.includes(value))throw Error('Bu çalışmadaki seslerden birini seç.')
   else if(!rhythm)notes.push(value)
   else if(value===1)notes.push(38)
   else notes.push({n:38,d:.5},{n:38,d:.5})
  }
  return Score.fromLesson({title:lesson.title,bpm:lesson.bpm,notes},rhythm?'drums':'piano')
 }
 function hint(lesson,expected,actual){
  if(actual==null)return 'Bu vuruş henüz boş. Bir kez daha dinle.'
  if(actual===expected){
   if(actual===0)return 'Sessizliği doğru yere koydun.'
   if(lesson.kind==='rhythm')return actual===1?'Tek sesi yakaladın.':'İki kısa sesi yakaladın.'
   return 'Aynı sesi buldun.'
  }
  if(lesson.kind==='rhythm'){
   if(actual===0)return 'Örnekte daha çok ses var. İlk davul sesini sayarak başla.'
   if(actual<expected)return 'Örnekte daha çok ses var. Vuruşun ikinci yarısını da dinle.'
   return 'Örnekte daha az ses var. Her davul sesinde el çırp.'
  }
  if(actual===0||expected===0)return actual===0?
   'Örnekte bir ses var. Mırıldanıp tuşlarda ara.':
   'Fazladan bir ses var. Bu vuruşu sayarken sadece dinle.'
  return actual<expected?'Örnekteki ses daha ince. Sağdaki tuşları dene.':
   'Örnekteki ses daha kalın. Soldaki tuşları dene.'
 }
 function difference(lesson,sequence){
  return lesson.answer.map((expected,i)=>({
   ok:sequence[i]===expected,hint:hint(lesson,expected,sequence[i])
  }))
 }
 globalThis.EarScore={lessons,make,difference,label}
})()
