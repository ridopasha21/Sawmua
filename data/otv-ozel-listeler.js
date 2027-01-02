// 4760 sayılı ÖTV Kanunu: (I) sayılı liste (akaryakıt, solvent, madeni yağ), (II) sayılı liste (taşıt) ve (IV) sayılı listedeki cep telefonu.
// Kaynaklar (resmî, 28.12.2026'da okundu; GİB dosyalarının SHA-256 değerleri data/ithalat-otv-kdv.js içindekilerle aynı):
//  - (I): GİB listesi (yürürlük 16.12.2026). Benzin ve motorin 12131 sayılı Cumhurbaşkanı Kararı (RG 16.12.2026, 33462) metninden de okundu.
//  - (II): GİB listesi (yürürlük 31.7.2026). Asgari maktu vergi: Kanun m.12/1 (7590 sayılı Kanun m.14).
//  - (IV): GİB listesi (yürürlük 24.10.2025; 10521 sayılı Karar). Cihaz başına en az vergi: Kanun geçici m.6 ve
//    ÖTV (IV) Sayılı Liste Uygulama Genel Tebliği (RG 31.12.2025, 33124 5. mükerrer): 1.1.2026'dan itibaren 456 TL.
//  - Üç liste Kanunun konsolide metniyle (scripts/veri/otv/4760-konsolide.pdf) karşılaştırıldı.
// (I) sayılı liste Ocak ve Temmuz'da Yİ-ÜFE ile (m.12/5), taşıt ve telefondaki en az tutarlar her yıl yeniden değerleme oranıyla değişir.
// 2027 (01.01.2027'de okundu; GİB'in üç dosyası değişmemiş, RG 17.12.2026–01.01.2027 arasında başka ÖTV kararı yok):
//  - (I): 12186 sayılı Karar (RG 31.12.2026, 33477) m.12/5 artışını Ocak–Haziran 2027'de kaldırır. 4.1.2027'de yürürlüğe girer; o güne kadar
//    artışın geçerlilik şartı olan endeks ilanı da yok. Bu yüzden 16.12.2026 tutarları 30.6.2027'ye kadar sürer.
//  - (II): 87.03'te asgari maktu vergi 127.800 TL, L sınıfında 38.300 TL: ÖTV (II) Sayılı Liste Uygulama Genel Tebliğinde Değişiklik,
//    Seri No 18 (RG 31.12.2026, 33477 5. mükerrer). Oranlar ve matrah dilimleri değişmedi.
// Telefonda oranlar değişmedi;
// en az vergi 1.1.2027'den itibaren 582 TL: ÖTV (IV) Sayılı Liste Uygulama Genel Tebliğinde Değişiklik, Seri No 6 (RG 31.12.2026, 33477 5. mükerrer).
const GIB = 'https://cdn.gib.gov.tr/api/gibportal-file/file/';
const BITIS = '2027-12-31';
export const OTV_KAYNAK = Object.freeze({
  akaryakit: { baslangic: '2026-12-16', bitis: '2027-06-30', dayanak: 'GİB (I) sayılı liste (12131 sayılı Karar işlenmiş)', kaynak: GIB + 'getFile?objectKey=PAGE/UNIVERSAL/2026/otv16122026_1sayili.pdf' },
  tasit: { baslangic: '2026-07-31', bitis: BITIS, dayanak: 'GİB (II) sayılı liste (7590 sayılı Kanun işlenmiş)', kaynak: GIB + 'getFileResources?objectKey=arsiv/yardim-kaynaklar/yararli-bilgiler/ozel-tuketim-vergisi-oranlari/31072026_II_sayili_liste.pdf' },
  telefon: { baslangic: '2026-01-01', bitis: BITIS, dayanak: 'GİB (IV) sayılı liste (10521 sayılı Karar); Kanun geçici m.6', kaynak: GIB + 'getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fozel-tuketim-vergisi-oranlari%2F24102025_IV_sayili_liste.pdf' },
});

