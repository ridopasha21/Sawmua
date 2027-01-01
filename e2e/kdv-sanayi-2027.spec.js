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
    if (beklenen === '20') await expect(page.locator('#vergiler')).toContainText('standart ithalat; özel koşullar hariç');
  }
  await expect(page.locator('#vergiler')).toContainText('ithali KDV’den istisnadır');
});

test('Vergi Masası · hasta tartısında oran belgeye göre seçilir, genel oran elle değişir', async ({ page }) => {
  await page.goto('/hesap/');
  await page.locator('#ek-alan summary').click();
  await page.locator('#kalem [name=tarih]').fill('2027-01-01');
  await page.locator('#kalem [name=kiymet]').fill('10000');
  const kod = page.locator('#kalem [name=gtip]'), oran = page.getByLabel('KDV oranı (%)', { exact:true });
  await kod.fill('842310900011');
  await expect(page.locator('#vergiler')).toContainText('belgelenen tıbbi cihaz');
  await expect(oran).toHaveValue('');
  await kod.fill('842310100000');
  await expect(oran).toHaveValue('20');
  await oran.fill('10');
  await expect(oran).toHaveValue('10');
});

test('Kart · hurdada kanun dayanağı görünür', async ({ page }) => {
  await page.goto('/kart/?gtip=720449900011&tarih=2027-01-01#tum-bilgiler');
  await expect(page.locator('#vergiler')).toContainText('m.17/4-g');
});
