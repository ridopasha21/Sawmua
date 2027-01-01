# Yıl sonu güncellemesi (2026 → 2027)

## 31 Aralık 2026 itibarıyla

- 0, 0b ve 1 tamamlandı. 2026 ağacı ve fasıl dosyaları arşivde. [12174 kaynakları ve kontrol tablosu](../kaynak/2027/12174-denetim.md) 2027 kod, başlık, tanım ve ölçü aktarımını belgeliyor. Resmî korelasyon bulunmadığından adaylar uygulama karşılaştırması olarak işaretlendi.
- 12203 ve 12204 sayılı Kararlar ve [yeni ithalat tebliğleri](https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M3.htm) yayımlandı. 31 Ocak 2027 dahil geçici maddeler nedeniyle yalnız yeni tablodan oran okunamaz. GTİP, menşe, dipnot, ek mali yükümlülük ve işlem tarihi birlikte doğrulanmalı. Ukrayna için ayrı sütun ve kota kapsamı kontrol edilmeli. 12210, 30 Ocak 2027 için ayrıca gözden geçirilmeli.
- [GV ve İGV aktarımı](../kaynak/2027/vergiler/README.md) 01.01.2027 itibarıyla yürürlükteki listeleri ve ocak geçişini içerir. ÖTV ve KDV'den yalnız yeniden doğrulanan gruplar gelir; ÖTV (IV) sayılı liste 01.01.2027'de işlendi, dört kod doğrulanmadı ([kontrol kaydı](../kaynak/2027/otv-iv.md)). (I), (II) ve (III) listeler de işlendi ([kontrol kaydı](../kaynak/2027/otv-i-iii.md)); alkol, puro, nargile tütünü ve makaronun 4 Ocak sonrası tutarı GİB listesini bekliyor, (I) liste ve sigara 30.06.2027'de yeniden kontrol edilir. 2027 işlemlerinde 2026 oranlarıyla doldurma düğmesi kapalıdır.
- Diğer mevzuat, gözetim, ÜGD, kota ve korunma önlemleri ayrı çalışmada kontrol ediliyor.

## Bakım notları

TGTC yıl içi değişiklikleri: 2026'da 11507 sayılı Karar `scripts/apply-tgtc-11507.py` ile işlendi. `data/tgtc-degisiklik.js` 2027 için sıfırlandı (kaldirilan: {}, eklenen: []). İGV ülke sütunları: 2027 İGV.zip gelince `python3 scripts/import-igv-ulkeler.py <zip> --baslangic … --bitis … --kontrol … --karar … --url …`. Kullanılmış eşya: 2027 İthalat tebliği (…/9) çıkınca Ek-1 `scripts/kullanilmis-ocr/` ile yeniden okunur (ek Word olarak inerse ondan). Sanayi kontenjanları: 2027 için RG'de çıkacak “Bazı Sanayi Ürünlerinin İthalatında Tarife Kontenjanı” Kararları `data/sanayi-kontenjan.js`'e yeni Karar olarak eklenir; 2026 Kararları dönem sonunda (31.12.2026 veya 15.2.2027) kendiliğinden düşer. III sayılı liste (alkol, tütün): GİB'in Ocak 2027 “12/3 uyarınca güncellenen liste” PDF'i gelince `data/ucuncu-liste.js` satırlarına yeni dönem eklenir (eski dönem `bitis` ile kapanır). Ürün güvenliği: yeni MevzuatNo'lar `scripts/import-urun-guvenligi.py` içindeki TEBLIGLER haritasına yazılır, PDF'ler `scripts/veri/urun-guvenligi/`'ne indirilir, betik yeniden çalıştırılır; satır sayısı ile en büyük sıra numarası karşılaştırılır.

## Sıra

Her adımda resmî dosya indirilir, SHA-256 kaydedilir, çıktı PR'da önce/sonra sayılarıyla gösterilir. Eşleştirme ve oran tahmin edilmez.

