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
