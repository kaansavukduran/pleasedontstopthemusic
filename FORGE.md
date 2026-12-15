# Please Don’t Stop the Music · v0.5.0

[Depo](https://github.com/kaansavukduran/pleasedontstopthemusic) · `main` · `v0.5.0` · Önceki sürüm `caaf66c`

## Kapsam

- Çalgı seçimi değiştir ve ekle olarak ayrıldı. 6 aile ve 20 çalgıya derslerden ve Sandbox’tan ulaşılır. Her çalgının beş adımlı alıştırması var.
- Her yeni akor sesi kendi süresini ve sönümünü kullanır. Diğer tuşlara dokunmak mevcut sesleri yeniden başlatmaz. Sesin tamamı için ayrı bir dinleme düğmesi var.
- `web/stage` içindeki sahne, programlama ve parça inceleme araçları çevrimdışı çalışır. Sahneye doğrudan girmek için `?sahne=1` kullanılır. Eski projelerde konum bilgisi yoksa oturma düzeni otomatik hesaplanır.
- Aynı vuruşta birden çok nota varsa sesler ayrı müzisyenlere dağıtılabilir. Sonradan çalgıları değiştirip notaları incelemek gerekir. Dağıtım, dört sesli armoni kurallarını otomatik olarak sınamaz.
- Proje sınırı 128 parti ve 128 ölçüdür. 20 partiden sonra seçili mekanizma hareket eder. Diğerleri ses saatine bağlı ışıklarla izlenir. Sol ve sağ ses dengesi bir sonraki çalışta uygulanır.

## Sınamalar

- Node ile dersler, ses motoru, proje ve dosya biçimleri, programlama, çalgı alıştırmaları, masaüstü erişim politikası ve Android indirme köprüsü sınandı. 85 test geçti.
- `node web/model/check.cjs` var olan metalofonu denetler. `tests/stage.test.cjs` yeni modellerde geometri, zemin, ayırma, 135 parça grubunun açıklamaları, 919 çalgı ve nota eşleşmesinde hareket ve başlangıç konumuna dönüşü sınar.
- `node tests/browser.cjs` ile dersler, akor düzenleme, programlama ve dışa aktarmalar, `node tests/room-browser.cjs` ile açılış, sürükleme, montaj, kayıt, bölüştürme ve geri alma denetlendi. Chromium’daki ekran boyutları fiziksel cihaz denemesi değildir.
- 3B modeller eğitsel şemalardır. `exploded-3d-q` içindeki `scripts/audit.js` ve `scripts/check.mjs` kaynakları alınamadı. Yeni çalgılarda toplam kütle, denge payı ve tüm parçalar arası çarpışmalar bağımsız olarak doğrulanmadı.

## Sonraki eğitim hedefleri

1. Duyduğu kısa ritmi ve ezgiyi örnek görünmeden yazma. Hangi vuruşta neyin değiştiğini tek tek dinleterek geri bildirim verme.
2. Dört vuruşluk bir fikri sekiz ölçülük soru ve cevap cümlelerine dönüştürme. Aynı temaya iki farklı eşlik yazdırma ve bitişleri karşılaştırma.
3. Gerçek çalgıda duruş, nefes, parmak ve yay kullanımına yönelik kademeli çalışmalar. Çalgı uzmanıyla doğrulanmış parmak konumları, aktarımlı çalgı yazımı ve nefes araları.
4. Kontrpuan, seslerin akorlar arasındaki hareketi, yaylı dörtlüsü ve orkestraya uyarlama projeleri. Başarıyı özgün bir beste ve dinleme sınamasıyla değerlendirme.

Yayın denetimi için GitHub Actions’ta aynı kod kaydının **GitHub Pages** ve **Uygulama paketleri** sonuçları ile [sürüm dosyalarını](https://github.com/kaansavukduran/pleasedontstopthemusic/releases/tag/v0.5.0) karşılaştır.
