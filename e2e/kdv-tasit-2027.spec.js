import { test, expect } from './ortak.js';

test('Vergi Masası · mobilyada oran dolar, traktör ve tekerlekli sandalyede boş kalır', async ({ page }) => {
  await page.goto('/hesap/');
  await page.locator('#ek-alan summary').click();
  await page.locator('#kalem [name=tarih]').fill('2027-01-01');
  const kod = page.locator('#kalem [name=gtip]');
  const oran = page.getByLabel('KDV oranı (%)', { exact:true });
  await page.locator('#kalem [name=kiymet]').fill('10000');
  for (const [d, beklenen, metin] of [['940161000019','10','(II) 33'],['950450000000','20','standart ithalat; özel koşullar hariç'],['870193100000','','Kullanılmış traktör'],
    ['871310000000','','engellilerin kullanımı için'],['890120100000','','taşıma araçlarının']]) {
    await kod.fill(d);
    await expect(oran).toHaveValue(beklenen);
    await expect(page.locator('#vergiler')).toContainText(metin);
  }
});
