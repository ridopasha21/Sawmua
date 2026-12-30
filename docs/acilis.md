# Ana sayfanın açılış filmi

## Yolculuk

Altın konteyner önce ıslak yolda çekicinin dorsesindedir. Kamera limanda suya yaklaşır. Bulutların üstünde aynı yük kapalı kargo uçağındadır. Lokomotifi takip eden kamera tekrar konteynere döner. Yörüngeden görünen ufukta tam yazı logosu belirir. Altındaki cümle her gösterimde doğrudan ana sayfadaki `.hero .muted` öğesinden alınır.

Dört planın her biri 32 kare, yörünge planı 38 karedir. Saniyede 24 kareyle toplam 166 kare yaklaşık 6,92 saniye sürer. Logo medya saatine bağlıdır. Oynatıcı filmin sonunda fare ve dokunma olaylarını hemen sayfaya bırakır, görüntü 550 ms içinde sayfaya karışır. Geç düğmesi, ekran dokunuşu, tuş veya kaydırma bu sırayı beklemeden sayfayı açar.

## Oynatıcı ve sınırlar

- İlk kararı `index.html` verir. Site içinden dönüş, geri düğmesi, sayfa içi hedef ve çevrimdışı bağlantıda film başlamaz. Açılış modülü bir saniyede gelmezse ya da beklerken sayfayla etkileşime geçilirse kapak kalkar.
- `anasayfa.js` ve `modules/animasyon.js` mevcut anahtarı ve `sawmua-animasyon` tercihini kullanır. Anahtarın kapalı olması veya cihazda hareketin azaltılmış olması filmi yükletmez. Açık bir kullanıcı tercihi cihaz varsayılanından önceliklidir.
- `anasayfa-yolculuk.js` genişlik/yükseklik oranı 1,22'nin altındayken dikey, diğer durumlarda yatay filmi seçer. Her gösterimde bir dosya istenir. WebGL, Web Worker ve sayfa metnini resme çevirme işlemi gerekmez.
- Veri tasarrufu, 3G veya daha yavaş bağlantı, bildirilen bellek en çok 2 GB, en çok iki mantıksal işlemci veya VP9 desteği yoksa video istenmez. Kısa logo gösterilir. Bilgi vermeyen tarayıcılarda gerçek oynatma izlenir.
- Otomatik oynatma engellenirse, medya açılamazsa, ilk kare gecikirse veya ilk 48 kareden itibaren kayıp oranı %40'ı aşarsa kısa logo devreye girer. Başlamış videoda 900 ms süren tamponlama sayfayı açar. Arka plana geçmek de oynatmayı sonlandırır.

## Kaynak ve kullanım hakları

