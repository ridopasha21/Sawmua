// İşlenmiş tarım ürünlerinde gümrük vergisi ve tarım payı (3350 sayılı Karar m.9/4, m.10/4; III sayılı liste, Tablo 1 ve Tablo 2).
// Tarım payı ek mali yükümlülük olarak, 100 kg net ağırlık başına avroyla alınır. Listede T1 ya da T2 yazıyorsa tutar, tahlille bulunan
// bileşimin Tablo 1’deki kod numarasına göre Tablo 2’den gelir. Bilgi eksikse pay sıfır sayılmaz.
import { tarihliGruplar } from './ulke-gruplari.js';
import { DONEMLER } from '../data/donemler.js';
import { decimal, divideBy, fixed, mul } from './decimal.js';

const rakam = v => String(v ?? '').replace(/\D/g, '');
const tr = v => String(v).replace('.', ',');
const donemBul = tarih => DONEMLER.map(x => x.gumruk).find(x => x.tarimPayi && tarih >= x.tarimPayi.baslangic && tarih <= x.META.gv.bitis) ?? null;

// Ülkeye özgü dipnotların sonucu. gv: oran; pay: tarım payı; sutun: o ülke grubunun sütunları; carpan: payın çarpanı.
// Metin değişirse tests/tarim-payi.test.js durur. 3, 4, 5 ve 6 kullanıma ya da ürüne bağlıdır: uygulanmaz, metni gösterilir.
const PAKISTAN = pay => ({ ulkeler: ['Pakistan'], gv: '0', pay });
const DIPNOT = {
  1: [{ ulkeler: ['Şili'], gv: '0' }],
  2: [{ ulkeler: ['Şili'], sutun: 'AB' }],
  7: [{ ulkeler: ['Gürcistan'], gv: '0', pay: '0' }],
  8: [{ ulkeler: ['Arnavutluk'], gv: '0', pay: '0' }],
  9: [{ ulkeler: ['Arnavutluk'], gv: '0' }],
  10: [{ ulkeler: ['Arnavutluk', 'Gürcistan'], gv: '0', pay: '0' }],
  11: [{ ulkeler: ['Gürcistan'], gv: '0' }],
  12: [{ ulkeler: ['Gürcistan', 'Karadağ'], gv: '0', pay: '0' }],
  13: [{ ulkeler: ['Kuzey Makedonya', 'Gürcistan'], gv: '0' }],
  14: [{ ulkeler: ['İzlanda', 'Norveç', 'Faroe Adaları'], sutun: 'DÜ' }],
  15: [{ ulkeler: ['İsviçre', 'Lihtenştayn', 'İzlanda', 'Norveç', 'Faroe Adaları'], gv: 'DÜ' }],
  16: [{ ulkeler: ['İsviçre', 'Lihtenştayn'], pay: 'T1', carpan: '0.7225' }],
  17: [{ ulkeler: ['İsviçre', 'Lihtenştayn'], paySutunu: 'AB', carpan: '0.85' }],
  18: [PAKISTAN('22.14')], 19: [PAKISTAN('26.13')], 20: [PAKISTAN('44.96')], 21: [PAKISTAN('T2')], 22: [PAKISTAN('5.75')], 23: [PAKISTAN('4.69')],
  24: [PAKISTAN('10.67')], 25: [PAKISTAN('11.37')], 26: [PAKISTAN('18.74')], 27: [PAKISTAN('0')],
  28: [{ ulkeler: ['Katar'], gv: '0', pay: '0' }],
};
const KOSULLU = { 3: null, 4: null, 5: null, 6: 'Güney Kore' };
// Şarta bağlı muafiyet (dipnot 3–6): şart karşılanırsa tarım payı alınmaz. Şart eşyadan ya da belgeden anlaşılır, sorulmadan sonuç verilmez.
const SART = {
  3: 'tıbbi mama ya da enteral beslenme ürünü; Sağlık Bakanlığı kontrol belgesi var',
  4: '19.05 ürünlerinin imalinde kullanılacak (nihai kullanım)',
  5: '1901.10 bebek maması imalinde kullanılacak (nihai kullanım)',
  6: 'Güney Kore menşeli nudıl',
};
/** Kodda sorulacak muafiyet şartları: { soru, secenekler: [{ deger, ad }] }; şart yoksa ya da pay zaten alınmıyorsa null. */
export function tarimPayiSarti(tp) {
  const nolar = tp && !tp.pay?.sifir ? tp.notlar.filter(n => n.kosullu).map(n => n.no) : [];
  return nolar.length ? { nolar, secenekler: [{ deger: 'yok:' + nolar.join('.'), ad: 'Şartı karşılamıyor' }, ...nolar.map(n => ({ deger: n, ad: 'Dipnot (' + n + '): ' + SART[n] }))] } : null;
}
const ISARET = { i: ['DÜ', '0.5'], ii: ['AB', '0.8'], iii: ['DÜ', '0.8'] };

