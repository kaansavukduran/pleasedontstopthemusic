# Oyun ve film müziği çalışma kılavuzu

[Ses örnekleri ve ders metinleri](../web/lab/screen.js) iki ayrı hikâyeyi izler. Kıyı fenerinde oyuncu kendi yolunu seçer. İskelede geçen filmde ise olayların sırası ve zamanı bellidir. Her derste iki örneği dinle, farkı bul ve birini Sandbox’a taşı. Stüdyo’da tek bir ayrıntıyı değiştirip önceki sürümle karşılaştır. Denemeden önce proje dosyanı saklarsan farklı bitişleri sonradan da açabilirsin.

Örneklerdeki 40 düzenleme bu uygulama için yazıldı. Aşağıdaki ders programları konu seçimine, araştırma dinleme sorularına, yazılım belgeleri zamanlama ve ses dosyası kararlarına dayanak oldu. Dış kaynaklardan müzik kaydı veya film görüntüsü alınmadı.

## Oyun projesi · Kıyı feneri

**Görevin** sekiz ölçülük bir keşif müziği yazmak. Fırtına çıktığında müzik değişsin. Dinleyici hem fırtınayı fark edebilsin hem de ilk ezgiyi tanıyabilsin.

| Oyundaki durum | Stüdyo’da deneme | Başarı ölçütü |
| --- | --- | --- |
| Oyuncu sahile varıyor | “Fırtınayı yönet” dersinde B’yi aç. İlk dört ölçüyü iki tur dinle. | Flütün ilk üç sesini mırıldanabiliyorsun. |
| Oyuncu fenerin ışığına yaklaşıyor | 5–8. ölçüleri döngüye al. Korno ve davulu sırayla susturup aç. | İki katman ayrı ayrı ve birlikte çalınca ortak vuruş korunuyor. |
| Fırtına dinince yol ayrılıyor | Son ölçüde flüte iki farklı bitiş yaz. Birini başlangıca bağla, öbüründe dur. | İki olasılığın ilk yedi ölçüsü aynı. Dinleyici tekrar eden yolu ayırt edebiliyor. |
| Çalgılar ayrı kullanılacak | İndir → Tüm çalgılar · ZIP ile beş ayrı WAV dosyası al. Arşivi aç. Her dosyayı başından, aynı anda başlat. | Her dosya 16 saniye sürüyor. Korno ve davul 8 saniye bekledikten sonra giriyor. |

**Süreyi kendin denetle.** Dakikada 120 vuruşta her vuruş yarım saniye sürer. Dört vuruşluk sekiz ölçüde 32 vuruş vardır. Bu yüzden tüm parça 16 saniye sürer. Sadece 5–8. ölçüleri dinlemek için açtığın döngü, indirilen kaydı kırpmaz.

**Bir sonraki deneme.** Bir kâğıda “Kıyıdayken arp, çello ve flüt çalsın. Dalga yaklaşınca bir sonraki ölçünün başında davul ve korno duyulsun” yaz. Zaman çizelgesinde bu kuralın iki olası sonucunu dene. Oyun motorunda koşulu ayrıca kurup oyuncunun geç veya erken hareket ettiği iki turu test et. Katmanların başlangıcını koru. Ses seviyesi, dosya sıkıştırması ve dönüşte duyulan kesiklikleri hedef cihazda kontrol et.

### Oyun derslerinin kaynakları

