import { test } from './ortak.js';
const c = (p, s, d) => p.locator(`[data-soru=${s}][data-deger=${d}]`);
for (const tema of ['light', 'dark']) test('goruntu ' + tema, async ({ page }) => {
  test.setTimeout(60000);
  await page.emulateMedia({ colorScheme: tema }); await page.setViewportSize({ width: 390, height: 844 });
  const cek = ad => page.screenshot({ type: 'jpeg', quality: 45, path: `goruntu/${tema}-${ad}.jpg` });
  await page.goto('/kart/'); await page.fill('#q', 'kullanılmış makine'); await page.waitForSelector('.oneri-kul-kutu'); await page.waitForTimeout(600); await cek('1-genel');
  await page.locator('.oneri-kul-kutu button').nth(1).click(); await page.waitForSelector('small.oneri-kul'); await page.waitForTimeout(400); await cek('2-ad');
  await page.locator('#oneriler button', { hasText: '8477.10.00.00.00' }).click();
  const p = page.locator('#belgeler .kul-panel'); await c(p, 'tesvik', 'hayir').waitFor(); await page.waitForTimeout(1200); await cek('3-acilis');
  await c(p, 'tesvik', 'hayir').click(); await p.locator('[name=kul-agirlik]').fill('12.000');
  await p.screenshot({ type: 'jpeg', quality: 45, path: `goruntu/${tema}-4-panel.jpg` });
  await p.locator('[name=kul-beyan]').fill('150.000'); for (const s of await p.locator('.kul-kat > summary').all()) await s.click();
  await p.screenshot({ type: 'jpeg', quality: 45, path: `goruntu/${tema}-5-dusuk.jpg` });
  await page.goto('/sorf/#84'); await page.waitForSelector('.sorf-satir'); await page.fill('#ara', 'ikinci el enjeksiyon'); await page.waitForTimeout(9000); await cek('6-sorf');
  const s = page.locator('.sorf-satir', { hasText: '8477.10.00.00.00' }); await s.locator('summary').first().click(); await page.waitForTimeout(800); await s.screenshot({ type: 'jpeg', quality: 45, path: `goruntu/${tema}-7-sorf-satir.jpg` });
  await page.setViewportSize({ width: 1200, height: 900 }); await page.goto('/kart/?gtip=841869009919'); await p.locator('summary').first().click(); await page.waitForTimeout(600); await p.scrollIntoViewIfNeeded(); await cek('8-genis');
});
