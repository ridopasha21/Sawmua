// (I) sayılı ÖTV listesinin kapsamı, 2024–2027. Listedeki her satır tam kod ya da alt pozisyondur; aynı pozisyonun listede olmayan kodlarında ÖTV yoktur.
// Kaynak: GİB (I) sayılı listeler, yürürlük 03.01.2024, 03.07.2024, 31.12.2024, 03.07.2025, 31.12.2025, 03.07.2026 ve 16.12.2026. Yedisinde da aynı 103 kod ve
// pozisyon yazıyor (02.01.2027'de karşılaştırıldı). Aşağıda “yok” yazan kodlar ya 2018'den beri aynı tanımla cetvelde ve listede değil,
// ya da önceki kodu da listede olmayan kodlardır. Kayıt: kaynak/2027/otv-i-onek.md
// Satır biçimi data/ithalat-otv-kdv.js ile aynıdır; oradaki geniş önekten önce gelir.
const I = 'otv1';
const MAKTU = Object.freeze({ ozel: 'Bu kodda ÖTV kilogram başına maktu tutardır (I sayılı liste B cetveli). Bu ÖTV gümrükte ödenmez; ithalatta teminat alınır, vergi teslimde doğar (Kanun m.1/1-a, m.16/4). Doğrulanmış tutarı gir.' });
export const OTV1_KAPSAM = Object.freeze([
  ['270740 270791 270799', 'yok', 'I (B) · 27.07: listede 2707.10, .20, .30, .50, .99.19 ve .99.20 var', I],
  ['270799190000 270799200000', MAKTU, 'I (B) · 2707.99.19 ve 2707.99.20', I],
  ['270900900000', 'yok', 'I (B) · 27.09: listede yalnız 2709.00.10 (tabii gaz kondanseleri) var', I],
  ['271012150011 271012150019 271019110000 271019150000 271019310000 271019350000 271019510000 271019550000', 'yok',
    'I · 27.10: bu işleme ya da kimyasal değişime tabi tutulacak yağ kodu listede yok', I],
  ['271091 271099', 'yok', 'I · 27.10: atık yağlar listede yok', I],
  ['290110001011 290110001019', 'yok', 'I (B) · 29.01: listede yalnız 2901.10.00.90 kodları var', I],
  ['290919', 'yok', 'I (B) · 29.09: listede yalnız 2909.19.90.00.13 (MTBE) var', I],
  ['290919900013', MAKTU, 'I (B) · 2909.19.90.00.13', I],
  ['380120900000', 'yok', 'I (B) · 38.01: listede yalnız 3801.20.10 var', I],
  ['382499', 'yok', 'I (B) · 38.24: listede yalnız 3824.99.96.90.68 var', I],
  ['382499969068', MAKTU, 'I (B) · 3824.99.96.90.68', I],
]);
