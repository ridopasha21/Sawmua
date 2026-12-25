import { test, expect } from '@playwright/test';

test('Muayene: TEV anlatımı ve tek tabloda hesap, ekleme, eksik fon, yeniden hesap', async ({ page }) => {
  await page.goto('/muayene-kontrol/');
  await page.getByRole('link', { name: 'TEV rehberi ve hesabı' }).click();
  await expect(page.getByRole('heading', { name: 'Telafi Edici Vergi (TEV)' })).toBeVisible();
  await page.getByText('Muayenede neyi kontrol ederim?').click();
  await expect(page.getByRole('link', { name: '3350 sayılı Karar m.9/5' })).toBeVisible();
  await page.getByLabel('İhracat beyannamesi tescil tarihi').fill('2026-12-21');
  await page.getByLabel('Tescil tarihindeki TCMB USD satış kuru (TL)').fill('40,125');
  const satir = (n, ad) => page.getByLabel(n + '. satır: ' + ad, { exact: true });
  await satir(1, 'Kullanılan kıymet (USD)').fill('1000');
  await satir(1, 'Uygulanacak GV (%)').fill('5');
  await satir(1, 'TKF (TL; yoksa 0)').fill('0');
  const hesap = page.getByRole('button', { name: 'TEV’i hesapla' });
  await hesap.click();
  await expect(page.locator('#tev-toplam')).toHaveText('2.006,25');
  await page.getByRole('button', { name: 'Girdi ekle' }).click();
  await satir(2, 'Kullanılan kıymet (USD)').fill('100');
  await satir(2, 'Uygulanacak GV (%)').fill('0');
  await hesap.click();
  await expect(page.locator('#tev-durum')).toContainText('2. satır');
  await expect(page.locator('#tev-toplam')).toHaveText('—');
  await satir(2, 'TKF (TL; yoksa 0)').fill('12,50');
  await hesap.click();
  await expect(page.locator('#tev-toplam')).toHaveText('2.018,75');
  await page.getByRole('button', { name: '2. satırı sil' }).click();
  await expect(page.locator('#tev-toplam')).toHaveText('—');
  await hesap.click();
  await expect(page.locator('#tev-toplam')).toHaveText('2.006,25');
  await page.getByRole('button', { name: 'Temizle', exact: true }).click();
  await expect(satir(1, 'Kullanılan kıymet (USD)')).toHaveValue('');
});

test('Muayene: TEV tablosu dar ekranda sayfayı taşırmaz', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/muayene-kontrol/#tev');
  const info = await page.locator('.tev-kaydir').evaluate(n => ({
    tabloKaydirilir: n.scrollWidth > n.clientWidth,
    sayfaSigiyor: document.documentElement.scrollWidth <= innerWidth
  }));
  expect(info).toEqual({ tabloKaydirilir: true, sayfaSigiyor: true });
});

test('Muayene: kontrol listesi oluşturulurken TEV bağlantısı korunur', async ({ page }) => {
  await page.goto('/muayene-kontrol/?gtip=851632000019&tarih=2026-12-21#tev');
  await expect(page.locator('#kontrol-sonuc')).toBeVisible();
  await expect(page).toHaveURL(/usul=ticari#tev$/);
});
