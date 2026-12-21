import { test, expect } from '@playwright/test';

test('Araştırma: BTB bölümü, gerekçe ve Bakanlık bağlantısı; görsel yalnız düğmeyle', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message));
  const gorsel = []; page.on('request', r => { if (r.url().includes('resim2.aspx')) gorsel.push(r.url()); });
  await page.route('**/resim2.aspx**', r => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>' }));
  await page.goto('/kart/?gtip=401519000019');
  await expect(page.locator('#btb-say')).toContainText('BTB');
  await page.locator('#btb-kap > summary').click();
  const kayit = page.locator('#btb .btb-kayit').first();
  await expect(kayit).toContainText('TR');
  await expect(kayit.locator('a')).toHaveAttribute('href', /uygulama\.gtb\.gov\.tr\/BTBBasvuru\/resim2\.aspx\?btbno=TR/);
  expect(gorsel).toEqual([]);
  await kayit.getByRole('button', { name: 'Görseli göster' }).click();
  await expect(kayit.locator('img')).toHaveCount(1);
  await expect.poll(() => gorsel.length).toBe(1);
  expect(hatalar).toEqual([]);
});
