# Please Don’t Stop the Music

İlk notanı duy, beş çizgi üzerindeki yerini gör, dört vuruşluk kendi ezgini yaz. Sandbox’a aktararak ikinci bir parti ekle ve iki çalgının birlikte nasıl duyulduğunu dinle.

- **Müzik eğitimi** bölümünde Başlangıç ve 50 ders var. Dersler menüsünden ünite seçebilir veya Sesli atölye ile altı adımda başlayabilirsin. Her derste dinleme, açıklama, soru ve nedenini anlatan bir cevap var. Örneğin seslerini sırayla çalarken uygulama bir sonraki notayı gösterir. Açıkla → Sözlük üzerinden 115 terim içinde arama yapıp ilgili derse gidebilirsin.
- **Enstrümanlar** bölümünde 20 çalgının tınısını dinleyebilir, parçalarını ve topluluk içindeki rolünü inceleyebilirsin. Tuşlardaki sesler cihazda sentezlenir. 3B metalofonda çubukları dinleyebilir, çalgıyı parçalarına ayırabilir ve adım adım birleştirebilirsin.
- **Sandbox** bölümünde 48 partiye ve 128 ölçüye kadar çalışabilirsin. Bir vuruş seç ve klavyeden ses ekle. Akor açıkken aynı vuruşa başka notalar ekleyebilirsin. Çalgı yanındaki + düğmesi yeni parti oluşturur. Proje menüsünde üç hazır beste de var.

**Çevrimdışı kullanım** için web paketini bir klasöre çıkar ve `index.html` dosyasını aç. Kaynak depoda aynı dosya `web/index.html` altında. Bir tarayıcı yerel depolamayı sınırlandırabilir. Kalıcı bir kopya için Sandbox → Proje → Projeyi indir ile JSON dosyanı sakla. Proje dosyası aç ile geri yükle. İndir menüsünde MP3, WAV, MIDI ve MusicXML ile yazdırma ve PDF seçenekleri var. PDF için sistem yazıcısında PDF kaydını seç.

## İndirilebilir uygulamalar

Her platformun paketinde dersler, sesler, sözlük, 3B model ve dışa aktarma araçları birlikte yer alır. Uygulama ilk açılışta kaynak indirmez.

| Sistem | Paket | Durum |
| --- | --- | --- |
| Linux x86-64 | AppImage | Çalıştırma izni vererek aç. FUSE yoksa `--appimage-extract-and-run` seçeneği kullanılabilir. |
| Windows x64 | Taşınabilir EXE | Kurulum gerektirmez. Authenticode imzası yoktur. |
| Android 8+ | APK | Deneme imzalıdır. Güncel Android System WebView gerekir. |

[Masaüstü derlemesi](desktop/README.md) ve [Android derlemesi](android/README.md) için ayrı yönergeler var.

## Sürüm geçmişi

- **v0.1.0** ile ilk dört vuruş, dinleme kaydı ve kulak alıştırması geldi.
- **v0.2.0** ile Batı müziğinden orkestrasyona giden 50 ders, 20 çalgı ve çok partili Sandbox eklendi.
- **v0.3.0** ile sözlük, örneği çalarken geri bildirim, 3B metalofon, MP3, yazdırma, üç işletim sistemi paketi ve büyük yazı düzeni geldi.

Bu sürümde 3B inceleme metalofonla sınırlı. Porte, örneği izleme ve nota girme amacıyla sadeleştirildi. Adlandırmada eşsesli notalardan biri seçilir. Çıktı alınırken MusicXML daha ayrıntılı ritim ve ses ayrımı sağlar. Düzenleyici 2/4 ile 7/4 arasındaki ölçüleri ve çeyrek vuruş adımlarını destekler. Aksak ölçü dersinde iki 7/8 kalıbı bir 7/4 ölçüsünde duyulur. Vurmalı partilerde MIDI davul numaraları kullanılır. Türk müziği ve farklı akort sistemleri sonraki aşamaya bırakıldı.

## Test ve yayın

**Doğrulama** için Node.js 22 veya üstüyle depo kökünde `node --test tests/*.test.cjs` çalıştır. Tarayıcı testi için Playwright ve Chromium gerekir. Bir terminalde `python3 -m http.server 3391 --bind 127.0.0.1 --directory web`, diğerinde `node tests/browser.cjs` çalıştır. Farklı bir sunucu için `PDM_URL` kullanılabilir.

**GitHub Pages** için Settings → Pages → Source altında GitHub Actions seçilir. main dalına gelen değişikliklerde testlerden sonra web dizini yayımlanır. Tüm bağlantılar göreli olduğu için proje alt dizininden çalışır.

**GitHub Releases** için `VERSION` ile eşleşen bir `vX.Y.Z` etiketi gönderildiğinde paket iş akışı testleri çalıştırır ve paketleri SHA-256 özetleriyle ön sürüm olarak yayımlar. Android deneme anahtarı her Actions derlemesinde yeniden üretilir. Başka imzalı bir sürüme geçmeden önce projeleri kaydet. Kalıcı Android güncellemeleri için ayrı bir yayın anahtarı kullanılmalıdır.

[Kaynaklar ve lisanslar](CREDITS.md)
