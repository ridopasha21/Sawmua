import { test, expect } from '@playwright/test';

test('Mevzuatta GTİP ile değişiklik bulunur; yayın, yürürlük ve uygulama ayrı görünür', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-21T15:00:00+03:00'));
  await page.goto('/mevzuat/?q=060110901000');
  await page.locator('#results').getByRole('link', {name: 'Doğal çiçek soğanlarının 2027 yılı ihracat listesi · değişiklik kaydı', exact: true}).click();
  const card = page.locator('#degisiklik-2026-32-2026-12-17');
  await expect(card).toContainText('17.12.2026');
  await expect(card).toContainText('01.01.2027 · Henüz yürürlükte değil');
  await expect(card).toContainText('İthalat kapsamı dışında');
  await expect(card.getByRole('link', {name: 'Resmî kaynak'})).toHaveAttribute('href', 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261217-3.htm');
  await page.getByRole('searchbox', {name: 'Ara'}).fill('12131');
  await page.locator('#results').getByRole('link', {name: 'Akaryakıt ürünlerinde maktu ÖTV değişikliği · değişiklik kaydı', exact: true}).click();
  const fuel = page.locator('#degisiklik-12131-2026-12-16');
  await expect(fuel).toContainText('Elle kontrol');
  await expect(fuel).toContainText('otomatik maktu ÖTV hesabı doğrulanmadı');
});
