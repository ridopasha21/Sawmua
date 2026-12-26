# Yıl sonu güncellemesi (2026 → 2027)

Bütün otomatik oranlar **31.12.2026'ya kadar** doğrulandı. Vergiye esas tarih artık kendiliğinden bugünle dolduğu için 1 Ocak 2027'den itibaren her sayfada şu uyarı çıkar: “Otomatik oranlar 31.12.2026 tarihine kadar doğrulandı … yeni yılın kararları ve cetveli henüz işlenmedi; oranlar kendiliğinden gelmez ve önceki yıldan taşınmaz.” Uyarının kaynağı `modules/veri-kapsami.js`. Aşağıdaki adımlar bitince `KAPSAM.bitis` yeni tarihe kendiliğinden geçer.

Beklenen yayın: 2027 TGTC, İthalat Rejimi Kararı ve İGV Kararı (3350 ve 3351 yerine yeni karar çıkabilir ya da yalnız değiştirilebilir; geçen yılbaşında değiştirildi), Resmî Gazete'nin 29–31.12.2026 tarihli mükerrer sayıları. Gözetim ve ürün güvenliği tebliğleri de genellikle 31 Aralık'ta yenilenir. TGTC yıl içi değişiklikleri: 2026'da 11507 sayılı Karar `scripts/apply-tgtc-11507.py` ile işlendi. 2027 paketi gelince `data/tgtc-degisiklik.js` 2027 için sıfırlanır (kaldirilan: {}, eklenen: []). İGV ülke sütunları: 2027 İGV.zip gelince `python3 scripts/import-igv-ulkeler.py <zip> --baslangic … --bitis … --kontrol … --karar … --url …`. Kullanılmış eşya: 2027 İthalat tebliği (…/9) çıkınca Ek-1 `scripts/kullanilmis-ocr/` ile yeniden okunur (ek Word olarak inerse ondan). Sanayi kontenjanları: 2027 için RG'de çıkacak “Bazı Sanayi Ürünlerinin İthalatında Tarife Kontenjanı” Kararları `data/sanayi-kontenjan.js`'e yeni Karar olarak eklenir; 2026 Kararları dönem sonunda (31.12.2026 veya 15.2.2027) kendiliğinden düşer. III sayılı liste (alkol, tütün): GİB'in Ocak 2027 “12/3 uyarınca güncellenen liste” PDF'i gelince `data/ucuncu-liste.js` satırlarına yeni dönem eklenir (eski dönem `bitis` ile kapanır). Ürün güvenliği: yeni MevzuatNo'lar `scripts/import-urun-guvenligi.py` içindeki TEBLIGLER haritasına yazılır, PDF'ler `scripts/veri/urun-guvenligi/`'ne indirilir, betik yeniden çalıştırılır; satır sayısı ile en büyük sıra numarası karşılaştırılır.

## Sıra

Her adımda resmî dosya indirilir, SHA-256 kaydedilir, çıktı PR'da önce/sonra sayılarıyla gösterilir. Eşleştirme ve oran tahmin edilmez.

