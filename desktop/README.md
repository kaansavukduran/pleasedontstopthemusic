# Çevrimdışı masaüstü sürümleri

Masaüstü kabuğu, aynı sürümdeki `web/` dizinini Electron'un yerel uygulama arşivine ekler. Windows taşınabilir EXE ve Linux AppImage ayrı dosyalardır. İkisi de x86-64 içindir. Dersler, nota çizimleri, sesler, çalgı modelleri ve web uygulamasının diğer dosyaları paketin içinden okunur. Uygulama açılışta içerik indirmez.

## Kullanım

Windows'ta taşınabilir EXE'yi çift tıklayın. Linux'ta AppImage dosyasını çalıştırılabilir yapın ve açın. FUSE bulunmayan sistemlerde AppImage'ın kendi çıkarma seçeneğiyle de açabilirsiniz.

```sh
chmod +x pleasedontstopthemusic-0.4.2-linux-x86_64.AppImage
./pleasedontstopthemusic-0.4.2-linux-x86_64.AppImage
# FUSE olmayan sistemler
./pleasedontstopthemusic-0.4.2-linux-x86_64.AppImage --appimage-extract-and-run
```

Otomatik kayıtlar bilgisayardaki kullanıcı profilinde tutulur. Başka bir bilgisayara geçmeden önce projenizi uygulamanın dosya indirme özelliğiyle yedekleyin. İndirmeler sistemin kayıt penceresini kullanır. PDF çıktısı için yazdırma penceresinde işletim sisteminin PDF yazıcısını seçin.

Windows dosyası Authenticode sertifikasıyla imzalanmamıştır. Bir dosyayı çalıştırmadan önce adresin ve yayımlanan SHA-256 özetinin doğru olduğunu kontrol edin.

## Yeni bir makinede derleme

Node.js 24, npm 11 ve x86-64 Linux ile iki hedef birden üretilebilir. Önce istediğiniz sürümün kaynak kodunu alın. Kaynak ağacında `web/index.html` ve dersin kullandığı yerel varlıklar bulunmalıdır. İlk paketleme sırasında paket kaydı ve Electron'un GitHub sürümlerine erişim gerekir. Çıktıdaki uygulama bu bağlantılara ihtiyaç duymaz.

Depo kökünde şunları çalıştırın.

```sh
cd desktop
npm ci --ignore-scripts
npm test
export PDM_VERSION=0.4.2
npm run dist
npm run verify
sha256sum dist/*.AppImage dist/*.exe
```

`PDM_VERSION` başında v olmayan sürüm numarasıdır. Boş bırakılırsa paket sürümü kullanılır. Yalnızca bir hedef gerekiyorsa karşılık gelen satırı seçin.

```sh
npm run dist:linux && npm run verify -- linux
npm run dist:win && npm run verify -- win
```

Windows PowerShell’de sürümü bu şekilde ayarlayın.

```powershell
$env:PDM_VERSION = "0.4.2"
npm run dist:win
npm run verify -- win
```

`npm run dist` yerel üretim yapar. GitHub'a yükleme yapmaz. Yayımlanacak dosyalar `dist/pleasedontstopthemusic-<sürüm>-linux-x86_64.AppImage` ve `dist/pleasedontstopthemusic-<sürüm>-win-x64.exe` olur. Paketleme sırasında oluşturulan ara klasörler, güncelleme tanımları ve bağımlılıklar sürüm kontrolü dışında tutulur.

Geliştirme sırasında `npm start` doğrudan `../web` dizinini açar. Farklı bir içerik kopyasını paketlemek için `PDM_WEB`, çıktı klasörü için `PDM_OUT` kullanılabilir. İkisini de doğrulama aşamasında aynı tutun.

## Electron indirmesi kesilirse

Kilitli Electron sürümünü ve arşivler için beklenen dosya özetlerini, kurulu npm paketinin `node_modules/electron/package.json` ve `node_modules/electron/checksums.json` dosyalarında bulabilirsiniz. İlgili sürümün [resmî dağıtımlarından](https://github.com/electron/electron/releases) Linux ve Windows arşivlerini indirebilirsiniz. Örnek olarak aşağıdaki komutlar iki arşivin de özetini doğrular. Bir uyumsuzlukta derlemeyi durdurur.

```sh
set -e
export PDM_ELECTRON_DIST="$(mktemp -d)"
version="$(node -p 'require("./node_modules/electron/package.json").version')"
for os in linux win32; do
  file="electron-v$version-$os-x64.zip"
  curl -fSL --retry 2 "https://github.com/electron/electron/releases/download/v$version/$file" -o "$PDM_ELECTRON_DIST/$file"
  hash="$(node -p 'require("./node_modules/electron/checksums.json")[process.argv[1]]' "$file")"
  printf '%s  %s\n' "$hash" "$PDM_ELECTRON_DIST/$file" | sha256sum --check
done
npm run dist
npm run verify
```

Arşiv yolu yalnızca Electron içindir. İlk derlemede 7-Zip, AppImage ve NSIS gibi araçları electron-builder ayrıca indirir.

## Doğrulama ve kapsam

- `npm test` dosya çözümlemeyi, Türkçe adları ve ağ kısıtlamalarını denetler.
- `npm run verify` her hedef için paket sürümünü, çıktının varlığını, Electron lisanslarını ve paketleme aşamasındaki `resources/app.asar` içindeki web dosyalarının kaynakla bire bir eşleştiğini kontrol eder.
- Dağıtımdan önce her hedef işletim sisteminde paketi açın. İnternet bağlantısı olmadan ilk dersi dinleyin, alt sayfadan ana sayfaya dönün, proje indirip yeniden açın ve yazdırma penceresini sınayın. Arşiv denetimi bu platform sınamasından ayrıdır.

## Bağımlılıklar ve lisanslar

- [Electron](https://github.com/electron/electron/blob/main/LICENSE), MIT. Electron çalışma zamanı ve Chromium lisansları paket içinde `LICENSE.electron.txt` ile `LICENSES.chromium.html` dosyalarında yer alır.
- [electron-builder](https://github.com/electron-userland/electron-builder) ve [@electron/asar](https://github.com/electron/asar) MIT lisanslı derleme ve denetim araçlarıdır.
- İkon için uygulamanın özgün ses dalgası çizimi kullanılır. Vektör kaynak `icon.svg` dosyasıdır. Diğer içerikler için deponun kaynak ve lisans notlarına bakın.
