import { test } from './ortak.js';
for (const tema of ['light', 'dark']) test('goruntu ' + tema, async ({ page }) => {
  test.setTimeout(90000);
  const hata = []; page.on('pageerror', e => hata.push(e.message)); page.on('console', m => m.type() === 'error' && hata.push(m.text()));
  await page.emulateMedia({ colorScheme: tema });
  const cek = (ad, q = 55) => page.screenshot({ type: 'jpeg', quality: q, path: `goruntu/${tema}-${ad}.jpg` });
  const alan = page.getByRole('searchbox', { name: 'Ne arıyorsun?' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/'); await page.waitForTimeout(700); await cek('1-ana');
  await alan.fill('tev'); await page.waitForTimeout(900); await cek('2-tev');
  await alan.press('Enter'); await page.waitForTimeout(2500); await cek('3-tevform');
  await page.goto('/kart/'); await page.waitForTimeout(900); await cek('4-kart');
  await page.getByRole('button', { name: 'Sitede ara' }).click(); await alan.fill('telefon getirmek'); await page.waitForTimeout(900); await cek('5-pencere');
  if (tema === 'light') {
    await alan.fill('zxqwv'); await page.waitForTimeout(1500); await cek('6-yok');
    await page.setViewportSize({ width: 320, height: 640 }); await page.goto('/kiymet/'); await page.waitForTimeout(700); await cek('7-dar');
    await page.goto('/hesap/#kkdf'); await page.waitForTimeout(1200); await cek('8-kkdf'); await page.goto('/kart/'); await page.waitForTimeout(900); await cek('11-kartdar'); await page.goto('/gecici/onizleme/'); await page.waitForTimeout(900); await cek('12-onizleme'); await page.locator('#site-ara').fill('8517.13'); await page.waitForTimeout(1500); await cek('13-onizleme-ara');
    await page.setViewportSize({ width: 1280, height: 800 }); await page.goto('/'); await alan.fill('gözetim'); await page.waitForTimeout(900); await cek('9-genis');
    await page.goto('/muayene-rehber/?mod=ihracat'); await page.waitForTimeout(700); await cek('10-rehber');
  }
  console.log('HATALAR ' + JSON.stringify(hata));
});
