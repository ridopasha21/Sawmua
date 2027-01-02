// 31.12.2026 RG 33477, m.3, Ek-1 (sayfa sırasıyla).
// https://www.resmigazete.gov.tr/eskiler/2026/12/20261231-22-1.pdf
export const YASSI_CELIK_EK1 = `
720915001000 720915009000
720916901000 720916909019
720917901000 720917909019
720918911000 720918919019
720918991000 720918999019
720925001000 720925009000
720926901000 720926909000
720927901000 720927909000
720928901000 720928909000
720990201100 720990201900
720990802111 720990802119 720990802911 720990802919
721041001011 721041001019 721041009011 721041009019
721049001011 721049001019 721049009011 721049009019
721070801011 721070801019 721070809011 721070809019
721090801011 721090801019 721090809011 721090809019
721123300011 721123300012 721123300019
721123801011 721123801019 721123809011 721123809013 721123809019
721129001011 721129001012 721129002100 721129002900 721129003100 721129003900
721190201100 721190201900 721190202111 721190202119 721190202911 721190202919
721190801100 721190801900 721190802112 721190802113 721190802119 721190802912 721190802913 721190802919
721230001111 721230001112 721230001911 721230001912 721230002111 721230002112 721230002911 721230002912
721240801011 721240801019 721240801021 721240809011 721240809019 721240809021
721250909018 721250909020
722550800011 722550800012
722592000010 722592000090
722599000021 722599000022 722599000029 722599000090
722692000011 722692000012
722699300011 722699300019
722699700021 722699700029
`.trim().split(/\s+/);

// 16.06.2026 RG 33282 m.4 ve Ek-1 de aynı 98 kodu içerir.
// https://www.resmigazete.gov.tr/eskiler/2026/06/20260616-5-1.pdf
export const CELIK_ILK = 'https://www.resmigazete.gov.tr/eskiler/2026/06/20260616-5.htm';
export const CELIK_DEGISIKLIK = 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231-22.htm';
const lp = 'yüzey işleme sonrası LP (yağlayıcı fosfat) çelik';
const ileri = '780 MPa ve üzeri ileri yüksek dayanımlı çelik';
const nitelik = { '721049009011': lp, '722550800012': ileri, '722592000010': lp + ' ve/veya ' + ileri };

// https://www.resmigazete.gov.tr/eskiler/2024/10/20241010-5.htm
const usul = 'Seri No 18 m.5 uyarınca muayene ve belgelerle kapsam belirlenemezse gümrük gerekli gördüğünde YGM raporu isteyebilir.';

export function celikKosulu(kod, tarih, esya = {}) {
  const yeni = tarih >= '2026-12-31' && nitelik[kod];
  const levha = kod.startsWith('722599');
  const cinko = ['722599000029', '722699700029'].includes(kod);
  const tasit = esya.yalnizTasitImali === true;
  const uygun = yeni && ((kod !== '722550800012' && esya.lp === true) ||
    (kod !== '721049009011' && esya.ileriYuksekDayanim === true && esya.mpa >= 780));
  const muaf = esya.posMac === true || (tasit && (esya.genislikMm > 1620 || !!uygun)) ||
    (levha && esya.levhaHaddehanesiSaci === true) ||
    (cinko && esya.boyali === false && Number.isFinite(esya.cinkoYuzdesi) && esya.cinkoYuzdesi >= 0 && esya.cinkoYuzdesi < 90);
  const haric = ['POS-MAC', 'yalnız motorlu kara taşıtı/binek otomobil imalinde kullanılan 1.620 mm’den geniş ürünler'];
  if (levha) haric.push('levha haddehanesinde haddelenmiş levha sac');
  if (cinko) haric.push('kaplamasında %90’dan az çinko bulunan boyanmamış ürünler');
  const not = ['Kapsam dışı ürünler: ' + haric.join(', ') + '.',
    'Bu istisnalarda ' + (tarih >= '2027-01-30' ? usul :
      '2025/1 Üretici/İhracatçı Belgesi, genişlik istisnasında ayrıca ilgili üretimi gösteren geçerli Sanayi Sicil Belgesi aranır.')];
  if (yeni) not.push('31.12.2026’dan itibaren ayrıca yalnız motorlu kara taşıtı/binek otomobil imalinde kullanılan ' + yeni + ' muaftır. Bu özel durumda ' + usul);
  return { muaf, not };
}
