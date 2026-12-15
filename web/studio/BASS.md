# Parmakla çalınan kontrbas

Pizzicato tekniğinde müzisyen teli parmağıyla çekip bırakır. Stüdyodaki bu seçenek, bir kontrbasın on ayrı notasının kaydını kullanır. Yayla çalınan kontrbas sesi ayrı kalır.

## Kayıtlar ve kullanım izni

Kaynak [VS Chamber Orchestra 2 Community Edition](https://vis.versilstudios.net/vsco-community.html) arşivinin [Solo Contrabass / Pizz](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Contrabass/Pizz) dizinidir.

[Arşivin künyesine](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/README.md) göre kayıtları Versilian Studios / Sam Gossner ve Ivy Audio / Simon Dalzell yaptı. Örnekleri Elan Hickler / Soundemote kesti.

Kayıtlar [CC0 1.0 Universal](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/LICENSE) kapsamında yayımlandı. Bu kapsamda sesleri işleyip uygulamayla birlikte dağıtmak mümkündür. [Yapımcıların notu](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Readme.txt) kaynak gösterilmesini, kayıtların doğrudan satılmamasını ve iyileştirmelerin açık tutulmasını rica ediyor.

## Notalar nasıl elde ediliyor?

Dosya adlarının oktav sayımı uygulamadan bir oktav farklıdır. Örneğin arşivdeki `E0` kaydı, La4 = 440 Hz düzeninde yaklaşık 41 Hz olan Mi1'e karşılık gelir. Uygulama, kontrbasın duyulan sesini esas alır.

| MIDI | Ses | Kaynak dosya |
| --- | --- | --- |
| 28 | Mi1 | `BKCtbss_Pizz_E0_v3_rr1.wav` |
| 31 | Sol1 | `BKCtbss_Pizz_G0_v3_rr1.wav` |
| 34 | Si♭1 | `BKCtbss_Pizz_A#0_v3_rr2.wav` |
| 38 | Re2 | `BKCtbss_Pizz_D1_v1_rr2.wav` |
| 40 | Mi2 | `BKCtbss_Pizz_E1_v3_rr1.wav` |
| 42 | Fa♯2 | `BKCtbss_Pizz_F#1_v1_rr2.wav` |
| 45 | La2 | `BKCtbss_Pizz_A1_v1_rr1.wav` |
| 49 | Do♯3 | `BKCtbss_Pizz_C#2_v1_rr1.wav` |
| 52 | Mi3 | `BKCtbss_Pizz_E2_v1_rr2.wav` |
| 59 | Si3 | `BKCtbss_Pizz_B2_v1_rr1.wav` |

Hazırlık betiği stereo kanalları birleştirir, 26 Hz altındaki uğultuyu azaltır ve ilk 200 milisaniyenin ses düzeyini dengeler. Re2 ve Fa♯2'nin uzun çınlamasını kısaltır. En tiz Sol4, Si3 kaydının sekiz yarım ses yukarı taşınmasıyla elde edilir. Bu hızda da en az iki saniyelik ses kalması için betik Si3'ün ilk 367 milisaniyesini korur ve kalan kısmı titreşim dönemlerine göre üst üste bindirerek uzatır. Kayıtlar, başlangıç ve bitişleri yumuşatıldıktan sonra 16 kHz hızında, karekök dönüşümlü 12 bit örnekler olarak saklanır.

`StudioBass.get(pitch)` 28 ile 67 arasındaki tam sayılar için en yakın kaydı seçer. İnce akort farkını düzeltir ve dört noktalı kübik interpolasyonla çalma hızını ayarlar. Çıktı 44,1 kHz, tek kanallı bir `Float32Array` dizisidir. Diziler önbellekte paylaşıldığı için üzerlerine yazılmamalıdır. Geçersiz girişlerde sonuç `null` olur. Kayıtlar `bass.js` içinde gömülüdür ve çalma sırasında ağ bağlantısı gerekmez.

## Ses bankasını yeniden oluşturma

Betik Python 3, NumPy ve SciPy kullanır. Depo kökünde aşağıdaki komutu çalıştırın.

```sh
python3 scripts/bass.py
```

Betik sabit kaynak sürümünden yalnızca tablodaki WAV dosyalarını indirir. Her dosyanın SHA-256 özetini doğrular ve `web/studio/bass.js` içindeki ses verilerini yeniler. Kayıtlar bilgisayarınızdaysa indirme yapmadan da çalıştırabilirsiniz.

```sh
python3 scripts/bass.py --samples "/kayitlar/Strings/Solo Contrabass/Pizz"
```
