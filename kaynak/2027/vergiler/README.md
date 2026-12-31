# 2027 GV ve İGV denetimi

31.12.2026 tarihli 33477 sayılı Resmî Gazete'nin üçüncü mükerrerinde yayımlanan [12203](20261231M3-1.pdf) ve [12204](20261231M3-2.pdf) sayılı kararlar, 3350 ve 3351 sayılı kararların eklerini 1 Ocak 2027'den itibaren değiştirdi. Her ikisinin de 2. sayfasında geçici 1. madde yer alıyor. [Kaynak adresleri ve SHA-256 değerleri](kaynaklar.json) ile Bakanlığın [GV](gv-2027.zip) ve [İGV](igv-2027.zip) paketleri bu dizindedir.

## Kapsam

| Kaynak | Kontrol sonucu |
| --- | --- |
| 12174 | 97 fasıl, 15.838 kod. [Arşiv ve farklar](../12174-denetim.md) |
| GV | 15.626 satır ve 198 işlenmiş tarım ürünü. 99. fasıldaki 14 kod dışarıda. |
| GV, Diğer Ülkeler | 15.539 yüzde oranı, 76 özgül veya bileşik satır ve 11 dolar/ton satırı. |
| İGV | 4.671 kod, 3 ek. Satır dipnotu ile sütuna özel dipnot ayrı tutulur. |
| Ukrayna | 94 GV sayfası ve üç İGV ekinde UKR sütunu. Sanayi listesinde ve İGV Ek-1'de sütun sırası S1, Katar, BAE, UKR, EAGÜ, ÖTDÜ, GYÜ, DÜ. İndirim belge ve ürün koşuluna bağlıdır. |

## 31 Ocak dahil tesciller

Artan GV, artan veya yeni İGV ve artan veya yeni EMY için 1 Ocak öncesindeki oran veya yükümlülük dikkate alınır. İndirimler 1 Ocak'tan itibaren geçerlidir. Menşe, ülke grubu ve sütun dipnotları iki yılın kendi verisinden çözülür. DÜ sütununda ortak kodlarda 3 GV artışı, 106 İGV artışı ve 15 yeni İGV kaydı vardır. Beş muz kodunun 780 USD/ton yükümlülüğü şubatta 880 USD/ton olur. III sayılı liste dipnot 29, 1904.30 için mart sonuna kadar GV ve tarım payını sıfırlar.

- 154 yeni GTİP için resmî korelasyon bulunmadığından ocakta karşılaştırılamayan pozitif oran elle doğrulanır. 79 kaldırılmış kod taşınmaz.
- 8. faslın 11 satırında DÜ tutarı dolar/ton cinsindedir. Maktu EMY açıklaması tarihe göre verilir. Menşe, ölçü ve kurla birlikte tutar elle kontrol edilir. Boş bir oran sıfır kabul edilmez.
- ÖTV ve KDV'nin kontrol tarihi 31.12.2026'da kalır. Diğer mevzuat, gözetim, ÜGD, kota ve korunma listeleri bu güncellemeye dahil değildir.

## Yeniden üretim

2026 arşivi alındıktan sonra depo kökünde, Python ve LibreOffice bulunan bir ortamda çalıştırılır. Betikler güncel veri dosyalarını yazar.

