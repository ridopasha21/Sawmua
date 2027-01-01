import { test, expect } from './ortak.js';

test('Kart · tekstilde indirimli, genel oran ve koşullu satır', async ({ page }) => {
  const kart = d => page.goto('/kart/?gtip=' + d + '&tarih=2027-01-01#tum-bilgiler');
  const v = page.locator('#vergiler');
  await kart('520512000000');
  await expect(v).toContainText('Sirküleri/60 5.8.1');
  await kart('550340000011');
  await expect(v).toContainText('30.05.2022');
  await kart('560500009000');
  await expect(v).toContainText('Gerçek metalize');
});

test('Vergi Masası · tekstilde oran dolar, koşullu kodda boş kalır', async ({ page }) => {
  await page.goto('/hesap/');
  await page.locator('#ek-alan summary').click();
  await page.locator('#kalem [name=tarih]').fill('2027-01-01');
  const kod = page.locator('#kalem [name=gtip]');
  const oran = page.getByLabel('KDV oranı (%)', { exact:true });
  await page.locator('#kalem [name=kiymet]').fill('10000');
  for (const [d, beklenen] of [['520100900011','10'],['550340000011','20'],['590210100000',''],['560500009000','']]) {
    await kod.fill(d);
    await expect(oran).toHaveValue(beklenen);
  }
  await expect(page.locator('#vergiler')).toContainText('Gerçek metalize');
});