0. **2026'yı arşive al** (yeni veri yazılmadan ÖNCE, bir kez): `node scripts/donem-arsivle.mjs 2026`. 2026'nın kodları, ÖTV/KDV ve ülke tabloları `data/arsiv/2026/` altına kopyalanır, `data/donemler.js` oraya bakar. Böylece Aralık tarihli işlemler Ocak'ta da kendi oranlarıyla hesaplanır. Atlanırsa 2026 verisinin üzerine yazılır.
0b. **2026 tarife ağacını arşive al** (yeni cetvel yazılmadan ÖNCE, bir kez): `node scripts/tarife-yili.mjs arsivle 2026`. Ağaç ve bölüm başlıkları `data/arsiv/2026/tarife/` altına kopyalanır; `tarife-yil/` sayfası 2026’yı oradan açar. 0. adımdaki betik ağacı kapsamaz. Atlanırsa `tests/korelasyon.test.js` durur.
1. **TGTC 2027** (Ticaret Bakanlığı, “Cumhurbaşkanı Kararı (BKK)” sayfası, ZIP):
   - `python3 scripts/import-tgtc.py <2027-TGTC.zip>` → `data/tgtc/` (paketin yılı ve klasör adı fark etmez; 97 fasılın tamamı bulunmazsa ya da koda benzeyen bir hücre okunamazsa betik durur)
   - `node scripts/export-tgtc-kodlari.mjs` → `data/tgtc-kodlari.js`
   - `python3 scripts/import-tarife-ogretim.py <2027-TGTC.zip> --karar <sayı> --rg "<tarih / sayı>" --yururluk 2027-01-01 --url <adres>` → `data/tarife/`
   - `python3 scripts/import-tarife-agac.py <2027-TGTC.zip>` → `data/tarife/agac/` (tarife ağacı); ardından `node scripts/karistirma-dizini.mjs`
   - `node scripts/tarife-yili.mjs ekle 2027 [resmi-tablo.json]` → 2027 yıl seçimine girer, 2026 → 2027 farkı `data/tarife/korelasyon/2026-2027.json` olarak üretilir. Betiğin yazdığı sayılar PR’a konur ve en az 10 kod resmî metinle elle karşılaştırılır. Bakanlık korelasyon tablosu yayımlarsa ikinci girdi olarak verilir; yalnız o satırlar “resmî eşleştirme” diye görünür. Tablo yoksa karşılıklar “bölündü”, “tanımı aynı”, “aday” ya da “karşılığı doğrulanmadı” diye ayrılır.
   - Yıl içinde cetvel değişirse: eski ağacın kopyası alınır, `node scripts/tarife-yili.mjs karsilastir <eski> data/tarife/agac data/tarife/korelasyon/<yıl>-ici.json` çalıştırılır ve `data/tarife/yillar.json` içindeki `gecisler` listesine karar bilgisiyle eklenir (örnek: 11507).
