import { test, expect } from './ortak.js';

test('Mevzuat: 12139 bulunur, menşe kuralıyla oran ve tarih ayrılır', async ({ page }) => {
  await page.goto('/mevzuat/?q=12139');
  await page.locator('#results').getByRole('link', { name: /12139.*değişiklik kaydı/ }).click();
  const card = page.locator('#degisiklik-12139-2026-12-24');
  await expect(card).toBeVisible();
  await expect(card).toContainText('24.12.2026');
  await expect(card).toContainText('01.01.2025’ten itibaren uygulanmasını öngörür');
  await expect(card).toContainText('STA m.34’e bağlıdır ve doğrulanmadı');
  await expect(card).toContainText('GV veya İGV oranlarını değiştirmiyor');
  await expect(card).toContainText('Elle kontrol');
  await expect(card.getByRole('link', { name: 'Resmî kaynak' })).toHaveAttribute('href', 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261224-11.pdf');
});
