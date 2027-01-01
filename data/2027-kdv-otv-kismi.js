// 01.01.2027: güncel GİB karar ve liste metinleri yeniden okundu.
// Sadece açıkça doğrulanan gruplar.
// Bu bir yıllık yeni vergi kararı değildir. Sonraki kararlar izlendiğinde pencere yeniden değerlendirilir.
export const KISMI_2027 = Object.freeze({
  start: '2027-01-01', checkedThrough: '2027-12-31', verifiedOn: '2027-01-01', verificationOnly: true,
  kdv: 'https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkdv-oranlari.pdf'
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
]);
// (IV) sayılı ÖTV listesi 01.01.2027'de açıldı; sonucu null olan dört kod doğrulanmadı. GİB dosyası (10521 sayılı Karar, yürürlük 24.10.2025) 01.01.2027'de yeniden indirildi;
// SHA-256 değeri data/ithalat-otv-kdv.js içindekiyle aynı, RG 17.12.2026–01.01.2027 arasında (IV) listeyi değiştiren karar yok.
// Satırlar o dosyadaki (IV) kayıtlarından okunur; listede eski kod yazan eşya 2027 cetvelindeki tanımıyla eşleştirildi.
// Aşağıdakiler yalnız 2027'de geçerli, daha uzun önekli düzeltmelerdir (2024–2026 kayıtları değişmez). Sonuç null ise kayıt açılmaz.
const sec = (not, ...s) => Object.freeze({ secim: s.map(([oran, etiket]) => ({ oran, etiket })), not });
const DISK = sec('Listede ses veya görüntü dışındaki içeriği, yalnız sesi ve bilgisayarda işlenebilen ya da etkileşimli kayıtları tekrar vermeye mahsus diskler hariçtir.',
  ['6.7', 'Hariç tutulmayan disk (ör. film)'], ['yok', 'Hariç tutulan disk (ör. yalnız ses, bilgisayar yazılımı)']);
const AKU = sec('Yalnız elektrik motorlu taşıt araçlarının motorunu çalıştırmaya mahsus akümülatörler %3’tür.',
  ['3', 'Elektrik motorlu taşıtın motorunu çalıştırmaya mahsus'], ['yok', 'Diğer akümülatör']);
