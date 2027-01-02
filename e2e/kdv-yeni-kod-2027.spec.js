import { test, expect } from './ortak.js';

test('Vergi Masası · 2027’de açılan kodda oran dolar, niteliğe bağlı olanda sorulur', async ({ page }) => {
  await page.goto('/hesap/');
  await page.locator('#ek-alan summary').click();
  await page.locator('#kalem [name=tarih]').fill('2027-01-02');
  const kod = page.locator('#kalem [name=gtip]');
  const oran = page.getByLabel('KDV oranı (%)', { exact:true });
  await page.locator('#kalem [name=kiymet]').fill('10000');
  for (const [d, beklenen, metin] of [['850760900040','20','standart ithalat; özel koşullar hariç'],['550490000013','10','(II) 3'],['200899990011','1','(I) A/16'],
    ['848180810021','','belgelenen cihaz %10'],['160100910011','','böcek içeren üründe oranı elle girin']]) {
    await kod.fill(d);
    await expect(oran).toHaveValue(beklenen);
    await expect(page.locator('#vergiler')).toContainText(metin);
  }
});