/** Payın metni: “10,67 €/100 kg net”, “bileşime göre (T1)”, “bileşime göre (T1 × 0,5)”. */
export function payMetni(p) {
  if (!p) return 'elle doğrulanır';
  if (p.sifir) return 'yok';
  const kat = p.carpan === '1' ? '' : ' × ' + tr(p.carpan);
  return p.tablo ? 'bileşime göre (' + p.tablo + kat + ')' : tr(p.deger) + ' €/100 kg net' + kat;
}

/**
 * Kodun o gün geçerli GV oranı ve tarım payı; kod III sayılı listede değilse null. ulke: mense.js ULKELER kaydı, yoksa Diğer Ülkeler.
 * Dönüş: { gv, gvGrup, pay: { tablo: 'T1'|'T2'|null, deger, carpan, sifir } | null, dipnotla, notlar, digerGv, digerPay, sutunYok, … }
 * pay null: tabloda o ülkenin payı açıkça yazmıyor, elle girilir.
 */
export function tarimPayi(gtip, tarih, ulke = null) {
  const d = rakam(gtip), donem = donemBul(tarih), veri = donem?.tarimPayi, satir = veri && Object.hasOwn(veri.satirlar, d) ? veri.satirlar[d] : null;
  if (!satir) return null;
  const [no, gvler, paylar, dip] = satir.split('|'), gvD = gvler.split(','), payD = paylar.split(',');
  const yer = (sutunlar, g) => sutunlar.findIndex(s => s.includes(g));
  const gvAl = g => gvD[yer(veri.gvSutunlari, g)];
  const payCoz = (v, carpan = '1') => {
    if (ISARET[v]) { const [g, k] = ISARET[v]; return payCoz(payD[yer(veri.paySutunlari, g)], k); }
    const tablo = v === 'T1' || v === 'T2' ? v : null;
    return { tablo, deger: tablo ? null : v, carpan, sifir: !tablo && Number(v) === 0 };
  };
  const payAl = (g, carpan) => payCoz(payD[yer(veri.paySutunlari, g)], carpan);
  const gruplar = tarihliGruplar(ulke, tarih), grup = gruplar.find(g => g !== 'DÜ' && yer(veri.gvSutunlari, g) >= 0) ?? 'DÜ';
  const sonuc = { gv: gvAl(grup), pay: yer(veri.paySutunlari, grup) >= 0 ? payAl(grup) : payAl('DÜ') };
  // Bosna-Hersek GV sütununda sayılıyor, tarım payı sütununda sayılmıyor; Diğer Ülkeler payı da kesin sayılmaz.
  if (grup === 'B-HER' && !sonuc.pay.sifir) sonuc.pay = null;
  const basla = veri.dipnotBaslangic[d] ?? {}, dipnotlar = (dip ? dip.split('.') : []).filter(n => !(tarih < basla[n])).map(n => ({ no: n, metin: veri.dipnotlar[n] }));
  const notlar = [];
  let dipnotla = false;
  for (const n of dipnotlar) {
    if (n.no in KOSULLU && (!KOSULLU[n.no] || KOSULLU[n.no] === ulke?.ad)) notlar.push({ ...n, kosullu: true });
    const k = DIPNOT[n.no]?.find(x => !ulke?.adsiz && x.ulkeler.includes(ulke?.ad));
    if (!k) continue;
    dipnotla = true; notlar.push(n);
    if (k.sutun) Object.assign(sonuc, { gv: gvAl(k.sutun), pay: payAl(k.sutun) });
    if (k.gv) sonuc.gv = k.gv === 'DÜ' ? gvAl('DÜ') : k.gv;
    if (k.pay) sonuc.pay = payCoz(k.pay, k.carpan);
    if (k.paySutunu) sonuc.pay = payAl(k.paySutunu, k.carpan);
  }
  // 12203 III sayılı liste dipnot 29, 1904.30.00.00.00. İki yükümlülük de tüm menşelerde sıfır.
  const gecici = dipnotlar.find(n => n.no === '29' && tarih >= '2027-01-01' && tarih <= '2027-03-31');
  if (gecici) {
    notlar.push(gecici);
    return { gv: '0', gvGrup: grup, pay: payCoz('0'), dipnotla: true, notlar, digerGv: '0', digerPay: payCoz('0'), sutunYok: false,
      satir: no, karar: veri.meta.karar, liste: veri.meta.liste, sayfa: veri.meta.sayfa, url: veri.meta.url };
  }
  return { ...sonuc, gvGrup: grup, dipnotla, notlar, digerGv: gvAl('DÜ'), digerPay: payAl('DÜ'), sutunYok: Boolean(ulke && gruplar.length > 1 && grup === 'DÜ' && !dipnotla),
    satir: no, karar: veri.meta.karar, liste: veri.meta.liste, sayfa: veri.meta.sayfa, url: veri.meta.url };
}

