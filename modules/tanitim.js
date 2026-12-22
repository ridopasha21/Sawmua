// GTİP Görsel Tanıtım modülünün DOM’suz katmanı: eşya eşleştirme, arama, cetvel yolu. İçerik data/tanitim.js içindedir.
import { EK_GORSEL, KARSILASTIRMA, TANITIM } from '../data/tanitim.js';
import { ESYA_GORSEL } from '../data/oyun-gorsel.js';
import { hazirAra, hazirListe } from './hazir-esya.js';
import { fold } from './gtip-ad-arama.js';

export const rakam = v => String(v ?? '').replace(/\D/g, '');
export const noktali = d => d.length <= 4 ? d.replace(/^(\d{2})(\d+)$/, '$1.$2') : d.slice(0, 4) + '.' + d.slice(4).match(/\d{1,2}/g).join('.');
export const esyaBul = id => TANITIM.find(x => x.id === id) ?? null;

/** Koda uyan hazır anlatımlar; en uzun önek önce. Kod önekten kısaysa (ör. 8517) altındaki anlatımlar da gelir. */
export function koddanEsya(gtip) {
  const d = rakam(gtip);
  if (d.length < 4) return [];
  return TANITIM.map(x => ({ x, n: Math.max(0, ...x.kapsam.filter(k => d.startsWith(k)).map(k => k.length)), alt: x.kapsam.some(k => k.startsWith(d)) }))
    .filter(e => e.n || e.alt).sort((a, b) => b.n - a.n).map(e => e.x);
}
/** Kart ve Sörf için: 12 haneli kodun anlatımı var mı? Yoksa null (hiçbir şey gösterilmez). */
export const tamKodEsya = gtip => rakam(gtip).length === 12 ? koddanEsya(gtip)[0] ?? null : null;
/** Aynı dört haneli pozisyonda anlatımı olan eşyalar (tam eşleşme yokken yol göstermek için). */
export const pozisyonEsyalari = gtip => TANITIM.filter(x => x.kapsam.some(k => k.slice(0, 4) === rakam(gtip).slice(0, 4)));

/** Eşya adıyla arama: halk arasındaki adlar, sonra ad. Bütün kelimeler aranır; büyük-küçük harf ve ı/i fark etmez. */
export function esyaAra(sorgu) {
  const q = fold(sorgu);
  if (q.length < 2) return [];
  const kelime = q.split(' ');
  return TANITIM.map(x => {
    const adlar = [x.ad, ...x.halk].map(fold);
    const puan = adlar.some(a => a === q) ? 4 : adlar.some(a => a.startsWith(q)) ? 3 : adlar.some(a => kelime.every(k => a.split(' ').some(w => w.startsWith(k)))) ? 2 : kelime.every(k => k.length > 2 && fold(adlar.join(' ')).includes(k)) ? 1 : 0;
    return { x, puan };
  }).filter(e => e.puan).sort((a, b) => b.puan - a.puan).map(e => e.x);
}
export const karsilastirmalar = kodlar => { const s = new Set(kodlar); return KARSILASTIRMA.filter(k => s.has(k.a[2]) || s.has(k.b[2])); };

/** Cetvel yolu: seçili satırdan yukarı, fasıla kadar. [{kod, metin}] */
export function cetvelYolu(satirlar, kod) {
  const i = satirlar.findIndex(s => s[0] === kod);
  if (i < 0) return [];
  const yol = [satirlar[i]];
  for (let j = i - 1; j >= 0 && yol[0][1] > 0; j--) if (satirlar[j][1] < yol[0][1]) yol.unshift(satirlar[j]);
  return yol.map(([k, , metin]) => ({ kod: k, metin }));
}
/** Koda ait BTB kayıtları: önce aynı 12 hane, sonra aynı 8, 6 hane. Satır: [no, gtip, tarih, tanım, gerekçe]. */
export function btbOrnekleri(kayitlar, gtip, sinir = 4) {
  const d = rakam(gtip);
  for (const n of [12, 8, 6]) {
    if (d.length < n) continue;
    const s = kayitlar.filter(r => r[1].startsWith(d.slice(0, n)));
    if (s.length) return { duzey: n, toplam: s.length, liste: [...s].sort((a, b) => b[2].localeCompare(a[2])).slice(0, sinir) };
  }
  return { duzey: 0, toplam: 0, liste: [] };
}

// Hazır eşya listesindeki 400 eşyanın çizimi: {tur: 'cizim' → tanitim/cizim.js, 'sembol' → oyunlar/gorsel.svg}.
const eslem = (kaynak, tur) => Object.entries(kaynak).flatMap(([id, nolar]) => nolar.map(no => [no, { tur, id }]));
const esyaCizimi = new Map([...eslem(ESYA_GORSEL, 'sembol'), ...eslem(EK_GORSEL, 'cizim')]);
export const hazirGorsel = no => esyaCizimi.get(no) ?? null;
/** Kodda çizilebilen örnek eşyalar. Önce aynı 12 hane; yoksa aynı alt pozisyon (6 hane). Daha geniş benzerlik gösterilmez. */
export function kodOrnekleri(gtip, sinir = 6) {
  const d = rakam(gtip);
  if (d.length !== 12) return { duzey: 0, liste: [] };
  for (const n of [12, 6]) { const l = hazirListe.filter(x => rakam(x.gtip).startsWith(d.slice(0, n)) && hazirGorsel(x.no)); if (l.length) return { duzey: n, liste: l.slice(0, sinir) }; }
  return { duzey: 0, liste: [] };
}
export const hazirOneri = (sorgu, sinir = 6) => String(sorgu).trim().length < 2 ? [] : hazirAra(sorgu).filter(x => hazirGorsel(x.no)).slice(0, sinir);
