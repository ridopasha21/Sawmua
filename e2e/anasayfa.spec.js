import { test, expect } from './ortak.js';

test('Kullanım anlatımı kendiliğinden ilerler, durdurulur, adım ve iş seçilir', async ({ page }) => {
  await page.goto('/');
  const kutu = page.getByRole('region', { name: 'Nasıl kullanılır?' }), hesap = page.locator('#sahne-hesap');
  await kutu.scrollIntoViewIfNeeded();
  await expect(hesap).toHaveAttribute('data-adim', '2', { timeout: 8000 });
  await kutu.getByRole('button', { name: 'Durdur' }).click();
  await expect(kutu.getByRole('button', { name: 'Oynat' })).toBeVisible();
  await kutu.getByRole('button', { name: /Sonucu al/ }).click();
  await expect(hesap).toHaveAttribute('data-adim', '4');
  await expect(hesap.locator('.e-sonuc')).toHaveCSS('opacity', '1');
  await kutu.getByRole('tab', { name: 'Vergi hesapla' }).press('ArrowRight');
  await expect(kutu.getByRole('tab', { name: 'Kod araştır' })).toBeFocused();
  await expect(hesap).toBeHidden();
  await kutu.getByRole('tab', { name: 'KEMT hazırla' }).click();
  await kutu.getByRole('link', { name: 'KEMT varakasını aç' }).click();
  await expect(page).toHaveURL(/\/kemt\/$/);
});

test('Hareketi azalt açıkken anlatım oynamaz ve bütün adımlar görünür', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#nasil').scrollIntoViewIfNeeded();
  await page.waitForTimeout(3200);
  await expect(page.locator('#sahne-hesap')).toHaveAttribute('data-adim', '4');
  await expect(page.locator('#sahne-hesap .e-sonuc')).toHaveCSS('opacity', '1');
});

test('Dar telefonda geniş yazı tipiyle de örnek ekranlar taşmaz', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  // Yazı tipi cihazdan cihaza değişir; harf aralığı geniş bir yazı tipini taklit eder.
  await page.addStyleTag({ content: '*{letter-spacing:1px!important}' });
  for (const ad of ['hesap', 'kart', 'kemt']) {
    await page.locator(`#sekme-${ad}`).click();
    const tasan = await page.locator('.anlatim-sahne:visible .ekran').evaluate(ekran => {
      const sinir = ekran.getBoundingClientRect().right + .5;
      return [...ekran.querySelectorAll('*')].filter(el => el.getBoundingClientRect().right > sinir).map(el => el.className || el.tagName);
    });
    expect(tasan, ad).toEqual([]);
  }
  expect(await page.locator('#workspace').evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy();
});

test('Maskot adıma göre duruş değiştirir, ekran okuyucuya okunmaz', async ({ page }) => {
  await page.goto('/');
  const maskot = page.locator('.maskot'), kol = maskot.locator('.m-kol'), damga = maskot.locator('.m-damga');
  await expect(maskot).toHaveAttribute('aria-hidden', 'true');
  await page.locator('#sahne-hesap [data-git="3"]').click();
  await expect(kol).toHaveCSS('rotate', '-106deg');
  await expect(damga).toHaveCSS('opacity', '0');
  await page.locator('#sahne-hesap [data-git="4"]').click();
  await expect(damga).toHaveCSS('opacity', '1');
});
