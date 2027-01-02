import { kontrol11799, kaynak11799 } from './emy-11799.js';
// GTİP araştırması ve GTİP kartı için tam liste: dört vergi dışındaki mali yükümlülükler ve ticaret politikası önlemleri.
// Her satırın durumu açıkça yazılır: kayıt var, kayıt yok ya da bu sitede henüz işlenmedi (resmî listeye bağlantıyla).
// KEMT bu modülü kullanmaz; KEMT'in vergi düzeni ayrıdır.
import { gtipTaxes } from './gtip-tax.js';
import { payMetni, tarimPayi } from './tarim-payi.js';
import { ozgulSatir } from './ozgul-gv.js';
import { kapsam12210, kaynak12210 } from './emy-12210.js';
import { donemUyarilari, emyDipnotlari, tabloOrani, uyariMetni } from './gumruk-tablosu.js';
import { atifliMetin } from './madde-metni.js';
import { kosulluUyarilar, ulkeBul } from './mense.js';
import { tpsaYukle, dampingSatiri, korunmaSatiri } from './tpsa.js';
import { ihtisasYukle, ihtisasBul } from './ihtisas.js';
import { kontenjanYukle, kontenjanSatiri } from './kontenjan.js';
import { ugdYukle, ugdSatiri } from './urun-guvenligi.js';
import { ugd2027Donemi, ugd2027Satiri } from './ugd-2027.js';
import { kullanilmisYukle, kullanilmisSatiri } from './kullanilmis.js';
import { kullanilmisArandi, kullanilmisPanel } from './kullanilmis-panel.js';
import { izinYukle, izinSatiri, izin2027Satiri } from './ithalat-izin.js';
import { donemeGore, guncelListe } from './liste-donemi.js';
import { btbIndexYukle, btbKod, btbSatiri } from './btb.js';
import { gozetimYukle, gozetimBul } from './gozetim.js';
import { gozetimSatirlari } from './gozetim-gorunum.js';
import { TRT_BANDROL } from '../data/trt-bandrol.js';

import { TGTC_KODLARI } from '../data/arsiv/2026/tgtc-kodlari.js';
import { kkdfRozeti } from './kkdf.js';
import { KKDF_EK_URL } from '../data/kkdf-vadeli.js';

// Listedeki kod → önek. "8517.13.00.00.00" gibi ulusal hanesi sıfır olan kod, o tarihte bölünmemiş alt pozisyonun tamamıdır (851713).
export const trtOnek = k => { let d = k.replace(/\D/g, ''); if (d.length === 12) d = d.replace(/(00)+$/, ''); return d.length < 6 ? k.replace(/\D/g, '') : d; };
let tgtc = null;
const tgtcte = onek => {
  tgtc ??= TGTC_KODLARI.split('|').flatMap(g => { const [b, s] = g.split(':'); return s.split(',').map(x => b + x); });
  return tgtc.some(c => c.startsWith(onek));
};

// TRT bandrol listesinde bu GTİP'i kapsayan satırlar (aynı kod birden çok cihaz satırında olabilir; eşyaya uyan seçilir).
export function trtBandrolSatirlari(gtip) {
  const d = String(gtip ?? '').replace(/\D/g, '');
  if (d.length !== 12) return [];
  return TRT_BANDROL.satirlar.filter(s => s.kodlar.some(k => d.startsWith(trtOnek(k))));
}
// Listede 2022 cetveline göre yazılmış, 2026 cetvelinde artık bulunmayan kodlardan aynı alt pozisyondakiler (eşleştirme tahmin edilmez).
export function trtOlasi(gtip) {
  const d = String(gtip ?? '').replace(/\D/g, '');
  if (d.length !== 12) return [];
  return TRT_BANDROL.satirlar.flatMap(s => s.kodlar.filter(k => { const o = trtOnek(k); return o.length > 6 && !tgtcte(o) && d.startsWith(o.slice(0, 6)); }).map(k => ({ ...s, kod: k })));
}

