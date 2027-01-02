// Bakanlığın tarım (data/gumruk/kontenjan.json) ve sanayi (data/sanayi-kontenjan.js) listelerinde olmayan tarife kontenjanları.
// Karar metinleri Resmî Gazete görüntüsünden 02.01.2027'de okundu. Korunma önlemi kontenjanları korunma satırındadır.
//  - 649 (RG 16.1.2019/30657; 1835, 2421 ve 10544 ile değişik): m.3, miktar her takvim yılında yeniden tahsis edilir.
//    Buğday miktarı 1835 (RG 15.12.2019/30979), arpa ve mısır miktarı 10544 (RG 8.11.2025/33071), EMY hükmü 2421 (RG 18.4.2020/31103).
//  - 7546 (RG 31.8.2023/32295): m.2, miktarlar her takvim yılı için dağıtılır; m.3, GV ve varsa EMY sıfır.
//  - 11499 (RG 4.7.2026/33300): 11.1–31.5.2027. 1512.11.91.00.00, 2027 cetvelinde .11 ve .19 olarak bölündü; ikisi de 1512.11 “Ham yağ” altında.
//  - 11166 (RG 17.4.2026/33227): 20.4–31.7.2026.
// baslangic/bitis: kaydın bu tarihler için doğrulandığı aralık; sonrası kendiliğinden taşınmaz.
const RG = 'https://www.resmigazete.gov.tr/eskiler/';
const TMO = 'Yalnız Toprak Mahsulleri Ofisine tahsisli (649 m.1); ithal lisansı gerekir, devredilemez (m.4).';
const K = {
  649: { ad: '649 sayılı Cumhurbaşkanı Kararı (değişik: 1835, 2421, 10544)', rg: '16.1.2019/30657', url: RG + '2019/01/20190116-7.pdf',
    ekler: [{ ad: '1835 sayılı Karar (buğday)', url: RG + '2019/12/20191215-9.pdf' }, { ad: '2421 sayılı Karar (m.2)', url: RG + '2020/04/20200418-5.pdf' }, { ad: '10544 sayılı Karar (arpa, mısır)', url: RG + '2025/11/20251108-13.pdf' }],
    baslangic: '2025-11-08', bitis: '2027-12-31', donem: 'her takvim yılı', vergi: 'GV ve/veya EMY %0', kosul: TMO },
  7546: { ad: '7546 sayılı Cumhurbaşkanı Kararı', rg: '31.8.2023/32295', url: RG + '2023/08/20230831-4.pdf', ulke: 'Birleşik Arap Emirlikleri',
    ekler: [{ ad: 'Birleşik Arap Emirlikleri sanayi kontenjanı uygulama tebliği m.4–7 ve Ek-1', url: RG + '2023/08/20230831-9.htm' }],
    baslangic: '2023-09-01', bitis: '2027-12-31', donem: 'her takvim yılı', vergi: 'GV ve varsa EMY %0',
    kullanim: { son: '03-31', kalanSon: '06-30' },
    kosul: 'Kullanım dönemi 1 Ocak–31 Mart, kalan miktar en fazla sonraki 3 ayda (m.5). Beyanname sırasına göre tahsis, tescilde muafiyet kodu seçilir; azami miktarı aşan kısım için İthalat Rejimi Kararı uygulanır, firma tescilden sonraki 7 gün içinde aynı kontenjandan yeniden yararlanamaz (m.6–7).' },
  11499: { ad: '11499 sayılı Cumhurbaşkanı Kararı', rg: '4.7.2026/33300', url: RG + '2026/07/20260704-3.pdf',
    ekler: [{ ad: 'Ayçiçeği kontenjanı uygulama tebliği m.4–6', url: RG + '2026/07/20260704-20.htm' }],
    baslangic: '2027-01-11', bitis: '2027-05-31', donem: '11.01.2027–31.05.2027',
    kosul: 'Toplam 1.250.000 ton tohum ya da karşılığı 500.000 ton ham yağ; iki miktar toplanmaz. Yalnız ham veya rafine ayçiçeği yağı üreten sanayici; 1.7–30.11.2026 arasında yerli tohum alanlar öncelikli. Başvuru 1–15.12.2026’da yapıldı; tescilde ithal lisansı gerekir, devredilemez.' },
  11166: { ad: '11166 sayılı Cumhurbaşkanı Kararı', rg: '17.4.2026/33227', url: RG + '2026/04/20260417-23.pdf',
    ekler: [{ ad: 'Mısır kontenjanı uygulama tebliği m.4', url: RG + '2026/04/20260417-32.htm' }, { ad: 'Aynı tebliğ, Ek-1 tablosu (azami miktar)', url: RG + '2026/04/20260417-32_dosyalar/image002.gif' }],
    baslangic: '2026-04-20', bitis: '2026-07-31', donem: '20.04.2026–31.07.2026',
    kosul: 'Beyanname sırasına göre tahsis, tescilde muafiyet kodu seçilir; firma tescilden sonraki 3 gün içinde yeniden yararlanamaz.' },
};
// [karar, kod önekleri, tanım, miktar (ton), vergi (boşsa Karardaki), beyanname başına azami ton, not]
// kullanim (ay-gün): son, olağan kullanımın son günü; kalanSon, kalan miktarın kullanılabileceği son gün (kalan miktar doğrulanmadı).
const S = [
  [649, ['0713'], 'Kuru baklagiller', '100.000'],
  [649, ['1001'], 'Buğday ve mahlut', '1.500.000'],
  [649, ['1003'], 'Arpa', '1.000.000'],
  [649, ['1005'], 'Mısır', '1.000.000'],
  [649, ['1006'], 'Pirinç', '100.000'],
  [7546, ['390110900011'], 'Alçak yoğunluk polietilen (BAES001)', '50.000', '', '2.500'],
  [7546, ['390120900011'], 'Yüksek yoğunluk polietilen (BAES002)', '80.000', '', '4.000'],
  [11499, ['120600990019'], 'Yağlık ayçiçeği tohumu', '1.250.000', 'GV %0'],
  [11499, ['1512119100'], 'Ham ayçiçeği tohumu yağı', '500.000', 'GV %20', '', 'Karar 1512.11.91.00.00 yazar; kod 2027 cetvelinde .11 ve .19 olarak bölündü. Miktar iki koda ortaktır, ayrı kota değildir; kapsamı ithal lisansından teyit et.'],
  [11166, ['100590000019'], 'Mısır (diğerleri)', '3.000.000', 'GV %5', '8.000', 'Azami miktar ikinci bir denetimle doğrulanmadı; tebliğin Ek-1 tablosundan teyit et.'],
];
export const EK_KONTENJAN = Object.freeze(S.map(([no, kodlar, tanim, miktar, vergi, azami, not]) =>
  Object.freeze({ kararNo: no, karar: K[no], kodlar, tanim, miktar, vergi: vergi || K[no].vergi, azami: azami || null, not: not ?? '' })));
