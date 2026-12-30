import { test, expect } from './ortak.js';

test('Araştırma: TARIC bağlantısı seçili GTİP ile değişir, mobilde taşmaz', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const link = page.locator('#baglantilar').getByRole('link', { name: /TARIC/ });
  for (const [gtip, kod] of [['851632000019', '85163200'], ['640399930000', '64039993']]) {
    await page.goto('/kart/?gtip=' + gtip + '#tum-bilgiler');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', `https://ec.europa.eu/taxation_customs/dds2/taric/measures.jsp?Lang=en&Taric=${kod}&Area=TR`);
    await expect(link).toHaveAttribute('target', '_blank');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  if (process.env.EKRAN) for (const [ad, w, tema] of [['mobil', 390, 'light'], ['mobil-koyu', 390, 'dark'], ['masaustu', 1280, 'light'], ['masaustu-koyu', 1280, 'dark']]) {
    await page.setViewportSize({ width: w, height: 844 });
    await page.evaluate(t => { document.documentElement.dataset.theme = t; }, tema);
    await page.locator('#baglantilar').locator('..').screenshot({ path: `${process.env.EKRAN}/${ad}.png` });
  }
});
