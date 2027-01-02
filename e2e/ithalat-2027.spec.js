import { test, expect } from './ortak.js';

test('GTİP kartında İthalat 2027/7 koşullu IMEI rehberi', async ({ page }) => {
  const row = page.locator('#belgeler .onlem-satir').filter({hasText:'İthalatı izne tabi eşya'});
  await page.goto('/kart/?gtip=851713000019&tarih=2027-01-01#tum-bilgiler');
  for (const t of ['Tek Pencere','beyan muafiyeti değildir','IMEI Numarası Kontrol Yazısı']) await expect(row).toContainText(t);
  await expect(row.locator('a[href*="M3-15"]')).toHaveAttribute('href', /20261231M3-15.pdf$/);
  await page.goto('/kart/?gtip=851713000019&tarih=2026-12-31#tum-bilgiler');
  await expect(row).toContainText('2026/7');
  await expect(row).not.toContainText('2027/7');
});

test('GTİP kartında 2027 sivil hava aracı uygunluk yazısı; 2026 tarihinde o kod listede değil', async ({ page }) => {
  const row = page.locator('#belgeler .onlem-satir').filter({hasText:'İthalatı izne tabi eşya'});
  await page.goto('/kart/?gtip=880621900000&tarih=2027-01-02#tum-bilgiler');
  for (const t of ['2027/8','Sivil Havacılık Genel Müdürlüğü','Uygunluk Yazısı']) await expect(row).toContainText(t);
  await expect(row.locator('a[href*="M3-16"]')).toHaveCount(1);
  await page.goto('/kart/?gtip=880621900000&tarih=2026-12-31#tum-bilgiler');
  await expect(row).toContainText('hiçbirinde yok');
});