const TB = 'https://ticaret.gov.tr/ithalat/';
export const RESMI = Object.freeze({
  trt: { ad: 'TRT Bandrol · 2022/5610 sayılı Cumhurbaşkanı Kararı', url: 'https://www.trt.net.tr/bandrol/mevzuat/2022-5610-sayili-cumhurbaskani-karari' },
  damping: { ad: 'Ticaret Bakanlığı · Damping ve sübvansiyon önlemleri', url: TB + 'ticaret-politikasi-savunma-araclari/damping-ve-subvansiyon' },
  korunma: { ad: 'Ticaret Bakanlığı · Yürürlükteki korunma önlemleri', url: TB + 'ticaret-politikasi-savunma-araclari/korunma-onlemleri/yururlukteki-onlemler' },
  denetim: { ad: 'Ticaret Bakanlığı · 2026 ithalat tebliğleri', url: TB + 'ithalat-mevzuati/ithalat-rejimi-karari-igv-karari-ve-ithalat-tebligleri/3-ithalat-tebligleri-2026-yili' },
  kota: { ad: 'Ticaret Bakanlığı · Askıya alma ve tarife kontenjanı', url: TB + 'askiya-alma-ve-tarife-kontenjani' },
  izin: { ad: 'Ticaret Bakanlığı · 2026 ithalat tebliğleri (izne tabi eşya)', url: TB + 'ithalat-mevzuati/ithalat-rejimi-karari-igv-karari-ve-ithalat-tebligleri/3-ithalat-tebligleri-2026-yili' },
  kullanilmis: { ad: 'Ticaret Bakanlığı · Kullanılmış veya yenileştirilmiş eşya ithalatı', url: TB + 'kullanilmis-veya-yenilestirilmis-esya-ithalati' },
  tara: { ad: 'TARA · Türk Gümrük Tarifesi', url: 'https://uygulama.gtb.gov.tr/Tara/TarifeBasitArama' },
});

// KKDF (vadeli ithalat): 2011/2304 sayılı BKK m.4 · %6. Sonraki kararlar (4091, 6657, 10094, 11205, 12027) ithalat oranını değiştirmedi; kontrol 19.12.2026.
export const KKDF = Object.freeze({ oran: '6', dayanak: '2011/2304 sayılı BKK m.4', url: 'https://www.resmigazete.gov.tr/eskiler/2011/10/20111013-1-1.htm', kontrol: '2026-12-19' });

// Tütün Fonu: 2009/15685 sayılı BKK. m.1: 24.02 ve 24.03 mamullerinde 0 TL; m.2: harmanlanmış (blended) sigaraya giren
// yabancı tütünde 0 $/ton (536 sayılı Cumhurbaşkanı Kararı m.3, 1.1.2019'dan beri). Sonraki değişiklik bulunamadı; kontrol 20.12.2026.
export const TUTUN_FONU = Object.freeze({ dayanak: '2009/15685 sayılı BKK (536 sayılı Kararla değişik)', url: 'https://www.resmigazete.gov.tr/eskiler/2018/12/20181231M4-2.pdf', kontrol: '2026-12-20' });

const ISLENMEDI = 'Bu sitede henüz işlenmedi; resmî listeden kontrol et.';

/**
 * Dört vergi dışındaki satırlar. kosullu: data/gumruk/kosullu.json (yoksa V–VII satırı “yüklenemedi” der).
 * tpsa: data/gumruk/tpsa.json (yoksa damping ve korunma satırı “yüklenemedi” der). ulke: mense.js ULKELER kaydı ya da null.
 * Dönüş: [{ bolum: 'vergi'|'onlem', id, ad, durum: 'var'|'yok'|'islenmedi'|'bilgi', metin, liste?, kaynak? }]
 */
