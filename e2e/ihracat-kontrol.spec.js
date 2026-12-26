import { test, expect } from './ortak.js';

// İhracat kontrolü ayrı sayfa değildir: yalnız ilgili GTİP’te, Araştırma kartının “Belgeler ve izinler” bölümünde tek kapalı satır.
const sigar = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

for (const [tema, en] of [['light', 390], ['dark', 390], ['light', 1280]]) test(`İhracat kontrolü: kapalı satır açılır, taşmaz (${tema}, ${en})`, async ({ page }, bilgi) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema }); await page.setViewportSize({ width: en, height: 844 });
  await page.goto('/kart/?gtip=440795990000');
  const p = page.locator('#belge-bolum .ihr-panel');
  await expect(p).toHaveCount(1); await expect(p).not.toHaveAttribute('open');
  await expect(p.locator('summary').first()).toHaveText('İhraç edilecekse kayıt · yasak olabilir');
  await p.locator('summary').first().click();
  await expect(p.locator('[data-no=Y5] .ptr-sonuc')).toHaveText('Doğrulanmadı');
  await expect(p.locator('[data-no=K48] .ptr-sonuc')).toHaveText('Kod listede');
  await expect(p.locator('[data-tur=yasak]')).toContainText('dışbudak');
  expect(await sigar(page)).toBe(true); expect(hatalar).toEqual([]);
  await p.scrollIntoViewIfNeeded(); await p.screenshot({ path: bilgi.outputPath('ihracat.png') });
});

test('İhracat kontrolü: kod değişince yenilenir, ilgisiz kodda satır yok; kesin olmayan “olabilir” yazar', async ({ page }) => {
  await page.goto('/kart/?gtip=121190860018');
  const p = page.locator('.ihr-panel');
  await expect(p.locator('summary').first()).toHaveText('İhraç edilecekse kayıt olabilir');
  await page.fill('#q', '842410000011'); await page.press('#q', 'Enter');
  await expect(p.locator('summary').first()).toHaveText('İhraç edilecekse şartlı yasak, izin');
  await expect(p).toHaveCount(1);
  await page.fill('#q', '610910000000'); await page.press('#q', 'Enter');
  await expect(page.locator('#belgeler .onlem-satir').first()).toBeVisible();
  await expect(p).toHaveCount(0);
});
