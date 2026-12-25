import { readFile } from 'node:fs/promises';
import { test, expect } from './ortak.js';
import { xlsxOku } from '../modules/xlsx-mini.js';

test('Sörf: paket indirilir, yeni sekmede internetsiz açılır, arama ve Excel çalışır', async ({ page, context }) => {
  test.setTimeout(110_000);
  const hatalar = [];
  page.on('pageerror', e => hatalar.push(e.message));
  await page.goto('/sorf/#05');
  await expect(page.locator('.sorf-kod').first()).toHaveText('0501.00.00.00.00');
  await page.getByRole('button', { name: 'Çevrimdışı kullanıma hazırla' }).click();
  await expect(page.locator('#cevrimdisi-durum')).toContainText('Bu cihazda hazır', { timeout: 65_000 });
  expect(hatalar).toEqual([]);
  // Chromium's offline flag alone need not block service-worker-owned network requests.
  await context.route('**/*', r => r.abort());
  await context.setOffline(true);
  const offline = await context.newPage();
  await offline.goto('/sorf/#85', { waitUntil: 'domcontentloaded' });
  await expect(offline.locator('#cevrimdisi-durum')).toContainText('Çevrimdışı kopya');
  await expect(offline.locator('#durum')).toContainText('Fasıl 85');
  await offline.locator('#ara').fill('9613.80.00.00.11');
  await expect(offline.locator('.sorf-kod')).toHaveText(['9613.80.00.00.11']);
  const [dl] = await Promise.all([offline.waitForEvent('download'), offline.locator('#excel').click()]);
  const rows = await xlsxOku(await readFile(await dl.path()));
  expect(dl.suggestedFilename()).toMatch(/^gtip-sorfu-cevrimdisi-/);
  expect(rows[0].slice(0, 5)).toEqual(['GTİP', 'Üst tanımlar', 'Eşyanın tanımı', 'Ürün güvenliği ve denetimi', 'Gözetim']);
  expect(rows.slice(1).map(x => x[0])).toEqual(['9613.80.00.00.11']);
  await offline.reload();
  await expect(offline.locator('#cevrimdisi-durum')).toContainText('Çevrimdışı kopya');
});

test('Sörf: başarısız yenileme hazır çevrimdışı kopyayı silmez', async ({ page, context }) => {
  test.setTimeout(110_000);
  await page.goto('/sorf/#05');
  await page.getByRole('button', { name: 'Çevrimdışı kullanıma hazırla' }).click();
  await expect(page.locator('#cevrimdisi-durum')).toContainText('Bu cihazda hazır', { timeout: 65_000 });
  const href = await page.getByRole('link', { name: 'Çevrimdışı kopyayı aç' }).getAttribute('href');
  await context.route('**/data/tarife/agac/85.json', route => route.fulfill({ status: 503, body: 'temporary error' }));
  await page.getByRole('button', { name: 'Çevrimdışı kopyayı güncelle' }).click();
  await expect(page.locator('#cevrimdisi-durum')).toContainText('önceki çevrimdışı kopya kullanılabilir', { timeout: 65_000 });
  await expect(page.getByRole('link', { name: 'Çevrimdışı kopyayı aç' })).toHaveAttribute('href', href);
});
