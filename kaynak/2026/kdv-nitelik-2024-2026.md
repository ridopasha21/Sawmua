# 2024, 2025 ve 2026: oranı belgeye, içeriğe veya kullanıma bağlı kodlarda KDV

Kontrol günü 02.01.2027. Veri `data/kdv-duzeltme-nitelik-2024-2026.js`, test `tests/kdv-duzeltme-nitelik-2024-2026.test.js`. Yalnız standart ithalat içindir. 2027 kayıtlarına dokunulmaz.

Bu kodlarda 2024–2026’da oran kendiliğinden geliyordu, 2027’de ise nitelik soruluyor. 644 kod (2024 cetvelinde 638, 2025’te 637, 2026’da 632) düzeltildi; ayrıca yalnız 2024’te elle girişe bırakılmış 30. fasıldan 41 kod işlendi. 2027 cetvelinde de bulunan bütün kodların tanımı dört cetvelde aynıdır (`data/arsiv/{2024,2025,2026}/tarife/agac/`, `data/tarife/agac/`).

## Hüküm hangi tarihten beri geçerli

| Hüküm | Son değişiklik | 2024–2026’ya etkisi |
|---|---|---|
|[2007/13033](https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkdv-oranlari.pdf) (II) 18 ilaç, etkin madde ve hammadde|9126 sayılı Karar, 15.11.2024. Önceki metin (dipnot 105) ruhsatlı veya izinli ilacı, etkin maddeyi ve hammaddesini aynı oranda sayar|yalnız özel tıbbi amaçlı gıda yenidir; tarihi yazılır|
|(II) 19 ve 20|25.03.2012|üç yılda da geçerli|
|(II) 22 tıbbi cihaz|01.04.2022; ÖTV’ye tabi mallar ve 85.17 hariç tutması 15.11.2024|hariç tutmanın tarihi yazılır. Paketteki tıbbi cihaz kodlarının hiçbiri ÖTV’ye tabi değil|
|(II) 1, 3, 4, 5, 6, 7, 8, 9, 14, 17, 34; (I) A/10, A/12, A/13, A/16, A/17, B/3, B/7|2024–2026’da bu kodları etkileyen değişiklik notu yok|üç yılda da geçerli|
|KDV Kanunu m.13/ı gübre ve yem; Tebliğ II/B-11.2 ve 11.3|hammaddeyi üreticiye teslim ve ithal 2016’dan beri istisna; 01.02.2026 değişikliği yalnız premiks ve flakeyi ilgilendirir|üç yılda da geçerli|
|KDV Kanunu m.17/4-g hurda, para; m.23/e ve g külçe bedeli|2024–2026’da bu kodları etkileyen değişiklik yok|üç yılda da geçerli|

Dayanak ve özelge alıntıları 2027 kayıtlarındadır: [16–21](../2027/kdv-16-21.md), [tarım](../2027/kdv-tarim.md), [25–38](../2027/kdv-25-38.md), [39–71](../2027/kdv-39-71.md), [41–65](../2027/kdv-41-65.md), [50–60](../2027/kdv-50-60.md), [72–85](../2027/kdv-72-85.md), [86–97](../2027/kdv-86-97.md).

## Sonuç

