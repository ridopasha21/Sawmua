# Bölümler ve dosyaları

Bir bölümde işe başlamadan önce yalnız o satır okunur. Yeni bölüm eklenince bu tablo ve site aramasının listesi (`data/site-arama.js`) güncellenir. Ayrıntı `docs/ortak-calisma.md` ve `docs/arsiv/` içinde bölüm adıyla aranır.

| Bölüm | Sayfa | Motor | Veri | Not |
|---|---|---|---|---|
| Vergi Masası | `hesap/` | `modules/hesap-motoru.js` | | Hesabı `kemt/calculate.js` yapar; damping ve korunma yalnız uyarı olarak görünür, tutara eklenmez. Tarım payı: `modules/tarim-payi.js`, `data/tarim-payi-2026.js`; EMY satırında durur |
| Araştırma | `kart/` | `modules/izahname.js` | `data/tarife/izahname/` | İzahname metni `kaynak/izahname/NN.txt`’den `scripts/izahname.py` ile üretilir; Genel Yorum Kuralları ve bölüm açıklamaları `kaynak/izahname/genel/` → `data/tarife/izahname-genel/`. GTİP, eşya adı ve mevzuat tek kutuda, sonuçlar türüne göre ayrı. Ne sormalı (`kart/soru.js`, `modules/ayirt-edici.js`), Gerekçe sayfası (`kart/gerekce.js`), Kararlarım (`modules/kararlar.js`, yalnız tarayıcıda) |
| Takip listem | `kart/` (ayrı sayfası yok) | `modules/takip.js`, `modules/gtip-karti.js` (`takipFarki`) | yalnız tarayıcıda (`sawmua-takip-v1`) | Vergi ve önlem özeti saklanır, sonraki açılışta karşılaştırılır. Özetin yazılışı değişirse `OZET_SURUMU` artırılır; yoksa herkese yanlış “değişti” çıkar. Okunamayan ya da dönemi dolan liste fark sayılmaz |
| Yıllara göre tarife | `tarife-yil/` | `modules/korelasyon.js`, `modules/tarife-agaci.js` | `data/tarife/yillar.json`, `data/tarife/korelasyon/` | 26.12.2026, proje sahibinin isteği. Yıl seçilir, o yılın ağacı gelir; yıllar arası kod değişikliği ağaçta ve Araştırma kartında işaretlenir. Karşılık tahmin edilmez: resmî tablo yoksa hangi ölçüyle bulunduğu yazılır. Yeni yıl `scripts/tarife-yili.mjs`, geçmiş yıllar `scripts/tarife-gecmis.mjs` ile eklenir. Kod, geçişler boyunca izlenip bugünkü olası karşılığı gösterilir; cetveli olmayan yıl “eksik” yazar. Menüde değil; Araştırma ve Tarife çalışma’dan açılır |
| KEMT varakası | `kemt/` | `kemt/calculate.js` | | Yazdırma öncesi kontrol `modules/ikinci-goz.js` |
| GTİP Saptırması Avcısı (Tarife Karşılaştırma) | `avci/` | `modules/avci.js`, aday pozisyonlar `modules/emsal-motoru.js` | `data/btb/`, `data/tarife/karistirma.json` (türetilmiş) | Ölçüm `scripts/avci-olcum.mjs`; motor değişince önce/sonra aynı kümede ölçülür. Alt sınırlar `tests/avci-isabet.test.js` |
| Yabancı Plakalı Taşıtlar | `tasit/` | `modules/tasit.js` | `data/tasit/` | Proje sahibinin açık onayıyla birleştirildi |
| Yolcu Muayenesi | `yolcu/` | `modules/yolcu.js` | `data/yolcu/` | Arayüz `tasit/style.css` bileşenlerini kullanır; proje sahibi “onayımı beklemeden yap” dedi |
| Hızlı Kargo | `kargo/` | `modules/kargo.js` | `data/kargo/` | 24.12.2026, proje sahibinin isteği; Yolcu’nun arayüz bileşenlerini kullanır |
| GTİP Sörfü | `sorf/` | `modules/sorf.js` | Araştırma ile aynı modüller | 20.12.2026, proje sahibinin isteği; cetveli fasıl fasıl gezme, önleme göre süzme, Excel indirme |
| Gümrük Kıymeti | `kiymet/` | `modules/kiymet.js` | `data/kiymet/` | 24.12.2026, proje sahibinin isteği |
| Kullanılmış eşya soruları | `kart/`, `sorf/` (ayrı sayfası yok) | `modules/kullanilmis-panel.js`, `modules/kullanilmis-rehber.js`, `modules/kullanilmis.js` | `data/gumruk/kullanilmis.json` | 26.12.2026, proje sahibinin isteği; kullanılmış eşya satırının içinde yaş, teşvik belgesi ve ağırlığa göre 0970/0962 izni, asgari kıymet ve başvuru yolu. “İkinci el …” aramasıyla açık gelir. Liste dışı kodda yalnız tek cümle (0962) durur, başvuru bölümü “ikinci el …” diye arayana çıkar; canlı hayvan ve bitki, gıda, içki, yem ve tütün fasıllarında satır görünmez (`KULLANILMAZ_FASILLAR`; gösterim tercihidir, tebliğin istisnası değildir) |
| Menşe | `mense/` | `modules/mense-rehber.js`, `modules/mense-tev.js` | `data/mense/` | 24.12.2026, proje sahibinin isteği; anlaşma kayıtları ve PEM Matrisi elle yenilenir. “TEV Doğar mı?” sekmesi (26.12.2026) `data/mense/tev.js` kayıtlarından çalışır |
| Ülke karşılaştırması (“Bütün menşeler”) | `kart/ulke-karsilastirma.js` | `modules/ulke-tutar.js` | `data/gumruk/ulkeler.json`, `igv-ulkeler.json`, `tpsa.json` | 26.12.2026, proje sahibinin isteği. Tutar `hesap-motoru.js`’ten; damping yalnız CIF yüzdesi olan tek kayıtta hesaba girer, kalanı metin olarak yazılır. Birden çok menşe rejiminde her rejim ayrı tutar alır. Vergi Masası’nda damping hâlâ yalnız uyarıdır |
| Petrol muafiyeti (PETR1, PETR2) | `kart/`, `sorf/` (ayrı sayfası yok) | `modules/petrol.js`, `modules/petrol-panel.js`, `modules/petrol-hesap.js` | `data/petrol-muafiyeti.js` | 26.12.2026, proje sahibinin isteği; yalnız petrol sondajı ve üretimiyle ilgili 26 GTİP’te bir kapalı satır, diğer kodlarda hiçbir şey (`tests/petrol.test.js`). Kod listesine yalnız cetvel, İzahname ya da vergi kanununun petrolle andığı kod girer. Başta arama ile üretimin vergi farkı tablosu var; veriden türer, elle yazılmaz (`petrolFarki`). Kaynakların çeliştiği yükümlülük “Doğrulanmadı” yazılır. Kıymet girilince tutar farkı `petrolTutarlari` ile çıkar: oran ve matrah `hesap-motoru.js`’ten, sonuç satırlardan; “Doğrulanmadı” toplama girmez, TRT ve kültür kesintisi üç sütunda da dışarıda |
| Muayene Rehberi (İhracat ve Özel Rejimler; Transit ve NCTS) | `muayene-rehber/` | `modules/muayene-rehber.js`, `modules/muayene-rehber-transit.js` | `data/muayene-rehber/` | 25.12.2026, proje sahibinin isteği; dosya düzeni `docs/muayene-rehber-2.md` |
| Site araması | her sayfa (`index.html` en üst, diğerlerinde “Ara” düğmesi) | `modules/site-arama.js`, ekran `modules/site-arama-ekran.js`, adresten yer açma `modules/yer-ac.js` | `data/site-arama.js` | 26.12.2026, proje sahibinin isteği. Yeni sayfa, sekme ya da hesap formu bu listeye bir satırla eklenir; unutulursa `tests/site-arama.test.js` durur. Eşya adını `modules/gtip-ad-arama.js`, belgeyi `modules/mevzuat-kutuphane.js` arar |
| Mevzuat | `mevzuat/` | `modules/mevzuat-kutuphane.js` | `data/mevzuat/` | 23.12.2026, proje sahibinin isteği; belgeler arası dayanak, değişiklik, kaldırma ve atıf bağları |
| Akademi | `akademi/` | `modules/akademi.js` | `data/akademi/` | 24.12.2026, proje sahibinin isteği: görevde yükselme, gümrük müşavirliği ve müşavir yardımcılığı sınavları. Denetim `node scripts/akademi-denetle.mjs`; soru eklemeden önce `docs/ortak-calisma.md`’deki Akademi kaydı okunur |
| Sesli anlatım | `akademi/` (ders, özet) ve `mevzuat/` (belge, madde) | `modules/sesli.js` (oynatıcı ve çubuk), `modules/sesli-metin.js` (okunuş, parçalama, hız ölçümü) | yok | 27.12.2026, proje sahibinin isteği. Tarayıcının kendi sesi (Web Speech API). Yeni kısaltmanın okunuşu `KISALTMA` listesine yazılır. Safari 2 değerini en yüksek hıza çevirir; bu yüzden orada hız, cümle süresi ölçülerek ayarlanır. iPhone’da ekran kilitlenince ses kesilebilir |
| Oyunlar | `oyunlar/` | aşağıda | aşağıda | |

