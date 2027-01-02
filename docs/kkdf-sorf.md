# Sörf: KKDF rozeti

Rozet, eşyanın **genel ve istisnasız vadeli ithalatındaki** pozitif oranı işaretler. Usulüne uygun belgelenen peşin ödeme, özel rejim, işlem/amaç ve diğer muafiyetler ayrıca değerlendirilir. Rozet yoksa “%0” veya “KKDF yok” sonucu çıkarılmaz. Excel'e ve vergi hesaplarına bir KKDF alanı eklenmez.

## Resmî dayanak ve kapsam

- [2011/2304 m.4](https://gib.gov.tr/mevzuat/kanun/502/bkk/2132) ve [GİB oran tablosu](https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkkdf-oranlari.pdf): kabul kredili, vadeli akreditif ve mal mukabili ithalatta genel %6. 10094 sayılı Karardaki %1 banka/finansman şirketi döviz ve altın kredisine ait, ithalat fonu oranı değil.
- [2015/7511 Kararı ve eki](https://www.resmigazete.gov.tr/eskiler/2015/04/20150410-21-1.pdf): ekin dört tarife sayfası (PDF s.2–5) taranmış görüntüden okundu. m.1/2, önceki istisnaları korur.
- [2004/7668 m.2](https://www.resmigazete.gov.tr/eskiler/2004/08/20040810.htm): petrol ve petrol mahsulleri, gübre ve hammaddesi, buğday ve arpa ile DİR kapsamında bunlardan elde edilen ikincil işlem görmüş ürünler. [GİB'in 18.03.2014 tarihli açıklaması](https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=MEVZUAT%2FUNIVERSAL%2F2025%2F18032014_31125.pdf), 19201 sayılı Tarım Bakanlığı yazısı ekini **gübre ve gübre hammaddeleri** için ve tarımsal kullanım şartıyla aktarıyor. Bu ulusal liste bu çalışmada elde edilmedi; 11 ve 25. fasıllarda otomatik pozitif işareti verilmez. 27 ve 31. fasıllar ayrıca 2015 ekinde.
- [2017/10640 m.1](https://www.resmigazete.gov.tr/eskiler/2017/07/20170729-9.pdf): Borsa İstanbul'da işlem görmek üzere ithal edilen kapsamdaki kıymetli taşlar; bu nedenle 71. fasıl otomatik pozitif kapsamda değil.
- 2015 liste numaralarını 2026 kodlarına olduğu gibi uygulamamak için WCO [HS 2012–2017 Tablo I](https://www.wcoomd.org/-/media/wco/public/global/pdf/topics/nomenclature/instruments-and-tools/hs-nomenclature-2017/2016/table_i_trp1712_en_rev1.pdf?la=ru-RU) ve [HS 2017–2022 Tablo I](https://www.wcoomd.org/-/media/wco/public/global/pdf/topics/nomenclature/instruments-and-tools/hs-nomenclature-2022/table-i_en.pdf?la=en) kullanıldı. Bu tablolar tarife korelasyonu için rehberdir, KKDF mevzuatı değildir. PDF metnindeki altı haneli alt pozisyonların birleşimi, açıklamalardaki anmalar dahil, otomatik olumlu sonuç dışı bırakıldı. Tabloda açıkça aynı kapsama geçen 4015.12/19 ve 8517.13/14 ayrıca doğrulandı. Muafiyetin 8–12 haneli ulusal/CN açılımına bağlı olduğu altı haneli ailelerde güncel resmî eşleşme yoksa rozet verilmez. 99. fasıl kapsam dışıdır.
- 2026 TGTC penceresi 01.01–31.12.2026; kontrol 21.12.2026. Bu pencere hukuki bitiş tarihi değildir. Tarih veya kod kapsamı doğrulanmadıysa rozet üretilmez.

## Örnekler

- **8516.32.00.00.19:** 2015 ekinde 85. fasıldaki sıfır oran kapsamından 8516.32 açıkça hariç; Sörf'te **KKDF** rozeti.
- **8501.10.91.00.00:** 85. fasıl ekinde hariç sayılmıyor, rozet yok.
- **2709.00 / 3102.10:** 27 ve 31. fasıllar ek kapsamında; 2004/7668 m.2'de petrol/gübre ayrıca düzenleniyor; rozet yok.
- **8539.51.00.00.00:** eski-yeni kapsam kontrolü otomatik karar dışında; rozet yok. Sıfır oran sonucu çıkarılmaz.

## 2027 kontrolü · 02.01.2027

[12174 sayılı cetvel](https://www.resmigazete.gov.tr/eskiler/2026/12/20261230M1-1.pdf) için ayrı doğrulama aralığı 01.01–31.12.2027. 2026 sonunda pozitif olan kodun iki cetvelde de bulunması ve üst başlıklarıyla birlikte tanımının aynı kalması gerekir. 111 ortak kodun 36’sında (8517.62.00.90, 8518.30.00.90 ve 9503) yalnız doğrudan üst satırın 10 haneli kodu boşalmıştır. Tüm başlıklar ve eşya metinleri birebir aynıdır. 154 yeni kod ve eşdeğerliği doğrulanmayan 75 ortak kod kapsam dışıdır. `tests/kkdf.test.js` iki tarife ağacından bu koşulu yeniden hesaplar. 2028 için doğrulama yoktur.

4091 ve 6657 ile [10094](https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=MEVZUAT_CBK%2FUNIVERSAL%2F2025%2F10094_kkdf_ck.pdf), [11205](https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=MEVZUAT_CBK%2FUNIVERSAL%2F2026%2FCK11205_4684.pdf) ve [12027](https://www.resmigazete.gov.tr/eskiler/2026/11/20261127-14.pdf) sayılı kararlar kredi işlemlerine ilişkindir. 12027 m.1, bankalar ve finansman şirketleri dışındaki Türkiye'de yerleşik kişilerin Asya Altyapı Yatırım Bankasından sağladığı kredilerle sınırlıdır. Genel vadeli ithalat oranını değiştirmez.
