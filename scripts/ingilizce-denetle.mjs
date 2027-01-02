// İngilizce bölümünün içerik denetimi ve gerçek sayıları: node scripts/ingilizce-denetle.mjs
// Yalnız dosyada yazılı olanı sayar; müfredatta duran ama dersi yazılmamış ünite sayıya girmez. Hata varsa çıkış kodu 1’dir.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { HAZIR, MESLEKI, SEVIYELER, UNITELER, uniteBul } from '../data/ingilizce/mufredat.js';
import { OZEL_AD, SOZLUK } from '../data/ingilizce/sozluk.js';
import { BASAMAKLAR } from '../data/ingilizce/yerlestirme.js';
import { alistirmalar, anlamBul, cevapla, sade, sozcukler, yaziDenetle } from '../modules/ingilizce.js';
import { uniteSesleri } from './ingilizce-ses-metin.mjs';
import { SAHNELER } from '../ingilizce/sahneler.js';

const K = new URL('../data/ingilizce/', import.meta.url);
export async function denetle() {
  const H = [], U = [], hata = (id, m) => H.push(`${id}: ${m}`);
  const dosya = readdirSync(new URL('uniteler/', K)).map(x => x.replace('.js', '')).sort();
  if (dosya.join() !== [...HAZIR].sort().join()) hata('mufredat', 'HAZIR listesi uniteler/ klasörüyle aynı değil');
  for (const id of HAZIR) if (!uniteBul(id) && !id.endsWith('-son')) hata(id, 'müfredatta yok');
  const sesYol = new URL('ses/dizin.json', K), ses = existsSync(sesYol) ? JSON.parse(readFileSync(sesYol, 'utf8')) : {};
  const sesVar = (id, L) => { const x = ses[id]; if (!x) return hata(id, 'ses kaydı yok'); const b = L.map(([k, m]) => k + '|' + m), eksik = b.filter(a => !x.L[a]), fazla = Object.keys(x.L).filter(a => !b.includes(a)); if (eksik.length) hata(id, `${eksik.length} satırın sesi yok: ${eksik[0]}`); if (fazla.length) hata(id, `${fazla.length} satırın metni artık yok: ${fazla[0]}`); if (statSync(new URL(`ses/${id}.mp3`, K)).size !== x.b) hata(id, 'mp3 boyu dizinle uyuşmuyor'); };
  for (const id of HAZIR) {
    const u = (await import(new URL(`uniteler/${id}.js`, K))).default, son = u.tip === 'degerlendirme'; U.push(u); if (u.id !== id) hata(id, 'kimlik dosya adıyla aynı değil');
    const yeter = (ad, n, en) => { if (!(n >= en)) hata(id, `${ad}: ${n ?? 0}, en az ${en} olmalı`); };
    if (!son) { yeter('kelime', u.kelimeler.length, 10); yeter('dil konusu', u.dil.konu.length, 2); yeter('tekrar cümlesi', u.konus.tekrar.length, 4); yeter('rol adımı', u.konus.rol.adim.length, 5); yeter('boşluk', u.dinle.bosluk.length, 3); if (!SAHNELER.includes(u.konus.gorsel.sahne)) hata(id, 'sahne yok: ' + u.konus.gorsel.sahne); }
    yeter('dil sorusu', u.dil.alis.length, 5); yeter('okuma sorusu', u.oku.soru.length, 4); yeter('dinleme sorusu', u.dinle.soru.length, 3); yeter('dikte', u.dinle.dikte.length, 2); yeter('konuşma sorusu', u.konus.soru.length, 2); yeter('cümle', u.yaz.cumle.length, 3); yeter('model yazı', u.yaz.gorev.model.length, 1);
    if (u.oku.tr.length !== u.oku.metin.length) hata(id, 'okuma çevirisi paragraf sayısı farklı');
    for (const [s, t, ipa, o, ot] of u.kelimeler ?? []) { if (!s || !t || !ipa || !o || !ot) hata(id, `kelimede eksik alan: ${s}`); const a = s.split(' … ')[0].split(' ')[0].toLowerCase(); if (!sade(o).includes(sade(a).slice(0, 5))) hata(id, `örnek cümlede kelime geçmiyor: ${s}`); }
    for (const b of ['dil', 'oku', 'dinle', 'duyduklarin', 'yaz', ...son ? [] : ['kulak', 'kelime']]) for (const x of alistirmalar(u, b)) {
      if (!x.a) hata(x.kimlik, 'açıklama yok');
      if (x.tur === 'sec') { if (new Set(x.c.map(sade)).size !== x.c.length && new Set(x.c).size !== x.c.length) hata(x.kimlik, 'aynı seçenek iki kez'); if (x.c.length < (b === 'kulak' ? 2 : 3)) hata(x.kimlik, 'seçenek az'); }
      else { if (!x.d?.length || !x.d.every(d => cevapla(d, x.d, x).dogru)) hata(x.kimlik, 'kabul edilen cevap kendi denetiminden geçmiyor'); if (x.bosluk && !x.ses) hata(x.kimlik, 'boşluk cümlesi diyalogda bulunamadı'); }
    }
    for (const w of u.oku.metin.flatMap(sozcukler)) if (!OZEL_AD.has(w.toLowerCase().replace(/['’]s$/, '')) && !anlamBul(w, u, SOZLUK)) hata(id, `sözlükte yok: ${w}`);
    for (const m of u.yaz.gorev.model) { const r = yaziDenetle(m, u.yaz.gorev); if (r.toplam) hata(id, `model yazı denetime takıldı: ${Object.values(r.bulgu).flat()[0]}`); }
    for (const m of u.oku.metin) { const r = yaziDenetle(m).bulgu, y = [...r.dil, ...r.kelime]; if (y.length) hata(id, `okuma metni yanlış alarm verdi: ${y[0]}`); }
    sesVar(id, uniteSesleri(u));
  }
  for (const b of BASAMAKLAR) for (const k of ['oku', 'dinle', 'dil']) for (const x of b[k]) if (x.c.length < 3 || new Set(x.c).size !== x.c.length || !x.a) hata('test ' + b.seviye, 'eksik soru: ' + x.s);
  sesVar('test', BASAMAKLAR.flatMap(b => b.dinle.map(x => [x.kim, x.ses])));
  return { H, U, ses };
}
export function sayilar(U, ses) {
  const say = L => { const t = f => L.reduce((a, u) => a + f(u), 0), al = b => t(u => alistirmalar(u, b).length); return { unite: L.filter(u => !u.tip).length, 'kısa ders': L.filter(u => !u.tip).length * 7, kelime: t(u => u.kelimeler?.length ?? 0), 'okuma metni': L.length, 'okuma sorusu': al('oku'), diyalog: L.length, 'dinleme sorusu': al('dinle') + al('duyduklarin') + t(u => u.tip ? 0 : alistirmalar(u, 'kulak').length), 'dil bilgisi sorusu': al('dil'), 'yazma alıştırması': al('yaz') + L.length, 'konuşma görevi': t(u => (u.konus.tekrar?.length ?? 0) + u.konus.soru.length + (u.konus.rol ? 1 : 0) + (u.konus.gorsel ? 1 : 0)) }; };
  const G = { 'Pre-A1': U.filter(u => u.id.startsWith('pa1')), A1: U.filter(u => u.id.startsWith('a1')), Mesleki: U.filter(u => u.id.startsWith('m-')), Toplam: U };
  return { tablo: Object.fromEntries(Object.entries(G).map(([a, L]) => [a, say(L)])), sesSatiri: Object.values(ses).reduce((a, x) => a + Object.keys(x.L).length, 0), sesMB: Object.values(ses).reduce((a, x) => a + x.b, 0) / 1048576, mufredat: Object.fromEntries(SEVIYELER.map(s => [s.ad, UNITELER.filter(u => u.seviye === s.id).length]).concat([['Mesleki', MESLEKI.length]])) };
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const { H, U, ses } = await denetle(), s = sayilar(U, ses); console.table(s.tablo); console.log('Ses satırı:', s.sesSatiri, '·', s.sesMB.toFixed(1), 'MB · Müfredattaki ünite:', JSON.stringify(s.mufredat));
  if (H.length) { console.error(H.join('\n')); process.exit(1); } console.log('Denetim temiz.');
}
