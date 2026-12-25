import { test, expect } from './ortak.js';

test('Gümrük kıymeti: dersler, hesap, yöntem, küçük hesaplar, bilgi bankası, olaylar ve resmî metin; ağ isteği ve hata yok', async ({ page }) => {
  const hatalar = [], istekler = [];
  page.on('pageerror', e => hatalar.push(e.message));
  page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('request', r => { if (r.method() !== 'GET') istekler.push(r.url()); });
  await page.goto('/kiymet/');
  await expect(page.locator('[role=tab]')).toHaveCount(8);

  // Dersler sırayla açılır, okunan ders işaretlenir
  await page.locator('.ders summary').first().click();
  await page.locator('.ders[open] [data-okudum]').click();
  await expect(page.locator('.ders').first()).toHaveClass(/okundu/);
  await expect(page.locator('.ders[open]')).toHaveCount(1);
  await expect(page.locator('#ders-ilerleme')).toContainText('1 tanesini okudun');
  // Atıfa dokununca resmî metin yerinde açılır
  await page.locator('.ders[open] .ref').first().click();
  await expect(page.locator('.ders[open] .ref[aria-expanded=true]')).toHaveCount(1);
  await expect(page.locator('.ders[open]')).toContainText('Fıkranın resmî metni');

  // Eksik gider sıfır sayılmaz; tamamlanınca kıymet bulunur ve Vergi Masası'na geçer
  await page.click('#t-hesapla');
  await page.fill('#kiymet-form [name=fiyat]', '20.000');
  await page.click('#kiymet-form button.primary');
  await expect(page.locator('#kiymet-sonuc')).toContainText('Eksik bilgi var');
  await page.fill('#kiymet-form [name=navlun]', '1.800'); await page.fill('#kiymet-form [name=sigorta]', '200'); await page.fill('#kiymet-form [name=kur]', '40');
  await page.click('#kiymet-form button.primary');
  await expect(page.locator('#kiymet-sonuc .sonuc-baslik')).toHaveText('Gümrük kıymeti: 880.000,00 TL');
  await expect(page.locator('#kiymet-sonuc a.action')).toHaveAttribute('href', '../hesap/?kiymet=880.000%2C00');
  await page.selectOption('#kiymet-form [name=teslim]', 'CIF');
  await expect(page.locator('#kiymet-form [name=navlun]')).toBeHidden();

  // Yöntem: önceki cevap değişince sonraki cevaplar silinir
  await page.click('#t-yontem');
  await page.locator('.yontem-soru').last().getByRole('button', { name: 'Hayır' }).click();
  await expect(page.locator('.yontem-soru')).toHaveCount(2);

  await page.click('#t-kontrol');
  await page.fill('#emsal-beyan', '100'); await page.fill('#emsal-emsal', '118'); await page.click('#emsal-form button');
  await expect(page.locator('#emsal-form .sonuc')).toContainText('%18');

  await page.click('#t-hesaplar');
  await page.fill('#ce-fark', '4000'); await page.click('#ceza-form button');
  await expect(page.locator('#ceza-form .sonuc')).toContainText('12.000,00 TL');
  await page.fill('#gu-tarih', '2026-12-09'); await page.click('#gun-form button');
  await expect(page.locator('#gun-form .sonuc')).toContainText('26.01.2027');

  await page.click('#t-sss'); await page.fill('#sss-q', 'royalti');
  await expect(page.locator('#sss-liste details').first()).toBeVisible();
  await page.fill('#sss-q', 'zzzz'); await expect(page.locator('#sss-sayi')).toContainText('yok');

  await page.click('#t-olaylar');
  await page.locator('#o1 .secenek', { hasText: '22.000 dolar' }).click(); await page.click('#o1 .cevap');
  await expect(page.locator('#o1 .olay-cevap')).toContainText('Doğru.');

  await page.click('#t-mevzuat');
  await page.locator('#m-GK_m_27 > summary').click();
  await expect(page.locator('#m-GK_m_27')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(hatalar).toEqual([]); expect(istekler).toEqual([]);
});
