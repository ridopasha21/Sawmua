// Bütün tarayıcı testleri sabit bir günde çalışır: yıl değişince (doğrulama aralığı bitince) testler kendiliğinden kırılmasın.
// Başka bir gün isteyen test page.clock.setFixedTime ile değiştirir. Yeni yılın verisi işlenince BUGUN o yıla alınır.
import { test as temel, expect } from '@playwright/test';

export const BUGUN = '2026-12-22';
export const test = temel.extend({
  page: async ({ page }, use, bilgi) => {
    if (bilgi.repeatEachIndex % 2) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 4 }); // GEÇİCİ
    await page.clock.setFixedTime(new Date(BUGUN + 'T12:00:00+03:00'));
    // Açılış sahnesi ve bölüm geçişi yalnız kendi testlerinde oynar.
    await page.addInitScript(() => { window.sahneKapali = true; });
    await use(page);
  },
});
export { expect };
