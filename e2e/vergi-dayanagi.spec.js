import { test, expect } from './ortak.js';

test('Sörf: ilgili GTİP kartında vergi dayanağı ve resmî bağlantısı', async ({ page }) => {
  await page.goto('/sorf/#911390004000');
  const row = page.locator('.sorf-satir[data-gtip="911390004000"]');
  await expect(row.getByText('Vergi dayanağı', { exact: true })).toBeVisible();
  await row.locator('summary').click();
  await expect(row.getByRole('heading', { name: 'Vergi dayanakları' })).toBeVisible();
  await expect(row.locator('.vergi-dayanak-panel')).toContainText('Özelge');
  await expect(row.locator('.vergi-dayanak-panel')).toContainText('hesabı değiştirmez');
  await expect(row.getByRole('link', { name: 'Resmî kaynağı aç' })).toHaveAttribute('href', 'https://gib.gov.tr/mevzuat/kanun/436/ozelge/32091');
});

test('Araştırma: seçili GTİP değişince önceki dayanak kalmaz', async ({ page }) => {
  await page.goto('/kart/?gtip=230990510000');
  const p = page.locator('#vergi-dayanaklari');
  await expect(p.getByRole('heading', { name: 'Vergi dayanakları' })).toBeVisible();
  await expect(p.getByRole('link', { name: 'Resmî kaynağı aç' })).toHaveCount(3);
  await expect(p).toContainText('Seri No: 57');
  await expect(p).toContainText('başvurunun koşullarına');
  await page.goto('/kart/?gtip=620520000018');
  await expect(page.locator('#vergi-bolum')).toBeVisible();
  await expect(p).toBeHidden();
});
