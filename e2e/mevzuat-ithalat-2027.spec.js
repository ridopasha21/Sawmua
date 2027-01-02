import { test, expect } from './ortak.js';

test('Mevzuat: 2026 tebliğinden 2027 İthalat tebliğinin metnine geçilir', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-02T10:00:00+03:00'));
  const hatalar = []; page.on('pageerror', e => hatalar.push(String(e)));
  await page.goto('/mevzuat/#belge=9.5.42860');
  await expect(page.locator('.mvz-bas')).toContainText('Yürürlükten kaldırılmış');
  await page.goto('/mevzuat/#belge=9.5.47476');
  await expect(page.locator('.mvz-bas h1')).toContainText('İthalat: 2027/13');
  await expect(page.locator('.mvz-bas')).toContainText('mevzuat.gov.tr’den 02.01.2027 günü eklendi');
  await expect(page.locator('.mvz-eylem').getByRole('link', { name: 'Resmî Gazete’deki asıl metin (31.12.2026)' })).toHaveAttribute('href', /20261231M3-21\.pdf$/);
  await expect(page.locator('[id="m-3"]')).toContainText('2902.30.00.00.00 (1)');
  await expect(page.locator('[id="m-6"]')).toContainText('1/1/2027');
  if (process.env.EKRAN) await page.screenshot({ path: process.env.EKRAN });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(hatalar).toEqual([]);
});
