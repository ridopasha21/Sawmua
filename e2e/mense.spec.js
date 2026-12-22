import { test, expect } from './ortak.js';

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

test('GTİP kartı: tablo aralığı dışındaki tarihte 2026 ülke oranı gösterilmez', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000011&mense=Almanya&tarih=2027-01-02');
  const v = page.locator('#vergiler');
  await expect(v).toContainText('Menşe Almanya: Ülke tablosu 27.08.2026 – 31.12.2026 için doğrulandı');
  await expect(v).not.toContainText('Menşe Almanya: GV %');
  await expect(v).not.toContainText('İGV uygulanmaz');
  if (!await page.locator('#mense-kap').evaluate(x => x.open)) await page.locator('#mense-kap summary').first().click();
  await expect(page.locator('#mense-tablo')).toContainText('oran gösterilmez');
  await page.locator('#tarih').fill('2026-12-22');
  await page.locator('#tarih').dispatchEvent('change');
  await expect(v).toContainText('Menşe Almanya: GV %');
  await expect(page.locator('#mense-tablo table')).toBeVisible();
});
