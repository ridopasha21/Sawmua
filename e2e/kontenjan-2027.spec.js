import { test, expect } from './ortak.js';

test('12205: aynı tarihli iki karar ayrı miktar, eski ve yeni tarih sınırı', async ({page}) => {
  await page.goto('/kart/?gtip=291521000000&tarih=2027-01-01#onlem-bolum');
  const host=page.locator('#onlemler');
  await expect(host).toContainText('250.000 Ton');
  await expect(host).toContainText('70.000 Ton');
  await expect(host).toContainText('Miktarlar toplanmaz');
  await expect(host.locator('a[href*="20261231M3-3.pdf"]')).toBeVisible();
  await page.locator('#tarih').fill('2027-02-16');
  await expect(host).toContainText('250.000 Ton');
  await expect(host).not.toContainText('70.000 Ton');
});
