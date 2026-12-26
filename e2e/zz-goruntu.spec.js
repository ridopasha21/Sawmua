import { test } from './ortak.js';
for (const tema of ['light', 'dark']) test('goruntu ' + tema, async ({ page }) => {
  test.setTimeout(60000);
  const hata = []; page.on('pageerror', e => hata.push(e.message));
  await page.emulateMedia({ colorScheme: tema });
  const cek = (ad, q = 55) => page.screenshot({ type: 'jpeg', quality: q, path: `goruntu/${tema}-${ad}.jpg` });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/'); await page.waitForTimeout(700); await cek('1-telefon');
  if (tema === 'light') { await page.getByRole('link', { name: 'Muayene yapıyorum' }).click(); await page.waitForTimeout(1200); await cek('2-muayene'); await page.locator('footer.footer').scrollIntoViewIfNeeded(); await page.waitForTimeout(500); await cek('3-alt'); }
  await page.goto('/gecici/onizleme/'); await page.waitForTimeout(900); await cek('4-onizleme1');
  await page.click('[data-hal=iki]:is(button)'); await page.click('[data-rol="1"]'); await page.waitForTimeout(400); await cek('5-onizleme2');
  if (tema === 'light') { await page.click('button[data-hal=eski]'); await page.waitForTimeout(400); await cek('7-onizleme-eski');
    await page.click('button[data-hal=bir]'); const [yeni] = await Promise.all([page.waitForEvent('popup'), page.getByRole('link', { name: 'Eşya ithal edeceğim' }).first().click()]); console.log('HATALAR popup ' + yeni.url()); }
  await page.setViewportSize({ width: 1280, height: 800 }); await page.goto('/'); await page.waitForTimeout(700); await cek('6-genis');
  if (tema === 'light') { await page.goto('/gecici/onizleme/'); await page.waitForTimeout(900); await cek('8-onizleme-genis'); }
  console.log('HATALAR ' + JSON.stringify(hata));
});