0. **2026'yı arşive al** (yeni veri yazılmadan ÖNCE, bir kez): `node scripts/donem-arsivle.mjs 2026`. 2026'nın kodları, ÖTV/KDV ve ülke tabloları `data/arsiv/2026/` altına kopyalanır, `data/donemler.js` oraya bakar. Böylece Aralık tarihli işlemler Ocak'ta da kendi oranlarıyla hesaplanır. Atlanırsa 2026 verisinin üzerine yazılır.
0b. **2026 tarife ağacını arşive al** (yeni cetvel yazılmadan ÖNCE, bir kez): `node scripts/tarife-yili.mjs arsivle 2026`. Ağaç ve bölüm başlıkları `data/arsiv/2026/tarife/` altına kopyalanır; `tarife-yil/` sayfası 2026’yı oradan açar. 0. adımdaki betik ağacı kapsamaz. Atlanırsa `tests/korelasyon.test.js` durur.
1. **TGTC 2027** (Ticaret Bakanlığı, “Cumhurbaşkanı Kararı (BKK)” sayfası, ZIP):
   - `python3 scripts/import-tgtc.py <2027-TGTC.zip>` → `data/tgtc/` (paketin yılı ve klasör adı fark etmez; 97 fasılın tamamı bulunmazsa ya da koda benzeyen bir hücre okunamazsa betik durur)
   - `node scripts/export-tgtc-kodlari.mjs` → `data/tgtc-kodlari.js`
   - 474 vergi hadleri: resmî 2027 ZIP'inin `scripts/import-vergi-haddi.py` betiğiyle, yıl/karar/RG/URL/SHA-256 parametreleri verilerek ayrı yıl dosyası oluşturulur. `modules/vergi-haddi.js` içine yeni yılın dosyası açıkça tanımlanır; 2026 korunur. 3351 m.2/3 değişiklikleri ayrıca doğrulanır. Bilinmeyen had sıfır sayılmaz.
   - `python3 scripts/import-tarife-ogretim.py <2027-TGTC.zip> --karar <sayı> --rg "<tarih / sayı>" --yururluk 2027-01-01 --url <adres>` → `data/tarife/`
   - `python3 scripts/import-tarife-agac.py <2027-TGTC.zip>` → `data/tarife/agac/` (tarife ağacı); ardından `node scripts/karistirma-dizini.mjs`
   - `node scripts/tarife-yili.mjs ekle 2027 [resmi-tablo.json]` → 2027 yıl seçimine girer, 2026 → 2027 farkı `data/tarife/korelasyon/2026-2027.json` olarak üretilir. Betiğin yazdığı sayılar PR’a konur ve en az 10 kod resmî metinle elle karşılaştırılır. Bakanlık korelasyon tablosu yayımlarsa ikinci girdi olarak verilir; yalnız o satırlar “resmî eşleştirme” diye görünür. Tablo yoksa karşılıklar “bölündü”, “tanımı aynı”, “aday” ya da “karşılığı doğrulanmadı” diye ayrılır.
   - Yıl içinde cetvel değişirse: eski ağacın kopyası alınır, `node scripts/tarife-yili.mjs karsilastir <eski> data/tarife/agac data/tarife/korelasyon/<yıl>-ici.json` çalıştırılır ve `data/tarife/yillar.json` içindeki `gecisler` listesine karar bilgisiyle eklenir (örnek: 11507).