| Varlık | Kaynak ve kullanım |
| --- | --- |
| Çekici, gemi, uçak, tren ve 40 ayaklık konteyner | Projenin `modules/yolculuk.js` içindeki özgün ölçülü ağları. Bu sürümde kokpit, kapalı kargo kapağı, kabin, jant ve çamurluklar güncellendi. |
| Ay | Depodaki `ay.webp`, projenin `scripts/ay-dokusu.py` betiğiyle üretilmiş sentetik krater dokusu. |
| Gökyüzü, bulut, kent, deniz, asfalt, ray, yörünge, ışık ve kaplamalar | `scripts/acilis/` içinde bu çalışma için yazılmış işlemsel çizimler. Hazır film, fotoğraf, model veya doku paketi kullanılmadı. |
| Tam yazı logosu ve kare | Mevcut [marka kimliği](../assets/marka/KIMLIK.md) ve `assets/marka/logo-koyu.svg`. Liberation Sans Bold glifleri [SIL Open Font License 1.1](https://github.com/liberationfonts/liberation-fonts) kapsamında vektörleştirilmiş. Siteye font eklenmedi. |
| Yatay ve dikey WebM | Yukarıdaki proje varlıklarından üretilen sessiz VP9 videoları. Müzik veya ses kaydı yok. Yeni bir üçüncü taraf görsel lisansı ya da hizmet aboneliği gerekmiyor. |

Projenin kendi çizimleri ve marka için üçüncü kişilere ek kullanım izni tanımlanmadı. Karşılaştırma videosunun başlıklarında Liberation Sans kullanıldı. Font veya kodlayıcı uygulama dağıtılmıyor.

## Yeniden üretim

Normal site yayını için derleme gerekmez. Yalnızca filmi değiştirmek gerektiğinde Linux üzerinde Node.js, C++17 ve OpenMP destekli g++, Inkscape, ImageMagick ve libvpx-vp9 içeren FFmpeg ile depo kökünden çalıştırın. Çalışma dizini boş olmalı. Betik her iki WebM dosyasını da yeniler.

```sh
bash scripts/acilis/uret.sh "$(mktemp -d)"
```

1. `modeller.mjs` gövde, teker merkezi, normal ve malzeme verilerini metre ölçeğinde dışarı verir. `gok.cpp` uzak atmosferi hesaplar.
2. `film.cpp` perspektif izdüşümü, derinlik testi, temas gölgeleri, yüzey yansımaları, teker dönüşü ve ışık saçılmasını işler. Tekrar eden desenler araç üzerinde sabit kalır. Yol, ışıklar ve raylar taşıtın hızına göre kayar.
3. `uret.sh` yüksek çözünürlüklü kareleri küçültür ve iki film üretir. Finaldeki logo ve alt metin video içine gömülmez. Çekim süreleri değişirse oynatıcıdaki `FINAL` eşiğini ve süre testini de kontrol edin.

## Performans ve doğrulama

Ölçümler Linux üzerinde Chromium 156 ve Playwright ile gerçek saat kullanılarak yapıldı. Her profilde tam oynatma ve atlama ayrı ayrı üçer kez, her seferinde yeni bir tarayıcı bağlamında sınandı. Dosyalar yerel HTTP üzerinden sunuldu. Tarayıcının bildirdiği bağlantı sınıfı, kısa sürüm yerine tam filmi ölçebilmek için 4G olarak sabitlendi. Ağ bant genişliği sınırlanmadı. Sonuçlar gerçek bir mobil şebekenin indirme hızını veya fiziksel bir telefonun işlem gücünü göstermez.

| Ölçüm | Masaüstü | Mobil emülasyon |
| --- | ---: | ---: |
| Görünüm | 1440 × 900, DPR 1 | 390 × 844, DPR 2, dokunmatik |
| Video | 1280 × 720 | 640 × 1280 |
| Boyut | 2.523.585 bayt | 1.254.004 bayt |
| Gezinme başlangıcından ilk kareye | 507,5 ms | 428,3 ms |
| Oynatmadan katmanın kalkmasına | 7,48 sn | 7,50 sn |
| Gezinmeden katmanın kalkmasına | 8,01 sn | 7,94 sn |
| Atlanan kareler, üç oynatmanın toplamı | 5 / 498 | 0 / 498 |
| Geç düğmesine basılmasından sayfanın etkileşime açılmasına | 2,1 ms | 5,2 ms |
| Geç düğmesine basılmasından katmanın kalkmasına | 153,0 ms | 156,5 ms |

Süreler üç ölçümün ortanca değeridir. İlk kare için `requestVideoFrameCallback`, kare kaybı için `getVideoPlaybackQuality`, etkileşim için `pointerdown` ile katmanın `pointer-events: none` durumuna geçmesi arasındaki süre kullanıldı. Görsel karşılaştırma kaydı sabit zaman adımında oluşturuldu ve bu ölçümlere katılmadı.

- `npm run test:unit` ile 913 test geçti.
- `CHROMIUM_EXECUTABLE=/usr/bin/chromium npx playwright test e2e/yolculuk.spec.js --workers=1` ile 13 test geçti. Tam oynatma, otomatik kapanış, ekran dokunuşu, klavye, düğmeler, tercih kalıcılığı, hareket azaltma, eksik video, düşük bellek ve veri tasarrufu yolları sınandı.
- Yerel tarayıcı kontrolleri Chromium ile sınırlı. Fiziksel iOS ve Android cihazlar ile eski bilgisayarlarda ölçüm yapılmadı.
