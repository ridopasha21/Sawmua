import { test, expect } from './ortak.js';

test('Vergi Masası · çanta ve kürkte oran dolar, koşullu deri eşyada boş kalır', async ({ page }) => {
  await page.goto('/hesap/');
  await page.locator('#ek-alan summary').click();
  await page.locator('#kalem [name=tarih]').fill('2027-01-01');
  const kod = page.locator('#kalem [name=gtip]');
  const oran = page.getByLabel('KDV oranı (%)', { exact:true });
  await page.locator('#kalem [name=kiymet]').fill('10000');
  for (const [d, beklenen] of [['420221000000','10'],['430211000000','20'],['420500900011','']]) {
    await kod.fill(d);
    await expect(oran).toHaveValue(beklenen);
  }
  await expect(page.locator('#vergiler')).toContainText('deriden etiketi');
});
