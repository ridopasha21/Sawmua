import { expect, test } from './ortak.js';

async function ac(page) {
  await page.goto('/kemt/');
  await page.locator('#event-date').fill('2026-12-22');
  await page.locator('#tax-bank > summary').click();
  await page.locator('#hazir > summary').click();
  await expect(page.locator('#hazir-sayi')).toHaveText('400 eşya');
}
test('Hazır eşya: kıymet düzeltilir, sepete eklenir, yenilemede kalır ve belgeye aktarılır', async ({ page }) => {
  await ac(page);
  await page.locator('#hazir-ara').fill('Parfüm (EDP) 50');
  const kart = page.locator('#hazir-esyalar article');
  await expect(kart).toHaveCount(1);
  await expect(kart).toContainText('Tahmini kıymet');
  await expect(kart).toContainText('Gümrüklenmiş değer: 6.930,00 TL');
  await kart.getByRole('button', { name: /sepete ekle/ }).click();
  await expect(page.locator('#bank-cart')).toContainText('Tahmini CIF: 3.850,00 TL');
  await kart.getByRole('button', { name: /adedini artır/ }).click();
  await kart.getByLabel(/birim kıymeti/).fill('1.000,00');
  await expect(kart).toContainText('Kıymeti sen yazdın');
  await kart.getByRole('button', { name: /sepete ekle/ }).click();
  await expect(page.locator('#bank-cart')).toContainText('Gümrüklenmiş değer: 5.400,00 TL');
  await expect(page.locator('#bank-totals')).toContainText('3 adet');
  await page.waitForTimeout(400);
  await page.reload();
  await expect(page.locator('#bank-badge')).toHaveText('Sepet: 1');
  await page.locator('#bank-transfer').click();
  await expect(page.locator('#lines .customs-value')).toHaveText(['5.400,00']);
  await expect(page.locator('#bank-badge')).toHaveText('Sepet: 0');
});
test('Hazır eşya: tahmini kıymetle aktarımda uyarı çıkar', async ({ page }) => {
  await ac(page);
  await page.locator('#hazir-ara').fill('Malt viski');
  await page.locator('#hazir-esyalar').getByRole('button', { name: /sepete ekle/ }).click();
  await page.locator('#bank-transfer').click();
  await expect(page.locator('#bank-status')).toContainText('1 kalemin kıymeti tahmindir');
});
test('Hazır eşya: silinen eşya yenilemede dönmez, Silinenler’den geri gelir', async ({ page }) => {
  await ac(page);
  page.on('dialog', d => d.accept());
  await page.locator('#hazir-ara').fill('Dürbün');
  await page.getByRole('button', { name: 'Dürbün hazır listeden sil' }).click();
  await expect(page.locator('#hazir-sayi')).toHaveText('399 eşya');
  await page.reload();
  await expect(page.locator('#hazir-sayi')).toHaveText('399 eşya');
  if (!await page.locator('#tax-bank').evaluate(e => e.open)) await page.locator('#tax-bank > summary').click();
  await page.locator('#hazir > summary').click();
  await page.locator('#hazir-grup').selectOption('silinen');
  await page.getByRole('button', { name: 'Dürbün geri getir' }).click();
  await expect(page.locator('#hazir-sayi')).toHaveText('400 eşya');
});
test('Hazır eşya: eksik vergili eşya sepete girmez, Vergi Masası’nda bilgileriyle açılır', async ({ page }) => {
  await ac(page);
  await page.locator('#hazir-ara').fill('Rom 700');
  const kart = page.locator('#hazir-esyalar article');
  await expect(kart).toContainText('Eksik: GV');
  await expect(kart.getByRole('button', { name: /sepete ekle/ })).toBeHidden();
  await kart.getByRole('link', { name: /Hesapla’da tamamla/ }).click();
  await expect(page).toHaveURL(/\/hesap\//);
  await expect(page.locator('[name=ad]')).toHaveValue('Rom 700 ml, %40');
  await expect(page.locator('[name=birim]')).toHaveValue('şişe');
});
test('Hazır eşya: telefonda yatay taşma yok', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await ac(page);
  await expect(page.locator('#hazir-esyalar article')).toHaveCount(10);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  if (process.env.SHOT) await page.locator('#hazir').screenshot({ path: process.env.SHOT });
});
test('Hazır eşya: kendi arama kutusu Türkçe harf ve sıra gözetmeden bulur', async ({ page }) => {
  await ac(page);
  const ara = page.locator('#hazir-ara'), kart = page.locator('#hazir-esyalar article h4');
  await ara.fill('CANTASI deri');
  await expect(kart.first()).toContainText('çantası, deri');
  await ara.fill('2208.30');
  await expect(kart).toHaveText([/viski/, /viski/]);
  await ara.fill('zzz');
  await expect(page.locator('#hazir-esyalar')).toContainText('eşleşen hazır eşya yok');
});

test('Hazır altın takı: külçe bilgisi yoksa eksik hesap sepete değil Vergi Masası’na gider', async ({page})=>{
  await ac(page);
  await page.locator('#hazir-ara').fill('Altın takı');
  const kart=page.locator('#hazir-esyalar article').filter({hasText:'Altın takı'});
  await expect(kart).toContainText('Eksik: Külçe düşümü');
  await kart.getByLabel(/birim kıymeti/).fill('6.035,00');
  await expect(kart.getByRole('button',{name:/sepete ekle/})).toBeHidden();
  await kart.getByRole('link',{name:/Hesapla’da tamamla/}).click();
  await expect(page.locator('[name=gtip]')).toHaveValue('7113.19.00.00.11');
  await page.getByRole('link',{name:'KEMT varakasına dön',exact:true}).click();
  await expect(page.locator('#bank-badge')).toHaveText('Sepet: 0');
});
