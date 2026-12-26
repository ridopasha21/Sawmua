// 7480 sayılı Karar (RG 08.08.2023/32273): altı GTİP’te %20 ek mali yükümlülük; 10804 sayılı Karar (RG 31.12.2025/33124, 5. mükerrer)
// 01.02.2026’da kaldırdı. 2025 ve Ocak 2026 verisi bu kaydı paylaşır (modules/gumruk-tablosu.js, donemUyarilari).
// Kapsam dışı ülkeler: AB ve serbest ticaret anlaşması ülkeleri (3351 Ek-1’in 1. sütunu). Birleşik Arap Emirlikleri 7113’te kapsam dışıdır;
// 7114 ve 7115’te 3350 II sayılı listenin dipnotu yükümlülüğün uygulanacağını yazar.
// Katar (01.08.2025), Ukrayna (01.10.2026) ve Venezuela ile imzalanmış anlaşma var; kararın bu menşelerde nasıl uygulandığı doğrulanmadı: nötr uyarı.
const STA = [
  'Almanya', 'Arnavutluk', 'Avusturya', 'Belçika', 'Birleşik Krallık', 'Bosna-Hersek', 'Bulgaristan', 'Çekya', 'Danimarka',
  'Estonya', 'Faroe Adaları', 'Fas', 'Filistin', 'Finlandiya', 'Fransa', 'Güney Kıbrıs Rum Yönetimi', 'Güney Kore', 'Gürcistan',
  'Hırvatistan', 'Hollanda', 'İrlanda', 'İspanya', 'İsrail', 'İsveç', 'İsviçre', 'İtalya', 'İzlanda',
  'Karadağ', 'Kosova', 'Kuzey Makedonya', 'Letonya', 'Lihtenştayn', 'Litvanya', 'Lüksemburg', 'Macaristan', 'Malezya',
  'Malta', 'Mısır', 'Moldova', 'Morityus', 'Norveç', 'Polonya', 'Portekiz', 'Romanya', 'Sırbistan',
  'Singapur', 'Slovakya', 'Slovenya', 'Şili', 'Tunus', 'Yunanistan',
];
const metin = '7480 sayılı Karar (RG 08.08.2023/32273) bu eşyada, Avrupa Birliği ve serbest ticaret anlaşması imzalanan ülkeler dışındaki menşelerde %20 ek mali yükümlülük getirmişti; 10804 sayılı Karar bunu 01.02.2026’da kaldırdı.';
const TAKI = ['711319000011', '711319000012', '711320000000'], ESYA = ['711419000011', '711420000000', '711590000021'], BELIRSIZ = ['Katar', 'Ukrayna', 'Venezuela'];
export const EMY_7480 = (bas, bit) => [
  { bas, bit, kodlar: TAKI, haric: [...STA, ...BELIRSIZ, 'Birleşik Arap Emirlikleri'], metin },
  { bas, bit, kodlar: ESYA, haric: [...STA, ...BELIRSIZ], metin },
  ...BELIRSIZ.map(mense => ({ bas, bit, mense, kodlar: [...TAKI, ...ESYA],
    metin: '7480 sayılı Karar serbest ticaret anlaşması imzalanan ülkeleri kapsam dışı bırakır; ' + mense + ' ile de imzalanmış bir anlaşma var. Bu eşyada nasıl uygulandığı doğrulanmadı, gümrük idaresinden teyit et.' })),
];
