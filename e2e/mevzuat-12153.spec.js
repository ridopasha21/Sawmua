import { test, expect } from './ortak.js';

test('Mevzuat: 12153, tasfiye için yürürlük ve kapsamı ayrı gösterir', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-25T10:00:00+03:00'));
  await page.goto('/mevzuat/?q=12153');
  await page.locator('#results').getByRole('link', { name: 'Tasfiye edilecek bazı eşyada ek mali yükümlülük · değişiklik kaydı' }).click();
  const kart = page.locator('#degisiklik-12153-2026-12-25');
  await expect(kart).toContainText('25.12.2026');
  await expect(kart).toContainText('İthalat kapsamı dışında');
  await expect(kart).toContainText('işlemleri tamamlanmamış');
  await expect(kart).toContainText('nispi ek mali yükümlülük');
  await expect(kart.getByRole('link', { name: 'Resmî kaynak' })).toHaveAttribute('href', 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261225-16.pdf');
});
