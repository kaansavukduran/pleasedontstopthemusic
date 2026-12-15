# Please Don’t Stop the Music · v0.6.1

[Depo](https://github.com/kaansavukduran/pleasedontstopthemusic) · `main` · `v0.6.1` · Önceki sürüm [v0.6.0](https://github.com/kaansavukduran/pleasedontstopthemusic/tree/v0.6.0) · `9a91e65`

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

- Çalgı seçimi değiştir ve ekle olarak ayrıldı. 6 aile ve 20 çalgıya derslerden ve Sandbox’tan ulaşılır. Her çalgının beş adımlı alıştırması var.
- Her yeni akor sesi kendi süresini ve sönümünü kullanır. Diğer tuşlara dokunmak mevcut sesleri yeniden başlatmaz. Sesin tamamı için ayrı bir dinleme düğmesi var.
- `web/stage` içindeki sahne, programlama ve parça inceleme araçları çevrimdışı çalışır. Sahneye doğrudan girmek için `?sahne=1` kullanılır. Eski projelerde konum bilgisi yoksa oturma düzeni otomatik hesaplanır.
- Aynı vuruşta birden çok nota varsa sesler ayrı müzisyenlere dağıtılabilir. Sonradan çalgıları değiştirip notaları incelemek gerekir. Dağıtım, dört sesli armoni kurallarını otomatik olarak sınamaz.
- Proje sınırı 128 parti ve 128 ölçüdür. 20 partiden sonra seçili mekanizma hareket eder. Diğerleri ses saatine bağlı ışıklarla izlenir. Stüdyo mikserinde bir sürgü bırakıldığında parçanın o andaki konumundan yeni dengeyle devam edilir.

## Sınamalar

- Node ile dersler, ses motoru, proje ve dosya biçimleri, programlama, çalgı alıştırmaları, masaüstü erişim politikası ve Android indirme köprüsü sınandı. Kolay düzenleyici dahil 130 test geçti.
- `node tests/easy-browser.cjs` ve `PDM_OFFLINE_HTML=dist/index.html node tests/easy-browser.cjs` ilk dört ses, düzeltme, geri alma, ritim seçme, tekrar açma, Stüdyo’ya geçiş ve akor korumasını denetler. Ekran boyutları 320×568, 390×844, 568×320 ve 1366×768.
- `node web/model/check.cjs` var olan metalofonu denetler. `tests/stage.test.cjs` yeni modellerde geometri, zemin, ayırma, 135 parça grubunun açıklamaları, 919 çalgı ve nota eşleşmesinde hareket ve başlangıç konumuna dönüşü sınar.
- `node tests/browser.cjs` ile dersler, akor düzenleme, programlama ve dışa aktarmalar, `node tests/room-browser.cjs` ile açılış, sürükleme, montaj, kayıt, bölüştürme ve geri alma denetlendi. Chromium’daki ekran boyutları fiziksel cihaz denemesi değildir.
- 3B modeller eğitsel şemalardır. `exploded-3d-q` içindeki `scripts/audit.js` ve `scripts/check.mjs` kaynakları alınamadı. Yeni çalgılarda toplam kütle, denge payı ve tüm parçalar arası çarpışmalar bağımsız olarak doğrulanmadı.
- `node tests/studio-browser.cjs` ve `PDM_OFFLINE_HTML=dist/index.html node tests/studio-browser.cjs` ile grup, boş hücre, döngü, ölçü kaydı, 320 pikselde sürükleme, saniyeyle uzatma, geri alma, yeniden açma, JSON ve MIDI denetlendi. Ek Chromium kontrollerinde 320×568, 390×844, 568×320, 844×390, 1024×768 ve 1366×768 boyutlarında zamanı ilerletme ve sürükleme, ayrıca 390 ve 1366 genişlikte MP3, WAV ve MusicXML indirme sınandı.

## Sonraki eğitim hedefleri

1. Duyduğu kısa ritmi ve ezgiyi örnek görünmeden yazma. Hangi vuruşta neyin değiştiğini tek tek dinleterek geri bildirim verme.
2. Dört vuruşluk bir fikri sekiz ölçülük soru ve cevap cümlelerine dönüştürme. Aynı temaya iki farklı eşlik yazdırma ve bitişleri karşılaştırma.
3. Gerçek çalgıda duruş, nefes, parmak ve yay kullanımına yönelik kademeli çalışmalar. Çalgı uzmanıyla doğrulanmış parmak konumları, aktarımlı çalgı yazımı ve nefes araları.
4. Kontrpuan, seslerin akorlar arasındaki hareketi, yaylı dörtlüsü ve orkestraya uyarlama projeleri. Başarıyı özgün bir beste ve dinleme sınamasıyla değerlendirme.

Yayın denetimi için GitHub Actions’ta aynı kod kaydının **GitHub Pages** ve **Uygulama paketleri** sonuçları ile [sürüm dosyalarını](https://github.com/kaansavukduran/pleasedontstopthemusic/releases/tag/v0.6.1) karşılaştır.
