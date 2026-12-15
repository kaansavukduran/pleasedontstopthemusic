# Metalofon atölyesi

Sekiz çubuğun boyunu, sesini ve destek noktalarını yan yana inceleyebilirsin. Bir çubuğa dokununca uygulamanın ses motoru o notayı sentezlenmiş vibrafon tınısıyla çalar. **Ayır** düğmesi keçe, taşıyıcı ve tabanı gösterir. **Montaj** sayfalarında çalgıyı alttan başlayarak kurarsın.

Sürükleyerek döndür, iki parmağınla veya fare tekerleğiyle yakınlaştır. Klavyede yön tuşları döndürür, `+` ve `-` büyütür veya küçültür. `E` parçaları ayırır, `L` etiketleri açar, `C` renkleri değiştirir, `I` seçili parçayı tek başına gösterir. `R` ilk görünüme döner. **Kapat** atölyeden çıkar.

## Uygulamaya bağlama

`web/` altında `model/model.css` stilini ve sırayla `model/three.min.js`, `model/model.js` klasik betiklerini yükle. Hepsi yerel çalışır. WebGL 2 bulunmadığında Canvas aynı geometrinin izdüşümünü çizer.

```js
const dispose = window.openInstrumentModel(document.body, onClose, playNote)
```

`onClose()` kullanıcı kapatınca çağrılır. Uygulama başka bir ekrana geçerken `dispose()` ile atölyeyi ve grafik kaynaklarını doğrudan kaldırabilir. `playNote(midi)` Do₄ ile Do₅ arasındaki doğal sesler için MIDI numarasını alır.

## Modelin sınırları

- Dikdörtgen kesitli ve uçları serbest bir çubukta ilk eğilme kipinin frekansı, malzeme ve kesit aynı kalırsa, yaklaşık olarak uzunluğun karesiyle ters orantılıdır. Taban ses Do₄ için örnek boy 24,4 cm. Geri kalan boylar eşit aralıklı düzende `L = 24,4 × 2^(-(midi − 60)/24)` ile hesaplanır.
- En az hareket eden iki nokta her iki uçtan yaklaşık %22,4 içeridedir. Keçeler bu noktaların altındadır. Kullanılan sesler La₄ = 440 Hz akordunu hedefler. Gerçek ses, malzeme, profil ve işçiliğe de bağlıdır. Yapım örneği akortlu hazır çubuk kullanır.
- Çubuklar düz masada serbestçe durur. Modelde tutucu pim veya rezonans kutusu yoktur. Gösterilen taşıyıcı ve keçe ölçülerini satın aldığın çubuklara göre ayarlaman gerekir.
- Hesapta santimetre ve kilogram kullanılır. Düşey eksen Y’dir. Yoğunluklar ahşap için 620, keçe için 240, alüminyum için 2700 kg/m³ varsayılmıştır. Yuvarlatmalar ve tutkal kütle hesabına girmez. Test statik dengeyi yaklaşık değerlendirir. Darbe, kayma veya eğimli zemindeki davranış için bir sonuç vermez.

## Denetim

Depo kökünde `node web/model/check.cjs` çalıştır. Betik 11 parça grubundaki 27 gövdenin dış kutularını ayrılma boyunca 49 konumda karşılaştırır. Kurulu halde desteği, kütle merkezinin izdüşümünü, her çubuğun iki keçe üzerinde bulunmasını, boy ile perde oranlarını ve öğretim verisini kontrol eder.

## Bağımlılık ve lisans

`three.min.js` dosyası [Three.js r178](https://github.com/mrdoob/three.js/tree/r178) kaynaklarından üretildi. MIT lisansı ve telif bilgileri [THREE-LICENSE.txt](THREE-LICENSE.txt) dosyasındadır. Geometri ve yüzey dokuları uygulama içinde üretilir.

Paketi yeniden oluşturmak için boş bir dizinde aşağıdaki içeriği `bundle.js` olarak kaydet.

```js
export { Scene, HemisphereLight, DirectionalLight, Color, ShadowMaterial, PlaneGeometry, Mesh, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, OrthographicCamera, Vector3, Raycaster, Vector2, WebGLRenderer, PCFSoftShadowMap, PMREMGenerator } from 'three'
export { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
```

```sh
npm install --no-audit --no-fund three@0.178.0 esbuild@0.25.6
./node_modules/.bin/esbuild bundle.js --bundle --format=iife --global-name=PdmThree --minify --legal-comments=inline --outfile=three.min.js
cp node_modules/three/LICENSE THREE-LICENSE.txt
```

Üretilen iki dosyayı birlikte bu dizine kopyala.
