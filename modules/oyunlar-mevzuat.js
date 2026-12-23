// Mevzuat oyunlarının DOM’suz katmanı. Hazır sorular data/oyun-mevzuat.js’te; “Dayanak Avcısı” belgeler arası bağlardan üretilir.
import { MADDE_IKILEM, SURE_SORULARI } from '../data/oyun-mevzuat.js';
import { karistir, yeniOnce } from './oyunlar.js';
import { turAdi } from './mevzuat-kutuphane.js';

const sec = (havuz, kimlik, gorulen, adet, r) => karistir(yeniOnce(karistir(havuz, r), kimlik, gorulen).slice(0, adet), r);
export const maddeHavuzu = (konu = -1) => MADDE_IKILEM.filter(x => konu < 0 || x.konu === konu);
export const maddeSorulari = (adet = 10, r = Math.random, konu = -1, gorulen = []) => sec(maddeHavuzu(konu), x => x.olay, gorulen, adet, r).map(x => ({ ...x, secenekler: karistir([x.dogru, x.yanlis], r) }));
export const sureHavuzu = (grup = -1) => SURE_SORULARI.filter(x => grup < 0 || x.grup === grup);
export const sureSorulari = (adet = 10, r = Math.random, grup = -1, gorulen = []) => sec(sureHavuzu(grup), x => x.soru, gorulen, adet, r).map(x => ({ ...x, secenekler: karistir([x.dogru, ...x.yanlis], r) }));

/** “Madde Madde”: her maddeden bir ikilem. banka, data/mevzuat-soru’daki dosyadır; metni değişip askıya alınan maddeler gelmez. */
export const bankaSorulari = banka => banka.bolumler.flatMap((b, bolum) => b.sorular.map(([madde, soru, dogru, yanlis, alinti]) => ({ belge: banka.belge, bolum, madde, soru, dogru, yanlis, alinti, kimlik: banka.belge + ':' + madde })));
export const maddeMaddeSorulari = (havuz, adet = 10, r = Math.random, gorulen = []) => sec(havuz, x => x.kimlik, gorulen, adet, r).map(x => ({ ...x, secenekler: karistir([x.dogru, x.yanlis], r) }));

/** Rejim ve genelge oyunları: konu konu ikilem, her cevabın yanında kısa bilgi. banka, data/mevzuat-soru/rejim.json ya da genelge.json’dur. */
export const konuluSorular = banka => banka.konular.flatMap((k, konu) => k.sorular.map(([belge, madde, soru, dogru, yanlis, bilgi, alinti]) => ({ konu, belge, madde: madde ?? '', soru, dogru, yanlis, bilgi, alinti, kimlik: soru })));

const TURU = new Set(['kanun', 'yonetmelik', 'karar', 'sozlesme', 'khk']);
/** Adı ne düzenlediğini söyleyen, yürürlükteki belgeler; yalnız seri numarasıyla ayrılanlar sorulmaz. */
const sorulur = (b, durum) => ['yonetmelik', 'teblig', 'karar'].includes(b.t) && b.x && durum === 'var' && b.a.length < 150 && !/\((?:Gümrük İşlemleri|Transit Rejimi|İhracat)\)|Değişiklik|Yürürlükten/i.test(b.a);
/** Dayanak bağları: her belgenin dayandığı üst mevzuat. dizin ve iliski, data/mevzuat’taki dosyalardır. */
export function dayanakHavuzu(dizin, iliski) {
  const B = dizin.belgeler, grup = i => dizin.yururluk[B[i].v].grup, dayanak = new Map(), bagli = new Map();
  const koy = (m, k, v) => { const s = m.get(k) ?? new Set(); s.add(v); m.set(k, s); };
  for (const [a, tur, , h] of iliski) { koy(bagli, a, h); koy(bagli, h, a); if (tur === 'd' && a !== h && TURU.has(B[h].t)) koy(dayanak, a, h); }
  const adSay = new Map(); for (const b of B) adSay.set(b.a, (adSay.get(b.a) ?? 0) + 1);
  const ust = new Map(); for (const s of dayanak.values()) for (const h of s) ust.set(h, (ust.get(h) ?? 0) + 1);
  const aday = [...ust].filter(([h, n]) => n > 1 && grup(h) === 'var' && B[h].a.length < 130).map(([h]) => h);
  const sorular = [...dayanak].filter(([a, s]) => sorulur(B[a], grup(a)) && adSay.get(B[a].a) === 1 && [...s].some(h => aday.includes(h)));
  return { B, bagli, aday, sorular };
}
/** Bir doğru dayanak, üç yanlış. Yanlışların belgeyle hiçbir bağı yoktur; aynı cevap bir turda en çok iki kez gelir. */
export function dayanakSorulari({ B, bagli, aday, sorular }, adet = 10, r = Math.random, gorulen = []) {
  const kac = new Map(), out = [];
  for (const [a, s] of yeniOnce(karistir(sorular, r), x => B[x[0]].i, gorulen)) {
    if (out.length >= adet) break;
    const dogru = karistir([...s].filter(h => aday.includes(h) && (kac.get(h) ?? 0) < 2), r)[0]; if (dogru === undefined) continue;
    const yakin = karistir(aday.filter(h => h !== dogru && h !== a && !bagli.get(a).has(h) && B[h].a !== B[dogru].a), r).sort((x, y) => (B[y].k === B[a].k) - (B[x].k === B[a].k));
    const yanlis = [...yakin.slice(0, 2), ...karistir(yakin.slice(2), r).slice(0, 1)]; if (yanlis.length < 3) continue;
    kac.set(dogru, (kac.get(dogru) ?? 0) + 1);
    out.push({ belge: B[a], dogru: B[dogru].i, dayanaklar: [...s].map(h => B[h]), secenekler: karistir([dogru, ...yanlis], r).map(h => ({ i: B[h].i, ad: B[h].a, tur: turAdi(B[h]) + (B[h].n ? ' · ' + B[h].n : '') })) });
  }
  return out;
}
