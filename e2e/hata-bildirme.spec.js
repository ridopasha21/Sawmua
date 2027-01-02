import { expect, test } from './ortak.js';

const sayfalar = ['', 'akademi', 'alkol-tutun', 'avci', 'egitim', 'gtip', 'hesap', 'ingilizce', 'kargo', 'karsilastir-tarih', 'kart', 'kemt', 'kiymet', 'mense', 'mevzuat', 'muayene-kontrol', 'oyunlar', 'sorf', 'tanitim', 'tarife', 'tasit', 'vergi', 'yolcu'];
for (const s of sayfalar) test(`Hata bildirme bölümü: /${s} sayfasının altında durur, yazdırılmaz`, async ({ page }) => {
  await page.goto(s ? `/${s}/` : '/');
  const bolum = page.locator('main .hata-bildirme');
  await expect(bolum).toHaveCount(1);
  await expect(bolum).toBeVisible();
  await expect(bolum.getByRole('link', { name: 'rdeucalion@gmail.com' })).toHaveAttribute('href', /^mailto:rdeucalion@gmail\.com\?subject=SAWMUA%20hata%20bildirimi/);
  await page.emulateMedia({ media: 'print' });
  await expect(bolum).toBeHidden();
});

test('Hata bildirme bölümü: adres kopyalanır', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'Adresi kopyala' }).click();
  await expect(page.locator('.hata-durum')).toHaveText('Adres kopyalandı.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('rdeucalion@gmail.com');
});