| Kod | Önce | Sonra |
|---|---|---|
|29. fasıl ve 13.02, 28.33, 28.35, 28.36, 3824.99.61–.64, 3905.99.90, 39.13: 387 ilaç etkin maddesi|%20|belgeli etkin madde veya hammaddesi %10, değilse %20|
|Tıbbi cihazın girdiği kodlar: 33.06, 37.02, 39.23–39.26, 40.14, 40.15, 40.17, 44.21, 48.18, 66.02, 68.04, 68.15, 69.09, 70.17, 76.16, 84.14, 84.19, 84.21–84.23, 84.79, 84.81, 85.13, 85.36, 87.14, 87.16, 90.01, 90.02, 90.05, 90.06, 90.10, 90.13, 94.02, 94.05|%20; prezervatif ve diyalizör %10|yönetmelik belgesi varsa %10, değilse %20|
|42.02 (34 kod)|%10|bavul, valiz, çanta %10; cüzdan, gözlük kılıfı ve benzeri mahfaza %20|
|50.01, 50.02, 51.02, 51.04, 53. fasıl, 53.11, 54.04, 54.05, 56.01, 56.04, 56.05, 58.09, 59.02, 59.04–59.06|%10|iplik, lif, vatka veya mensucat niteliği sorulur|
|39.18, 40.06, 40.08, 40.15, 42.05, 46.02, 48.20, 49.11, 68.15, 76.16, 84.72, 91.13, 96.09|%10 veya %20|nitelik sorulur|
|4012.20, 4017 hurdası, 7019.62 hurdası|%20|oran gelmez, hurda istisnası açıklanır|
|16.02, 17.02, 20.05, 20.07, 21.06’da mama veya özel tıbbi amaçlı gıda olabilen 10 kod|%1|%1 veya %10 seçilir|
|16.01 ve 16.02’de böceği de kapsayan 6 kod|%1|et, sakatat veya kandan ürün %1; böcekte elle girilir|
|05.06, 05.07, 05.11, 12.13, 12.14, soya (12.01, 12.08)|%20, %1 veya %1–20 seçenekleri|yem istisnası açıklanır, istisna yoksa oran seçilir|
|25.30, 27.11 doğal gaz, 28.08, 28.14|%20|gübre hammaddesi istisnası açıklanır, belge yoksa %20 seçilir|
|27.16 elektrik|%10 ve %20 seçenekleri|%20; (II) 34 yalnız mesken ve tarımsal sulama abonesine teslimi sayar|
|7115.90 (2 kod), 97.05 (2 kod), 7118.90|%20|%20 kalır, külçe bedeli ve tedavüldeki para açıklanır. KEMT’in külçe düşümü aynen çalışır|
|2024’te 30.01, 30.05, 30.06|elle|belgeli ilaç veya tıbbi cihaz %10, değilse %20; 3006.92 atık ilaç %20|

## Kararların gerekçesi

- **5902.10.90, 5902.20.90 ve 5902.90:** ilk pakette %10 kalmıştı. 2027 denetiminde yalnız 5902.10.10 ve .20.10 için görüş bulundu, kalan kord bezinde kapsam sorulur. Hüküm aynı olduğu için eski yıllar da 2027 ile eşitlendi.
- **Eski alt ayrımlar:** 2027’de bulunmayan 618 eski kod, aynı eşyanın 2027’deki satırıyla karşılaştırıldı. 3905.99.90.00.00, 3926.90.97.90.18, 4202.92.98.90.00, 8414.10.89.90.00, 8481.30.99.00.00, 8716.80.00.90.11, 9001.90.00.9x, 9002.90.00.9x ve 9010.50’nin 2024’teki altı kodu bu yüzden soruluyor. Öbürleri aynı sonucu veriyor.
- **2008.99.99.00.00:** %1 kalır. 2027’deki “doğrulanmadı” notu yalnız o yıl açılan alt kodlar içindir.
- **2027’de tanımı değişen 16 kod** (Sebastes, 7308.90.51, 8414.10.81, 8467.29, 8477.30, 8536.50, 96.15): eski tanımda oran bellidir, balık %1, öbürleri %20 kalır.

## Kalan

Üç yılın bütün kodları 2027 sonucuyla sistemli olarak karşılaştırıldı; karşılaştırılmayan kod kalmadı. Bu, her kodun hukuki niteliğinin tek tek doğrulandığı anlamına gelmez: 387 kimyasalın her birinin ilaç etkin maddesi olarak kullanıldığı ve 618 eski kodun her eşleşmesi ayrıca doğrulanmadı. Bu yüzden indirimli oran yalnız belge ya da nitelik doğrulanınca seçilir. Yaklaşık 270 kodda eski yıllarda seçim sorulur, 2027’de oran kendiliğinden gelir (ör. 15. fasıl teknik yağları, 43. fasıl, 6305). Doğru oran seçenekler arasındadır, yanlış oran kendiliğinden gelmez. 8903.3 ve .9 için 2027 düzeltmesi ayrı pakettedir.

Hazır eşya listesinde çantalar, bavullar, plastik telefon kılıfı, el feneri, deri saat kayışı, ağız suyu ve gıda takviyesi artık KDV seçimi ister (316 yerine 304 eşya tek dokunuşla hesaplanır). 2027 tarihinde de sonuç aynıdır. 2024–2026’da kendiliğinden gelen KDV oranı payı 2026 için %86’dır.