/** Diğer Ülkeler’den gelen eşyada tarım payı alınıyor mu? (KEMT menşe sormaz; pay girilmeden hesap tamam sayılmaz.) */
export const tarimPayiVar = (gtip, tarih) => { const p = tarimPayi(gtip, tarih); return Boolean(p && !p.pay.sifir); };

/** Tablo 1: bileşimden (% ağırlık) kod numarası. Tabloda karşılığı yoksa null. */
export function bilesimKodu({ sutYagi, sutProteini, nisasta, seker }, tarih) {
  const t = donemBul(tarih)?.tarimPayi.tablo1, arada = (v, a, u) => v >= a && (u === null || v < u);
  const [y, p, n, s] = [[sutYagi, 'Süt yağı'], [sutProteini, 'Süt proteini'], [nisasta, 'Nişasta/glikoz'], [seker, 'Şeker']].map(([v, ad]) => {
    const [a, b] = decimal(v, ad + ' oranı'), x = Number(a) / Number(b);
    if (x > 100) throw new Error(ad + ' oranı %100’ü aşamaz.');
    return x;
  });
  if (!t) return null;
  if (y + p + n + s > 100) throw new Error('Bileşim oranlarının toplamı %100’ü aşamaz.');
  const r = t.satirlar.find(x => arada(y, x[0], x[1]) && arada(p, x[2], x[3])), j = t.sutunlar.findIndex(x => arada(n, x[0], x[1]) && arada(s, x[2], x[3]));
  return r?.[4].split(' ')[j] || null;
}

const tablolar = new Map();
/** Tablo 2: kod numarasının T1 ve T2 tutarı (€/100 kg net); kod yoksa null. */
export function kodTutari(kod, tarih) {
  const veri = donemBul(tarih)?.tarimPayi;
  if (!veri) return null;
  if (!tablolar.has(veri)) tablolar.set(veri, new Map(veri.tablo2.split(';').map(x => { const [k, T1, T2] = x.split(','); return [k, { T1, T2 }]; })));
  return tablolar.get(veri).get(String(kod).trim()) ?? null;
}

/** Tarım payının TL tutarı (kuruşa yuvarlanır): €/100 kg × çarpan × net kg ÷ 100 × avro kuru. */
export function tarimPayiTutari(pay, { kod, netKg, euroKuru, tarih }) {
  if (!pay) return null;
  if (pay.sifir) return { tl: '0.00', birim: '0', aciklama: '' };
  const birim = pay.tablo ? kodTutari(kod, tarih)?.[pay.tablo] : pay.deger;
  if (birim === undefined) throw new Error('Bileşim kodu ' + (kod || '') + ' Tablo 2’de yok.');
  const euro = divideBy(mul(mul(decimal(birim, 'Tarım payı'), decimal(pay.carpan, 'Çarpan')), decimal(netKg, 'Net ağırlık', { positive: true })), 100);
  return { tl: fixed(mul(euro, decimal(euroKuru, 'Avro kuru', { positive: true }))), birim,
    aciklama: tr(birim) + ' €/100 kg' + (pay.carpan === '1' ? '' : ' × ' + tr(pay.carpan)) + (pay.tablo ? ' (' + pay.tablo + ', kod ' + kod + ')' : '') + ' × ' + tr(netKg) + ' kg × ' + tr(euroKuru) + ' TL' };
}
