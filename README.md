# sawmua · Gümrük Asistanı

Gümrükte işi olan herkes için bağımsız hesaplama, araştırma ve eğitim aracı: muayene memuru, mükellef, gümrük müşaviri, firma ve yolcu.

**Canlı site:** https://ridopasha21.github.io/Sawmua/

> Resmî bir kurum uygulaması değildir. Sonuçlar ön hesaptır; resmî tahakkuk, sınıflandırma kararı veya idari karar yerine geçmez. Tereddütte resmî metin, TARA ve Bağlayıcı Tarife Bilgisi esas alınır.

## Neler var?

Ana sayfanın en üstündeki arama alanı (diğer sayfalarda “Ara” düğmesi) yazılan işi doğrudan açar: “tev” hesap formuna, “telefon getirmek” ilgili soruya, `8517.13` Araştırma’daki koda, “5607” kanuna gider.

| Bölüm | Ne işe yarar? |
|---|---|
| [Vergi Masası](https://ridopasha21.github.io/Sawmua/hesap/) | GTİP ve kıymetten vergiler ve gümrüklenmiş değer: genel vergi, alkol, sigara ve tütün, altın ve ziynet, GK 235/3 |
| [Araştırma](https://ridopasha21.github.io/Sawmua/kart/) | GTİP, eşya adı veya mevzuat araması; bir koda ait vergiler, önlemler, belgeler ve BTB'ler aynı ekranda. Ayrıca Ne sormalı, Gerekçe sayfası ve Kararlarım |
| [KEMT varakası](https://ridopasha21.github.io/Sawmua/kemt/) | Çok kalemli varaka, ürün havuzu, Excel aktarımı, yazdırma öncesi kontrol ve PDF çıktısı |
| [Tarife Karşılaştırma](https://ridopasha21.github.io/Sawmua/avci/) | GTİP saptırması riski ve muayenede bakılacak özellikler |
| [Yabancı plakalı taşıt](https://ridopasha21.github.io/Sawmua/tasit/) | Süre hesabı, yerleşiklik, işlem adımları ve Tebliğ metni |
| [Yolcu muayenesi](https://ridopasha21.github.io/Sawmua/yolcu/) | Muafiyet, tek ve maktu vergi, 235/3 ve 5607 ayrımı |
| [Hızlı kargo](https://ridopasha21.github.io/Sawmua/kargo/) | Kargo ve postayla ithalat, ihracat: beyan yolu, vergi, yasaklar, muayene ve cezalar |
| [Gümrük kıymeti](https://ridopasha21.github.io/Sawmua/kiymet/) | Dersler, kıymet hesabı, yöntem seçimi, örnek olaylar |
| [GTİP Sörfü](https://ridopasha21.github.io/Sawmua/sorf/) | Cetveli fasıl fasıl gezme, önleme göre süzme, Excel'e alma |
| [Mevzuat](https://ridopasha21.github.io/Sawmua/mevzuat/) | Uluslararası anlaşmadan tasarruflu yazıya mevzuat; metin içinde arama ve belgeler arası dayanak haritası |
| [Oyunlar](https://ridopasha21.github.io/Sawmua/oyunlar/) | GTİP, fasıl ve vergi bilgisini deneme; fasıl fasıl ustalık haritası |

Ana sayfadan ayrıca [temel eğitime](https://ridopasha21.github.io/Sawmua/egitim/) (taslak, henüz bir uzman onayından geçmedi) ve [muayene kontrol listesine](https://ridopasha21.github.io/Sawmua/muayene-kontrol/) ulaşılır.

## Kaynak ve tarih ilkesi

1. **Yalnız resmî kaynak.** Oranlar, önlemler ve metinler Resmî Gazete, Mevzuat Bilgi Sistemi, Ticaret Bakanlığı, GİB gibi resmî yayınlardan alınır. Yabancı sınıflandırma emsalleri de resmî AB (EBTI) ve ABD (CROSS) kayıtlarıdır. Ticari mevzuat programlarının içeriği ve kurum içi veri kullanılmaz.
2. **Her kaydın tarihi vardır.** Hesap, vergiye esas tarihe göre yapılır. Kontrol tarihi, kaydın resmî kaynakla en son karşılaştırıldığı gündür; hukuki yürürlük tarihi değildir.
3. **Bilinmeyen oran sıfır sayılmaz.** Kayıt yoksa alan boş kalır veya “işlenmedi” yazar; oran elle girilebilir.
4. **Oran önceki yıldan taşınmaz.** GV, İGV, ÖTV ve KDV için otomatik oranlar şu an **31.12.2026** tarihine kadar doğrulanmıştır. Sonraki tarihlerde, yeni yılın kararları işlenene kadar uyarı çıkar ve oran kendiliğinden gelmez. Güncel sınır [`modules/veri-kapsami.js`](modules/veri-kapsami.js) ile hesaplanır.
5. **Damping ve korunma önlemleri uyarı olarak gösterilir,** vergi tutarına kendiliğinden eklenmez.

## Gizlilik

Site durağandır; hesap tarayıcıda yapılır, sunucuya form verisi gönderilmez. KEMT taslağı ve Vergi Masası kalemleri yalnız açık sekmede; ürün havuzu, takip listesi, Kararlarım, tema, animasyon tercihi ve oyun sonuçları ise tarayıcıda saklanır. Tarayıcı verisi silinirse bunlar da silinir. Ürün havuzunu yedekleme düğmesiyle dışa aktarabilirsiniz.

KEMT çıktısına yazılan kişi bilgileri kaydedilmez. Diğer alanlara gerçek yolcu, kimlik, dosya veya kurum içi bilgi girmeyin.

## Hata bildirme

Yanlış oran, bozuk bağlantı veya hesap hatası için r.kardas@ticaret.gov.tr adresine e-posta yazın ya da [bildirim formunu açın](https://github.com/ridopasha21/Sawmua/issues/new?template=hata-bildir.yml). Form için GitHub hesabı gerekir. Şunları yazın:

- Hangi sayfada oldu, telefonda mı bilgisayarda mı?
- GTİP, vergiye esas tarih ve girilen kıymet (gerçek dosyadan değil, örnek değerle)
- Sitenin gösterdiği sonuç ve beklediğiniz sonuç
- Varsa resmî dayanak: karar veya tebliğ sayısı, Resmî Gazete tarihi, bağlantı

**Formla açılan kayıtlar herkese açıktır.** Kişi bilgisi, pasaport veya beyanname numarası, gerçek dosya görüntüsü ve kurum içi yazı eklemeyin.

Oran düzeltmesi, resmî kaynaktan doğrulandıktan sonra yayımlanır.

## Yerelde çalıştırma ve test

Node.js 22 veya üzeri ve Python 3 gerekir. Site ES modülleri kullandığı için dosyaya çift tıklamak yerine yerel sunucuyla açın:

```sh
python3 -m http.server 8080 --bind 127.0.0.1   # http://127.0.0.1:8080
```

```sh
npm ci
npx playwright install chromium
npm test                # birim testleri, ardından tarayıcı testleri
npm run test:unit       # yalnız birim testleri
npm run test:e2e        # yalnız tarayıcı testleri
```

Aynı testler her PR'da GitHub Actions ile de çalışır. Tarayıcı testleri siteyi yerelde `127.0.0.1:4173` üzerinden açar, canlı siteye bağlanmaz. Testlerdeki tarih ve tutarlar sabit örnektir, güncel tarife teyidi değildir. Linux'ta sistem bağımlılığı eksikse [Playwright rehberine](https://playwright.dev/docs/browsers#install-system-dependencies) bakın; kurulu bir Chromium'un yolu `CHROMIUM_EXECUTABLE` ile verilebilir.

## Belgeler

- [Bakımcı rehberi](docs/bakimci-rehberi.md): projeyi devralmak veya bakımına katılmak için başlangıç noktası
- [Yıl sonu güncellemesi](docs/yillik-guncelleme.md)
- [Değişiklik geçmişi](CHANGELOG.md)
- [Proje sahibinin istekleri ve kuralları](docs/kullanici-istekleri.md)
- [Ortak çalışma notu](docs/ortak-calisma.md)
- [İlk pilotun notları](docs/pilot.md) (15.12.2026, tarihsel; bugünkü kapsamı anlatmaz)