// Kanun, tarifedeki kod değişikliğinden etkilenmez (m.1/2); listede eski kodlar durur. `liste` yazılıysa bugünkü kod listede yoktur,
// tanımı ve kükürt ya da kurşun sınırı örtüşen eski satıra bağlanmıştır. Bu bağ metin karşılaştırmasıdır; ekranda “Kod eşleşmesi: Doğrulanmadı” yazar.
// `bag` yazılıysa karşılık resmî metinden çıkar; ekranda “Doğrulanmadı” yerine bu dayanak yazar.
// Satır: [bugünkü kodlar (önek), TL, birim, liste kodu?, seçenek adı?, bag?]. Aynı koda birden çok satır uyarsa en uzun önekliler seçenek olur.
const L = 'litre', K = 'kg', M = 'standart m³';
export const AKARYAKIT = Object.freeze([
  // (A) cetveli
  ['271012110000', '0', K], ['271012310000', '0', L], ['271012410000', '12.6179', L],
  ['271012450011 271012450013 271012450018', '16.2777', L],
  ['271012490011 271012490012 271012490018', '16.9937', L],
  ['271012500000', '12.7941', L, '2710.12.51.00.00 ve 2710.12.59.00.00'],
  ['271012700000', '0', L],
  ['271019210011 271019210019', '0', L, '2710.19.21.00.00'],
  ['271019440011', '16.0166', L, '2710.19.43.00.11'],
  ['271019440017', '12.1331', L, '2710.19.43.00.17'],
  ['271019440029', '12.1331', L, '2710.19.43.00.29'],
  ['271019460018 271019460029 271019470018 271019470019', '12.1331', L],
  ['271019480011 271019480018', '11.6597', L],
  ['271020110011', '16.0166', L],
  ['271020110019', '12.1331', L],
  ['271020160011 271020160019', '12.1331', L, '2710.20.15.00.00'],
  ['271020160021 271020160029', '12.1331', L, '2710.20.17.00.00'],
  ['271020190011 271020190019', '11.6597', L, '2710.20.19.00.00'],
  ['271019620010 271019620011 271019620031 271019620039', '3.2181', K],
  ['271019660010', '1.6023', K, '2710.19.64.00.10'], ['271019660011', '1.6023', K, '2710.19.64.00.11'],
  ['271019660031', '1.6023', K, '2710.19.64.00.31'], ['271019660039', '1.6023', K, '2710.19.64.00.39'],
  ['271019670012', '1.6023', K, '2710.19.64.00.11'], ['271019670013', '1.6023', K, '2710.19.64.00.10'],
  ['271019670031', '1.6023', K, '2710.19.64.00.31'], ['271019670039', '1.6023', K, '2710.19.64.00.39'],
  ['271019670041', '1.5143', K, '2710.19.68.00.11'], ['271019670042', '1.5143', K, '2710.19.68.00.31'],
  ['271019670049', '1.5143', K, '2710.19.68.00.39'],
  ['271020320011 271020320012 271020320019', '3.2181', K, '2710.20.31.00.00'],
  ['271020320021 271020320022 271020320029', '1.6023', K, '2710.20.35.00.00'],
  ['271020320010', '3.2181', K, '2710.20.31.00.00', 'Kükürt miktarı %0,1’i geçmeyen'],
  ['271020320010', '1.6023', K, '2710.20.35.00.00', 'Kükürt miktarı %0,1’i geçen'],
  ['271020380011 271020380012 271020380019', '1.6023', K, '2710.20.35.00.00'],
  ['271020380021 271020380022 271020380029', '1.5143', K, '2710.20.39.00.00'],
  ['271020380010', '1.6023', K, '2710.20.35.00.00', 'Kükürt miktarı %1’i geçmeyen'],
  ['271020380010', '1.5143', K, '2710.20.39.00.00', 'Kükürt miktarı %1’i geçen'],
  ['271020900000', '14.6633', K, null, '2710.12.90 veya 2710.19.29 kodlu malın biodizel içereni (B cetveli)'],
  ['271020900000', '10.1465', K, null, '2710.19.81–2710.19.99 kodlu yağlama yağı ve diğer yağın biodizel içereni (B cetveli)'],
  ['271020900000', '11.6597', L, null, 'Diğer yağlar (A cetveli)'],
  ['2711', '0', K],
  ['271111000000 271121000000', '5.5049', M, null, 'Motorlu taşıtta yakıt olarak kullanılacak'],
  ['271111000000 271121000000', '0.1468', M, null, 'Diğer kullanım'],
  ['271112 271113 271119000011 271129000011 271129000012', '11.3830', K],
  ['2713', '0', K], ['271500000000', '0', K], ['3826', '7.5787', L],
  // (B) cetveli
  ['270710000000 270720000000 270730000000 270750000011 270750000019 270799190000 270799200000 270900100000', '14.6633', K],
  ['271012210000 271012250000 271012900011 271012900019 271019290000', '14.6633', K],
  ['270750000012', '14.6633', K, '2707.50.00.00.11 ve 2707.50.00.00.19', null, 'Kod 2025 cetvelinde 2707.50’den ayrıldı. Bu alt pozisyonun o güne kadarki iki kodu da listede ve tutarları aynı; cetveldeki değişiklik vergiyi etkilemez (Kanun m.1/2).'],
  ['290110009014', '14.6633', K, '2901.10.00.90.19', null, 'Kod 2026 cetvelinde “Diğer amaçlar için kullanılanlar” başlığından ayrıldı. Bu başlığın o güne kadarki dört kodu da listede ve tutarları aynı; cetveldeki değişiklik vergiyi etkilemez (Kanun m.1/2).'],
  ['290110009011 290110009012 290110009013 290110009019 290220000000 290230000000 290260000000 290919900013 3811', '14.6633', K],
  ['381400 382499969068', '5.5107', K],
  ['271019710000 271019750000 271019810000 271019830000 271019850000 271019870000 271019910000 271019930000 271019990011 271019990025 271019990098', '10.1465', K],
  ['271220 380120100000 381900000000 340311000000 340319100000 340319200000 340319800000 340391000000 340399000000', '10.1465', K],
  ['271019250011 271019250019', '7.6854', L],
].map(([kodlar, tutar, birim, liste = null, ad = null, bag = null]) => Object.freeze({ kodlar: kodlar.split(' '), tutar, birim, liste, ad, bag })));
// 2713.90 satırı, 28.03'teki karbonların imaline mahsus olanları dışarıda bırakır.
export const AKARYAKIT_HARIC = ['271390100000'];
// Tarifeye sonradan eklenen yenilenebilir ve sentetik motorinlerin (HVO, GTL) ve 2710.20.11'den ayrılan damıtık denizcilik yakıtının
// hangi satıra girdiğini söyleyen resmî kaynak bulunamadı; olası eski satırların tutarları da farklı.
export const AKARYAKIT_DOGRULANMADI = ['271019420011', '271019420019', '271019440012', '271020110012'];

