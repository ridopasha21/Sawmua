import { test, expect } from './ortak.js';

test('Mevzuat: 2026 ÜGD tebliğinden Resmî Gazete’den alınan 2027 metnine geçilir', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-02T10:00:00+03:00'));
  const hatalar = []; page.on('pageerror', e => hatalar.push(String(e)));
  await page.goto('/mevzuat/#belge=9.5.42867');
  await expect(page.locator('.mvz-bas')).toContainText('Yürürlükten kaldırılmış');
  await page.goto('/mevzuat/#belge=rgt-20261231M4-39');
  await expect(page.locator('.mvz-bas h1')).toContainText('Ürün Güvenliği ve Denetimi: 2027/13');
  await expect(page.locator('.mvz-bas')).toContainText('Resmî Gazete’de yayımlandığı günkü metin (02.01.2027 günü eklendi)');
  await expect(page.locator('.mvz-eylem').getByRole('link', { name: 'Resmî Gazete’de aç' })).toHaveAttribute('href', /20261231M4-39\.pdf$/);
  await expect(page.locator('[id="m-1"]')).toContainText('5.554.287');
  if (process.env.EKRAN) await page.screenshot({ path: process.env.EKRAN });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(hatalar).toEqual([]);
});