export function digerSatirlar(gtip, tarih, { kosullu = null, tpsa = null, ulke = null, ihtisas = null, kontenjan = undefined, ugd = undefined, kullanilmis = undefined, izin = undefined, btb = undefined, btbKayitlari } = {}) {
  const d = String(gtip ?? '').replace(/\D/g, '');
  if (d.length !== 12) return [];
  const gv = gtipTaxes(d.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1.$2.$3.$4.$5'), tarih).find(r => r.kind === 'GV');
  const emy = gv?.emy && Number(gv.emy) > 0 ? gv.emy : null, gvVar = Boolean(gv || ozgulSatir(d, tarih));
  // Elle doğrulanmış kayıtta dipnot yoksa tablo kaydının dipnotlarına bakılır.
  const dipKaydi = gv?.footnotes ? gv : tabloOrani('GV', d, tarih);
  const dip = emyDipnotlari(dipKaydi?.footnotes);
  const dipListe = [...dip.diger.map(n => 'Dipnot ' + n.no + ': ' + n.metin), ...dip.ulkeye.map(n => 'Yalnız belirli ülkeler, dipnot ' + n.no + ': ' + n.metin)];
  // Geçmiş yılda tabloda oranı olmayan ya da menşeye bağlı yükümlülükler (gumruk-tablosu.js donemUyarilari)
  const uyarilar = donemUyarilari(d, tarih, ulke?.ad), kesinUyari = uyarilar.filter(u => !u.menseBos);
  dipListe.push(...uyarilar.map(uyariMetni));
  // İşlenmiş tarım ürünü: tarım payı, ek mali yükümlülük olarak alınır (III sayılı liste).
  const pay = tarimPayi(d, tarih), payVar = Boolean(pay && !pay.pay.sifir);
  const satirlar = [
    { bolum: 'vergi', id: 'emy', ad: 'Ek Mali Yükümlülük',
      ...(payVar ? { durum: 'var', metin: 'Tarım payı: ' + payMetni(pay.pay) + ' (Diğer Ülkeler), gümrük vergisine ek olarak alınır. Tutarı Vergi Masası hesaplar.' }
        : pay ? { durum: 'yok', metin: 'Diğer Ülkeler sütununda tarım payı 0.' }
        : kesinUyari.length && !emy ? { durum: 'bilgi', metin: 'Bu tarihte ek mali yükümlülük ayrıca kontrol edilir; açıklama aşağıda.' }
        : emy ? { durum: 'var', metin: '%' + emy.replace('.', ',') + ' (Diğer Ülkeler), gümrük vergisine ek olarak alınır.' }
        : d.startsWith('0902') && dip.diger.length ? { durum: 'var', metin: 'Çayda ton başına ABD doları olarak alınır (tutar dipnotta); hesap için Özel vergi hesabı sayfasını kullan.' }
        : dip.diger.length ? { durum: 'var', metin: 'Tablonun dipnotuna göre gümrük vergisine ek olarak alınır (tutar dipnotta; parantezdeki ülkeler hariç).' }
          : dip.ulkeye.length ? { durum: 'yok', metin: 'Diğer Ülkeler için yok; yalnız dipnottaki ülkelerden ithalatta alınır.' }
            : { durum: gvVar ? 'yok' : 'bilgi', metin: gvVar ? 'Diğer Ülkeler sütununda ve dipnotlarda Ek Mali Yükümlülük yok.' : 'GV kaydı olmadığı için kontrol edilemedi.' }),
      ...(dipListe.length ? { liste: dipListe } : {}),
      emyBilgisi: {
        oran: emy,
        ...(payVar ? { pay: payMetni(pay.pay) } : {}),
        dip,
        kaynaklar: [...new Set([emy || payVar ? gv : null, dipListe.length ? dipKaydi : null].filter(Boolean))],
      },
      kaynak: gv ? { ad: gv.authority, url: gv.source } : null },
    trtSatiri(d),
    kkdfSatiri(d, tarih),
  ];
  const eskiAtr = kontrol11799(d, tarih, ulke?.ad);
  if (eskiAtr) satirlar.push({ bolum:'vergi', id:'emy11799', ad:'A.TR · koşullu EMY', durum:'bilgi', metin:eskiAtr.metin, kaynak:kaynak11799 });
  const atr = kapsam12210(d, tarih, ulke?.ad);
  if (atr) satirlar.push({ bolum: 'vergi', id: 'emy12210', ad: 'A.TR · koşullu EMY', durum: 'bilgi', metin: atr.metin, kaynak: kaynak12210,
    kaynaklar: atr.gv ? [{ ad: atr.gv.authority, url: atr.gv.source }] : [] });
  if (d.startsWith('24')) satirlar.push({ bolum: 'vergi', id: 'tutunfon', ad: 'Tütün Fonu', durum: 'yok',
    metin: 'Tutarı sıfır: purolar, sigaralar ve diğer mamul tütünde (24.02, 24.03) 0 TL; harmanlanmış sigaraya giren yabancı tütünde 0 $/ton (1.1.2019’dan beri). KEMT’teki “Tütün fonu” satırı boş kalabilir.',
    kaynak: { ad: 'Resmî Gazete 31.12.2018 (4. Mük.) · 536 sayılı Karar · ' + TUTUN_FONU.dayanak, url: TUTUN_FONU.url } });
  const kos = kosullu ? kosulluUyarilar(kosullu, d) : null;
  const liste = ad => (kos ?? []).filter(u => u.liste === ad);
  const askiya = liste('V sayılı Liste'), nihai = [...liste('VI sayılı Liste'), ...liste('VII sayılı Liste')];
  const kosMetin = u => u.map(x => x.liste + ' satır ' + x.satir + (x.oran != null ? ', GV %' + String(x.oran).replace('.', ',') : '') + ': ' + x.tanim.slice(0, 160)).join(' · ');
  satirlar.push(
    { bolum: 'onlem', id: 'askiya', ad: 'Askıya alma (V sayılı liste)',
      ...donemeGore(kos === null ? { durum: 'bilgi', metin: 'Liste yüklenemedi.' } : askiya.length ? { durum: 'var', metin: kosMetin(askiya) + ' · Eşya tanımına bağlıdır; uyuyorsa indirimli GV uygulanır.' } : { durum: 'yok', metin: 'Bu GTİP için askıya alma satırı yok.' }, kosullu, tarih) },
    { bolum: 'onlem', id: 'nihai', ad: 'Nihai kullanım (VI ve VII sayılı listeler)',
      ...donemeGore(kos === null ? { durum: 'bilgi', metin: 'Liste yüklenemedi.' } : nihai.length ? { durum: 'var', metin: kosMetin(nihai) + ' · Nihai kullanım koşuluna bağlıdır.' } : { durum: 'yok', metin: 'Bu GTİP için nihai kullanım satırı yok.' }, kosullu, tarih) },
    { bolum: 'onlem', id: 'damping', ad: 'Damping ve telafi edici vergi',
      ...(tpsa ? guncelListe(dampingSatiri(tpsa, d, tarih, ulke), tarih) : { durum: 'bilgi', metin: 'Önlem listesi yüklenemedi; resmî listeden kontrol et.', kaynak: RESMI.damping }) },
    { bolum: 'onlem', id: 'korunma', ad: tarih >= '2027-01-01' ? 'Korunma önlemi (ek mali yükümlülük)' : 'Korunma önlemi (ek gümrük vergisi)',
      ...(tpsa ? guncelListe(korunmaSatiri(tpsa, d, tarih, ulke), tarih) : { durum: 'bilgi', metin: 'Önlem listesi yüklenemedi; resmî listeden kontrol et.', kaynak: RESMI.korunma }) },
    { bolum: 'onlem', id: 'ihtisas', ad: 'İhtisas gümrüğü', ...guncelListe(ihtisasSatiri(d, ihtisas), tarih) },
    { bolum: 'onlem', id: 'denetim', ad: 'Ürün güvenliği ve denetimi', ...(ugd2027Donemi(tarih) ? ugd2027Satiri(d, tarih, ugd ? (ugdSatiri(ugd, d, '2026-12-31').liste ?? []).filter(x => !/\(2026\/(1|6|8|9|10|11|12|14|15|16|17|18|21|31|32|33)\)|\(2026\/3\) · Ek-(?:1|2\/B)\b/.test(x)) : []) : ugd === undefined ? { durum: 'islenmedi', metin: ISLENMEDI, kaynak: RESMI.denetim } : donemeGore(ugdSatiri(ugd, d, tarih), ugd, tarih)) },
    { bolum: 'onlem', id: 'kota', ad: 'Tarife kontenjanı ve kota', ...(kontenjan === undefined ? { durum: 'islenmedi', metin: ISLENMEDI, kaynak: RESMI.kota } : guncelListe(kontenjanSatiri(kontenjan, d, ulke, tarih), tarih)) },
    { bolum: 'onlem', id: 'izin', ad: 'İthalatı izne tabi eşya', ...(tarih >= '2027-01-01' && tarih <= '2027-12-31' ? izin2027Satiri(izin, d) : izin === undefined ? { durum: 'islenmedi', metin: ISLENMEDI, kaynak: RESMI.izin } : donemeGore(izinSatiri(izin, d), izin, tarih)) },
    { bolum: 'onlem', id: 'kullanilmis', ad: 'Kullanılmış veya yenileştirilmiş eşya', ...(kullanilmis === undefined ? { durum: 'islenmedi', metin: ISLENMEDI, kaynak: RESMI.kullanilmis } : donemeGore(kullanilmisSatiri(kullanilmis, d), kullanilmis, tarih)) },
    ...(btb === undefined ? [] : [{ bolum: 'onlem', id: 'btb', ad: 'Bağlayıcı Tarife Bilgisi', ...btbSatiri(btb, d, tarih, btbKayitlari) }]),
  );
  return satirlar;
}

function kkdfSatiri(kod, tarih) {
  const ortak = { bolum: 'vergi', id: 'kkdf', ad: 'KKDF', durum: 'bilgi' };
  const rozet = kkdfRozeti(kod, tarih, KKDF.oran);
  // Aynı doğrulanmış kapsamı Sörf ve Araştırma ile paylaş; rozetin yokluğu %0 değildir.
  return {
    ...ortak,
    ...(rozet ? { oran: rozet.oran, metin: rozet.ipucu + ' Genel oran dayanağı: ' + KKDF.dayanak + '.' } : {
      metin: 'Bu GTİP ve tarih için otomatik KKDF oranı doğrulanmadı. 2011/2304 sayılı Karar m.4’teki genel vadeli ithalat oranı %6 olmakla birlikte 2015/7511 sayılı Kararın ekindeki eşya için oran %0’dır. Ödeme şekli, eşyanın liste kapsamı ve işlem bazlı istisnalar ayrıca kontrol edilir.',
    }),
    kaynak: rozet
      ? { ad: 'Resmî Gazete 13.10.2011 · 2011/2304 sayılı BKK m.4', url: KKDF.url }
      : { ad: 'Resmî Gazete 10.04.2015 · 2015/7511 sayılı Karar ve ek liste', url: KKDF_EK_URL },
  };
}

function ihtisasSatiri(d, veri) {
  const kaynak = { ad: 'Ticaret Bakanlığı · İhtisas gümrükleri', url: 'https://ticaret.gov.tr/gumruk-islemleri/gumruk-idareleri/ihtisas-gumrukleri-uygulamasi/ihtisas-gumrukleri' };
  if (!veri) return { durum: 'bilgi', metin: 'İhtisas listesi yüklenemedi; resmî sayfadan kontrol et.', kaynak };
  const k = ihtisasBul(veri, d);
  const kapali = veri.uygulamalar.filter(u => !u.kurallar.length).map(u => u.ad.toLocaleLowerCase('tr-TR')).join(', ');
  if (k.length) return { durum: 'var', kaynak, metin: 'Serbest dolaşıma giriş yalnız yetkili gümrük müdürlüklerinden yapılır.',
    liste: k.map(x => (x.olasi ? 'Olası · ' : '') + x.ad + (x.kosul ? ' (' + x.kosul + ')' : '') + ': ' + (x.idareler.length ? x.idareler.join(', ') : 'idareler için tebliğe bak') + ' · ' + x.teblig) };
  return { durum: 'bilgi', kaynak, metin: 'GTİP kapsamı belli olan ' + veri.uygulamalar.filter(u => u.kurallar.length).length + ' uygulamada bu kod yok. Kapsamı tebliğ ekinde olup henüz GTİP ile eşleştirilmeyenler: ' + kapali + '. Eşya bunlardan birine giriyorsa tebliğe bak.' };
}

function trtSatiri(d) {
  const s = trtBandrolSatirlari(d), oran = o => '%' + o.replace('.', ',');
  const ortak = { bolum: 'vergi', id: 'trt', ad: 'TRT bandrol ücreti', kaynak: RESMI.trt };
  if (!s.length) {
    const o = trtOlasi(d);
    if (o.length) return { ...ortak, durum: 'bilgi', metin: 'Listede bu alt pozisyondan ' + o.map(x => x.kod + ' (' + x.cihaz + ' ' + oran(x.oran) + ')').join(', ') +
      ' var; bu kod 2026 cetvelinde yok. Eşya o cihazsa satır uygulanabilir; yeni koda karşılığını kontrol et.' };
    return { ...ortak, durum: 'yok', metin: 'Bandrole tabi cihaz listesinde bu GTİP yok. Listede adı geçmeyen ve yayın alabilen diğer cihazlarda oran %0.' };
  }
  return { ...ortak, durum: 'var',
    metin: s.map(x => x.cihaz + ' ' + oran(x.oran)).join(' · ') + (s.length > 1 ? ' (eşyaya uyan satır uygulanır)' : '') +
      '. Yalnız yayın alabilen cihazda ve ticari ithalatta alınır; matrah ' + TRT_BANDROL.matrah.charAt(0).toLowerCase() + TRT_BANDROL.matrah.slice(1) + '.' };
}

export const DURUMLAR = Object.freeze({ var: 'Var', yok: 'Yok', islenmedi: 'İşlenmedi', bilgi: 'Bilgi' });

const kosulluSoz = new Map();
export function kosulluYukle(tarih) {
  const yol = tarih && tarih < '2027-01-01' ? 'arsiv/2026' : 'gumruk';
  const url = new URL('../data/' + yol + '/kosullu.json', import.meta.url);
  if (!kosulluSoz.has(yol)) kosulluSoz.set(yol, fetch(url).then(r => {
    if (!r.ok) throw new Error(url + ' ' + r.status);
    return r.json();
  }).catch(e => { kosulluSoz.delete(yol); throw e; }));
  return kosulluSoz.get(yol);
}

const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };

