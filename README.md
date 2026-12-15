# Please Don’t Stop the Music

[Müzik eğitimini aç](https://kaansavukduran.github.io/pleasedontstopthemusic/?ders=0) · [3B sahneyi aç](https://kaansavukduran.github.io/pleasedontstopthemusic/?sahne=1) · [Çevrimdışı dosyalar](https://github.com/kaansavukduran/pleasedontstopthemusic/releases)

Bir şarkıyı sözleri olmadan mırıldan. Mırıldandığın seslerin oluşturduğu müzik cümlesine **ezgi** denir.

[7,5 saniyelik piyano örneğini dinle](https://kaansavukduran.github.io/pleasedontstopthemusic/ornekler/tek-ses-ezgi-akor.mp3). Önce tek bir ses duyacaksın. Ardından Do, Mi ve Sol sırayla çalacak. Bu kısa bir ezgi. Sonunda aynı üç sesi birlikte duyacaksın. Buna **akor** denir.

## İlk ders

[Telefondaki görünüm](docs/ornekler/telefon.png) · [Bilgisayardaki görünüm](docs/ornekler/bilgisayar.png)

1. **Örneği dinle** düğmesine dokun. Bir ses duyduğunda hangi tuşun yandığına bak.
2. **Adım adım** bölümünde önce **Tek ses**, sonra **Bir ezgi** düğmesini dene. İleri’ye dokunup aynı üç sesi önce sırayla, sonra birlikte dinle.
3. Ekrandaki piyanoda istediğin dört tuşa sırayla dokun. Her sesle birlikte yeni bir açıklama göreceksin. **Ezgimi dinle** ile dört sesi dinle ve “la la la la” diye mırıldan.
4. Başka bir tuşa dokunarak son sesi değiştir. Bitiş nasıl değişti? **Düzenle** ile çaldıklarını Sandbox’a taşı.

## Üç bölüm

- **Müzik eğitimi** bölümünde başlangıçtan sonra 50 ders var. Her derste iki sesli örneği karşılaştırabilir, örneği kendin çalabilir ve cevabının nedenini öğrenebilirsin. Noktalı çizgiyle işaretlenmiş bir sözcüğe dokunarak anlamını öğrenebilirsin. **Adım adım → Sözlük** bölümünde 250 terim içinde arama yapıp ilgili derse geçebilirsin.
- **Enstrümanlar → Nasıl çalarım?** bölümünde çalgıların neden farklı duyulduğunu keşfedebilirsin. Enstrümanlar bölümünde 20 çalgının tınısını dinleyebilir, parçalarını ve topluluk içindeki rolünü inceleyebilirsin. Tuşlardaki sesler cihazda sentezlenir. 3B metalofonda çubukları dinleyebilir, çalgıyı parçalarına ayırabilir ve adım adım birleştirebilirsin.
- **Sandbox → Çalgı ekle** ile altı aileden bir çalgı seç. Her müzisyenin çalacağı bölüme parti denir. Bir bestede 128 parti ve 128 ölçü kullanabilirsin. **Akor** açıkken aynı vuruşa birkaç ses ekleyebilirsin. Aynı tuşa tekrar dokunursan sadece o ses çıkar. **Akoru dinle** ile hepsini birlikte başlat.

## İlk orkestranı kur

[Bilgisayarda sahne](docs/ornekler/orkestra.png) · [Telefonda sahne](docs/ornekler/sahne-telefon.png) · [Kıyıda yankı adlı beşliyi dinle](https://kaansavukduran.github.io/pleasedontstopthemusic/ornekler/besli.mp3)

1. **Sandbox → 3B Sahne → Beşli örneği → Çal** ile başla. Bir çalgının çevresi aydınlandığında onu dinle. Bir çalgıyı sağa sürükle ve yeniden çal. Kulaklıkla sesin yönü değişir. Yön tuşlarıyla da taşıyabilirsin.
2. **Çalgı ekle** yeni bir parti açar. **Çoğalt** seçili çalgıdan istediğin sayıda ekler. Aynı notalarla veya boş başlayabilirsin. Her birini ayrı seçip sesini, çalgısını ve notalarını değiştirebilirsin.
3. **Programla** ile Do majör dizisini ve Ezgi’yi seç. Dizideki seslerin sıra numaralarına derece denir. 1, 2, 3, 1 ile Do, Re, Mi, Do duyarsın. 0 bir adım sessizlik bırakır. Adımlar bir vuruş aralıklı, her ses yarım vuruş uzunluğundaysa arada yarım vuruş sessizlik kalır. Başlangıcı geciktirebilir ve sırayı tekrarlayabilirsin. Kontrol adımında dinle ve **Besteye yaz** ile uygula.
4. **Notalar** bölümünde bir akor yaz. **3B Sahne → Diğer → Akoru dağıt** ile aynı anda çalınacak sesleri ayrı müzisyenlere ver. **Ses hesabı** ile iki notanın titreşim hızlarını karşılaştır. **Bestemi incele** ile akorları ve çalgıların ses sınırlarını kontrol et.
5. Bir çalgı seçip **Parçalar → Ayır** düğmesine dokun. Döndürmek için sürükle. Bir parçayı seçip ne işe yaradığını, nasıl bağlandığını ve hangi malzemeden yapıldığını oku. **Dene** ile o çalgının alıştırmasına geç.

Sesler cihazda üretilir. 3B için WebGL 2 gerekir. Desteklenmeyen cihazda partileri adlarından yönetebilirsin. 20 partinin üzerindeki orkestralarda seçilen mekanizma hareket eder, diğer partilerin girişleri ışıkla gösterilir. Çalgılar okunaklılık için ayrı ölçeklendirilir. Tuş ve yay hareketleri eğitim amaçlıdır. Parça grupları ve montaj sırası imalat veya onarım kılavuzu olarak kullanılmamalıdır.

**Çevrimdışı kullanım** için sürüm sayfasından yalnızca `index.html` dosyasını indir ve tarayıcıda aç. Alternatif olarak web ZIP dosyasını bir klasöre çıkar ve içindeki `index.html` dosyasını aç. Kaynak depoda aynı dosya `web/index.html` altında. Bir tarayıcı yerel depolamayı sınırlandırabilir. Kalıcı bir kopya için Sandbox → Proje → Projeyi indir ile JSON dosyanı sakla. Proje dosyası aç ile geri yükle. İndir menüsünde MP3, WAV, MIDI ve MusicXML ile yazdırma ve PDF seçenekleri var. PDF için sistem yazıcısında PDF kaydını seç.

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
- **v0.4.0** ilk dört sesi tek tek açıklar. Başlangıç ve 50 ders için sesli karşılaştırmalar, genişletilmiş sözlük, çalgı ve Sandbox rehberleri ile tek dosyalı çevrimdışı sürüm eklendi.
- **v0.4.1** kaydettiğin dört sesle derse döndüğünde “ezgin” sözcüğüne dokunarak tanımı tekrar açmanı sağlar.
- **v0.4.2** ile telefonda açıklama uzadığında veya yazıyı büyüttüğünde nota alanı ile piyano yerinde kalır.
- **v0.5.0** ile 20 çalgı için alıştırmalar, 135 parça grubu, hareketli orkestra, programlanabilir partiler ve bağımsız akor sesleri eklendi.

## Kapsam

Dersler Batı müziğinde ilk dört sesten çok sesli düzenlemeye uzanır. Çalgının nasıl ses ürettiğini ve toplulukta nasıl kullanılacağını çalışabilirsin. İleri icra için gerçek çalgıda duruş, nefes, parmak ve yay tekniği çalışmaları ile geri bildirim gerekir.

Porte, örneği izleme ve nota girme amacıyla sadeleştirildi. Adlandırmada eşsesli notalardan biri seçilir. Çıktı alınırken MusicXML daha ayrıntılı ritim ve ses ayrımı sağlar. Düzenleyici 2/4 ile 7/4 arasındaki ölçüleri ve çeyrek vuruş adımlarını destekler. Aksak ölçü dersinde iki 7/8 kalıbı bir 7/4 ölçüsünde duyulur. Vurmalı partilerde MIDI davul numaraları kullanılır. Türk müziği ve farklı akort sistemleri sonraki aşamaya bırakıldı.

## Test ve yayın

**Tek dosyalı sürüm** için Python 3 ile `python3 scripts/standalone.py` çalıştır. Uygulama, çevrimdışı sesler, yazı tipleri, atölye, lisanslar ve MP3 kodlayıcısı `dist/index.html` içinde bir araya gelir.

**Doğrulama** için Node.js 22 veya üstüyle depo kökünde `node --test tests/*.test.cjs` çalıştır. Tarayıcı testi için Playwright ve Chromium gerekir. Bir terminalde `python3 -m http.server 3391 --bind 127.0.0.1 --directory web`, diğerinde `node tests/browser.cjs` ve `node tests/room-browser.cjs` çalıştır. Farklı bir sunucu için `PDM_URL` kullanılabilir.

**GitHub Pages** için Settings → Pages → Source altında GitHub Actions seçilir. main dalına gelen değişikliklerde testlerden sonra web dizini yayımlanır. Tüm bağlantılar göreli olduğu için proje alt dizininden çalışır.

**GitHub Releases** için `VERSION` ile eşleşen bir `vX.Y.Z` etiketi gönderildiğinde paket iş akışı testleri çalıştırır ve paketleri SHA-256 özetleriyle ön sürüm olarak yayımlar. Android deneme anahtarı her Actions derlemesinde yeniden üretilir. Başka imzalı bir sürüme geçmeden önce projeleri kaydet. Kalıcı Android güncellemeleri için ayrı bir yayın anahtarı kullanılmalıdır.

[Kaynaklar ve lisanslar](CREDITS.md)
