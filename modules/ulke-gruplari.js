// 12203 sayılı Karar, EK-1 ve 2027 listeleri. JSON ülke tablosu yüklenmeden de
// belge seçimi ve III sayılı liste aynı yılın gruplarını kullanmalıdır.
const GRUP_2027 = {
  Ukrayna: ['DÜ', 'UKR'], Kenya: ['DÜ'], Filipinler: ['DÜ'], 'Ekvatoryal Gine': ['DÜ'], Vanuatu: ['DÜ', 'GYÜ'],
};
const REJIM = { 'D-8': 'd8', 'TPS-OIC': 'tps', EAGÜ: 'gts', ÖTDÜ: 'gts', GYÜ: 'gts' };
export const belgeyeGore = (gruplar, belge) => belge === undefined ? gruplar : gruplar.filter(g => g === 'DÜ' || (REJIM[g] ?? 'ikili') === belge);

export function tarihliGruplar(ulke, tarih, meta) {
  if (!ulke) return [];
  const yillik = tarih?.startsWith('2027-') ? GRUP_2027[ulke.ad] : null;
  return belgeyeGore(meta?.ulkeGruplari?.[ulke.ad] ?? yillik ?? ulke.gruplar, ulke.belge);
}
