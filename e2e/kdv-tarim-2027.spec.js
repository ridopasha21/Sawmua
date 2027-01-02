import { test, expect } from './ortak.js';

test('Vergi Masası · gıdada oran dolar, yağ ve yemde nitelik sorulur', async ({ page }) => {
  await page.goto('/hesap/');
  await page.locator('#ek-alan summary').click();
  await page.locator('#kalem [name=tarih]').fill('2027-01-01');
  const kod = page.locator('#kalem [name=gtip]');
  const oran = page.getByLabel('KDV oranı (%)', { exact:true });
  await page.locator('#kalem [name=kiymet]').fill('10000');
  for (const [d, beklenen, metin] of [['150920000011','1','zeytinyağı'],['060311000000','20','standart ithalat; özel koşullar hariç'],['150790900000','','İnsan gıdasına elverişli yağ'],
    ['230400000000','','m.13/ı yem istisnası yoksa'],['020130100000','','Listedeki gıda']]) {
    await kod.fill(d);
    await expect(oran).toHaveValue(beklenen);
    await expect(page.locator('#vergiler')).toContainText(metin);
  }
});
