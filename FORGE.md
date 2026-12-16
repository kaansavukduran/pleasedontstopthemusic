# Please Don’t Stop the Music · v0.9.0

[Depo](https://github.com/kaansavukduran/pleasedontstopthemusic) · `main` · `v0.9.0` · Önceki sürüm [v0.8.0](https://github.com/kaansavukduran/pleasedontstopthemusic/tree/v0.8.0) · `393317f`

## v0.9.0

- `web/studio/templates.js` (`SandboxTemplates`): Dört türde (*Pop ve akustik*, *Caz ve Lo-Fi*, *Anadolu ve modal*, *Sinema ve oyun*) 12 çok partili başlangıç şablonu (`build` ve 2 ölçülük `preview`), 8 akor yürüyüşü (`applyProgression` — `chord` veya `arp` biçiminde çalgı aralığına sığdırır, davulu ve 128 ölçü sınırını aşan girişleri reddeder) ve 7 dizi rehberi (`scales`, `inScale`) sağlar.
- `web/studio/library.js` (`ProjectLibrary`): Aktif `pdm.project` taslağından bağımsız `pdm.projects` anahtarında en fazla 24 kayıtlı besteyi (`list`, `save`, `get`, `duplicate`, `rename`, `remove`, `count`) saklar; tarayıcı kayıt kotası dolduğunda veya bozuk JSON okunduğunda güvenli biçimde toparlanır.
- `web/studio/midi-import.js` (`MidiImport.parse`): Format 0 ve Format 1 Standart MIDI dosyalarını dış bağımlılık olmadan VLQ zamanlama, running status, `NoteOn` v=0, SysEx atlama, tempo (`0x51`) ve ölçü (`0x58`) meta olaylarıyla okuyup 480 PPQ tikine ölçekleyerek doğrulanmış `Score` nesnesine çevirir; 10. kanalı davula, GM programlarını (GM 45 pizzicato yaylılar dahil) yerleşik çalgılara eşler, Format 2 ve SMPTE dosyalarını Türkçe hata iletileriyle reddeder.
- `web/lab/ear-practice.js` (`EarPractice`): 18 rehberli kulak çalışmasını ve `pdm.earTraining` kaydını değiştirmeden **Kulak eğitimi** menüsünden **Serbest kulak çalışması** (`Aralık tanı`, `Akor rengi`, `Sonsuz ezgi`, `Sonsuz ritim`) açar; `pdm.earPractice` altında seri ve doğruluk istatistiklerini tutar, `Yavaş` (%72 tempo) dinleme ve ezgi/ritim sorularını `Stüdyo’da aç` aktarımı sunar.
- `web/exports.js`, `web/notation.js`, `web/project.js`, `web/audio.js`: `Exports.splitBar` ve `Exports.fillVoice` 480-PPQ tamsayı tik ayrıştırmasıyla 1/32, 1/64, 1/3 üçleme (`80/160/320` tik), noktalı süre ve ölçü aşırı bağları hatasız böler; `Exports.print` parti boyunca tek anahtar korur; `Exports.mp3` `AbortSignal` ve `onProgress` destekler. `Notation.staff` tam sus (`𝄻`), noktalı bayraklar ve kromatik ünison çizer; `Score.identify` `artmış`, `sus2`, `sus4`, `eksilmiş yedili` akorlarıyla sırasız çevrimleri çözer; `Sound.musicxml` 64’lük süreyi üretir.
- `web/lab/harmony.js` (`HarmonyStudy.progression`): Parça boyunca ilk altı farklı akor değişimini çıkararak **Ses uyumu** penceresinde doğrudan atlanabilir akor yürüyüşü düğmeleri (`hmFlow`) gösterir.
- Sandbox ve Stüdyo arayüzü: Sandbox’ta **Fikirler** araçları, **Kayıtlı bestelerim** ve MIDI içe aktarma; Stüdyo’da **Adımlar** satır filtresi (`Dizi`/`Dolu`), kayıt öncesi bir ölçülük hazırlık sayımı ve hızlı süre seçimi (`1`, `½`, `¼`, `⅛`) eklenir.
- `web/manifest.webmanifest` ve `web/sw.js`: `pdm-v0.9.0` önbellekli çevrimdışı servis çalışanı (HTML ağ-öncelikli; `?v=` sorgulu varlıklar için yeniden doğrulamasız önbellek; HTTP `206` kısmi yanıtları önbelleğe almadan geçme) ve yüklenebilir PWA manifesti sağlar. `scripts/standalone.py` tek dosyalı çevrimdışı HTML çıktısından `<link rel="manifest" ...>` etiketini çıkarır; `.github/workflows/pages.yml` tam Node test paketini, 3B model denetimini ve tek dosyalı derlemeyi çalıştırır.
- Yeni birim testleri: `tests/templates.test.cjs`, `tests/midi-import.test.cjs`, `tests/ear-practice.test.cjs` ve `tests/print-notation.test.cjs`.

## Kulak eğitimi ve toplu kayıt

- [Müzik eğitimi → Kulak](https://kaansavukduran.github.io/pleasedontstopthemusic/?kulak) üç grupta 18 dört vuruşluk alıştırma açar. Doğrudan girişler `?kulak=ear-iki`, `?kulak=ear-alkis`, `?kulak=ear-nefes`. İlk çalışmanın notaları ve derslerdeki örneklerden bağımsızdır.
- `web/lab/ear-score.js` tek sesli piyano ve trampet alıştırmalarını, boş cevap ile sus arasındaki farkı ve vuruşa özel ipucunu yönetir. `web/lab/ear.js` referansın ses saatini izler. Dinlerken yalnızca zaman işaretlenir. Notalar kullanıcının girişinden çizilir. Yavaş dinleme besteye yazılan tempoyu değiştirmez.
- `pdm.earTraining` son çalışmayı, her alıştırmanın yarım kalan cevabını ve tekil başarıları saklar. Tekrar aynı başarıyı çoğaltmaz. Stüdyo’ya aktarımda mevcut `study` alanı alıştırma kimliğini ve `a` değerini taşır. Önceki çalışmanın üzerine yazmadan önce onay ve geri alma akışı korunur.
- `web/exports/stems.js` dış bağımlılık kullanmadan eş süreli stereo WAV kayıtlarını ve Bilgi.txt dosyasını bir ZIP içinde toplar. CRC32 parça parça hesaplanır. Süre ve başlangıçlar ortak saatle korunur. Toplu aktarım sessize alınan kanalları içerir, sıfır düzeydekileri ve boşları atlar. Bellek kullanımını sınırlamak için arşiv sınırı 256 MiB. Daha büyük besteler için tek çalgı çıkışı açık kalır. İptal işlemi sürmekte olan WAV üretimini de durdurur.

## Sahneye dokunma

- v0.7.0 sürümünde telefonun alt tarafında sahnedeki bir çalgıya dokunmak açılan pencerede aynı yere gelen Dinle veya İleri düğmesini tetikleyebiliyordu. Dokunma sona erince hareketi sınıflandırıyoruz. Pencere o dokunuşa ait tıklama geldiğinde açılıyor. Klavye, sürükleme ve iki parmakla yakınlaştırma ayrı kalıyor.
- `tests/player-browser.cjs` 390×844 boyutunda alt sıradaki ukulele ve akordeonu seçer. Pencerenin ilk adımda olduğunu ve hiçbir nota düğmesinin kendiliğinden çalışmadığını denetler.

## Beste atölyesi ve çalgı düzenleyicisi

- [Beste atölyesi](https://kaansavukduran.github.io/pleasedontstopthemusic/?atolye) 6 ana konu, 24 alt başlık, 62 yeni çalışma ve 124 ses örneği içerir. Sözlük 296 terime çıktı. Kaynak ve uygulama notları [armoni](docs/kaynaklar-armoni.md), [algı](docs/kaynaklar-algi.md), [oyun ve film](docs/kaynaklar-ekran.md) ve [çalgılar](docs/kaynaklar-calgi.md) belgelerinde.
- `web/lab/score.js` kısa nota dizilerini ortak proje biçimine çevirir. `lab.js` her çalışmanın doğru cevabını `pdm.labAnswers` içinde bir kez sayar. Aktarım, eski beste doluysa onay alır. Projenin isteğe bağlı `study` alanı özgün örneği yeniden üretmek için çalışma kimliğini ve A veya B seçimini taşır. Kullanıcının projesi ile ilk örnek ayrı ayrı dinlenebilir. Ders kimliklerini değiştirmeyin.
- `web/lab/harmony.js` her yeni girişte halen süren sesleri hesaba katar. Sessiz kanallar, davul seti ve solo dışında kalan çalgılar dışarıda kalır. Akor karşılaştırması kaydı değiştirmez. Tek çalgı WAV çıktısında parçanın öncesindeki ve sonrasındaki sessizlik korunur.
- [Sahnede](https://kaansavukduran.github.io/pleasedontstopthemusic/?sahne=1) çalgıya dokunmak veya klavyeyle seçmek `web/stage/player.js` düzenleyicisini açar. Sürükleme yalnızca konumu değiştirir. Nota, sekiz adıma kadar ezgi, beş akor türü, yaylı çift sesi ve davul ritimleri çalgıya göre sunulur. Akor paylaşımı ve yeni müzisyenler tek adımda geri alınır. Pizzicato seçimi yaylı partisinin tamamına uygulanır.
- Telli çalgılara elektro gitar ve ukulele, tuşlulara akordeon, tahta üflemelilere blok flüt, bakır üflemelilere tuba, vurmalılara marimba eklendi. Her birinde 3B model, alıştırma ve sentezlenmiş ses var. Çalgı sınırları ve iki sesin basılabilirliği yaklaşık eğitim modelleridir. Ukulele için MIDI ve MusicXML'de en yakın General MIDI programı naylon telli gitar.

## Kolay beste

[Sandbox’ı aç](https://kaansavukduran.github.io/pleasedontstopthemusic/?studyo=1). Yeni projede dört tuşa basıp dinle. Nota seçerek tek sesi değiştir. Ritim ekle ile bir ölçüye davul ekle.

- `web/studio/easy.js` ve `easy.css` varsayılan Sandbox ekranını yönetir. Proje, geçmiş, ses ve dosya işlemleri diğer düzenleyicilerle ortaktır. Düzenleyici değiştirmek için **Gelişmiş** menüsünü kullan.
- `web/studio/simple-score.js` yalnız bir vuruş süren ve tam vuruşta başlayan tek sesleri doğrudan düzenler. Diğer ölçüleri dinlemek serbesttir. Değişiklik için Stüdyo açılır.
- Hazır ritimlerin davul kanalında isteğe bağlı `simpleRhythm` alanı tutulur. Sadece o ölçünün notaları kalıpla hâlâ birebir eşleşiyorsa değiştirilebilir. Önizleme projeyi değiştirmez.
- Çok ölçülü bestelerde çalma sırasında görüntü değişir. Çalma durduğunda düzenlenen yere dönülür. Kullanıcının son projesi aynı `pdm.project` anahtarında saklanır.

## Stüdyo

[Stüdyo’yu aç](https://kaansavukduran.github.io/pleasedontstopthemusic/?studyo=ayrintili). Normal giriş **Sandbox → Gelişmiş → Stüdyo**.

- Notalar, 3B sahne ve Stüdyo aynı projeyi kullanır. Vuruşlar 480 parçaya ayrılır. Eski çeyrek vuruşlu kayıtlar yüklenebilir. Yeni zamanlamaları ve parmakla çalınan kontrbas seçimini korumak için v0.6.0 ve üstünü kullan.
- `web/studio/desk.js` kanalları, adımları, döngüyü, metronomu ve bir ölçülük dokunuş kaydını yönetir. `event.js` saniye ve vuruşu, `edit.js` ölçü işlemlerini, `mixer.js` ses dengelerini yönetir. Mikser göstergeleri notalardan hesaplanır. Ölçülmüş desibel değeri vermez.
- `web/studio/groove.js` altı özgün düzeni ikili veya altılı olarak üretir. İkililerin bütün notaları gerçek çalgılardan alınmış CC0 kayıtlarına bağlı. Ses hazırlama ve kaynaklar için [davul](web/studio/SAMPLES.md) ve [kontrbas](web/studio/BASS.md) belgelerine bak. Diğer sesler için mevcut sentez motoru çalışır.
- `web/audio.js` çalmayı ses kartının saatine bağlar. Döngüde bir notanın ortasına girerken notanın geçmiş kısmını atlar. Dinlerken ve MP3 veya WAV alırken aynı ses kaynağını kullanır. MIDI ve MusicXML çıktısının duyuluşu açıldığı programa bağlıdır.

## Önceki özellikler

- Çalgı seçimi değiştir ve ekle olarak ayrıldı. 6 aile ve 26 çalgıya derslerden ve Sandbox’tan ulaşılır. Her çalgının beş adımlı alıştırması var.
- Her yeni akor sesi kendi süresini ve sönümünü kullanır. Diğer tuşlara dokunmak mevcut sesleri yeniden başlatmaz. Sesin tamamı için ayrı bir dinleme düğmesi var.
- `web/stage` içindeki sahne, programlama ve parça inceleme araçları çevrimdışı çalışır. Sahneye doğrudan girmek için `?sahne=1` kullanılır. Eski projelerde konum bilgisi yoksa oturma düzeni otomatik hesaplanır.
- Aynı vuruşta birden çok nota varsa sesler ayrı müzisyenlere dağıtılabilir. Sonradan çalgıları değiştirip notaları incelemek gerekir. Dağıtım, dört sesli armoni kurallarını otomatik olarak sınamaz.
- Proje sınırı 128 parti ve 128 ölçüdür. 20 partiden sonra seçili mekanizma hareket eder. Diğerleri ses saatine bağlı ışıklarla izlenir. Stüdyo mikserinde bir sürgü bırakıldığında parçanın o andaki konumundan yeni dengeyle devam edilir.

## Sınamalar

- `node tests/ear-browser.cjs` ve `node tests/stems-browser.cjs` normal giriş ve `PDM_OFFLINE_HTML=dist/index.html` ile çevrimdışı dosya üzerinde çalışır. Kulak testinde dinleme, yarım kalan cevabın geri gelmesi, yanlış vuruş, yavaşlatma, boş ve sus ayrımı, aktarım ve iptal denetlenir. ZIP testinde beş kayıt, ilk ses konumları, tek çalgı ile birebir eşleşme, iptal ve yeniden deneme sınanır.
- 18 alıştırmanın başlangıç, hata ve başarı durumları 320×568 ile 1440×900 arasında 12 farklı tarayıcı boyutunda kontrol edildi.
- `node tests/lab-browser.cjs` ile A ve B örnekleri, dinleme, ilerleme, görevi aktarma, karşılaştırma, ses uyumu, iptal ve WAV indirme denenir. `node tests/player-browser.cjs` viyolayı seçme, ezgi, pizzicato, akor paylaşımı, kayıt, onay, geri alma ve çift sesi sınar. Her iki testin de başına `PDM_OFFLINE_HTML=dist/index.html` eklenerek tek dosya sınanır. Tarayıcı ölçüleri fiziksel cihaz testini temsil etmez.
- Node ile dersler, ses motoru, proje ve dosya biçimleri, programlama, çalgı alıştırmaları, masaüstü erişim politikası ve Android indirme köprüsü sınandı. Kolay düzenleyici dahil 169 test geçti.
- `node tests/easy-browser.cjs` ve `PDM_OFFLINE_HTML=dist/index.html node tests/easy-browser.cjs` ilk dört ses, düzeltme, geri alma, ritim seçme, tekrar açma, Stüdyo’ya geçiş ve akor korumasını denetler. Ekran boyutları 320×568, 390×844, 568×320 ve 1366×768.
- `node web/model/check.cjs` var olan metalofonu denetler. `tests/stage.test.cjs` yeni modellerde geometri, zemin, ayırma, 172 parça grubunun açıklamaları, 1.137 çalgı ve nota eşleşmesinde hareket ve başlangıç konumuna dönüşü sınar.
- `node tests/browser.cjs` ile dersler, akor düzenleme, programlama ve dışa aktarmalar, `node tests/room-browser.cjs` ile açılış, sürükleme, montaj, kayıt, bölüştürme ve geri alma denetlendi. Chromium’daki ekran boyutları fiziksel cihaz denemesi değildir.
- 3B modeller eğitsel şemalardır. `exploded-3d-q` içindeki `scripts/audit.js` ve `scripts/check.mjs` kaynakları alınamadı. Yeni çalgılarda toplam kütle, denge payı ve tüm parçalar arası çarpışmalar bağımsız olarak doğrulanmadı.
- `node tests/studio-browser.cjs` ve `PDM_OFFLINE_HTML=dist/index.html node tests/studio-browser.cjs` ile grup, boş hücre, döngü, ölçü kaydı, 320 pikselde sürükleme, saniyeyle uzatma, geri alma, yeniden açma, JSON ve MIDI denetlendi. Ek Chromium kontrollerinde 320×568, 390×844, 568×320, 844×390, 1024×768 ve 1366×768 boyutlarında zamanı ilerletme ve sürükleme, ayrıca 390 ve 1366 genişlikte MP3, WAV ve MusicXML indirme sınandı.

## Sonraki eğitim hedefleri

1. Sekiz ölçülük projelerde kendi görüntü veya ses dosyanı zaman çizelgesiyle birlikte izleme, sahne anlarına işaret koyma ve o anda çalan sesi değiştirme.
2. Kulak eğitiminde daha önce duyulmamış sorularla tekrar ve iki ölçüye yayılan ezgiler. Duyduğunu çözme ile serbest besteyi birbirinden ayrı değerlendirme.
3. Gerçek çalgıda duruş, nefes, parmak ve yay kullanımına yönelik kademeli çalışmalar. Çalgı uzmanıyla doğrulanmış parmak konumları, aktarımlı çalgı yazımı ve nefes araları.
4. Kontrpuan, seslerin akorlar arasındaki hareketi, yaylı dörtlüsü ve orkestraya uyarlama projeleri. Başarıyı özgün bir beste ve dinleme sınamasıyla değerlendirme.

Yayın denetimi için GitHub Actions’ta aynı kod kaydının **GitHub Pages** ve **Uygulama paketleri** sonuçları ile [sürüm dosyalarını](https://github.com/kaansavukduran/pleasedontstopthemusic/releases/tag/v0.9.0) karşılaştır.
