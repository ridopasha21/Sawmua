import { test } from './ortak.js';
for (const tema of ['light', 'dark']) test('goruntu ' + tema, async ({ page }) => {
  const hata = []; page.on('pageerror', e => hata.push(e.message));
  await page.emulateMedia({ colorScheme: tema });
  const cek = ad => page.screenshot({ type: 'jpeg', quality: 55, path: `goruntu/${tema}-${ad}.jpg` });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/gecici/onizleme/'); await page.waitForTimeout(900); await cek('1-onizleme');
  await page.locator('#site-ara').fill('muayene yapıyorum'); await page.waitForTimeout(900); await cek('2-ara');
  await page.locator('#site-ara').press('Enter'); await page.waitForTimeout(1500); await cek('3-muayene');
  await page.setViewportSize({ width: 1280, height: 800 }); await page.goto('/'); await page.waitForTimeout(700); await cek('4-genis');
  console.log('HATALAR ' + JSON.stringify(hata) + page.url());
});
