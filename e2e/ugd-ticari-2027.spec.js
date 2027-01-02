import { test, expect } from './ortak.js';

for (const [tema, en] of [['light', 390], ['dark', 390], ['light', 1280], ['dark', 1280]]) test(`GTİP kartı · 2027/21 ticari kalite (${tema}, ${en})`, async ({ page }, bilgi) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema }); await page.setViewportSize({ width: en, height: 844 });
  await page.goto('/kart/?gtip=080810800011&tarih=2027-01-02#tum-bilgiler');
  const satir = page.locator('#belgeler .onlem-satir').filter({ hasText: 'Ürün güvenliği ve denetimi' });
  await expect(satir).toContainText('(2027/21)', { timeout: 15000 }); await expect(satir).not.toContainText('(2026/21)');
  const p = page.locator('#belge-bolum .ihr-panel');
  await expect(p.locator('summary').first()).toHaveText('İhraç edilecekse kayıt, denetim');
  await p.locator('summary').first().click();
  await expect(p.locator('[data-no=T2]')).toContainText('Bitki Sağlık Sertifikası');
  await expect(p.locator('[data-no=T2]').getByRole('link', { name: 'ÜGD 2027/21' })).toHaveAttribute('href', /20261231M4-46[.]pdf$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); expect(hatalar).toEqual([]);
  await p.scrollIntoViewIfNeeded(); await p.screenshot({ path: bilgi.outputPath('ihracat.png') });
});
