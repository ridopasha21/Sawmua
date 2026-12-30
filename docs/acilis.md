# Ana sayfanın açılış filmi

## Yolculuk

Tır, gemi, tren ve uçak tek bir liman dünyasında bulunur. Kamera önce köprüdeki tırı takip eder. Gemi sağdan kadraja girerken tır soldan tamamen çıkar; gemi öne çıkar. Ardından tren kıyı boyunca sağdan girer, gemi soldan çıkar. Son devirde uçak üst sağdan girerken tren kadrajdan çıkar. Uçakla birlikte ufka yükselen kamera son karelerde aracı da arkada bırakır. Aynı anda yalnız ardışık iki taşıt görülebilir; üçüncüsü girmez, önceki taşıt geri dönmez. Bu sıra görüntü katmanlarının açılıp kapatılmasıyla değil, taşıtların sabit dünya yolları ve ortak teğetli kamera eğrileriyle kurulur.

Film 30 kare/sn hızında 222 kare (7,40 sn) sürer. Son yükselişte görüntü petrol tonuna yumuşakça döner. Her iki kadrajda uçak çıktıktan sonra 6,54 saniyede tam vektör yazı logosu açılır. Yeni slogan konulmadı; ana sayfanın gümrük camiasına hitap eden mevcut açıklaması yerinde kalır. Taşıtlar aynı altın marka işaretini paylaşır; bu bir fiziksel yük aktarma simülasyonu değildir. Oynatıcının atlama, hareket azaltma, veri tasarrufu ve hata durumunda kısa logo korumaları devam eder.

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
| Gökyüzü, bulut, kent, deniz, köprü, ray, ışık ve kaplamalar | `scripts/acilis/` içinde bu çalışma için yazılmış işlemsel çizimler. Hazır film, fotoğraf, model veya doku paketi kullanılmadı. |
| Tam yazı logosu ve kare | Mevcut [marka kimliği](../assets/marka/KIMLIK.md) ve `assets/marka/logo-koyu.svg`. Liberation Sans Bold glifleri [SIL Open Font License 1.1](https://github.com/liberationfonts/liberation-fonts) kapsamında vektörleştirilmiş. Siteye font eklenmedi. |
| Yatay ve dikey WebM | Yukarıdaki proje varlıklarından üretilen sessiz VP9 videoları. Müzik veya ses kaydı yok. Yeni bir üçüncü taraf görsel lisansı ya da hizmet aboneliği gerekmiyor. |

Projenin kendi çizimleri ve marka için üçüncü kişilere ek kullanım izni tanımlanmadı. Karşılaştırma videosunun başlıklarında Liberation Sans kullanıldı. Font veya kodlayıcı uygulama dağıtılmıyor.

## Yeniden üretim

Normal site yayını için derleme gerekmez. Yalnızca filmi değiştirmek gerektiğinde Linux üzerinde Node.js, C++17 ve OpenMP destekli g++, Inkscape, ImageMagick ve libvpx-vp9 içeren FFmpeg ile depo kökünden çalıştırın. Çalışma dizini boş olmalı. Betik her iki WebM dosyasını da yeniler.

```sh
bash scripts/acilis/uret.sh "$(mktemp -d)"
```

1. `modeller.mjs` metre ölçekli gövde, teker merkezi, normal ve malzeme verilerini dışarı verir. `gok.cpp` tek ortak uzak atmosferi hesaplar.
2. `aktarma.cpp` eski `film.cpp` çizicisinin perspektif, derinlik ve son işlem işlevlerini kullanır. Ortak sahnede yol köprüsü, kıyı rayı ve sabit katener, dört ayrı taşıt, su ve aynı dünya koordinatlı gökyüzü çizilir. Tren lokomotif ve iki vagondan oluşan sabit bir kısa dizidir; oynatma sırasında vagon veya araç gizlenmez. Teker dönüşü, gövde kaplamaları, temas gölgesi ve ışık saçılması korunur.
3. `aktarma.cpp` her karede derinlik tamponunda görünen dört taşıtın piksel sayılarını kaydeder. `kadraj-kontrol.mjs` üç ikili geçişi, önceki taşıtın geri dönmemesini, en fazla iki taşıtı ve araçsız finali doğrulamadan üretim tamamlanmaz.
4. `uret.sh` yatay 1280 × 720 ve dikey 640 × 1280 sessiz VP9 videolarını 30 kare/sn hızında üretir. Finaldeki logo video içine gömülmez. Süreler değişirse `FINAL` ve süre testini güncelleyin.

## Performans ve doğrulama

Yeni medya 30 fps olarak üretildi. Önceki sürümün performans ölçümleri bu yeni film için geçerli sayılmaz. Fiziksel iPhone/Android ve eski bilgisayar denetimi ayrıca gereklidir. Oynatıcı bir seferde yalnız bir video ister; dosya açılmazsa veya cihaz/bağlantı yetersizse kısa logo gösterilir.

Her iki filmden çıkarılan doğrulama sonuçları aşağıdadır. Döküm, görünürlüğü geometri aşamasında ölçer; görsel değerlendirme ayrıca yapılır.

| Doğrulama | Masaüstü | Mobil |
| --- | ---: | ---: |
| Boyut | 1280 × 720 | 640 × 1280 |
| Video uzunluğu | 7,400 sn | 7,400 sn |
| Kare sayısı / hız | 222 / 30 fps | 222 / 30 fps |
| VP9 dosya boyutu | 2.041.117 bayt | 1.179.078 bayt |
| Her karede en fazla taşıt | 2 | 2 |

| Kadraj | Yatay kareler (dahil) | Dikey kareler (dahil) |
| --- | --- | --- |
| Yalnız tır | 0–15 | 0–14 |
| Tır + gemi | 16–36 | 15–36 |
| Yalnız gemi | 37–64 | 37–66 |
| Gemi + tren | 65–96 | 67–96 |
| Yalnız tren | 97–113 | 97–113 |
| Tren + uçak | 114–127 | 114–127 |
| Yalnız uçak | 128–181 | 128–194 |
| Araçsız final | 182–221 | 195–221 |

Tam çözünürlükteki 444 render karesinin tamamı derinlik tamponuna göre kontrol edildi. İkili geçişler yalnız ardışık araçlarda gerçekleşiyor; araç kadrajı terk ettikten sonra herhangi bir karede yeniden belirmiyor. 6,54 saniyelik logo eşiği iki kadrajda da araçsız finalden sonra. Ham kare sayımları [yatay CSV](acilis-kadraj-yatay.csv), [dikey CSV](acilis-kadraj-dikey.csv) olarak saklanır.

- FFmpeg her iki 222 karelik videoyu sonuna kadar çözdü. Görselde geçişler ve son logo için kare dizileri incelendi. Sahne değişimi taramasında 0,30 eşiğini aşan sert kesme bulunmadı. Bu sayımlar öznel sinema kalitesinin tek başına garantisi değildir.
- `npm run test:unit`: 916/916 başarılı (üç kadraj testi dahil). `CHROMIUM_EXECUTABLE=<Chromium> npx playwright test e2e/yolculuk.spec.js --workers=1`: son oynatıcı 14/14 başarılı. İlk paralel koşumda geç logo zamanlaması testi sorun gösterdi; doğal bitişte kısa logo tutma ve medya karesiyle eşik kontrolü eklendi, son tek işçili tekrar başarılı.
- Telefon Chromium emülasyonu kullanıldı; fiziksel iPhone/Android ve eski donanım ölçümü yapılmadı. Tam GitHub CI, bağımsız görsel inceleme ve kullanıcı yayım onayı gerekli. Atla ve animasyon tercihi korunur.
