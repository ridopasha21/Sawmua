import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { digerSatirlar } from '../modules/vergi-onlem.js';

const izin = JSON.parse(readFileSync(new URL('../data/gumruk/ithalat-izin.json', import.meta.url)));
test('İthalat 2027/7 IMEI niteliğine bağlıdır, GTİP eşleşmesi üretmez', () => {
  for (const g of ['851713000019','950300100011']) {
    const satir = tarih => digerSatirlar(g, tarih, { izin }).find(x => x.id === 'izin');
    for (const tarih of ['2027-01-01','2027-12-31']) {
      const r = satir(tarih);
      assert.equal(r.durum, 'bilgi');
      assert.match(r.metin, /GTİP tek başına.*doğrulanmadı/);
      assert.match(r.liste.join(' '), /geçici ithalat.*Tek Pencere.*BTK.*GSMA.*IMEI Numarası Kontrol Yazısı.*ÜGD/);
      assert.match(r.liste.join(' '), /m\.4\/1.*ayrıca araştırmaz.*beyan muafiyeti değildir.*sorumluluğu sürer/);
      assert.match(r.kaynak.url, /M3-15.pdf$/);
    }
    for (const tarih of ['2026-12-31','2028-01-01']) assert.doesNotMatch(satir(tarih).metin,/2027\/7/);
  }
});
