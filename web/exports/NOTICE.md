# MP3 kodlayıcı

Bu uygulama [LAME](https://lame.sourceforge.net/) tabanlı @breezystack/lamejs 1.2.7 kitaplığını kullanır. Alex Zhukov ve katkıda bulunanların çalışması LGPL-3.0 kapsamında dağıtılır. Kodlayıcı ayrı bir JavaScript dosyasıdır. Kullanıcının kitaplıkla ilgili değişiklik ve hata ayıklama hakları saklıdır.

[Resmî npm paketinin](https://registry.npmjs.org/@breezystack/lamejs/-/lamejs-1.2.7.tgz) dist/lamejs.iife.js dosyası burada değiştirilmeden lamejs.js adıyla yer alır. SHA-256 değeri `0be202ec162aa3042d5c5c4e6288ad326cff8cec7312c2894a0a91ad2f9aeda1`.

[Kaynaktaki sürüm](https://github.com/shijinyu/lamejs/tree/1fb0ef5fa177413107e2e107d054a9b994e3f79c) ile eşleşen JavaScript kaynakları, bildirimler ve derleme betikleri [lamejs-source.tar.gz](./lamejs-source.tar.gz) içindedir. Kitaplığı değiştirmek için arşivi açın, bağımlılıkları `pnpm install --frozen-lockfile` ile kurup `pnpm run build` çalıştırın. Üretilen dist/lamejs.iife.js dosyasıyla web/exports/lamejs.js dosyasını değiştirin. Web sürümünü yeniden açın veya ilgili uygulama paketini yeni dosyayla yeniden oluşturun.

[Özgün lisans bildirimi](./LAME-LICENSE.txt) · [LGPL-3.0](./LGPL-3.txt) · [GPL-3.0](./GPL-3.txt)
