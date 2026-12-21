import { test, expect } from '@playwright/test';

test('Muayene kontrol listesi bağlantıdaki GTİP ve tarihi alır; ticari ile yolcu sonuçları ayrı', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/muayene-kontrol/?gtip=880623000000&tarih=2026-12-21');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Muayene kontrol listesi');
  await expect(page.locator('#kontrol-baslik')).toContainText('21.12.2026');
  await expect(page.locator('[data-kontrol=izin]')).toContainText('Koşullu eşleşme');
  await expect(page.locator('[data-kontrol=izin] a').first()).toHaveAttribute('href', /mevzuat.gov.tr/);
  await page.getByLabel('İşlem usulü').selectOption('yolcu');
  await expect(page.locator('#kontrol-sonuc')).toBeHidden();
  await page.getByRole('button', { name: 'Listeyi oluştur' }).click();
  await expect(page.locator('[data-kontrol=yolcu-muafiyet]')).toContainText('Doğrulanmadı');
  await expect(page.locator('[data-kontrol=yolcu-ticari]')).toContainText('Uygulanmaz');
  await expect(page.locator('#yolcu-baglantisi')).toHaveAttribute('href', '../yolcu/');
  await expect(page.locator('[data-kontrol=izin]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Muayene kontrol listesi: 2027 kaydı taşınmaz, kaynak hatası muafiyet sayılmaz ve mobilde taşma olmaz', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/data/gumruk/ithalat-izin.json', r => r.abort());
  await page.goto('/muayene-kontrol/?gtip=880623000000&tarih=2026-12-21');
  await expect(page.locator('[data-kontrol=izin]')).toContainText('Kaynak listesi yüklenemedi');
  await expect(page.locator('[data-kontrol=izin]')).toContainText('Doğrulanmadı');
  await page.getByLabel('İşlem tarihi').fill('2027-01-01');
  await page.getByRole('button', { name: 'Listeyi oluştur' }).click();
  await expect(page.locator('[data-kontrol=gtip]')).toContainText('Seçilen yıl için');
  await expect(page.locator('[data-kontrol=kdv]')).toContainText('Doğrulanmadı');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
