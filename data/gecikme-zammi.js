// Aylık gecikme zammı oranları (6183 sayılı Kanun m.51). Her satır Resmî Gazete’deki kararın kendisinden okundu.
// Satır: [yürürlük günü, aylık oran (%), karar, Resmî Gazete günü, Resmî Gazete sayısı, karar adresi].
// Yeni karar çıkınca sona bir satır eklenir; eski satır silinmez. Kaynakta olmayan dönem yazılmaz, tahmin edilmez.
const RG = 'https://www.resmigazete.gov.tr/eskiler/';
export const GECIKME_ORANLARI = Object.freeze([
  ['2006-04-21', '2.5', '2006/10302 sayılı Karar', '2006-04-21', '26146', RG + '2006/04/20060421-1.htm'],
  ['2009-11-19', '1.95', '2009/15565 sayılı Karar', '2009-11-19', '27411', RG + '2009/11/20091119-5.htm'],
  ['2010-10-19', '1.4', '2010/965 sayılı Karar', '2010-10-19', '27734', RG + '2010/10/20101019-1..htm'],
  ['2018-09-05', '2', '62 sayılı Karar', '2018-09-05', '30526', RG + '2018/09/20180905-5.pdf'],
  ['2019-07-01', '2.5', '1266 sayılı Karar', '2019-06-29', '30816', RG + '2019/06/20190629-1.pdf'],
  ['2019-10-02', '2', '1592 sayılı Karar', '2019-10-02', '30906', RG + '2019/10/20191002-1.pdf'],
  ['2019-12-30', '1.6', '1947 sayılı Karar', '2019-12-30', '30994', RG + '2019/12/20191230-1.pdf'],
  ['2022-07-21', '2.5', '5801 sayılı Karar', '2022-07-21', '31899', RG + '2022/07/20220721-1.pdf'],
  ['2023-11-14', '3.5', '7782 sayılı Karar', '2023-11-14', '32369', RG + '2023/11/20231114-7.pdf'],
  ['2024-05-21', '4.5', '8484 sayılı Karar', '2024-05-21', '32552', RG + '2024/05/20240521-22.pdf'],
  ['2025-11-13', '3.7', '10556 sayılı Karar', '2025-11-13', '33076', RG + '2025/11/20251113-2.pdf'],
  ['2026-11-27', '3.2', '12028 sayılı Karar', '2026-11-27', '33443', RG + '2026/11/20261127-15.pdf'],
].map(([bas, oran, karar, rg, sayi, url]) => Object.freeze({ bas, oran, karar, rg, sayi, url })));

// Yeni karar çıkmadığının en son bakıldığı gün
export const GECIKME_KONTROL = '2026-12-26';

export const GECIKME_KAYNAK = Object.freeze({
  teblig: { ad: 'Gümrük Genel Tebliği (Tahsilat İşlemleri) Seri No: 2, m.15', yol: '../mevzuat/#belge=9.5.19313' },
  gk: { ad: 'Gümrük Kanunu m.193/3', yol: '../mevzuat/#belge=1.5.4458' },
  aatuhk: { ad: '6183 sayılı Kanun m.51', yol: '../mevzuat/#belge=1.3.6183' },
  tahsilat: { ad: 'Tahsilat Genel Tebliği Seri A Sıra No 1', yol: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=11409&MevzuatTur=9&MevzuatTertip=5' },
});
