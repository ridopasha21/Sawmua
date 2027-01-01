import { test, expect } from './ortak.js';

test('Mevzuat: müşavirlik asgari ücretinin 2027 metni, 2026 hâli ve ücret tablosu', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-02T10:00:00+03:00'));
  const hatalar = []; page.on('pageerror', e => hatalar.push(String(e)));
  await page.goto('/mevzuat/#belge=9.5.21333&m=5');
  await expect(page.locator('[id="m-5"]')).toContainText('101.400 TL');
  await expect(page.getByRole('link', { name: 'Ek 1' })).toHaveAttribute('href', /20261230-10-1\.pdf$/);
  await page.locator('[id="m-5"]').getByRole('button', { name: 'Madde 5 değişik, eski hâline git' }).click();
  const kutu = page.locator('#eski-m-5');
  await kutu.getByLabel('İşlem tarihi').fill('2026-12-31');
  await expect(kutu.locator('blockquote')).toContainText('78.000 TL');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(hatalar).toEqual([]);
});
