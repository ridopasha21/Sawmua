// Tarife izahnamesi: Resmî Gazete'deki taranmış metinden yazıya çevrilen fasıllar (kaynak/izahname, scripts/izahname.py).
export const IZAHNAME = {
  ad: 'Gümrük Genel Tebliği (Gümrük Tarife Cetveli İzahnamesi) (Seri No: 4)',
  rg: '29.03.2022 tarihli ve 31793 mükerrer sayılı Resmî Gazete',
  pdf: 'https://www.resmigazete.gov.tr/eskiler/2022/03/20220329M1-1-1.pdf',
  boyut: '107 MB',
  kontrol: '26.12.2026',
  fasillar: ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20',
    '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '35', '36', '37', '38', '39', '40',
    '41', '42', '43', '44', '45', '46', '47', '48', '49', '50', '51', '52', '53', '54', '55', '56', '57', '58', '59', '60',
    '61', '62', '63', '64', '65', '66', '67', '68', '69', '70', '71', '72', '73', '74', '75', '76', '78', '79', '80', '81',
    '82', '83', '84', '85', '86', '87', '88', '89', '90', '91', '92', '93', '94', '95', '96', '97'],
};
// Genel açıklaması olan bölümler: [bölüm, veri dosyası, ilk fasıl, son fasıl]. Öbür bölümlerin izahnamede genel açıklaması yoktur.
export const IZAHNAME_BOLUMLERI = [
  ['VI', '06', 28, 38], ['VII', '07', 39, 40], ['XI', '11', 50, 63], ['XV', '15', 72, 83], ['XVI', '16', 84, 85], ['XVII', '17', 86, 89],
];
// Fasıl açıklamalarından sonra gelen genel metinler; açılınca yüklenir.
export function izahnameGenelleri(gtip) {
  const fasil = Number(String(gtip).replace(/\D/g, '').slice(0, 2)), b = IZAHNAME_BOLUMLERI.find(x => fasil >= x[2] && fasil <= x[3]);
  return [...(b ? [{ dosya: b[1], baslik: 'Bölüm ' + b[0] + ' genel açıklamaları' }] : []), { dosya: 'gyk', baslik: 'Genel Yorum Kuralları ve açıklamaları' }];
}
// PDF, gazetenin 3. sayfasından başlar.
export const izahnameSayfaUrl = sayfa => IZAHNAME.pdf + '#page=' + (sayfa - 2);

// [sayfa, girinti ya da 'b' (ara başlık), metin] satırları; ** ** arası asıl metinde koyu yazılmıştır.
export const parcala = metin => metin.split('**').map((yazi, i) => ({ yazi, koyu: i % 2 === 1 })).filter(p => p.yazi);
export function sayfaAraligi(satirlar) {
  const s = satirlar.map(x => x[0]), ilk = Math.min(...s), son = Math.max(...s);
  return { ilk, metin: ilk === son ? 's. ' + ilk : 's. ' + ilk + '–' + son };
}
// Koda ait açıklamalar: önce pozisyon, sonra faslın genel açıklamaları.
export function izahnameBul(veri, gtip) {
  const d = String(gtip).replace(/\D/g, ''), poz = d.slice(0, 4);
  if (!veri || veri.fasil !== d.slice(0, 2)) return [];
  return [
    { tur: 'pozisyon', baslik: poz.slice(0, 2) + '.' + poz.slice(2) + ' pozisyonunun açıklaması', satirlar: veri.pozisyonlar[poz] ?? [] },
    { tur: 'genel', baslik: 'Fasıl ' + veri.fasil + ' genel açıklamaları', satirlar: veri.genel },
  ].filter(x => x.satirlar.length);
}
