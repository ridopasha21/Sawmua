import { test, expect } from './ortak.js';

test('Vergi Masası · makinede oran dolar, hurdada boş kalır ve istisna yazar', async ({ page }) => {
  await page.goto('/hesap/');
  await page.locator('#ek-alan summary').click();
  await page.locator('#kalem [name=tarih]').fill('2027-01-01');
  const kod = page.locator('#kalem [name=gtip]');
  const oran = page.getByLabel('KDV oranı (%)', { exact:true });
  await page.locator('#kalem [name=kiymet]').fill('10000');
  for (const [d, beklenen] of [['730711100000','20'],['845811200011','10'],['841869009919',''],['740400100000','']]) {
    await kod.fill(d);
    await expect(oran).toHaveValue(beklenen);
  }
  await expect(page.locator('#vergiler')).toContainText('ithali KDV’den istisnadır');
});

test('Kart · hurdada kanun dayanağı görünür', async ({ page }) => {
  await page.goto('/kart/?gtip=720449900011&tarih=2027-01-01#tum-bilgiler');
  await expect(page.locator('#vergiler')).toContainText('m.17/4-g');
});