function satirCiz(s) {
  const li = el('li', '', 'onlem-satir onlem-' + s.durum);
  const bas = el('p', '', 'onlem-bas');
  // Ödeme şekline bağlı oran (KKDF) durum yerine oranıyla gösterilir.
  bas.append(el('strong', s.ad), el('span', s.donemDisi ? 'Kontrol et' : s.oran ? '%' + s.oran.replace('.', ',') + ' · vadeli ithalatta' : DURUMLAR[s.durum], 'onlem-durum'));
  const m = el('p', '', 'onlem-metin'); m.append(atifliMetin(s.metin)); li.append(bas, m);
  if (s.liste?.length) { const ul = el('ul', '', 'onlem-alt'); for (const x of s.liste) ul.append(el('li', x)); li.append(ul); }
  if (s.kaynak?.url) {
    const a = Object.assign(el('a', s.kaynak.ad), { href: s.kaynak.url, target: '_blank', rel: 'noopener noreferrer' });
    const k = el('p', '', 'kaynak'); k.append(a); li.append(k);
  }
  for (const kaynak of s.kaynaklar ?? []) {
    const a = Object.assign(el('a', kaynak.ad), { href: kaynak.url, target: '_blank', rel: 'noopener noreferrer' });
    const k = el('p', '', 'kaynak'); k.append(a); li.append(k);
  }
  return li;
}

