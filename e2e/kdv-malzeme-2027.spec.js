import { test, expect } from './ortak.js';

test('Vergi Masası · malzemede oran dolar, kitap ve hurdada boş kalır ve istisna yazar', async ({ page }) => {
  await page.goto('/hesap/');
  await page.locator('#ek-alan summary').click();
  await page.locator('#kalem [name=tarih]').fill('2027-01-01');
  const kod = page.locator('#kalem [name=gtip]');
  const oran = page.getByLabel('KDV oranı (%)', { exact:true });
  await page.locator('#kalem [name=kiymet]').fill('10000');
  for (const [d, beklenen, metin] of [['392020210011','20','standart ithalat; özel koşullar hariç'],['401692000000','10','silgi'],['392113100000','','deri ve kösele taklidi'],
    ['391510100000','','ithali KDV’den istisnadır'],['490199000019','','Basılı kitabın ithali']]) {
    await kod.fill(d);
    await expect(oran).toHaveValue(beklenen);
    await expect(page.locator('#vergiler')).toContainText(metin);
  }
});

test('Kart · altın ziynette külçe düşümü, kitapta kanun dayanağı görünür', async ({ page }) => {
  await page.goto('/kart/?gtip=711319000011&tarih=2027-01-01#tum-bilgiler');
  await expect(page.locator('#vergiler')).toContainText('külçe altın bedeli KDV matrahına girmez');
  await page.goto('/kart/?gtip=490199000019&tarih=2027-01-01#tum-bilgiler');
  await expect(page.locator('#vergiler')).toContainText('m.13/n');
});
