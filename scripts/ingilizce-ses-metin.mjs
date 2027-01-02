// İngilizce ünitelerinin seslendirilecek satırlarını JSON olarak yazar: node scripts/ingilizce-ses-metin.mjs > /tmp/ses.json
// Anahtar “ses|metin” biçimindedir; sayfa aynı anahtarla arar (modules/ingilizce-ses.js). Ses üretimi: scripts/ingilizce-ses.py
import { HAZIR } from '../data/ingilizce/mufredat.js';
import { BASAMAKLAR } from '../data/ingilizce/yerlestirme.js';

export function uniteSesleri(u) {
  const L = new Map(), ekle = (ses, metin) => { if (metin) L.set(ses + '|' + metin, [ses, metin]); }, ana = u.aksan === 'us' ? 'usk' : 'gbk', iki = m => { ekle('gbk', m); ekle('usk', m); };
  for (const k of u.kelimeler ?? []) { iki(k[0]); ekle(ana, k[3]); }
  for (const k of u.dil?.konu ?? []) for (const o of k.o ?? []) if (/^[A-ZI’' ,.?!a-z-]+$/.test(o[0]) && !/^(one key|one room)/.test(o[0])) ekle(ana, o[0]);
  for (const c of u.telaffuz?.cift ?? []) { iki(c[0]); iki(c[1]); }
  for (const h of u.telaffuz?.harf ?? []) iki(h[0]);
  for (const g of u.telaffuz?.gunler ?? []) iki(g);
  for (const [k, m] of u.dinle?.satir ?? []) ekle(u.dinle.kisi[k][1], m);
  const dikteSes = u.dinle ? Object.values(u.dinle.kisi)[0][1] : ana; for (const m of u.dinle?.dikte ?? []) ekle(dikteSes, m);
  const kn = u.konus ?? {}, karsi = u.aksan === 'us' ? 'use' : 'gbe';
  for (const m of kn.tekrar ?? []) ekle(ana, m);
  for (const [kim, m, model] of kn.rol?.adim ?? []) kim ? ekle(karsi, m) : ekle(ana, model[0]);
  for (const [s, , o] of kn.soru ?? []) { ekle(karsi, s.replace(/\s*\(.*\)$/, '')); ekle(ana, o[0]); }
  for (const m of kn.gorsel?.model ?? []) ekle(ana, m);
  return [...L.values()];
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const P = {};
  for (const id of HAZIR) P[id] = { hiz: id.startsWith('pa1') ? .84 : .92, L: uniteSesleri((await import(`../data/ingilizce/uniteler/${id}.js`)).default) };
  P.test = { hiz: 1, L: BASAMAKLAR.flatMap(b => b.dinle.map(x => [x.kim, x.ses])) };
  process.stdout.write(JSON.stringify(P));
}
