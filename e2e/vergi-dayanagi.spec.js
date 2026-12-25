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

test('Araştırma: 6, 8 ve 10 haneli aramada kamera dayanaklarını kod kapsamıyla gösterir', async ({ page }) => {
  await page.goto('/kart/?gtip=852589');
  const panel = page.locator('#oneriler .vergi-dayanak-panel');
  await expect(panel).toContainText('Tarife bağlantısı 8525.89');
  for (const code of ['8525.89.00', '8525.89.00.00']) {
    await page.locator('#q').fill(code);
    const escaped = code.replaceAll('.', '\\.');
    await expect(page.locator('.oneri-pozisyon .agac-kod')).toHaveText(new RegExp('^' + escaped + '$'));
    await expect(panel).toContainText('Yalnız ilgili alt kod: 8525.89.00.00.00');
  }
  await page.locator('#q').fill('8525.83.00');
  await expect(page.locator('.oneri-pozisyon .agac-kod')).toHaveText('8525.83.00');
  await expect(panel).toHaveCount(0);
});

test('Sörf: 10 haneli kamera aramasında alt kod uyarısı, satırda ayrı vergi dayanakları', async ({ page }) => {
  await page.goto('/sorf/#8525890000');
  const group = page.locator('#liste > .vergi-dayanak-panel');
  await expect(group).toContainText('Yalnız ilgili alt kod: 8525.89.00.00.00');
  const row = page.locator('.sorf-satir[data-gtip="852589000000"]');
  await row.locator('summary').click();
  const panel = row.locator('.vergi-dayanak-panel');
  await expect(panel).toContainText('GTİP değişikliği ve ÖTV kapsamı');
  await expect(panel).toContainText('yayın alma özelliği ve TRT bandrolü');
});
