import { test, expect } from './ortak.js';

test('rehber listesi, ilk ticaret rehberi ve dayanak bağlantısı', async ({ page }) => {
  await page.goto('/rehber/');
  await page.getByRole('link', { name: /İlk ithalat ve ihracat/ }).click();
  await expect(page.locator('#rehber-baslik')).toHaveText('İlk ithalat ve ihracat, baştan sona');
  await expect(page.locator('.rehber-bolum')).toHaveCount(5);
  await expect(page.locator('.dogrulanmadi').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('#ilk-karar').getByRole('link', { name: 'Gümrük Kanunu m.5' }).click();
  await expect(page).toHaveURL(/mevzuat\/#belge=1\.5\.4458&m=5/);
});

test('BTB başvurusu rehberi açılır, sitedeki BTB aramasına bağlanır', async ({ page }) => {
  await page.goto('/rehber/?konu=btb-basvuru');
  await expect(page.locator('.rehber-bolum')).toHaveCount(5);
  await expect(page.locator('#btb-basvur')).toContainText('Doğu Marmara');
  await expect(page.locator('.dogrulanmadi')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole('link', { name: 'Sitede BTB ara' })).toHaveAttribute('href', '../gtip/#btb');
});
