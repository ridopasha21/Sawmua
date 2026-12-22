# Yıl sonu güncellemesi (2026 → 2027)

Bütün otomatik oranlar **31.12.2026'ya kadar** doğrulandı. Vergiye esas tarih artık kendiliğinden bugünle dolduğu için 1 Ocak 2027'den itibaren her sayfada şu uyarı çıkar: “Otomatik oranlar 31.12.2026 tarihine kadar doğrulandı … yeni yılın kararları ve cetveli henüz işlenmedi; oranlar kendiliğinden gelmez ve önceki yıldan taşınmaz.” Uyarının kaynağı `modules/veri-kapsami.js`. Aşağıdaki adımlar bitince `KAPSAM.bitis` yeni tarihe kendiliğinden geçer.

Beklenen yayın: 2027 TGTC, İthalat Rejimi Kararı ve İGV Kararı (3350 ve 3351 sayılı kararlar yerlerini yenisine bırakabilir ya da yalnız değiştirilebilir; geçen yılbaşında değiştirildi), Resmî Gazete'nin 29–31.12.2026 tarihli mükerrer sayıları. Gözetim ve ürün güvenliği tebliğleri de genellikle 31 Aralık'ta yenilenir. TGTC yıl içi değişiklikleri: 2026'da 11507 sayılı Karar `scripts/apply-tgtc-11507.py` ile işlendi. 2027 paketi gelince `data/tgtc-degisiklik.js` 2027 için sıfırlanır (kaldirilan: {}, eklenen: []). İGV ülke sütunları: 2027 İGV.zip gelince `python3 scripts/import-igv-ulkeler.py <zip> --baslangic … --bitis … --kontrol …`. Kullanılmış eşya: 2027 İthalat tebliği (…/9) çıkınca Ek-1 `scripts/kullanilmis-ocr/` ile yeniden okunur (ek Word olarak inerse ondan). Sanayi kontenjanları: 2027 için RG'de çıkacak “Bazı Sanayi Ürünlerinin İthalatında Tarife Kontenjanı” Kararları `data/sanayi-kontenjan.js`'e yeni Karar olarak eklenir; 2026 Kararları dönem sonunda (31.12.2026 veya 15.2.2027) kendiliğinden düşer. III sayılı liste (alkol, tütün): GİB'in Ocak 2027 “12/3 uyarınca güncellenen liste” PDF'i gelince `data/ucuncu-liste.js` satırlarına yeni dönem eklenir (eski dönem `bitis` ile kapanır). Ürün güvenliği: yeni MevzuatNo'lar `scripts/import-urun-guvenligi.py` içindeki TEBLIGLER haritasına yazılır, PDF'ler `scripts/veri/urun-guvenligi/`'ne indirilir, betik yeniden çalıştırılır; satır sayısı ile en büyük sıra numarası karşılaştırılır.

## Sıra

Her adımda resmî dosya indirilir, SHA-256 kaydedilir, çıktı PR'da önce/sonra sayılarıyla gösterilir. Eşleştirme ve oran tahmin edilmez.

0. **2026'yı arşive al** (yeni veri yazılmadan ÖNCE, bir kez): `node scripts/donem-arsivle.mjs 2026`. 2026'nın kodları, ÖTV/KDV ve ülke tabloları `data/arsiv/2026/` altına kopyalanır, `data/donemler.js` oraya bakar. Böylece Aralık tarihli işlemler Ocak'ta da kendi oranlarıyla hesaplanır. Atlanırsa 2026 verisinin üzerine yazılır.
1. **TGTC 2027** (Ticaret Bakanlığı, “Cumhurbaşkanı Kararı (BKK)” sayfası, ZIP):
   - `python3 scripts/import-tgtc.py <2027-TGTC.zip> --yil 2027` → `data/tgtc/` (okunamayan kod hücresinde durur; desen `scripts/tgtc_kod.py`)
   - `python3 scripts/import-tarife-ogretim.py <2027-TGTC.zip> --yil 2027 --karar '…' --rg '…' --yururluk 2027-01-01 --url '<Bakanlık ZIP adresi>'` → `data/tarife/`
   - `python3 scripts/import-tarife-agac.py <2027-TGTC.zip> --yil 2027` → `data/tarife/agac/`
   - `node scripts/export-tgtc-kodlari.mjs` → `data/tgtc-kodlari.js`
   - `data/tgtc-degisiklik.js` sıfırlanır (`kaldirilan: {}`, `eklenen: []`, `yururluk: ''`)
   - Eski → yeni kod farkı (kaldırılan, eklenen) PR'da tablo olarak verilir. Resmî korelasyon tablosu yoksa eski kod “karşılığı doğrulanmadı” kalır.
