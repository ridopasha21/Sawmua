// 01.01.2027: güncel GİB karar ve liste metinleri yeniden okundu.
// Sadece açıkça doğrulanan standart, vergiye tabi ithalat grupları.
// Bu bir yıllık yeni vergi kararı değildir. Sonraki kararlar izlendiğinde pencere yeniden değerlendirilir.
export const KISMI_2027 = Object.freeze({
  start: '2027-01-01', checkedThrough: '2027-12-31', verifiedOn: '2027-01-01', verificationOnly: true,
  kdv: 'https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkdv-oranlari.pdf',
  otv: 'https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fozel-tuketim-vergisi-oranlari%2F24102025_IV_sayili_liste.pdf'
});
// Kaynak: GİB, 2007/13033 m.1 ve (I) A/1–9, B/3 (s.4–5), (II) 5, 7, 9, 13 (s.12).
// Hariçler, eski 2006 cetvel kodlarıyla verilen istisnalar ve özel işlem/ÖTV bağımlı kayıtlar otomatik açılmaz.
export const KDV_2027_SATIR = Object.freeze([
  ['0101 0102 0103 0104 0105','1','(I) A/1-a, s.4'],
  ['02','1','(I) A/1-b ve B/3, s.4–5'],
  ['03','1','(I) A/1-c, s.4',['030111','030119']],
  ['04','1','(I) A/2, s.4',['040811200000','040819200000','040891200000','040899200000']],
  ['0504','1','(I) A/3, s.4'],
  ['07 08 09 10 11','1','(I) A/5–9, s.4'],
  ['57','10','(II) 9, s.12'],
  ['61 62','10','(II) 5, s.12'],
  ['6301 6302 6303 6304','10','(II) 5, s.12'],
  ['6401 6402 6403 6404 6405','10','(II) 7, s.12'],
  // (II) 13, 48.02'de sadece baskı ve yazı kâğıtlarını kapsar; 48.02 için otomatik KDV yok.
  ['4801','10','(II) 13, s.12'],
  ['3303 3304 330520 330530 330590 8508 8509 851010 8516 8517 8518 8521 8528 950450','20','m.1/1-a: indirimli listede olmayan eşyanın standart ithalatı, s.1',['850980']],
]);
// GİB IV sayılı liste (10521; yürürlük 24.10.2025) güncel resmî kaynak, s.1–5.
// 2027 yeni/değişen GTİP ve eski kod korelasyonu gerekebilen satırlar, koşullu eşya ve aksam hariç.
export const OTV_2027_SATIR = Object.freeze([
  ['330300','20','IV · 33.03, s.1',['330300900011']],
  ['3304','20','IV · 33.04, s.1'],
  ['330520000000 330530000000 330590','20','IV · 33.05, s.1'],
  ['842211000000 845011110000 845011190000 845011900000 845012000000 845019000011 845019000019 845121000011','6.7','IV · 84.22, 84.50, 84.51, s.2–3'],
  ['8508 8509 851010000000 8516','6.7','IV · 85.08, 85.09, 85.10, 85.16, s.3',['850870','850990','851640','851690']],
  ['851711000000','20','IV · 85.17, s.3'],
  ['8518','20','IV · 85.18, s.3',['851890']],
  ['8521','6.7','IV · 85.21, s.3'],
  ['8528','6.7','IV · 85.28, s.5',['852842','85285210','852862']],
  ['950450000000','20','IV · 95.04, s.5'],
]);
// (I) 16.12.2026, (II) 31.07.2026, (III) 13.12.2026, (IV) 24.10.2025
// Güncel dört listenin kapsamı karşılaştırıldı; 04.01.2027 değişiklikleri bu grupları etkilemez.
// ÖTV bulunmadığı doğrulanan sınırlı gruplar; diğer bilinmeyenler boş kalır.
export const OTV_2027_YOK = '0101 0102 0103 0104 0105 02 03 04 0504 07 08 09 10 11 57 61 62 6301 6302 6303 6304 6401 6402 6403 6404 6405 4801 4802 851640 851690 850870 850990 851890'.split(' ');
// 2026–2027 karşılaştırmasında tanımı değişen 36 kod. Yeni kodları da ayrıca cetvel kümeleriyle denetle.
export const TANIM_DEGISEN_2027 = Object.freeze(['030289310000','030389310000','030489210000','401512000011','401512000019','640610100000','640610901000','640610909000','640620100011','640620100012','640620900011','640620900012','640690300000','640690501011','640690501019','640690503011','640690503019','640690509011','640690509019','640690600000','640690901000','640690903000','640690909000','730890510000','841410811000','841410819000','846729510000','846729530000','846729590000','847730000000','853650800015','961511000000','961519000000','961590001000','961590002000','961590009000']);