2. **GV ve İGV** (Ticaret Bakanlığı, İthalat Rejimi Kararı ve İGV Kararı konsolide ZIP'leri):
   - `python3 scripts/import-gv-igv.py <rejim.zip> <igv.zip> --baslangic-gv 2027-01-01 --baslangic-igv 2027-01-01 --bitis 2027-12-31 --kontrol <gün> --karar-gv <sayı> --karar-igv <sayı> --url-gv <adres> --url-igv <adres>`
     → yeni `data/gumruk-2027.js` ve `data/gumruk-donemleri.js`. **`data/gumruk-2026.js` silinmez:** 2026 tarihli işlemler oranını oradan almaya devam eder.
   - `python3 scripts/import-gv-ulkeler.py <rejim.zip> --baslangic 2027-01-01 --bitis 2027-12-31 --kontrol <gün> --karar <sayı> --url <adres>`
   - `python3 scripts/import-igv-ulkeler.py <igv.zip> --baslangic 2027-01-01 --bitis 2027-12-31 --kontrol <gün> --karar <sayı> --url <adres>`
   - `kosullu.json` (V–VII sayılı listeler) tek dönemliktir: 2027 işlenince 2026 tarihinde “Kontrol et” yazar. Ülke tablolarının 2026 hâli arşivden okunur.
   - **`data/donemler.js`:** 2027 için üç içe aktarma satırı ve bir dönem kaydı eklenir (2026 satırlarının aynısı, yıl 2027; örnek `tests/donemler.test.js`). Bu kayıt eklenmeden 2027 oranları açılmaz.
   - `data/tgtc-degisiklik.js` sıfırlanır (`kaldirilan: {}`, `eklenen: []`, `yururluk: ''`).
   - Metinlerdeki sabit madde atıfları (“3351 m.2/2”, “3351 m.2/6”) yeni kararla karşılaştırılır.
   - Ülke grupları (`modules/mense.js` → `ULKELER`, GTS hariç sektörleri) yeni kararın EK-1'iyle karşılaştırılır.
   - Elle yenilenen tarih sınırları: `modules/special.js` (`TEA_WINDOW`), `modules/kultur-kesintisi.js` (`kapsananTarih`), `data/kkdf-vadeli.js`, `data/sanayi-kontenjan.js`, `data/ucuncu-liste.js`, `data/rates.js`. Her biri kaynağı okunduktan sonra uzatılır.
3. **ÖTV ve KDV** (GİB oran listeleri): `data/ithalat-otv-kdv.js` içindeki `KAYNAKLAR` (boyut, SHA-256, son değişiklik) yeniden kontrol edilir; liste değiştiyse satırlar güncellenir. `KONTROL.checkedThrough` 2027-12-31 yapılır.
   - Yeni TGTC'de bölünen veya birleşen kodlar için ÖTV/KDV önekleri gözden geçirilir.
4. **Gözetim** (Mevzuat Bilgi Sistemi): `scripts/gozetim-tarayici.js` tarayıcıda yeniden çalıştırılır, `scripts/veri/gozetim/` güncellenir, `python3 scripts/import-gozetim.py --kontrol <gün>`. TGTC dışı kod sayısı (`meta.tgtcDisi`) yeni cetvelle yeniden hesaplanır.
4a. **İzne tabi eşya** (2027 ithalat tebliğleri, MBS): yeni MevzuatNo'lar `scripts/import-ithalat-izin.py` içindeki `TEBLIGLER` ve `GENEL` haritalarına yazılır (tebliğ no, kurum, belge, rejim ve notlar yeni metinle karşılaştırılır), `--indir` ile kaynaklar yenilenir; KSS (…/17) ekleri MBS'deki zip'ten. Kod listesi değişen tebliğde test örnekleri güncellenir.
4b. **EMY dipnotları:** 2027 rejim ZIP'i işlenince `emyDipnotlari` dipnot kalıplarını yeniden yakalıyor mu kontrol edilir (test: otomobil, fındık, çay, DTÖ dışı ülkeler). Tütün Fonu ve korunma `RG_GUNCELLEME` kayıtları yeni listeyle karşılaştırılır.
4c. **Listelerin dönemi:** `urun-guvenligi.json`, `ithalat-izin.json` ve `kullanilmis.json` içindeki `meta.donem` yeni yılı göstermeli. İlk ikisini betik tebliğ numarasından yazar; `kullanilmis.json` için elle yazılır (`donem`, `teblig`, `rg`, `url`, `mevzuat`, `kontrol`); Araştırma ve Sörf’teki kullanılmış eşya satırı tebliğin adını, adresini, kıymetleri ve yaş sınırlarını buradan alır. Ayrıca yeni tebliğin 4, 5, 6, 7, 8, 9 ve 11. maddeleri, geçici maddesi, Ek-1 dipnotları ve başvuru belgeleri `modules/kullanilmis-rehber.js`, `modules/kullanilmis-panel.js` ve `data/rehberler.js` içindeki anlatımla karşılaştırılır; (c) dipnotu değişmişse hesap yapılmaz, dilimler elle yenilenir. Liste OCR ile okunursa son satırlar ve sayfa sonu özellikle kontrol edilir (2026’da 14 kod yanlış okunmuştu). Yazılmazsa 2027 tarihinde “Kontrol et” görünmeye devam eder.
5. **Testler:** Sabit 2026 tarihli testler kendi verileriyle kalır. Yeni yıl için en az bir GV, İGV, ÖTV, KDV ve gözetim örneği eklenir; `tests/veri-kapsami.test.js` yeni bitişe göre güncellenir. Tarayıcı testleri `e2e/ortak.js` içindeki sabit günde (`BUGUN`) çalışır; yeni yılın verisi işlenince bu gün de yeni yıla alınır.
6. **Belgeler:** `CHANGELOG.md`, `docs/ortak-calisma.md`; mevzuat dizininde yeni kararların kaydı.

Araştırma kartı: yeni cetvelden kalkan bir kod, eski tarih seçiliyken o yılın ağacından açılır (`kart/app.js` → `eskiDonemKaydi`). Bunun için eski yılın ağacı arşivde olmalı (`scripts/tarife-yili.mjs arsivle <yıl>`); yoksa kart tanımı “arşivde bulunamadı” diye gösterir.

## Yapılmayacaklar

- 2026 oranları 2027 tarihine kopyalanmaz. Yeni karar işlenene kadar uyarı görünür; alan elle ya da kullanıcının bastığı “2026 oranlarıyla doldur” düğmesiyle dolar. Yeni dönem eklenince düğme kapanır; `tests/gecen-yil.test.js` ve `e2e/gecen-yil.spec.js` tarihleri bir yıl ileri alınır.
- Doğrulama penceresi, kaynak okunmadan ileri alınmaz.
