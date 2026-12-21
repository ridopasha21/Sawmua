import { test, expect } from '@playwright/test';

test('Bu GTİP’te ne değişti: tarihler, menşe, kaynak ve kapsam', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/karsilastir-tarih/?gtip=700510050000&tarih=2026-12-12&once=2026-12-11&mense=%C4%B0ran');
  await expect(page.getByRole('heading', { name: 'Bu GTİP’te ne değişti?' })).toBeVisible();
  await expect(page.locator('#sonra')).toHaveValue('2026-12-12');
  await expect(page.locator('#mense')).toHaveValue('İran');
  const korunma = page.locator('.tarih-fark').filter({ hasText: 'Korunma önlemi' });
  await expect(korunma).toContainText('35 ABD Doları/Ton');
  await expect(korunma).toContainText('34 ABD Doları/Ton');
  await expect(korunma.getByRole('link', { name: /Ticaret Bakanlığı/ })).toHaveAttribute('href', /ticaret\.gov\.tr/);
  await expect(page.locator('#kapsam')).toContainText('Tam tarihsel arşiv değildir');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('#mense').selectOption('ABD');
  await page.getByRole('button', { name: 'Değişiklikleri karşılaştır' }).click();
  await expect(korunma).toHaveCount(0);
  await expect(page.locator('#sonuc-durum')).toContainText('doğrulanmış fark bulunmadı');
  await page.locator('#sonra').fill('2027-01-01');
  await page.getByRole('button', { name: 'Değişiklikleri karşılaştır' }).click();
  await expect(page.locator('#kapsam-uyarilari')).toContainText('geçerliliği doğrulanmadı');
  await expect(page.locator('.tarih-fark')).toHaveCount(0);
});
