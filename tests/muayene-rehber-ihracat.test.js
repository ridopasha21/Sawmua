import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { evalRehber, sureSonu } from '../modules/muayene-rehber.js';
import { atifParcala, BELGELER } from '../modules/muayene-atif.js';
import { kitapMaddesi, fikralar, bentMetni } from '../modules/madde-metni.js';
import { degisiklikler } from '../scripts/muayene-rehber-degisiklik.mjs';
import { IHRACAT as D } from '../data/muayene-rehber/ihracat.js';

const kok = new URL('../', import.meta.url), dersler = new Set(D.lessons.map(x => x.id));
const metinler = x => typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(metinler) : [];

test('İhracat: anılan her madde, fıkra ve bent resmî metinde var', () => {
  const kitap = {}, kotu = new Set(); let sayi = 0;
  for (const m of metinler({ ...D, sources: null })) for (const { ref } of atifParcala(m)) {
    if (!ref) continue;
    sayi++;
    const [, belge, no, fikra, bent] = /^(\w+):m\.([^/]+)(?:\/(\d+))?(?:-?\/?([a-zçğıöşü]))?$/.exec(ref) ?? [];
    if (!belge) { kotu.add(ref + ' okunamadı'); continue; }
    kitap[belge] ??= JSON.parse(readFileSync(new URL(`data/mevzuat/metin/${BELGELER[belge].dosya}.json`, kok)));
    const madde = kitapMaddesi(kitap[belge].maddeler ?? kitap[belge], no);
    if (!madde) { kotu.add(ref + ' yok'); continue; }
    const parca = fikralar(madde);
    const f = fikra ? parca.find(p => p.no === Number(fikra))?.metin ?? (fikra === '1' && parca.length === 1 ? madde : null) : madde;
    if (!f) kotu.add(ref + ' fıkrası yok');
    else if (bent && !bentMetni(f, bent)) kotu.add(ref + ' bendi yok');
  }
  assert.deepEqual([...kotu], []);
  assert.ok(sayi > 300);
});

test('İhracat: anılan genelgeler Mevzuat bölümünde var', () => {
  const dizin = readFileSync(new URL('data/mevzuat/dizin.json', kok), 'utf8');
  for (const no of new Set(metinler(D).flatMap(m => m.match(/\d{4}\/\d+(?= sayılı Genelge)/g) ?? []))) assert.ok(dizin.includes(`"gnl-${no.replace('/', '-')}"`), no);
});

test('İhracat: her konuda soru, olay ve soru-cevap var; olaylar çözümlü', () => {
  const kaynak = new Set(D.sources.map(x => x.id));
  for (const s of D.sources) assert.ok(s.yururluk, s.id);
  for (const l of D.lessons) {
    assert.equal(l.basliklar.length, l.steps.length, l.id);
    assert.ok(D.cases.some(x => x.lesson === l.id) && D.faq.some(x => x.lesson === l.id), l.id);
    assert.ok(D.sorular.filter(x => x.lesson === l.id).length >= 2, l.id);
    assert.ok(D.guvence[l.id]?.length ?? true, l.id);
  }
  for (const c of D.cases) assert.ok(c.cozum && c.zincir, c.title);
  for (const q of D.sorular) {
    assert.ok(dersler.has(q.lesson) && q.refs.every(r => kaynak.has(r)), q.story);
    assert.equal(new Set(q.options).size, 5, q.story);
    assert.ok(q.options[q.answer] && q.explanation, q.story);
  }
});

test('İhracat karar ağacı: her yanıt var olan bir adıma, her sonuç bir konuya gider', () => {
  const { kok: bas, dugum, sonuc } = D.agac, gorulen = new Set();
  const gez = id => {
    if (gorulen.has(id)) return;
    gorulen.add(id);
    assert.ok(dugum[id] || sonuc[id], id);
    for (const [, hedef] of dugum[id]?.secenek ?? []) gez(hedef);
  };
  gez(bas);
  assert.deepEqual([...Object.keys(dugum), ...Object.keys(sonuc)].filter(id => !gorulen.has(id)), []);
  for (const [id, s] of Object.entries(sonuc)) assert.ok(dersler.has(s.ders), id);
  for (const id of [...Object.keys(D.guvence), ...D.ornekBelgeler.map(x => x.ders)]) assert.ok(dersler.has(id), id);
});

test('İhracat: madde değişiklik tarihleri resmî metindeki notlarla aynı, eski tarihte uyarı çıkar', () => {
  assert.deepEqual(D.degisiklik, degisiklikler(D.lessons));
  const x = evalRehber(D, { date: '2020-05-04', lesson: 'dir-kapatma', description: 'Kumaş' });
  assert.match(x.flags.join(' '), /DİR Tebliği m\.37 \(14\.09\.2022\)/);
});

test('Süre sonu: ay sonu ve artık yıl doğru, geçersiz tarih boş', () => {
  assert.equal(sureSonu('2026-01-31', { ay: 1 }), '2026-02-28');
  assert.equal(sureSonu('2024-02-29', { ay: 36 }), '2027-02-28');
  assert.equal(sureSonu('2026-12-25', { gun: 10 }), '2027-01-04');
  assert.equal(sureSonu('2026-02-31', { ay: 1 }), null);
});
