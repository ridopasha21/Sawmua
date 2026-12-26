// Bütün tarayıcı testleri sabit bir günde çalışır: yıl değişince (doğrulama aralığı bitince) testler kendiliğinden kırılmasın.
// Başka bir gün isteyen test page.clock.setFixedTime ile değiştirir. Yeni yılın verisi işlenince BUGUN o yıla alınır.
import { test as temel, expect } from '@playwright/test';

export const BUGUN = '2026-12-22';
// Gerçek kur değildir.
export const DENEME_KUR = { kontrol: '2026-12-21', kurlar: {
  '2026-12-18': { no: 'deneme/1', USD: '40.1000', EUR: '45.1000', GBP: '55.1000' },
  '2026-12-21': { no: 'deneme/2', USD: '40.2000', EUR: '45.2000', GBP: '55.2000' } } };
export const test = temel.extend({
  page: async ({ page }, use) => {
    await page.clock.setFixedTime(new Date(BUGUN + 'T12:00:00+03:00'));
    // Açılış sahnesi ve bölüm geçişi yalnız kendi testlerinde oynar.
    await page.addInitScript(() => { window.sahneKapali = true; });
    // Kur verisi dışarıdan gelir; testlerde deneme kurlarıyla karşılanır. Kur olmadan çalışmayı isteyen test yolu yeniden tanımlar.
    await page.route('https://raw.githubusercontent.com/**', r => r.request().url().endsWith('/kur-verisi/2026.json')
      ? r.fulfill({ json: DENEME_KUR, headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' } }));
    await use(page);
  },
});
export { expect };
