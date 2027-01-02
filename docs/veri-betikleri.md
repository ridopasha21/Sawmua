# Veri betikleri ve yenileme

Veri yenilemeden ya da betik çalıştırmadan önce okunur. Kullanım her dosyanın başında yazar. Yıl sonu sırası: [`yillik-guncelleme.md`](yillik-guncelleme.md) (2027 kararları 29–31.12.2026'da bekleniyor).

## İçe aktarma (`scripts/`)

| Betik | Ne yazar |
|---|---|
| `import-tgtc.py`, `export-tgtc-kodlari.mjs` | Tarife cetveli ve kod listesi |
| `apply-tgtc-11507.py` | Yıl içi TGTC değişikliği |
| `tarife-yili.mjs` | Tarife ağacını yıla göre arşivler, yeni yılı ekler, iki cetvelin kod farkını üretir |
| `tarife-gecmis.mjs` | Geçmiş yılların ağaçlarını ve yıldan yıla kod farklarını üretir; kaynak bilgisi ve yıl içi kararlar `scripts/veri/tgtc-gecmis/` içinde. `tarife-karsilastir.mjs` ortak parçadır |
| `import-tarife-ogretim.py`, `import-tarife-agac.py` | Tarife çalışma verisi, tarife ağacı |
| `karistirma-dizini.mjs` | Pozisyon başlıkları ve notlardaki pozisyon atıfları (`data/tarife/karistirma.json`); ağaç ya da fasıl notları değişince yeniden çalıştırılır, yeni bilgi üretmez |
| `avci-olcum.mjs` | Tarife Karşılaştırma motorunun isabeti; veri yazmaz. `node scripts/avci-olcum.mjs [başka depo kopyası] [--dokum]` |
| `import-gv-igv.py` | GV ve İGV |
| `import-tarim-payi.py` | (III) sayılı liste: işlenmiş tarım ürünlerinde GV ve tarım payı, Tablo 1 ve Tablo 2. `import-gv-igv.py` bu listeyi almaz. 2025 listesi işlenmedi |
| `import-ozgul-gv.py` | (II) sayılı listede gümrük vergisi yüzde olmayan (maktu, bileşik, en az / en çok) satırlar, bütün ülke sütunlarıyla. `import-gv-igv.py` bu satırları almaz. Yalnız 2026 işlendi |
| `import-gv-ulkeler.py` | Ülkelere göre GV (EK-2/EK-4 GTS sektörleri dahil) |
| `import-igv-ulkeler.py` | İGV ülke sütunları |
| `import-gozetim.py` (+ `gozetim-tarayici.js`) | Gözetim |
| `import-tpsa.py` | Damping, korunma; Bakanlık listeleri güncellenince yeniden çalıştırılır |
| `import-ihtisas.py` | İhtisas gümrükleri |
| `import-kontenjan.py` | Tarım kontenjanları |
| `import-urun-guvenligi.py` | Ürün güvenliği tebliğleri (2026/35 helal ve 2026/21 ticari kalite dahil) |
| `import-ithalat-izin.py` | İzne tabi eşya, 2026 ithalat tebliğleri; 2027 için `--yil 2027` |
| `kullanilmis-ocr/` | Kullanılmış veya yenileştirilmiş eşya (`data/gumruk/kullanilmis.json`) |
| `import-btb.py` | Bağlayıcı Tarife Bilgisi geçerli kayıtları → `data/btb/`; görseller kopyalanmaz, Bakanlığın adresinden açılır (kopyalamak için proje sahibine ayrıca sorulur) |
| `tasit-teblig-metin.py` | Taşıt Tebliği Seri No: 1 tam metni |
| `tasit-yazilar.py` | Bakanlığın yayımladığı taşıt tasarruflu yazıları |
| `kur-guncelle.mjs` | TCMB döviz satış kurları → `kur-verisi` dalı; `.github/workflows/kur.yml` günlük çalıştırır |
| `import-mevzuat.py`, `mevzuat-indir.py`, `mevzuat-kur.py` | Mevzuat sayfasının künye, metin, bağ ve arama verisi |

`scripts/veri/mevzuat/ggm-yazilar.json`: Bakanlığın ve Gümrükler Genel Müdürlüğünün duyurularında yayımlanan tasarruflu yazıların listesi (Bakanlığın toplu listesinde yoklar). Yeni yazı buraya sayı, tarih, konu ve PDF adresiyle elle eklenir; metni ve bağları betik üretir.

`mevzuat-kur.py` sonunda `mevzuat_rejim.py` rejimleri, `mevzuat_yururluk.py` yürürlük durumunu yazar (kaldıran hükmü resmî metinden okunan belgeler elle `data/mevzuat-kaldiran.json`'a işlenir; bu kayıt öteki kuralların önüne geçer), `mevzuat_madde.py` madde arama dizinini kurar. Damping, gözetim veya kontenjan verisi yenilenince `mevzuat_yururluk.py` yeniden çalıştırılır. `mevzuat-guncelle.py` Mevzuat’ın günlük güncellemesidir; akşamki zamanlanmış görev çalıştırır, testler geçince birleştirir.

## Elle yenilenenler

- Akaryakıt, taşıt ve cep telefonu ÖTV'si: `data/otv-ozel-listeler.js`; (I) sayılı liste Ocak, Temmuz ve her yeni Karar'da, taşıt ve telefondaki en az tutarlar her yılbaşında, GİB listesi ve tebliğle.
- III sayılı liste (alkol, tütün): `data/ucuncu-liste.js`; Ocak ve Temmuz'da GİB'in güncellenen listesiyle.
- Sanayi kontenjanları: `data/sanayi-kontenjan.js`; yılbaşı ve Temmuz kararlarıyla.
- Öteki kontenjan kararları (ayçiçeği, TMO hububatı, mısır, BAE sanayi): `data/ek-kontenjan.js`; yeni karar çıkınca ve yılbaşında.

- 2026'nın ilk aylarının GV ve İGV satırları: `data/gumruk-2026-onceki.js`. Konsolide tablodan önceki günlerde farklı olan satırlar, geçerliliğin değiştiği güne göre durur; biçim dosyanın başında. Yöntem: yılbaşı karar ekleri Resmî Gazete'den okunup bugünkü tabloyla karşılaştırılır, yıl içi değişiklikler günlük fihristlerin tamamı taranarak bulunur. Bakanlığın 2026 değişiklik listesi eksiktir (11002, 11485, 11506 ve 11563 sayılı kararlar orada yok).

  - Ocak 2026: `'2026-02-01'` günündeki satırlar 31.12.2025 durumudur (`data/arsiv/2025/` ve `gumruk-2025-sonraki.js`'ten), yalnız vergisi 1 Ocak'ta artan sütunlarda; düşen sütunda 2026 oranı yazılıdır. 2026'da açılan kodlar, 2025'teki olası kodlarıyla (`data/tarife/korelasyon/2025-2026.json`) karşılaştırılır; vergisi artmış görünen 15 kod `'elle'` bırakıldı, resmî korelasyon tablosu yok.
  - `import-gv-ulkeler.py`: oranın yanında birden çok dipnot olabilir (“0(1) (2)”). Yalnız bir ülke sütununda duran dipnotlar `sutunDipnot` alanına yazılır, `modules/mense.js` (`sutunDipnotu`) uygular. Konsolide tablodan önce kalkan kodların dipnotları için `--yilbasi-zip` ile yılbaşı Excel'i verilir.

- 2025: `data/gumruk-2025.js` ve `data/arsiv/2025/` yılbaşı Excel'lerinden (9391, 9392) üretilir; yıl içindeki değişiklikler `data/gumruk-2025-sonraki.js` içindedir ve satır, yazılı günden **itibaren** geçerlidir. Bir ülke sütununun tamamını değiştiren kararlar (9794 TPS-OIC; 10130 ve 10131 Katar) ülke tablolarının `sutunDegisim` alanındadır.
  - Sıra: `rejim-zip-duzle.py` (zip klasörlerini düzleştirir, .xls dosyalarını .xlsx yapar) → `import-gv-igv.py --siki --resmi-zip REJİM.zip İGV.zip` → `import-gv-ulkeler.py` ve `import-igv-ulkeler.py` (`--cikti`, `--sutun2`, `--ulke-gruplari`). Ülke betikleri dosyayı baştan yazar; `sutunDegisim` yeniden eklenmelidir.
  - 2025'te sanayi listesinin 2. sütunu Venezuela'dır ve Venezuela 1. sütuna girmez (`meta.ulkeGruplari`).
  - Excel'deki kodlarla 2025 cetveli (9376, RG 30.12.2024/32768 mükerrer, 631 taranmış sayfa) karşılaştırıldı; GV tablosunda oranı olmayan 288 kod `data/arsiv/2025/ek-kodlar.js` içindedir.
  - İşlenmeyenler (`uyarilar`): 2018/11973 ABD listesi, 10436'nın 60 günlük geçişi, V, VI ve VII sayılı listeler, 10130'un III sayılı listedeki 3824.60 satırları.
  - Ocak 2025: `yilbasi` alanındaki satırlar `gun`den (01.02.2025) **önce** geçerlidir. Her sütunda 31.12.2024 ile 01.02.2025 oranının düşüğü yazılıdır; yeni konan ek mali yükümlülük ve DTÖ dipnotu alınmaz, 2025'te kalkan indirim dipnotu korunur. `yilbasi.sutunDipnot` 1. sütunun 2024'teki dipnotudur (3809, sekiz kod). 2025'te açılan kod, bölünen kodun ya da oranları aynı olan eski kodların satırını taşır; eski kodları farklı oranlı ya da belirsiz olan 18 kod `'elle'`.
  - 2025'in 84-97. fasıl dosyasındaki birleşik sayfada dipnot metni yoktur; `import-gv-igv.py` metni bulunan fasıl sayfasındaki kaydı alır, metni bulunamayan dipnotu raporlar.

- 2024: aynı sıra; kaynak 8043 ve 8044'ün yılbaşı Excel'leri. Sanayi listesi sekiz sütunludur (TPS-OIC ayrı sütun): ülke betiklerine `--sanayi 'S1,VNZ,TPS-OIC,BAE,EAGÜ,ÖTDÜ,GYÜ,DÜ'` verilir. Yıl içi kararlar 2024'ün bütün Resmî Gazete fihristleri taranarak bulundu (`data/gumruk-2024-sonraki.js`). KDV ve ÖTV: `data/ithalat-otv-kdv-2024.js`.
  - Otomatik oran 31.01.2024'te başlar: 8043 ve 8044'ün geçici m.1'i artan vergide 30.01.2024'e kadar 2023 oranını uygular, 2023 işlenmedi.
  - 60. fasılın kodları 10.10.2024'te değişti (9010); m.2 gereği eski kodun vergisi yeni kodda sürer.
  - İşlenmeyenler: V, VI ve VII sayılı listeler, 2018/11973 ABD listesi, 2011/1436'nın A.TR'li otomobil kapsamı, Vanuatu (2024'te EAGÜ, sitenin ülke listesinde yok), (II) sayılı KDV listesinin 18. sırasındaki ilaçlar (elle).

## Takip ve yedek

- `rg-takip.py`: Resmî Gazete günlük fihristi (asıl ve mükerrer); ilgili başlıkları ve etkilenen dosyaları listeler. Çıkış kodu 2 ise siteye ulaşılamamıştır; “kayıt yok” sayılmaz.
- `kaynak-takip.py`: damping/korunma liste tarihi, ihtisas ve kontenjan sayfalarının belge parmak izi (`data/gumruk/kaynak-izleri.json`); veri yenilenince `--izleri-yaz`.
- “sawmua Resmî Gazete günlük takip” zamanlanmış görevi (07:47; 26.12.2026’dan beri kapalı, güncel durum `ortak-calisma.md`, “Kaynak takibi”) ikisini de çalıştırır, bulguda kayıt (issue) açar, makinece okunabilen kaynakta PR hazırlar ama birleştirmez.
- `yedek.py`: aylık Google Drive yedeği (her ayın 1’i) için, site dosyaları dahil, en çok 6 MB’lık zip parçaları; parçaları geri okuyup `origin/main` ile karşılaştırır, son satırı “hepsi origin/main ile aynı” değilse yükleme yapılmaz. Drive klasörü “sawmua yedekleri”, kimlik 15XMLgzJRFntVCJROPBmqeyEgdO-gU05o.
- Güncellik ekranı: `modules/veri-tazelik.js` (Sörf).

## Açık veri işleri

- Damping (14) ve gözetim (25) listelerinde 2026 cetvelinde olmayan eski kodlar kartta “olası” uyarısıyla gösteriliyor; Bakanlık resmî korelasyon tablosu yayımlarsa kesinleştirilir.
- 2004/8 sayılı gözetim tebliğinin metni Resmî Gazete arşivinde ve mevzuat.gov.tr'de yok.

## Geçmiş yılların tarife ağaçları

`node scripts/tarife-gecmis.mjs <girdi>`: `<girdi>/<yıl>/` altında o yılın 1 Ocak ağacı (`import-tarife-agac.py` çıktısı) ve `<girdi>/2026/` durur. Yıl içi kararlar `scripts/veri/tgtc-gecmis/ara-kararlar.json`, kaynak künyeleri `yillar.json` içindedir.

2018, 2019 ve 2021’in Excel paketi bulunamadı; tek resmî kaynak Resmî Gazete’nin taranmış sayfalarıdır: 31.12.2017 / 30287 (3. Mükerrer), 29.12.2018 / 30640 (Mükerrer), 30.12.2020 / 31350 (1. Mükerrer). Okumalar `scripts/veri/tgtc-gecmis/<yıl>.json.gz` içindedir (fasıl → `[[kod, tire, tanım], …]`). Nasıl okundu: her sayfa iki ayrı çözünürlük ve kesimle metne çevrildi, ayrışan kodlar üçüncü kez tek tek okundu; kod sırası, tekrar ve tire düzeni denetlendi; sonuç komşu yılların ağaçlarıyla karşılaştırıldı. Uyuşmayan satıra sayfa resminden bakıldı. Metin komşu yılla aynı okunuyorsa yazım oradan alındı (tarama harf hatası taşımasın diye). Sonra alınan her metin sayfadan okunan sözcüklerle tek tek karşılaştırıldı: cetvel o yıl başka sözcük kullanmışsa (ör. 2018’de “rulmanlar”, 2020’de “yataklar”) kaynağın kendi sözcüğü yazıldı. Faslın dipnotu cetvelde son satırdan sonra gelir; son kodun tanımına yapışmasın diye betikler ayırır (`DIPNOT`, `dipnotAyir`), ağaç dosyasında `dipnot` alanında durur. Bir satırda şüphe doğarsa Resmî Gazete’deki sayfa esastır; düzeltme bu dosyada yapılıp betik yeniden çalıştırılır.
