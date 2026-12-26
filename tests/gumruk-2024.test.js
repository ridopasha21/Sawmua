// 2024 yılı (data/gumruk-2024.js, data/gumruk-2024-sonraki.js, data/arsiv/2024/): beklenen değerler Resmî Gazete'deki karar metinlerinden elle yazıldı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SONRAKI_2024 as S } from '../data/gumruk-2024-sonraki.js';
import { donemUyarilari, gunlukUlkeVerisi, tabloOrani } from '../modules/gumruk-tablosu.js';
import { menseIgv, menseOrani, ulkeBul } from '../modules/mense.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { reviewedImportRate } from '../modules/ithalat-otv-kdv.js';
import { kapsamUyarisi } from '../modules/veri-kapsami.js';

const oku = ad => JSON.parse(readFileSync(new URL('../data/arsiv/2024/' + ad, import.meta.url)));
const gvVeri = oku('ulkeler.json'), igvVeri = oku('igv-ulkeler.json');
const seri = (kind, d, gunler) => gunler.map(t => tabloOrani(kind, d, t)?.percent ?? null);
const gun = t => gunlukUlkeVerisi(gvVeri, 'GV', t), igvGun = t => gunlukUlkeVerisi(igvVeri, 'İGV', t);
const ulkeGv = (d, t, u) => menseOrani(gun(t), d, ulkeBul(u));

test('Ocak 2024 elle kalır (geçici m.1, 2023 oranı işlenmedi); 31 Ocak’ta otomatik oran başlar', () => {
  assert.deepEqual(seri('GV', '330300100000', ['2023-12-31', '2024-01-30', '2024-01-31', '2024-12-31']), [null, null, '0', '0']);
  assert.match(kapsamUyarisi('2024-01-30'), /31\.01\.2024/);
  assert.equal(kapsamUyarisi('2024-01-31'), '');
});

test('yıl içi kararlar yazdıkları günde başlar (8184, 8989, 9166)', () => {
  assert.deepEqual(seri('GV', '071340000012', ['2024-02-12', '2024-02-13', '2024-06-30', '2024-07-01']), ['19.3', '0', '0', '19.3']);
  assert.deepEqual(seri('İGV', '290542000000', ['2024-10-19', '2024-10-20']), ['0', '15']);
  assert.deepEqual(seri('GV', '120600910019', ['2024-11-26', '2024-11-27']), ['27', '12']);
  assert.match(tabloOrani('GV', '120600910019', '2024-11-27').authority, /9166 sayılı Karar, RG 27\.11\.2024\/32735/);
});

test('9010: 60. fasılın yeni kodları 10 Ekim 2024’te eski kodun oranıyla başlar', () => {
  assert.deepEqual(seri('GV', '600110000011', ['2024-10-09', '2024-10-10']), ['8', null]);
  assert.deepEqual(seri('GV', '600110000013', ['2024-10-09', '2024-10-10']), [null, '8']);
  assert.deepEqual(seri('İGV', '600110000013', ['2024-10-10']), ['27']);
});

test('Azerbaycan indirimi (8688, 8689) 1 Temmuz’da, DTÖ dışı ek mali yükümlülük (9070) 29 Kasım’da başlar', () => {
  assert.deepEqual(['2024-06-30', '2024-07-01'].map(t => ulkeGv('720711140000', t, 'Azerbaycan').GV.oran), ['22.5', '11.3']);
  assert.deepEqual(['2024-06-30', '2024-07-01'].map(t => ulkeGv('081340950011', t, 'Azerbaycan').GV.oran), ['15.4', '7.7']);
  const emy = t => tabloOrani('GV', '390120900012', t).footnotes.some(n => /ek mali yükümlülük/.test(n.metin));
  assert.deepEqual(['2024-11-28', '2024-11-29'].map(emy), [false, true]);
});

test('3903.19 (9070): GYÜ sütununun DİR ve TEV dipnotu 29 Kasım’dan sonra da görünür, oran %3 kalır', () => {
  const m = ulkeGv('390319000000', '2024-12-01', 'Filipinler');
  assert.equal(m.GV.oran, '3');
  assert.match(m.ozelNotlar.map(n => n.metin).join(' '), /telafi edici verginin hesaplanmasında % 0/);
});

test('otomobil: Çin menşelide ek mali yükümlülük (8639) 8 Temmuz’da başlar, sıfır sayılmaz', () => {
  const say = (t, u) => donemUyarilari('870321101000', t, u).length;
  assert.deepEqual([say('2024-07-07', 'Çin'), say('2024-07-08', 'Çin'), say('2024-07-08', 'Almanya')], [0, 1, 0]);
});

test('TPS-OIC sütunu 2024’ün sanayi listesinde vardır (sekiz sütun)', () => {
  assert.deepEqual(['Ürdün', 'Almanya', 'ABD'].map(u => ulkeGv('721610001011', '2024-06-01', u).GV.oran), ['15.5', '0', '17']);
  assert.ok(gvVeri.sayfalar.some(s => s.sutunlar.length === 8 && s.sutunlar.some(c => c.gruplar.includes('TPS-OIC'))));
});

test('dipnotların metni var; satırdaki kararlar ve dipnotlar kayıtlı', () => {
  for (const kind of ['GV', 'İGV']) for (const satirlar of Object.values(S[kind])) for (const [d, r] of Object.entries(satirlar)) {
    if (!r) continue;
    const p = r.split('|');
    assert.ok(S.kararlar[p[4]], d);
    for (const n of p[3] ? p[3].split('.') : []) if (n.includes('@')) assert.ok(S.dipnotlar[n], d + ' ' + n);
  }
  for (const y of [2024, 2025]) for (const d of donemKodlari(donemBul(y + '-12-31'))) for (const kind of ['GV', 'İGV'])
    for (const n of tabloOrani(kind, d, y + '-12-31')?.footnotes ?? []) assert.ok(n.metin.trim(), y + ' ' + kind + ' ' + d + ' dipnot ' + n.no);
});

test('2024 cetveli Bakanlığın TGTC paketinden üretilen tarife ağacıyla aynı sayıda koddur', () => {
  assert.equal(donemKodlari(donemBul('2024-06-01')).size, 15773);
});

test('KDV ve ÖTV 1 Ocak 2024’ten işlenir', () => {
  assert.equal(reviewedImportRate('KDV', '847130000000', '2024-01-01').percent, '20');
  assert.equal(reviewedImportRate('KDV', '610910000000', '2024-06-01').percent, '10');
  assert.equal(reviewedImportRate('KDV', '847130000000', '2023-12-31'), null);
});
