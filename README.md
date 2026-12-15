# Please Don’t Stop the Music

İlk notanı duy, beş çizgi üzerindeki yerini gör, dört vuruşluk kendi ezgini yaz. Sandbox’a aktararak ikinci bir parti ekle ve iki çalgının birlikte nasıl duyulduğunu dinle.

- **Müzik eğitimi** bölümünde Başlangıç ve 50 ders var. Dersler menüsünden ünite seçebilir veya Sesli atölye ile altı adımda başlayabilirsin. Her derste dinleme, açıklama, soru ve nedenini anlatan bir cevap var.
- **Enstrümanlar** bölümünde 20 çalgının tınısını dinleyebilir, parçalarını ve topluluk içindeki rolünü inceleyebilirsin. Tuşlardaki sesler cihazda sentezlenir.
- **Sandbox** bölümünde 48 partiye ve 128 ölçüye kadar çalışabilirsin. Bir vuruş seç ve klavyeden ses ekle. Akor açıkken aynı vuruşa başka notalar ekleyebilirsin. Çalgı yanındaki + düğmesi yeni parti oluşturur. Proje menüsünde üç hazır beste de var.

**Çevrimdışı kullanım** için web paketini bir klasöre çıkar ve `index.html` dosyasını aç. Kaynak depoda aynı dosya `web/index.html` altında. Bir tarayıcı yerel depolamayı sınırlandırabilir. Kalıcı bir kopya için Sandbox → Proje → Projeyi indir ile JSON dosyanı sakla. Proje dosyası aç ile geri yükle. İndir menüsünde WAV, MIDI ve MusicXML bulabilirsin.

**Doğrulama** için Node.js 22 veya üstüyle depo kökünde `node --test tests/*.test.cjs` çalıştır. Tarayıcı testi için Playwright ve Chromium gerekir. Bir terminalde `python3 -m http.server 3391 --bind 127.0.0.1 --directory web`, diğerinde `node tests/browser.cjs` çalıştır. Farklı bir sunucu için `PDM_URL` kullanılabilir.

**GitHub Pages** için Settings → Pages → Source altında GitHub Actions seçilir. main dalına gelen değişikliklerde testlerden sonra web dizini yayımlanır. Tüm bağlantılar göreli olduğu için proje alt dizininden çalışır.

[Kaynaklar ve lisanslar](CREDITS.md)
