# 2024, 2025 ve 2026 KDV kayıtlarında düzeltme

Kontrol günü 02.01.2027. Veri `data/kdv-duzeltme-2024-2026.js`, test `tests/kdv-duzeltme-2024-2026.test.js`. Yalnız standart ithalat içindir. 2027 kayıtlarına dokunulmaz.

## Düzeltmeler

Kodlar üç yılın cetvelinde de vardır, sonuç üç yılda aynıdır.

| GTİP | Eski | Yeni | Dayanak |
|---|---:|---:|---|
|5503.40.00.00.11|%10|%20|[Özelge 30.05.2022, E-39044742-130-584658](https://gib.gov.tr/mevzuat/kanun/436/ozelge/32142)|
|4202.92.15.00.00|%10|%20|[KDV Sirküleri/60](https://gib.gov.tr/mevzuat/kanun/436/sirkuler/924) 5.8.6: müzik aleti mahfazaları hariç|
|5902.10.10.00.00, 5902.20.10.00.00|%10|koşullu|[Özelge 01.03.2017, 39044742-130-59466](https://gib.gov.tr/mevzuat/kanun/436/ozelge/32405) ([tam metin](ozelge-32405.md)) genel oranı uygular. Görüş tek ürüne verildiği için GTİP’in tamamına kendiliğinden yayılmaz. %10 seçeneği özelgedeki ürünü dışarıda bırakır|
|4103.90 (4 kod)|%20|koşullu|(II) 2: keçi ve oğlak ham derisi %10; Yemen, Moğolistan, Tibet hariç. Ayrı keçi satırı olmadığından bu deriler 4103.90’dadır. Özelge bulunamadı|
|Metal hurda ve atık (73 kod)|%20|oran gelmez|KDV Kanunu m.16/1-a ve m.17/4-g; KDV Genel Uygulama Tebliği II/F-4.7.2|

**Hurda kodları:** 7204 (7204.50 hariç, 16 kod), 7404, 7503, 7602, 7802, 7902, 8002, 81. fasıldaki döküntü ve hurda satırları, 8549 (20 kod). 2027’de de bulunan 68’inin sonucu 2027 hazırlığıyla (PR 449) aynıdır; kalan 5’i 2027 cetvelinde yoktur.

- %0 yazılmaz, istisna ve koşulu açıklanır.
- **7204.50** %20 kalır: hurdadan elde edilen külçenin ithali istisna değildir.
- **8549:** [özelge 30.04.2026](https://gib.gov.tr/mevzuat/kanun/436/ozelge/38965) yalnız ayrıştırılamayan değerli metalli hurda devre kartını istisna dışında sayar. Görüş 2024 ve 2025 için sonradan verilmiş bir yorum örneğidir; o tarihlerde esas olan, aynı metinle yürürlükte bulunan m.17/4-g’dir.

## Üç yılda da geçerli olduğunun kontrolü

- **Oranlar:** %20 ve %10, 10.07.2023’ten beri (7346 sayılı Karar).
- **(II) 2, 3, 4 ve 8. sıralar:** [GİB güncel metninde](https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkdv-oranlari.pdf) (s.11–12, SHA-256 `8589f10107826271cced2af2ce6ce8c6d938089554fa2edb84cf8e6d56118bcc`) değişiklik notu yoktur. Kararın son değişikliği (15.11.2024) 18 ve 22. sıralardadır.
- **m.17/4-g:** [Kanun metnindeki](https://www.mevzuat.gov.tr/mevzuatmetin/1.5.3065.pdf) dipnot 43–49’a göre son değişiklik 2018’dedir (7104 sayılı Kanun).
- **GTİP tanımları:** `data/arsiv/{2024,2025,2026}/tarife/agac/` dosyalarında karşılaştırıldı. Yalnız 8549.12.10, .13.10, .14.10 ve .19.10’da “bataryalar” ifadesi “bitmiş primer bataryalar” oldu; sonucu etkilemez.

## Resmî metinden alıntılar

- **(II) 2:** “…41.03 pozisyonundaki keçi ve oğlakların (Yemen, Moğolistan ve Tibet keçi ve oğlakları hariç) ham post ve derileri”
- **Sirküler 5.8.6:** “…portföyler, (cüzdan, gözlük kılıfları, dürbün mahfazaları, fotoğraf makinesi mahfazası, müzik aletleri mahfazaları … hariç).”
- **Özelge 30.05.2022:** “…"5503.40.00.00.11 İnşaatta kullanılanlar" GTİP numarasında yer alan eşyanın … ithal veya tesliminin genel oranda (%18) KDV'ye tabi tutulması gerekmektedir.”
- **Özelge 01.03.2017:** “…5902.10.10.00.00 GTİP numarası ile 5902.20.10.00.00 GTİP numarasında sınıflandırıldığı belirtilen ürünlerin ithal ve tesliminde genel oranda (% 18) KDV uygulanması gerekmektedir.”
- **Kanun m.16/1-a:** “Bu Kanuna göre teslimleri vergiden istisna edilen mal ve hizmetlerin ithali”
- **Kanun m.17/4-g:** “…metal, plastik, lastik, kauçuk, kâğıt, cam hurda ve atıkları ile konfeksiyon kırpıntılarının teslimi”
- **Tebliğ II/F-4.7.2:** “İmalathane ya da fabrikalarda, imalat sırasında elde edilen metal kırpıntı, döküntü ve talaşların teslimi de bu kapsamda vergiden müstesnadır. Ancak hurda metalden elde edilen külçelerin yurt içi teslimleri ve ithali istisna kapsamında değerlendirilmez.”

Özelge metnini okuma yolu: [2027 tekstil kaydı](../2027/kdv-50-60.md). Eski metinlerdeki %18, bugün %20’dir.

## Bu pakette değişmeyenler

- Plastik, lastik, kâğıt, cam ve kıymetli metal hurdası (39.15, 40.04, 47.07, 70.01, 71.12) 2024–2026’da hâlâ %20 görünür. Ayrı incelenmelidir; 71.12’de özel matrah ve özelgeler nedeniyle tümü kendiliğinden istisna sayılmaz.
- 2026’da oranı kendiliğinden gelen 145 kod, 2027 hazırlığında (PR 449 dahil) koşulludur; çoğu 42.02 ve tekstildedir. Oranların yanlış olduğu gösterilmedi, GTİP tek başına yetmeyebilir.