2. **GV ve İGV** (Ticaret Bakanlığı, İthalat Rejimi Kararı ve İGV Kararı konsolide ZIP'leri):
   - `python3 scripts/import-gv-igv.py <rejim.zip> <igv.zip> --baslangic-gv 2027-01-01 --baslangic-igv 2027-01-01 --bitis 2027-12-31 --kontrol <gün> --karar-gv <sayı> --karar-igv <sayı> --url-gv <adres> --url-igv <adres>`
   - `python3 scripts/import-tarim-payi.py <rejim.zip> --yil 2027 --baslangic <gün> --kontrol <gün> --url <adres>`; çıkan dosya `data/donemler.js` içinde döneme `tarimPayi` olarak bağlanır. Dipnot metni değişirse `modules/tarim-payi.js` içindeki kurallar da yenilenir.
   - `python3 scripts/import-ozgul-gv.py <rejim.zip> --yil 2027 --kontrol <gün> --url <adres>`; çıkan dosya döneme `ozgulGv` olarak bağlanır. Artan vergide geçici madde varsa iki yılın listesi sütun sütun karşılaştırılır (sütun numarasının ülkesi yıldan yıla değişir); artan kod çıkarsa eski oranı ayrıca işlenir.
     → yeni `data/gumruk-2027.js` ve `data/gumruk-donemleri.js`. **`data/gumruk-2026.js` silinmez:** 2026 tarihli işlemler oranını oradan almaya devam eder.
   - `python3 scripts/import-gv-ulkeler.py <rejim.zip> --baslangic 2027-01-01 --bitis 2027-12-31 --kontrol <gün> --karar <sayı> --url <adres>`
   - `python3 scripts/import-igv-ulkeler.py <igv.zip> --baslangic 2027-01-01 --bitis 2027-12-31 --kontrol <gün> --karar <sayı> --url <adres>`
   - `kosullu.json` (V–VII sayılı listeler) tek dönemliktir: 2027 işlenince 2026 tarihinde “Kontrol et” yazar. Ülke tablolarının 2026 hâli arşivden okunur.
   - **`data/donemler.js`:** 2027 için üç içe aktarma satırı ve bir dönem kaydı eklenir (2026 satırlarının aynısı, yıl 2027; örnek `tests/donemler.test.js`). Bu kayıt eklenmeden 2027 oranları açılmaz.
   - `data/tgtc-degisiklik.js` sıfırlanır (`kaldirilan: {}`, `eklenen: []`, `yururluk: ''`).
   - Metinlerdeki sabit madde atıfları (“3351 m.2/2”, “3351 m.2/6”) yeni kararla karşılaştırılır.
   - Ülke grupları (`modules/mense.js` → `ULKELER`, GTS hariç sektörleri) yeni kararın EK-1'iyle karşılaştırılır.
   - Elle yenilenen tarih sınırları: `modules/special.js` (`TEA_WINDOW`), `modules/kultur-kesintisi.js` (`kapsananTarih`), `data/kkdf-vadeli.js`, `data/sanayi-kontenjan.js`, `data/ucuncu-liste.js`, `data/otv-ozel-listeler.js`, `data/rates.js`. Her biri kaynağı okunduktan sonra uzatılır.
3. **ÖTV ve KDV** (GİB oran listeleri): `data/ithalat-otv-kdv.js` içindeki `KAYNAKLAR` (boyut, SHA-256, son değişiklik) yeniden kontrol edilir; liste değiştiyse satırlar güncellenir. `KONTROL.checkedThrough` 2027-12-31 yapılır.
   - Yeni TGTC'de bölünen veya birleşen kodlar için ÖTV/KDV önekleri gözden geçirilir.
4. **Gözetim** (Mevzuat Bilgi Sistemi): `scripts/gozetim-tarayici.js` tarayıcıda yeniden çalıştırılır, `scripts/veri/gozetim/` güncellenir, `python3 scripts/import-gozetim.py --kontrol <gün>`. TGTC dışı kod sayısı (`meta.tgtcDisi`) yeni cetvelle yeniden hesaplanır.
4a. **İzne tabi eşya** (2027 ithalat tebliğleri, MBS): yeni MevzuatNo'lar `scripts/import-ithalat-izin.py` içindeki `TEBLIGLER` ve `GENEL` haritalarına yazılır (tebliğ no, kurum, belge, rejim ve notlar yeni metinle karşılaştırılır), `--indir` ile kaynaklar yenilenir; KSS (…/17) ekleri MBS'deki zip'ten. Kod listesi değişen tebliğde test örnekleri güncellenir.
4b. **EMY dipnotları:** 2027 rejim ZIP'i işlenince `emyDipnotlari` dipnot kalıplarını yeniden yakalıyor mu kontrol edilir (test: otomobil, fındık, çay, DTÖ dışı ülkeler). Tütün Fonu ve korunma `RG_GUNCELLEME` kayıtları yeni listeyle karşılaştırılır.
4c. **Listelerin dönemi:** `urun-guvenligi.json`, `ithalat-izin.json` ve `kullanilmis.json` içindeki `meta.donem` yeni yılı göstermeli. İlk ikisini betik tebliğ numarasından yazar; `kullanilmis.json` için elle yazılır (`donem`, `teblig`, `rg`, `url`, `mevzuat`, `kontrol`); Araştırma ve Sörf’teki kullanılmış eşya satırı tebliğin adını, adresini, kıymetleri ve yaş sınırlarını buradan alır. Ayrıca yeni tebliğin 4, 5, 6, 7, 8, 9 ve 11. maddeleri, geçici maddesi, Ek-1 dipnotları ve başvuru belgeleri `modules/kullanilmis-rehber.js`, `modules/kullanilmis-panel.js` ve `data/rehberler.js` içindeki anlatımla karşılaştırılır; (c) dipnotu değişmişse hesap yapılmaz, dilimler elle yenilenir. Liste OCR ile okunursa son satırlar ve sayfa sonu özellikle kontrol edilir (2026’da 14 kod yanlış okunmuştu). Yazılmazsa 2027 tarihinde “Kontrol et” görünmeye devam eder. Yeni Ek-1, `KULLANILMAZ_FASILLAR` (`modules/kullanilmis.js`) içindeki bir fasıldan kod taşırsa birim testi bunu söyler; o fasıl listeden çıkarılır.
4d. **TEV Doğar mı? (Menşe):** `data/mense/tev.js` yeniden okunur: PEM Matrisi ve TEV yazısının yenisi, tam kümülasyonu genişleten ülkelerin yeni duyurusu (`TAM_GENIS`), AB ve EFTA tablolarında değişen hücreler (`MATRIS_BELIRSIZ`), 1.1.2027’de başlayan Ukrayna indirimi, Mısır’da eski kuralların sürüp sürmediği, Tunus’un geçişi, 3350 sayılı Karar m.9/5 ile DİR Tebliği m.33’ün yeni metni. Hepsi okunmadan `GECERLI` ileri alınmaz; sonrası ekranda uyarıyla görünür.
5. **Testler:** Sabit 2026 tarihli testler kendi verileriyle kalır. Yeni yıl için en az bir GV, İGV, ÖTV, KDV ve gözetim örneği eklenir; `tests/veri-kapsami.test.js` yeni bitişe göre güncellenir. Tarayıcı testleri `e2e/ortak.js` içindeki sabit günde (`BUGUN`) çalışır; yeni yılın verisi işlenince bu gün de yeni yıla alınır.
6. **Belgeler:** `CHANGELOG.md`, gerekirse `docs/ortak-calisma.md` içindeki “Vergi verisi ve dönemler”; mevzuat dizininde yeni kararların kaydı.

Araştırma kartı: yeni cetvelden kalkan bir kod, eski tarih seçiliyken o yılın ağacından açılır (`kart/app.js` → `eskiDonemKaydi`). Bunun için eski yılın ağacı arşivde olmalı (`scripts/tarife-yili.mjs arsivle <yıl>`); yoksa kart tanımı “arşivde bulunamadı” diye gösterir.

## Yapılmayacaklar

- 2026 oranları 2027 tarihine kopyalanmaz. Yeni karar işlenene kadar uyarı görünür; alan elle ya da kullanıcının bastığı “2026 oranlarıyla doldur” düğmesiyle dolar. Yeni dönem eklenince düğme kapanır; `tests/gecen-yil.test.js` ve `e2e/gecen-yil.spec.js` tarihleri bir yıl ileri alınır.
- Doğrulama penceresi, kaynak okunmadan ileri alınmaz.

### 2027 – 474 vergi haddi
12174 sayılı Karar'ın Bakanlık Excel paketi RAR5 biçiminde yayımlandı. Özgün arşiv, iki resmî bağlantı, SHA-256, örnek PDF karşılaştırmaları ve aktarım komutu `kaynak/tgtc/2027/KAYNAKLAR.md` içinde. `scripts/import-vergi-haddi.py` ZIP ve RAR5 okuyabilir. `data/vergi-haddi-2027.js` ayrı dosyadır; 2026 ve 11507 korunur. 2027 vergi haddi yalnız bilgi alanıdır. Yeni GV+İGV tavanı ayrıca doğrulanmadan gösterilmez. 2027 ağaç ve vergi dönemini açan #411 yayında; hadler bu döneme ayrı bilgi olarak bağlanır.
