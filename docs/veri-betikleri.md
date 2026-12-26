# Veri betikleri ve yenileme

Veri yenilemeden ya da betik çalıştırmadan önce okunur. Kullanım her dosyanın başında yazar. Yıl sonu sırası: [`yillik-guncelleme.md`](yillik-guncelleme.md) (2027 kararları 29–31.12.2026'da bekleniyor).

## İçe aktarma (`scripts/`)

| Betik | Ne yazar |
|---|---|
| `import-tgtc.py`, `export-tgtc-kodlari.mjs` | Tarife cetveli ve kod listesi |
| `apply-tgtc-11507.py` | Yıl içi TGTC değişikliği |
| `tarife-yili.mjs` | Tarife ağacını yıla göre arşivler, yeni yılı ekler, iki cetvelin kod farkını üretir |
| `import-tarife-ogretim.py`, `import-tarife-agac.py` | Tarife çalışma verisi, tarife ağacı |
| `karistirma-dizini.mjs` | Pozisyon başlıkları ve notlardaki pozisyon atıfları (`data/tarife/karistirma.json`); ağaç ya da fasıl notları değişince yeniden çalıştırılır, yeni bilgi üretmez |
| `avci-olcum.mjs` | Tarife Karşılaştırma motorunun isabeti; veri yazmaz. `node scripts/avci-olcum.mjs [başka depo kopyası] [--dokum]` |
| `import-gv-igv.py` | GV ve İGV |
| `import-gv-ulkeler.py` | Ülkelere göre GV (EK-2/EK-4 GTS sektörleri dahil) |
| `import-igv-ulkeler.py` | İGV ülke sütunları |
| `import-gozetim.py` (+ `gozetim-tarayici.js`) | Gözetim |
| `import-tpsa.py` | Damping, korunma; Bakanlık listeleri güncellenince yeniden çalıştırılır |
| `import-ihtisas.py` | İhtisas gümrükleri |
| `import-kontenjan.py` | Tarım kontenjanları |
| `import-urun-guvenligi.py` | Ürün güvenliği tebliğleri (2026/35 helal ve 2026/21 ticari kalite dahil) |
| `import-ithalat-izin.py` | İzne tabi eşya, 2026 ithalat tebliğleri |
| `kullanilmis-ocr/` | Kullanılmış veya yenileştirilmiş eşya (`data/gumruk/kullanilmis.json`) |
| `import-btb.py` | Bağlayıcı Tarife Bilgisi geçerli kayıtları → `data/btb/`; görseller kopyalanmaz, Bakanlığın adresinden açılır (kopyalamak için proje sahibine ayrıca sorulur) |
| `tasit-teblig-metin.py` | Taşıt Tebliği Seri No: 1 tam metni |
| `tasit-yazilar.py` | Bakanlığın yayımladığı taşıt tasarruflu yazıları |
| `import-mevzuat.py`, `mevzuat-indir.py`, `mevzuat-kur.py` | Mevzuat sayfasının künye, metin, bağ ve arama verisi |

`mevzuat-kur.py` sonunda `mevzuat_rejim.py` rejimleri, `mevzuat_yururluk.py` yürürlük durumunu yazar, `mevzuat_madde.py` madde arama dizinini kurar. Damping, gözetim veya kontenjan verisi yenilenince `mevzuat_yururluk.py` yeniden çalıştırılır. `mevzuat-guncelle.py` Mevzuat’ın günlük güncellemesidir; akşamki zamanlanmış görev çalıştırır, testler geçince birleştirir.

## Elle yenilenenler

- III sayılı liste (alkol, tütün): `data/ucuncu-liste.js`; Ocak ve Temmuz'da GİB'in güncellenen listesiyle.
- Sanayi kontenjanları: `data/sanayi-kontenjan.js`; yılbaşı ve Temmuz kararlarıyla.

- 2026'nın ilk aylarının GV ve İGV satırları: `data/gumruk-2026-onceki.js`. Konsolide tablodan önceki günlerde farklı olan satırlar, geçerliliğin değiştiği güne göre durur; biçim dosyanın başında. Yöntem: yılbaşı karar ekleri Resmî Gazete'den okunup bugünkü tabloyla karşılaştırılır, yıl içi değişiklikler günlük fihristlerin tamamı taranarak bulunur. Bakanlığın 2026 değişiklik listesi eksiktir (11002, 11485, 11506 ve 11563 sayılı kararlar orada yok).

- 2025: `data/gumruk-2025.js` ve `data/arsiv/2025/` yılbaşı Excel'lerinden (9391, 9392) üretilir; yıl içindeki değişiklikler `data/gumruk-2025-sonraki.js` içindedir ve satır, yazılı günden **itibaren** geçerlidir. Bir ülke sütununun tamamını değiştiren kararlar (9794 TPS-OIC; 10130 ve 10131 Katar) ülke tablolarının `sutunDegisim` alanındadır.
  - Sıra: `rejim-zip-duzle.py` (zip klasörlerini düzleştirir, .xls dosyalarını .xlsx yapar) → `import-gv-igv.py --siki --resmi-zip REJİM.zip İGV.zip` → `import-gv-ulkeler.py` ve `import-igv-ulkeler.py` (`--cikti`, `--sutun2`, `--ulke-gruplari`). Ülke betikleri dosyayı baştan yazar; `sutunDegisim` yeniden eklenmelidir.
  - 2025'te sanayi listesinin 2. sütunu Venezuela'dır ve Venezuela 1. sütuna girmez (`meta.ulkeGruplari`).
  - Excel'deki kodlarla 2025 cetveli (9376, RG 30.12.2024/32768 mükerrer, 631 taranmış sayfa) karşılaştırıldı; GV tablosunda oranı olmayan 288 kod `data/arsiv/2025/ek-kodlar.js` içindedir.
  - İşlenmeyenler (`uyarilar`): 2018/11973 ABD listesi, 10436'nın 60 günlük geçişi, V, VI ve VII sayılı listeler, 10130'un III sayılı listedeki 3824.60 satırları.

## Takip ve yedek

- `rg-takip.py`: Resmî Gazete günlük fihristi (asıl ve mükerrer); ilgili başlıkları ve etkilenen dosyaları listeler. Çıkış kodu 2 ise siteye ulaşılamamıştır; “kayıt yok” sayılmaz.
- `kaynak-takip.py`: damping/korunma liste tarihi, ihtisas ve kontenjan sayfalarının belge parmak izi (`data/gumruk/kaynak-izleri.json`); veri yenilenince `--izleri-yaz`.
- Her gün 07:47'de “sawmua Resmî Gazete günlük takip” zamanlanmış görevi ikisini de çalıştırır, bulguda kayıt (issue) açar, makinece okunabilen kaynakta PR hazırlar ama birleştirmez.
- `yedek.py`: haftalık Google Drive yedeği için 6 MB’lık zip parçaları; Drive klasörü “sawmua yedekleri”, kimlik 15XMLgzJRFntVCJROPBmqeyEgdO-gU05o.
- Güncellik ekranı: `modules/veri-tazelik.js` (Sörf).

## Açık veri işleri

- Damping (14) ve gözetim (25) listelerinde 2026 cetvelinde olmayan eski kodlar kartta “olası” uyarısıyla gösteriliyor; Bakanlık resmî korelasyon tablosu yayımlarsa kesinleştirilir.
- 2004/8 sayılı gözetim tebliğinin metni Resmî Gazete arşivinde ve mevzuat.gov.tr'de yok.
