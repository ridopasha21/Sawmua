import { test, expect } from './ortak.js';

test('Kart · 2018/11799 ve 12210 aynı gün görünmez', async ({page}) => {
  const kaynak = page.locator('#diger-vergiler a[href*="20180622-12.pdf"]');
  await page.goto('/kart/?gtip=610910000000&tarih=2027-01-01#tum-bilgiler');
  await expect(kaynak).toHaveCount(1);
  await expect(page.locator('#diger-vergiler')).toContainText('2018/11799');
  await page.goto('/kart/?gtip=610910000000&tarih=2027-01-30#tum-bilgiler');
  await expect(page.locator('#diger-vergiler a[href*="M3-8.pdf"]')).toHaveCount(1);
  await expect(kaynak).toHaveCount(0);
});

test('Vergi Masası · 29 Ocakta teyitli A.TR ile otomatik, Ukrayna’da elle', async ({page}) => {
  await page.goto('/hesap/');
  const alan = n => page.locator('#kalem [name='+n+']');
  await alan('gtip').fill('6109.10.00.00.00');
  await page.locator('#ek-alan summary').click();
  await alan('tarih').fill('2027-01-29');
  await alan('kiymet').fill('10000');
  await alan('mense').selectOption('Paraguay');
  await alan('atr').selectOption('var');
  await alan('belgeOnay').check();
  await alan('abGelis').selectOption('evet');
  await expect(page.locator('#notlar')).toContainText('Kod karar ekinde var. %9,6',{timeout:20000});
  await expect(page.getByLabel('EMY tutarı (TL)',{exact:true})).toHaveValue(/^960/);
  await alan('mense').selectOption('Ukrayna');
  await alan('atr').selectOption('var');
  await alan('belgeOnay').check();
  await alan('abGelis').selectOption('evet');
  await expect(page.locator('#notlar')).toContainText('Doğrulanmadı, elle kontrol');
  const emy = page.getByLabel('EMY tutarı (TL)',{exact:true});
  await expect(emy).toHaveValue('');
  await emy.fill('240');
  await expect(page.locator('#notlar')).toContainText('2018/11799 ayrıca eklenmedi');
  await alan('tarih').fill('2027-01-30');
  await expect(page.locator('#kaynak-11799')).toBeHidden();
  await expect(alan('belgeOnay')).not.toBeChecked();
});
