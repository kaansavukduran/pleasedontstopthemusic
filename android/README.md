# Android

Uygulama, `web/` dizinindeki sayfaları ve sesleri APK içine alır. En az Android 8 ve güncel Android System WebView gerekir. Ağ ve genel depolama izni istemez. Kullanıcı yalnızca seçtiği proje dosyasını açar ve çıktının konumunu Android dosya seçicisiyle belirler. PDF için sistemin yazdırma özelliği kullanılır.

## Geliştirme paketi

Linux üzerinde JDK 17 veya 21, Python 3, Bash, Android SDK Platform 35 ve Build Tools 35.0.0 gerekir. SDK'yı Android Studio ile veya [sdkmanager](https://developer.android.com/tools/sdkmanager) aracılığıyla hazırlayabilirsiniz.

Depo kökünde aşağıdaki komutları çalıştırın.

```sh
export ANDROID_SDK_ROOT="$HOME/Android/Sdk"
node android/tests/downloads.cjs
./android/build.sh
```

İlk derleme `android/.debug/` içinde yerel deneme anahtarı üretir. Sonraki derlemeler onu yeniden kullanır. Bu anahtarı ve özel yayın anahtarlarını Git'e eklemeyin. Çıktı `android/out/pleasedontstopthemusic-<sürüm>-debug.apk` olur. Uygulama kimliği `.dev` ile biter. Bu deneme paketi, yayın paketinden ayrı kurulur.

## Yayın imzası

Sürüm adı kökteki `VERSION` dosyasından gelir. Her yeni Android yayınında `PDM_VERSION_CODE` değerini artırın. Varsayılan değer 11’dir. Kalıcı Android imzanız için `PDM_KEYSTORE` (mevcut anahtar deposunun tam yolu), `PDM_ALIAS`, `PDM_STORE_PASS` ve `PDM_KEY_PASS` değişkenlerini güvenli ortamda ayarlayın.

```sh
./android/build.sh release
```

Derleme, uygulama kimliğini ve sürümü denetler, `zipalign` ve `apksigner verify` ile sonucu doğrular. Güncelleme için aynı uygulama kimliği ile aynı anahtarı koruyun. Projeyi farklı imzalı veya farklı kimlikli bir kurulumda açmak için önce uygulamanın proje indirme işlevini kullanın.

## Cihazda doğrulama

- Uçak modunda başlatın. İlk derste tuşları çalıp sesli örneği dinleyin.
- Telefonu döndürün. Giriş dersiyle ana görünüm arasında iki yönde geçiş yapın.
- Sandbox'ta bir beste oluşturun. WAV, MIDI ve proje çıktılarında kaydetme konumu seçin. İptal ettikten sonra da tekrar deneyin.
- Kaydettiğiniz projeyi dosya seçicisiyle açın. Düzenlemenin ve seslerin korunduğunu denetleyin.
- Yazdırma önizlemesini ve PDF'ye kaydetmeyi kontrol edin.
