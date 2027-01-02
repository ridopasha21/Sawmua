import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { digerSatirlar } from '../modules/vergi-onlem.js';

const izin = JSON.parse(readFileSync(new URL('../data/gumruk/ithalat-izin-2027.json', import.meta.url)));
const satir = (g, tarih) => digerSatirlar(g, tarih, { izin }).find(x => x.id === 'izin');
test('İthalat 2027/7 IMEI niteliğine bağlıdır, GTİP eşleşmesi üretmez', () => {
  for (const tarih of ['2027-01-01','2027-12-31']) {
    const r = satir('851713000019', tarih);
    assert.equal(r.durum, 'bilgi');
    assert.match(r.liste.join(' '), /geçici ithalat.*Tek Pencere.*BTK.*GSMA.*IMEI Numarası Kontrol Yazısı.*ÜGD/);
    assert.match(r.liste.join(' '), /m\.4\/1.*ayrıca araştırmaz.*beyan muafiyeti değildir.*sorumluluğu sürer/);
    assert.match(r.kaynaklar[0].url, /M3-15.pdf$/);
    // 85.17 dışında ayrıntı yerine tek cümle: eşya IMEI taşıyorsa tebliğ yine uygulanır.
    const oyuncak = satir('950300100011', tarih);
    assert.equal(oyuncak.liste, undefined);
    assert.match(oyuncak.metin, /IMEI numarası taşıyorsa.*2027\/7/);
  }
  for (const tarih of ['2026-12-31','2028-01-01']) assert.match(satir('851713000019', tarih).metin, /^Sitedeki liste/);
});
