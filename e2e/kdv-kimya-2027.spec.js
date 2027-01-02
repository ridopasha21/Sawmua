import { test, expect } from './ortak.js';

test('Vergi Masası · kozmetikte oran dolar, ilaç ve gübrede boş kalır', async ({ page }) => {
  await page.goto('/hesap/');
  await page.locator('#ek-alan summary').click();
  await page.locator('#kalem [name=tarih]').fill('2027-01-01');
  const kod = page.locator('#kalem [name=gtip]');
  const oran = page.getByLabel('KDV oranı (%)', { exact:true });
  await page.locator('#kalem [name=kiymet]').fill('10000');
  for (const [d, beklenen, metin] of [['330300100000','20','standart ithalat; özel koşullar hariç'],['250100910000','1','(I) A/20'],['330790009011','20','ÖTV’ye tabi malları kapsamaz'],['370110000000','','85.17'],['300490000019','','Ruhsatlı veya ithaline izin verilen ilaç'],
    ['310210190000','','tescil belgesi'],['262019000000','','muhtevası çinko']]) {
    await kod.fill(d);
    await expect(oran).toHaveValue(beklenen);
    await expect(page.locator('#vergiler')).toContainText(metin);
  }
});
