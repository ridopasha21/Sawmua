import { test, expect } from '@playwright/test';

test('KEMT: menşe seçimi yok, GV ve İGV Diğer Ülkeler oranından dolar', async ({ page }) => {
  await page.goto('/kemt/');
  await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
  const form = page.locator('#row-calc'), field = n => form.locator(`[name="${n}"]`);
  await field('taxDate').fill('2026-12-17');
  await field('gtip').fill('8516.32.00.00.11');
  await expect(field('gv-rate')).toHaveValue('2.7');
  await expect(field('igv-rate')).toHaveValue('30');
  await expect(form.getByLabel(/Menşe/)).toHaveCount(0);
});

test('GTİP kartı: menşe ve Ek Mali Yükümlülük', async ({ page }) => {
  await page.goto('/kart/?gtip=030111000000&mense=Almanya');
  const v = page.locator('#vergiler');
  await expect(v).toContainText('Menşe Almanya: GV %30');
  await expect(v.locator('dt', { hasText: 'EMY' })).toBeVisible();
  await expect(v).toContainText('%25');
});