/**
 * kap içine iki başlık altında tam listeyi çizer. atla: gösterilmeyecek satır kimlikleri (kartta ayrı bölümü olanlar).
 * gozetim: true ise önlemler başına gözetim satırları eklenir (GTİP araştırması).
 */
// bolumler: hangi bölümler çizilsin ([bolum, başlık] çiftleri); sira: satır kimliklerinin gösterim sırası (listede olmayanlar sonda).
export async function vergiOnlemCiz(kap, gtip, tarih, { atla = [], gozetim = false, mense = '', gecerli = () => true,
  bolumler = [['vergi', 'Diğer vergi ve yükümlülükler'], ['onlem', 'Ticaret politikası önlemleri']], sira = [], dipnot = true, kullanilmisSor = false, emyKarsilastirma = false } = {}) {
  let kosullu = null, gzVeri = null, tpsa = null, ihtisas = null;
  try { kosullu = await kosulluYukle(tarih); } catch {}
  try { tpsa = await tpsaYukle(); } catch {}
  try { ihtisas = await ihtisasYukle(); } catch {}
  let kontenjan = null, ugd = null, kullanilmis = null, izin = null;
  try { kontenjan = await kontenjanYukle(); } catch {}
  try { ugd = await ugdYukle(); } catch {}
  try { kullanilmis = await kullanilmisYukle(tarih); } catch {}
  try { izin = await izinYukle(); } catch {}
  if (gozetim) { try { gzVeri = await gozetimYukle(); } catch {} }
  let btb, btbKayitlari;
  if (bolumler.some(([b]) => b === 'onlem') && !atla.includes('btb')) {
    try { btb = await btbIndexYukle(); btbKayitlari = await btbKod(gtip, tarih); } catch { btb = null; }
  }
  if (!gecerli()) return;
  const kod = String(gtip).replace(/\D/g, '');
  const satirlar = digerSatirlar(gtip, tarih, { kosullu, tpsa, ihtisas, kontenjan, ugd, kullanilmis, izin, btb, btbKayitlari, ulke: ulkeBul(mense) })
    .filter(s => !atla.includes(s.id) && (!s.gizli || kullanilmisArandi(kod)))
    // Ülke sütunlu toplu listede genel EMY satırı Diğer Ülkeler referansıdır.
    // Kaynak ve dipnotlar korunur, ancak bu satır seçili ülkeye ayrı tahakkuk gibi sunulmaz.
    .map(s => emyKarsilastirma && s.id === 'emy' ? {
      ...s, ad: 'Ek Mali Yükümlülük · Diğer Ülkeler karşılaştırması', durum: 'bilgi',
      metin: 'Bu sütun karşılaştırma içindir; seçili ülkenin vergisine otomatik olarak eklenmez. ' + s.metin,
    } : s);
  kap.replaceChildren();
  if (!satirlar.length) return;
  const yer = id => { const i = sira.indexOf(id); return i < 0 ? sira.length : i; };
  for (const [bolum, baslik] of bolumler) {
    const ul = el('ul', '', 'onlem-liste');
    if (bolum === 'onlem' && gozetim) {
      const gz = gzVeri && gozetimBul(gzVeri, gtip, tarih);
      const durum = gz?.kesin.length ? 'var' : !gz || gz.olasi.length ? 'bilgi' : 'yok';
      const li = el('li', '', 'onlem-satir onlem-' + durum);
      const bas = el('p', '', 'onlem-bas'); bas.append(el('strong', 'Gözetim'), el('span', DURUMLAR[durum], 'onlem-durum'));
      li.append(bas, ...(gzVeri ? gozetimSatirlari(gzVeri, gtip, { tarih }) : [el('p', 'Gözetim verisi yüklenemedi.', 'onlem-metin')]));
      ul.append(li);
    }
    for (const s of satirlar.filter(x => x.bolum === bolum).sort((a, b) => yer(a.id) - yer(b.id))) {
      const li = satirCiz(s); ul.append(li);
      const panel = kullanilmisSor && s.id === 'kullanilmis' && kullanilmis ? kullanilmisPanel(kullanilmis, kod, tarih) : null;
      if (panel) li.append(panel);
    }
    if (baslik) kap.append(el('h3', baslik, 'onlem-baslik'));
    kap.append(ul);
  }
  if (dipnot) kap.append(el('p', '“İşlenmedi” satırları için kaynak bu siteye eklenene kadar resmî listeyi veya TARA’yı kontrol et. Kayıt yoksa vergi sıfır sayılmaz.', 'muted onlem-dipnot'));
}
