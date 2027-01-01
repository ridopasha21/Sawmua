import { test, expect } from './ortak.js';

test('Kart · 12210 kaynağı ve yürürlük', async ({page}) => {
  const satir = page.locator('#diger-vergiler .onlem-satir').filter({hasText:'12210'});
  await page.goto('/kart/?gtip=610910000000&tarih=2027-01-30#tum-bilgiler');
  await expect(satir).toContainText('AB üzerinden');
  await expect(satir.locator('a[href*="M3-8.pdf"]')).toHaveCount(1);
  await page.goto('/kart/?gtip=610910000000&tarih=2027-01-29#tum-bilgiler');
  await expect(page.locator('#diger-vergiler .onlem-satir').first()).toBeAttached();
  await expect(satir).toHaveCount(0);
});

test('Vergi Masası · AB geliş ve belge teyidi', async ({page}) => {
  await page.goto('/hesap/');
  const alan = n => page.locator('#kalem [name='+n+']');
  await alan('gtip').fill('6109.10.00.00.00');
  await page.locator('#ek-alan summary').click();
  await alan('tarih').fill('2027-01-30');
  await alan('kiymet').fill('10000');
  await alan('mense').selectOption('Hindistan');
  await alan('atr').selectOption('var');
  await alan('belgeOnay').check();
  await expect(page.locator('#notlar')).toContainText('teyidi bekleniyor', {timeout:20000});
  await alan('abGelis').selectOption('evet');
  await expect(page.locator('#notlar')).toContainText('%12 − %9,6 = %2,4');
  await expect(page.getByLabel('EMY tutarı (TL)',{exact:true})).toHaveValue('240,00');
  await alan('abGelis').selectOption('hayir');
  await expect(page.locator('#notlar')).toContainText('tutar eklenmedi');
  await alan('tarih').fill('2027-01-29');
  await expect(page.locator('#kaynak-12210')).toBeHidden();
});