2. **GV ve İGV** (Ticaret Bakanlığı, İthalat Rejimi Kararı ve İGV Kararı konsolide ZIP'leri):
   - `python3 scripts/import-gv-igv.py <rejim.zip> <igv.zip> --baslangic-gv 2027-01-01 --baslangic-igv 2027-01-01 --bitis 2027-12-31 --kontrol <gün> --url-gv '…' --url-igv '…'` → `data/gumruk-2027.js`
   - `python3 scripts/import-gv-ulkeler.py <rejim.zip> --baslangic 2027-01-01 --bitis 2027-12-31 --kontrol <gün> --url '<Bakanlık ZIP adresi>'`
   - `python3 scripts/import-igv-ulkeler.py <igv.zip> --baslangic 2027-01-01 --bitis 2027-12-31 --kontrol <gün> --url '<Bakanlık ZIP adresi>'`
   - Karar numarası değiştiyse `--karar-gv`, `--karar-igv` ya da `--karar` verilir.
   - `data/donemler.js`: 2027 için dört içe aktarma satırı ve bir dönem kaydı eklenir (2026 satırlarının aynısı, yıl 2027; örnek `tests/donemler.test.js`). `kosullu.json` dönemini kendi `meta` alanından alır.
   - Ülke grupları (`modules/mense.js` → `ULKELER`, GTS hariç sektörleri) yeni kararın EK-1'iyle karşılaştırılır.
3. **ÖTV ve KDV** (GİB oran listeleri): `data/ithalat-otv-kdv.js` içindeki `KAYNAKLAR` (boyut, SHA-256, son değişiklik) yeniden kontrol edilir; liste değiştiyse satırlar güncellenir. `KONTROL.checkedThrough` 2027-12-31 yapılır.
   - Yeni TGTC'de bölünen veya birleşen kodlar için ÖTV/KDV önekleri gözden geçirilir.
4. **Gözetim** (Mevzuat Bilgi Sistemi): `scripts/gozetim-tarayici.js` tarayıcıda yeniden çalıştırılır, `scripts/veri/gozetim/` güncellenir, `python3 scripts/import-gozetim.py --kontrol <gün>`. TGTC dışı kod sayısı (`meta.tgtcDisi`) yeni cetvelle yeniden hesaplanır.
4a. **İzne tabi eşya** (2027 ithalat tebliğleri, MBS): yeni MevzuatNo'lar `scripts/import-ithalat-izin.py` içindeki `TEBLIGLER` ve `GENEL` haritalarına yazılır (tebliğ no, kurum, belge, rejim ve notlar yeni metinle karşılaştırılır), `--indir` ile kaynaklar yenilenir; KSS (…/17) ekleri MBS'deki zip'ten. Kod listesi değişen tebliğde test örnekleri güncellenir.
4b. **EMY dipnotları:** 2027 rejim ZIP'i işlenince `emyDipnotlari` dipnot kalıplarını yeniden yakalıyor mu kontrol edilir (test: otomobil, fındık, çay, DTÖ dışı ülkeler). Tütün Fonu ve korunma `RG_GUNCELLEME` kayıtları yeni listeyle karşılaştırılır.
4c. **Listelerin dönemi:** `urun-guvenligi.json`, `ithalat-izin.json` ve `kullanilmis.json` içindeki `meta.donem` yeni yılı göstermeli. İlk ikisini betik tebliğ numarasından yazar; `kullanilmis.json` için elle yazılır. Yazılmazsa 2027 tarihinde “Kontrol et” görünmeye devam eder.
5. **Testler:** Sabit 2026 tarihli testler kendi verileriyle kalır. Yeni yıl için en az bir GV, İGV, ÖTV, KDV ve gözetim örneği eklenir; `tests/veri-kapsami.test.js` yeni bitişe göre güncellenir.
6. **Belgeler:** `CHANGELOG.md`, `docs/ortak-calisma.md`; mevzuat dizininde yeni kararların kaydı.

## Yapılmayacaklar

- 2026 oranları 2027 tarihine kopyalanmaz. Yeni karar işlenene kadar uyarı görünür ve alan elle doldurulur.
- Doğrulama penceresi, kaynak okunmadan ileri alınmaz.