// Matrah dilimleri: [üst sınır (dahil) TL, oran %]; son satırın sınırı yoktur.
export const TASIT_DILIM = Object.freeze({
  cc1400: [['650000', '70'], ['900000', '75'], ['1100000', '80'], [null, '90']],
  cc1600: [['850000', '75'], ['1100000', '80'], ['1650000', '90'], [null, '100']],
  hibrit1800: [['1250000', '70'], [null, '80']],
  ust: [['1650000', '150'], [null, '170']],
  sarjli1600: [['1350000', '45'], [null, '75']],
  elektrik160: [['1650000', '25'], [null, '55']],
  elektrikUst: [['1650000', '65'], [null, '75']],
});
export const TASIT_ASGARI = Object.freeze({ 2026: { L: '30000', diger: '100000' }, 2027: { L: '38300', diger: '127800' } });

export const TELEFON = Object.freeze({ dilim: [['4500', '25'], ['9000', '40'], [null, '50']], asgari: { 2026: '456', 2027: '582' }, digerOran: '20', liste: '8517.12.00.00.11', digerListe: '8517.12.00.00.19',
  // 2021 cetveli (RG 30.12.2020, 31350 1. mükerrer, s.571) listedeki satırın tanımını başlık yapar; altında 8517.12.00.00.01 “Akıllı saatler (8517.62 alt pozisyonundakiler hariç)” durur.
  saatBag: '2021 cetveli akıllı saati (o günkü kod 8517.12.00.00.01) listedeki bu satırla aynı tanımın altında sayar; sonraki kod değişiklikleri vergiyi etkilemez (Kanun m.1/2).' });
