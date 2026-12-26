// Bütün tarayıcı testleri sabit bir günde çalışır: yıl değişince (doğrulama aralığı bitince) testler kendiliğinden kırılmasın.
// Başka bir gün isteyen test page.clock.setFixedTime ile değiştirir. Yeni yılın verisi işlenince BUGUN o yıla alınır.
import { test as temel, expect } from '@playwright/test';

export const BUGUN = '2026-12-22';
export const test = temel.extend({
  page: async ({ page }, use) => {
    await page.clock.setFixedTime(new Date(BUGUN + 'T12:00:00+03:00'));
    // Ana sayfanın açılış sahnesi yalnız kendi testinde oynar.
    await page.addInitScript(() => { if (location.pathname === '/') localStorage.setItem('sawmua-acilis', 'hic'); });
    await use(page);
  },
});
export { expect };
