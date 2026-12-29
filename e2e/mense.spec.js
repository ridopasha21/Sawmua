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
  await page.goto('/kart/?gtip=030111000000&mense=Almanya#tum-bilgiler');
  const v = page.locator('#vergiler');
  await expect(v).toContainText('Menşe Almanya: GV %30');
  await expect(v.locator('dt', { hasText: 'EMY' })).toBeVisible();
  await expect(v).toContainText('%25');
});

test('GTİP kartı: tablo aralığı dışındaki tarihte 2026 ülke oranı gösterilmez', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000011&mense=Almanya&tarih=2027-01-02#tum-bilgiler');
  const v = page.locator('#vergiler');
  await expect(v).toContainText('Menşe Almanya: Ülke tablosu 01.01.2026 – 31.12.2026 için doğrulandı');
  await expect(v).not.toContainText('Menşe Almanya: GV %');
  await expect(v).not.toContainText('İGV uygulanmaz');
  if (!await page.locator('#mense-kap').evaluate(x => x.open)) await page.locator('#mense-kap summary').first().click();
  await expect(page.locator('#mense-tablo')).toContainText('oran gösterilmez');
  await page.locator('#tarih').fill('2026-12-22');
  await page.locator('#tarih').dispatchEvent('change');
  await expect(v).toContainText('Menşe Almanya: GV %');
  await expect(page.locator('#mense-tablo table')).toBeVisible();
});

test('GTİP kartı: yılın ilk aylarında o günkü oran ve karar görünür', async ({ page }) => {
  await page.goto('/kart/?gtip=080550100000&mense=Almanya&tarih=2026-05-04#tum-bilgiler');
  const v = page.locator('#vergiler');
  await expect(v).toContainText('Menşe Almanya: GV %10');
  await expect(v).toContainText('11032 sayılı Karar, RG 12.03.2026/33194');
  await expect(page.locator('#kapsam-uyari')).toBeHidden();
  await page.locator('#tarih').fill('2026-12-22');
  await page.locator('#tarih').dispatchEvent('change');
  await expect(v).toContainText('Menşe Almanya: GV %54');
  // Geçiş maddesinin yoruma açık günü: oran yazılmaz, “uygulanmaz” da denmez.
  await page.goto('/kart/?gtip=401140000000&mense=ABD&tarih=2026-07-11#tum-bilgiler');
  await expect(v).toContainText('bu tarih için İGV otomatik verilmiyor');
  await expect(v).not.toContainText('İGV uygulanmaz');
});

test('GTİP kartı: DTÖ üyeliği doğrulanmamış ülkeye Diğer Ülkeler oranı yazılmaz', async ({ page }) => {
  await page.goto('/kart/?gtip=550320000011&mense=Irak&tarih=2026-12-22#tum-bilgiler');
  const v = page.locator('#vergiler');
  await expect(v).toContainText('Irak DTÖ üyesi değilse tablo dipnotu uygulanır');
  await expect(v).toContainText('%20 uygulanır');
  await expect(v).not.toContainText('Menşe Irak: GV %');
  await page.goto('/kart/?gtip=550320000011&mense=ABD&tarih=2026-12-22#tum-bilgiler');
  await expect(v).toContainText('Menşe ABD: GV %4');
});