// (III) A, s.1: 20.09 ve 22.02 “Yalnız ambalajlanmış olanlar ve/veya toptan teslime konu edilenler” koşuluna bağlı.
const AMBALAJ_TOPTAN = 'ambalajlanmış ya da toptan teslime konu edilmiş';
export const OTV3_2027_DUZELTME = Object.freeze([
  ['2009', sec('Ambalajlanmış ve/veya toptan teslime konu edilen meyve suları %10’dur; ambalajsız olup toptan teslime konu edilen de girer. Sebze suları ve Türk Gıda Kodeksine göre %100 meyve suyu sayılanlar hariçtir.',
    ['10', 'Meyve suyu (%100 değil), ' + AMBALAJ_TOPTAN], ['yok', '%100 meyve suyu ya da sebze suyu; ne ambalajlı ne toptan teslime konu olan']), 'III (A) · 20.09, s.1', 'otv3'],
  ['220210000019 220299', sec('22.02 içeceklerinden ambalajlanmış ve/veya toptan teslime konu edilenler %10’dur. Doğal mineralli doğal maden suyu ile üretilmiş meyveli gazlı içecekler, şalgam suyu, çeşnili ve aromalı içme sütleri, bebek ve devam sütleri hariçtir.',
    ['10', 'ÖTV’ye tabi içecek, ' + AMBALAJ_TOPTAN], ['yok', 'Hariç tutulan içecek ya da ne ambalajlı ne toptan teslime konu olan']), 'III (A) · 22.02, s.1', 'otv3'],
]);
// (I) B cetveli 38.24'ten yalnız 3824.99.96.90.68'i sayar (GİB 16.12.2026 metni, s.4). Geniş 3824.99 öneki 2027'de kullanılmaz.
export const OTV1_2027_DUZELTME = Object.freeze([
  ['382499', 'yok', 'I (B) · 38.24: listede yalnız 3824.99.96.90.68 var', 'otv1'],
  ['382499969068', Object.freeze({ ozel: 'Bu kodda ÖTV kilogram başına maktu tutardır (I sayılı liste B cetveli). Doğrulanmış tutarı gir.' }), 'I (B) · 3824.99.96.90.68', 'otv1'],
]);
export const OTV4_2027_DUZELTME = Object.freeze([
  ['850710 850720 850730 850750 850760 850780', AKU, 'IV · 85.07, s.3'],
  ['852341900000', sec('Bu satırda yalnız lazer diskler listededir.', ['6.7', 'Lazer disk'], ['yok', 'Diğer optik mesnet']), 'IV · 85.23, s.4'],
  ['852349100000 852349200000', DISK, 'IV · 85.23, s.4'],
  ['950430900000', 'yok', 'IV not, s.5: aksam ve parçalar kapsam dışı'],
  ['4901 4902', sec('Yalnız 1117 sayılı Kanun hükümlerine göre poşetlenerek satılanlar %20’dir; olağan ambalaj ya da poşet vergi nedeni değildir.',
    ['yok', '1117 sayılı Kanuna göre poşetlenmeyen'], ['20', '1117 sayılı Kanuna göre poşetlenerek satılan']), 'IV · 49.01–49.02, s.1'],
  ['851989000000', sec('Sinematografik ses kaydetmeye ve kaydedilen sesi tekrar vermeye mahsus cihazlar hariçtir.',
    ['6.7', 'Sinematografik olmayan cihaz'], ['yok', 'Sinematografik cihaz']), 'IV · 85.19, s.4'],
  // Listede eski kod yazan kesin oranlı eşya: bağ dayanakta açıkça görünür.
  ['852721300000', '20', 'IV · 85.27, s.4: eski kod 8527.21.20, .52 ve .59; 2024 cetvelinde aynı tanımın bütün alt kodları, hepsi %20'],
  ['852791000000', '6.7', 'IV · 85.27, s.4–5: eski 8527.91 alt kodlarının tamamı, hepsi %6,7'],
  ['841510900011 841510900019', '6.7', 'IV · 84.15, s.2: eski kod 8415.10.90.00.00; tanımla eşleşti, resmî korelasyon yok'],
  ['841590009002 841590009009', '6.7', 'IV · 84.15, s.2: eski kod 8415.90.00.90.11; tanımla eşleşti, resmî korelasyon yok'],
  ['851714000012', '20', 'IV · 85.17, s.3: eski kod 8517.12.00.00.12; tanımla eşleşti, resmî korelasyon yok'],
  ['940511500011 940519500011', '20', 'IV · 94.05, s.5: eski kod 9405.10.50.10.11; tanımla eşleşti, resmî korelasyon yok'],
  // Taklit kürkte istisnanın kapsamı, akıllı saatte eski cep telefonu satırıyla (8517.12.00.00.11) eşleşme doğrulanmadı.
  ['430400', null, 'IV · 43, s.1'],
  ['851713000011', null, 'IV · 85.17, s.3'],
  // “(Katı yakıtlı)” ibaresinin koşul mu, açıklama mı olduğu listeden anlaşılmıyor.
  ['841919000011', null, 'IV · 84.19, s.2'],
]);
// (I) 16.12.2026, (II) 31.07.2026, (III) 13.12.2026, (IV) 24.10.2025: dört listenin GİB dosyaları 01.01.2027'de aynı.
// Hiçbir listede satırı olmayan kod 2027'de “uygulanmaz”dır; yeni (154) ve tanımı değişen (36) kodlar da listelerle karşılaştırıldı.
// (I), (II) ve (III) listelerin tutarları süreleriyle data/otv-ozel-listeler.js, data/ucuncu-liste.js ve data/rates.js içindedir.
// 2026–2027 karşılaştırmasında tanımı değişen 36 kod. Yeni kodları da ayrıca cetvel kümeleriyle denetle.
export const TANIM_DEGISEN_2027 = Object.freeze(['030289310000','030389310000','030489210000','401512000011','401512000019','640610100000','640610901000','640610909000','640620100011','640620100012','640620900011','640620900012','640690300000','640690501011','640690501019','640690503011','640690503019','640690509011','640690509019','640690600000','640690901000','640690903000','640690909000','730890510000','841410811000','841410819000','846729510000','846729530000','846729590000','847730000000','853650800015','961511000000','961519000000','961590001000','961590002000','961590009000']);