```sh
gv=kaynak/2027/vergiler/gv-2027.zip
igv=kaynak/2027/vergiler/igv-2027.zip
gvu=https://ticaret.gov.tr/data/68d2951f13b876c2509a480b/2027%20%C4%B0thalat%20Rejimi.zip
igvu=https://ticaret.gov.tr/data/63bd486013b8763b44f9da6c/2027%20%C4%B0GV.zip
python3 scripts/import-gv-igv.py "$gv" "$igv" --baslangic-gv 2027-01-01 --baslangic-igv 2027-01-01 --bitis 2027-12-31 --kontrol 2026-12-31 --karar-gv 3350 --karar-igv 3351 --url-gv "$gvu" --url-igv "$igvu"
python3 scripts/import-gv-ulkeler.py "$gv" --baslangic 2027-01-01 --bitis 2027-12-31 --kontrol 2026-12-31 --karar 3350 --url "$gvu" --ulke-gruplari '{"Ukrayna":["DÜ","UKR"],"Kenya":["DÜ"],"Filipinler":["DÜ"],"Ekvatoryal Gine":["DÜ"],"Vanuatu":["DÜ","GYÜ"]}'
python3 scripts/import-igv-ulkeler.py "$igv" --baslangic 2027-01-01 --bitis 2027-12-31 --kontrol 2026-12-31 --karar 3351 --url "$igvu" --ulke-gruplari '{"Ukrayna":["DÜ","UKR"],"Kenya":["DÜ"],"Filipinler":["DÜ"],"Ekvatoryal Gine":["DÜ"],"Vanuatu":["DÜ","GYÜ"]}'
python3 scripts/import-ozgul-gv.py "$gv" --yil 2027 --kontrol 2026-12-31 --url "$gvu"
python3 scripts/import-tarim-payi.py "$gv" --yil 2027 --baslangic 2027-01-01 --kontrol 2026-12-31 --url "$gvu"
node --test tests/yil-2027.test.js tests/ocak-2027.test.js tests/mense-2027.test.js tests/donemler.test.js tests/veri-kapsami.test.js
```

2026 verileri eski tarihli işlemler için korunur. Ülke karşılaştırmasında çıkış noktası 31.12.2026 kaydıdır. 2027 ayrıştırıcıları önceki ülke sütun sırasını varsaymaz. 8. fasıl için satır numaraları ve önceki tutarlar `data/gumruk-2027-emy.js` içinde ayrıca izlenir.

### 31 Aralık · bağımsız denetim sonrası düzeltme

- Her iki yılın I ve IV sayılı liste Excel'lerindeki Malezya (MLZ) GV sütununda tam 26 sayısal hücre, sıfır yerine kayan nokta artığı (3,55×10⁻¹⁵, −1,78×10⁻¹⁴, −4,44×10⁻¹⁵) saklıyordu. 2027 etkin ülke tablosu ve 2026 işlemlerinin kullandığı arşiv tablosunda yalnız bu 26'şar hücre `0` yapıldı. 2026 [Bakanlık konsolide ZIP'i](https://ticaret.gov.tr/data/68d2951f13b876c2509a480b/rejim%202026%20%2827-08-2026%29.zip) SHA-256 `64d1f61526ac670afd044a3ee7357cf339b616b78f729e8accbd563f95e66c7e`, arşivin kaynak kimliğiyle aynıdır. 2027 [Bakanlık ZIP'i](gv-2027.zip) SHA-256 `1273cff3fdbddc96206b3b76c35721da3ae1e1a3b17ad4c408d92cb33daa7e55`. Sayısal olmayan iki MLZ dolar/ton hücresi boş kalır. Diğer oranların hassasiyeti değişmedi.
- 8. fasıl 11 dolar/ton kodu için Ocak uyarısı, 12203 geçici m.1 ve 2026 konsolide I sayılı liste, 8. fasıl, DÜ sütunu (N10–N95) dayanaklıdır. GV %10 (0801.31/.32), %15 (0802.11/.12 dört kod), %20 (0802.31/.32), %45 (0804.40), %86,4 (0807.11), %2 (0810.50). Hepsine %15 uygulanmaz. Önceki EMY ayrıca gösterilir; 1 Şubat'taki yeni miktarlar değişmedi.
- #282'deki 2026 arşiv işi bu PR'da güncel ana dal, #401 düzeltmesi ve yukarıdaki 26 doğrulanmış MLZ sıfırıyla kapsanmıştır. #411 birleştirilirse #282 ayrıca birleştirilmemeli; eski taslağın kapatılması proje sahibinin kararıdır.
- Regresyon: `python3 tests/import-gv-ulkeler.test.py` ve `node --test tests/ocak-2027.test.js tests/mense-2027.test.js`.