## Oyunlar

- GTİP Arena: `oyunlar/arena.js`, `modules/oyunlar-arena.js`, sorular `data/oyun-arena.js`. Üç boyutlu sahneler `oyunlar/3d/`.
- Bavul Röntgeni: `oyunlar/xray.js`, motor `modules/xray-motor.js`, eşyalar `data/xray/`.
- Ustalık haritası: `modules/ustalik.js`.
- Mevzuat oyunları: `modules/oyunlar-mevzuat.js`, sorular `data/oyun-mevzuat.js`.
- “Madde Madde”, “Rejim Dedektifi” ve “Genelge Ne Diyor?” soruları: `data/mevzuat-soru/`. Kanun ya da Yönetmelik metni yenilenince `node scripts/mevzuat-soru-denetle.mjs --askiya`.

Menüde olmayan sayfalar silinmedi.

Sesli rehber: Akademi ve Mevzuat'a ek olarak Muayene, Gümrük Kıymeti, Menşe, Hızlı Kargo, Yolcu ve Taşıt'ın seçili rehber sekmelerinde “Rehber metnini dinle” bulunur. Bunlar cihazın Türkçe konuşma sesini kullanır. Formlar ve kullanıcıya özel sonuçlar okunmaz. Hukuki Güvence'deki sesler önceden üretilmiş kayıt olarak çalınır. Kaynak metin ve atıf kaydın yanında yer alır.
