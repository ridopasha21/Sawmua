// III sayılı liste (alkol ve tütün) kaydı: GTİP ve tarihe göre uygulanacak oran, asgari maktu ve maktu.
import { TAGYIR_ETIL_ALKOL, UCUNCU_LISTE, UCUNCU_LISTE_HARIC } from '../data/ucuncu-liste.js';

const rakam = g => String(g ?? '').replace(/\D/g, '');
export const BIRIM_ADI = { 'litre-derece': 'litre × alkol derecesi', litre: 'litre', 'saf-litre': 'saf alkol litresi', adet: 'adet', gram: 'gram' };
const MAKTU_TABAN = { adet: 20, gram: 50 };

/** Tarihte yürürlükte olan en özel satırlar. 2402.90'da iki satır döner (eşyaya göre seçilir). Kayıt yoksa []. */
export function ucuncuListeBul(gtip, tarih) {
  const d = rakam(gtip);
  if (d.length !== 12 || !/^\d{4}-\d{2}-\d{2}$/.test(tarih ?? '')) return [];
  if (UCUNCU_LISTE_HARIC.some(h => d.startsWith(h))) return [];
  const uyan = UCUNCU_LISTE.filter(r => d.startsWith(rakam(r.gtip)));
  if (!uyan.length) return [];
  const uzun = Math.max(...uyan.map(r => rakam(r.gtip).length));
  return uyan.filter(r => rakam(r.gtip).length === uzun && r.baslangic <= tarih && tarih <= r.bitis);
}

/** Kayıt pozisyonda var ama tarih kontrol aralığının dışında mı? */
export const ucuncuListedeMi = gtip => {
  const d = rakam(gtip);
  return !UCUNCU_LISTE_HARIC.some(h => d.startsWith(h)) && UCUNCU_LISTE.some(r => d.startsWith(rakam(r.gtip)));
};

/** 2207.20'nin hariç tuttuğu denatüre etil alkolde ÖTV'nin neden boş kaldığı; diğer kodlarda ''. */
export const tagyirNedeni = gtip => TAGYIR_ETIL_ALKOL.includes(rakam(gtip))
  ? 'Doğrulanmadı: III sayılı listedeki 2207.20 satırı tağyir (denatüre) edilmiş etil alkolü hariç tutuyor.' : '';

const sayi = v => Number(v).toLocaleString('tr-TR', { minimumFractionDigits: String(v).split('.')[1]?.length ?? 0, maximumFractionDigits: 4 });
/** Makaron 50 adet; sigara 20 adet; diğer tütün 50 gram. */
export const maktuTabani = r => r.gtip.startsWith('4813') ? 50 : MAKTU_TABAN[r.maktuBirim] ?? null;

function nedenSatiri(r) {
  const asgari = 'her ' + BIRIM_ADI[r.birim] + ' için ' + sayi(r.asgari) + ' TL asgari maktu vergi';
  return (Number(r.oran) > 0 ? '%' + sayi(r.oran) + ' nispi vergi ile ' + asgari + ' karşılaştırılır, yüksek olan alınır'
    : 'yüzdeyle değil miktarla alınır: ' + asgari) +
    (r.maktu ? '; buna her ' + maktuTabani(r) + ' ' + r.maktuBirim + ' için ' + sayi(r.maktu) + ' TL maktu vergi eklenir' : '') + '.';
}
/** ÖTV'nin neden tek oranla bulunmadığını anlatan cümle; tutarlar satırın kendisinden gelir. */
// Aynı kodun öteki eşyasının tutarı bu tarihte yoksa kalan satır koda değil, yalnız adı yazan eşyaya aittir.
export const YALNIZ_BU_ESYA = 'Yalnız bu eşya için. Aynı koddaki diğer eşyanın tutarı bu tarih için doğrulanmadı.';
export const tekSecim = satirlar => satirlar.length === 1 && !!satirlar[0].secim;
export const ucuncuListeNedeni = satirlar => satirlar.length === 1 && !tekSecim(satirlar) ? 'ÖTV ' + nedenSatiri(satirlar[0]).replace(/^%/, 'tek oranla bulunmaz: %')
  : 'ÖTV eşyanın türüne göre değişir. ' + satirlar.map(r => r.ad + ': ' + nedenSatiri(r)).join(' ');

export function ucuncuListeMetni(r) {
  return '%' + sayi(r.oran) + ' · asgari maktu ' + sayi(r.asgari) + ' TL/' + BIRIM_ADI[r.birim] +
    (r.maktu ? ' · maktu ' + sayi(r.maktu) + ' TL/' + maktuTabani(r) + ' ' + r.maktuBirim : '');
}
