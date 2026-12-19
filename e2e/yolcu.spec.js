import { test, expect } from '@playwright/test';

test('Yolcu muayenesi: karar ağacı, ticari mahiyet, 235/3, 5607, terk, vergi, bilgi bankası, olay, mevzuat; ağ isteği ve hata yok', async ({ page }) => {
  const hatalar = [], istekler = [];
  page.on('pageerror', e => hatalar.push(e.message));
  page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('request', r => { if (r.method() !== 'GET') istekler.push(r.url()); });
  await page.goto('/yolcu/');
  await expect(page.locator('[role=tab]')).toHaveCount(9);

  // Yeşil hatta ikinci telefon → 235/3
  await page.selectOption('[name=hat]', 'yesil');
  await page.selectOption('[name=telefonHakki]', '1');
  await page.selectOption('.esya [name=tur]', 'ek9:telefon');
  await page.fill('.esya [name=miktar]', '1');
  await page.click('#islem-form button[type=submit]');
  await expect(page.locator('#islem-sonuc .secenekler')).toContainText('Gümrük Kanunu 235/3');
  await expect(page.locator('#islem-sonuc')).toContainText('Gümrüğe terk edilmiş sayılma');
  await expect(page.locator('#islem-sonuc .zincir')).toContainText('Genelge');

  // Kırmızı hatta 900 € tablet (AB) → tek ve maktu
  await page.click('#islem-form button[type=reset]');
  await page.selectOption('[name=hat]', 'kirmizi');
  await page.selectOption('[name=beyanDogru]', '1');
  await page.selectOption('[name=ulke]', 'Almanya');
  await page.fill('[name=kur]', '45');
  await page.selectOption('.esya [name=tur]', 'grup:elektronik');
  await page.fill('.esya [name=miktar]', '1');
  await page.fill('.esya [name=kiymet]', '40500');
  await page.click('#islem-form button[type=submit]');
  await expect(page.locator('#islem-sonuc .secenekler')).toContainText('Tek ve maktu vergi');
  await expect(page.locator('#islem-sonuc')).toContainText('6.345,00 TL'); // (40500 − 19350) × %30

  // Ticari mi
  await page.click('#t-ticari');
  await page.selectOption('#ticari-form [name=grup]', 'saat');
  await page.fill('#ticari-form [name=miktar]', '15');
  await page.fill('#ticari-form [name=ayniModel]', '15');
  await page.selectOption('#ticari-form [name=satisBelirtisi]', '1');
  await page.click('#ticari-form button[type=submit]');
  await expect(page.locator('#ticari-sonuc .sonuc-baslik')).toHaveText(/kuvvetli/);

  await page.click('#t-g2353'); await expect(page.locator('#g2353 details')).toHaveCount(12);
  await page.click('#t-k5607'); await page.click('[data-senaryo=D]');
  await expect(page.locator('#senaryo-sonuc')).toContainText('Cumhuriyet savcılığına');
  await page.click('[data-senaryo=C]'); await expect(page.locator('#senaryo-sonuc')).toContainText('235/3');
  await page.click('#t-terk'); await expect(page.locator('#terk details')).toHaveCount(4);

  // Vergi: GTİP’ten oran
  await page.click('#t-vergi');
  await page.fill('#v-gtip', '610910000000');
  await expect(page.locator('#v-GV')).toHaveValue('12');
  await page.fill('#v-cif', '10000');
  await page.click('#v-hesapla');
  await expect(page.locator('.vergi-tablo .toplam')).toBeVisible();

  await page.click('#t-sss');
  const sayi = Number((await page.locator('#sss-sayi').textContent()).split(' ')[0]);
  expect(sayi).toBeGreaterThanOrEqual(100);

  await page.click('#t-olaylar');
  await expect(page.locator('#olay-liste .olay')).toHaveCount(42);
  const y1 = page.locator('#olay-y1');
  await y1.locator('input[value=g2353]').check();
  await y1.locator('button.cevap').click();
  await expect(y1.locator('.olay-cevap')).toContainText('Doğru');

  await page.click('#t-mevzuat');
  await page.fill('#ara-q', '235/3'); await page.click('#ara-form button');
  await expect(page.locator('#ara-sonuc details').first()).toContainText('m.235/3');
  await page.locator('#ara-sonuc .ref').first().click();
  await expect(page.locator('details.madde[open]')).toContainText('m.235/3');
  await expect(page.locator('#celiskiler')).toContainText('%18');

  expect(istekler).toEqual([]);
  expect(hatalar).toEqual([]);
});