- **Berklee · Oyun** · Michael Sweet, [Interactive Scoring for Games](https://online.berklee.edu/courses/interactive-scoring-for-games). Açık ders planının 1–7. bölümleri mekân teması, oyuncu kararları, döngü, bölüm sıralama, eşzamanlı katmanlar ve olay işaretlerini kapsar. “Bir adanın sesi” ile “Hangi kapı açıldı?” arasındaki karşılaştırmalar bu ayrımları sırayla duyurur.
- **Godot · Döngü** · Godot Engine, [Importing audio samples](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_audio_samples.html). “Loop” ve “Loop Offset” bölümleri dosya bitiminde nereye dönüleceğini açıklar. “Başa dönüşü duy” dersindeki sesler, dönüşe nasıl hazırlanılacağını çalıştırır. Dosyanın teknik olarak döngüye alınması ayrı bir adımdır.
- **Godot · Katmanlar** · Godot Engine, [AudioStreamSynchronized](https://docs.godotengine.org/en/stable/classes/class_audiostreamsynchronized.html). “Dalga yükselirken” ile “Katmanları ayrı teslim et” dersleri, sesleri birlikte başlatma ve her birinin seviyesini bağımsız yönetme fikrini uygular.
- **Godot · Geçişler** · Godot Engine, [AudioStreamInteractive](https://docs.godotengine.org/en/stable/classes/class_audiostreaminteractive.html). `TransitionFromTime` altında hemen, sonraki vuruşta, sonraki ölçüde ve bölüm sonunda geçiş seçenekleri tanımlanır. “Geçişi ne zaman yapmalı?” ilk üçünü tek bir kapı açılma olayı üzerinde karşılaştırır.
- **Unity · Zamanlama** · Unity, [AudioSource.PlayScheduled](https://docs.unity3d.com/ScriptReference/AudioSource.PlayScheduled.html). Ses saatine göre bir sonraki müzik bölümünün zamanını hesaplamayı ve önceden planlamayı örnekler. Kıyı fenerindeki ölçü hesabını oyun ortamına taşırken başvurabilirsin.

## Film projesi · İskele

**Görevin** yirmi saniyelik bir bekleyişi ve kavuşmayı bestelemek. “Kavuşmayı bestele” dersinde B’yi aç. Aşağıdaki tabloyu bir çekim planı gibi kullan. Önce müziği dinlerken olayları hayal et. Sonra istersen kendi çektiğin görüntüyü kurgu programında müzikle birleştir.

| Başlangıç | Olay | Müzikte dinlenecek ipucu |
| --- | --- | --- |
| 0 saniye, 1. ölçü | Yolcu iskelede bekliyor. | Klarnetin Sol, Do, Si seslerini hatırla. |
| 5 saniye, 3. ölçü | Yolcu ufka bakıyor. | Klarnetin uzun Fa sesinden sonraki boşluğu dinle. |
| 10 saniye, 5. ölçü | Vapurun ışığı yanıyor. | Vibrafonun girişini duy. Bu anda ilk kez keman da başlıyor. |
| 15 saniye, 7. ölçü | Tanıdık bir yüz beliriyor. | Başlangıçtaki üç ses bu kez yaylılarla birlikte geri geliyor. |
| 20 saniye | Görüntü bitiyor. | Son iki ölçüyü kendin yaz. Aynı zamanda biten iki farklı sonuç dinle. |

**Zaman kontrolü.** Bu örnekte sayım sıfır saniyede başlar. Dört vuruşluk sekiz ölçü için dakikadaki vuruş sayısını `32 × 60 ÷ 20 = 96` ile bulursun. Saniyede tam 24 kare gösterilen, ilk karesi 0 numaralı bir görüntüde 10. saniye 240 numaralı kareye, 15. saniye 360 numaralı kareye denk gelir. Başlangıç zaman kodu ve kare hızı farklıysa bunları kendi filminin kurgu ayarlarından kontrol et. Notaların başlangıcı ve sesin kulağa en güçlü geldiği an farklı olabilir. Vurguyu görüntüyle birlikte dinleyip yerini ince ayarla.

### Film derslerinin kaynakları

- **Berklee · Film** · Berklee Online, [Film Scoring 101](https://online.berklee.edu/courses/film-scoring-101). Açık içerikteki 2, 3 ve 6–10. bölümler görüntüyle eşleme, kare hızı, müziğin nerede girip çıkacağı, temayı dönüştürme ve konuşma altında yazma konularını sıralar. “Müzik nerede girsin?”, “Tek kareyi yakala”, “Söze yer bırak” ve İskele projesi bunları uygular.
- **Yale · Ses** · Yale Film Analysis, [Part 5: Sound](https://filmanalysis.yale.edu/sound/). “Sound Bridge”, “Diegetic/Non-Diegetic Sound” ve “Offscreen Sound” bölümleri öykü içi kaynakla seyirciye verilen eşliği, kadraj dışı sesle ses köprüsünü ayırt etmeyi sağlar. “Radyoyu kim duyuyor?” ve “Görüntüden önce duy” derslerinde kaynağı ve giriş anını değiştiriyoruz.
- **Learn About Film** · Tom Barrance, [Filmmaking: Use Sound to Tell Your Story](https://learnaboutfilm.com/film-language/sound/). Karakteri bir temayla anımsatma, hareketle çakışan müzik vurguları, sessizlik ve ses köprüleri için uygulama fikirleri. “Görünmeden tanıt” dersinde kısa bir ezgiyi çalgı ve ses yüksekliği değişse de izlemeyi denersin.
- **Ansani vd. 2020** · A. Ansani, M. Marini, F. D’Errico ve I. Poggi, [How Soundtracks Shape What We See](https://doi.org/10.3389/fpsyg.2020.02242), *Frontiers in Psychology*, 11, 2242. Çevrimiçi çalışmada 118, laboratuvar çalışmasında 92 kişi yer aldı. Aynı belirsiz film sahnesine eşlik eden müzik değiştiğinde karaktere ilişkin izlenimler ve olayın devamına dair beklentiler değişebildi. Yazarlar iki örneğin tür ve çalgı sayısında da farklılaştığını belirtiyor. Sonuçtan tek bir sesin herkes için anlamını çıkarmak mümkün değil. “İskelede kimi bekliyor?” bir dinleme alıştırmasıdır. Katılımcılara görüntü ve özgün araştırma uyarıcıları verilmediği için bu alıştırmayla araştırma sonucu tekrarlanmış sayılmaz.
