import { test, expect } from './ortak.js';

test('Kart · havyar, beyaz çikolata ve koşullu meyve suyu', async ({ page }) => {
  const kart = d => page.goto('/kart/?gtip=' + d + '&tarih=2027-01-01#tum-bilgiler');
  const v = page.locator('#vergiler');
  await kart('160431000000');
  await expect(v).toContainText('%10');
  await expect(v.locator('a[href*="kdv-oranlari.pdf"]').first()).toBeAttached();
  await kart('170490300000');
  await expect(v).toContainText('13-b');
  await kart('200911110000');
  await expect(v).toContainText('toptan');
});

test('Vergi Masası · oran değişimi ve koşullu üründe boş oran', async ({page}) => {
  await page.goto('/hesap/');
  await page.locator('#ek-alan summary').click();
  await page.locator('#kalem [name=tarih]').fill('2027-01-01');
  const kod = page.locator('#kalem [name=gtip]');
  const oran = page.getByLabel('KDV oranı (%)', { exact:true });
  await page.locator('#kalem [name=kiymet]').fill('10000');
  for (const [d, beklenen] of [['160431000000','10'],['170490300000','1'],['180400000000','1'],['190120001000','1'],['200110000000','1'],['210111001000','1'],['200911110000','']]) {
    await kod.fill(d);
    await expect(oran).toHaveValue(beklenen);
  }
  await expect(page.locator('#vergiler')).toContainText('toptan');
});
