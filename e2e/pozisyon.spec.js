import { test, expect } from '@playwright/test';

test('Araştırma: pozisyonla arama başlık ve Sörf bağlantısı verir; Sörf pozisyon ve sayfa seçer', async ({ page }) => {
  await page.goto('/kart/');
  await page.fill('#q', '85.17');
  const poz = page.locator('.oneri-pozisyon a');
  await expect(poz).toContainText('85.17');
  await expect(poz).toContainText('GTİP Sörfü');
  await expect(poz).toHaveAttribute('href', '../sorf/#8517');
  await poz.click();
  await expect(page).toHaveURL(/sorf\/#8517$/);
  await expect(page.locator('#pozisyon')).toHaveValue('8517');
  await expect(page.locator('#durum')).toContainText('süzgece uyan');
  await page.selectOption('#pozisyon', '');
  await expect(page.locator('#ara')).toHaveValue('');
  const sec = page.locator('#sayfa-alt .sayfa-sec');
  await sec.selectOption('3');
  await expect(page.locator('#sayfa-ust .sayfa-sec')).toHaveValue('3');
  await page.selectOption('#pozisyon', '8528');
  await expect(page).toHaveURL(/sorf\/#8528$/);
  await expect(page.locator('#ara')).toHaveValue('85.28');
});
