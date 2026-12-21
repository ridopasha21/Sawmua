import { test, expect } from '@playwright/test';

test('Araştırma araçları GTİP ve seçili vergi tarihini devralır', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000011&tarih=2026-09-25&mense=Çin');
  const araclar = page.getByRole('navigation', { name: 'Seçili GTİP için muayene araçları' });
  const karsilastir = araclar.getByRole('link', { name: /Bu GTİP’te ne değişti/ });
  const kontrol = araclar.getByRole('link', { name: /Muayene kontrol listesi/ });
  await expect(karsilastir).toHaveAttribute('href', '../karsilastir-tarih/?gtip=851632000011&tarih=2026-09-25&mense=%C3%87in');
  await expect(kontrol).toHaveAttribute('href', '../muayene-kontrol/?gtip=851632000011&tarih=2026-09-25');
  await page.locator('#tarih').fill('2026-10-01');
  await expect(karsilastir).toHaveAttribute('href', '../karsilastir-tarih/?gtip=851632000011&tarih=2026-10-01&mense=%C3%87in');
  await expect(kontrol).toHaveAttribute('href', '../muayene-kontrol/?gtip=851632000011&tarih=2026-10-01');
  await page.locator('#mense').selectOption('');
  await expect(karsilastir).toHaveAttribute('href', '../karsilastir-tarih/?gtip=851632000011&tarih=2026-10-01');

  await kontrol.click();
  await expect(page).toHaveURL(/\/muayene-kontrol\/\?gtip=851632000011&tarih=2026-10-01/);
  await expect(page.getByRole('heading', { name: 'Muayene kontrol listesi', exact: true })).toBeVisible();
  await page.goBack();
  await karsilastir.click();
  await expect(page).toHaveURL(/\/karsilastir-tarih\/\?gtip=851632000011&tarih=2026-10-01/);
  await expect(page.getByRole('heading', { name: /Bu GTİP.te ne değişti/ })).toBeVisible();
});

test('Araştırma araçları dar ekranda taşmaz, eşleşmeyen kod için görünmez', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 840 });
  await page.goto('/kart/?gtip=851632000011');
  const araclar = page.getByRole('navigation', { name: 'Seçili GTİP için muayene araçları' });
  await expect(araclar).toBeVisible();
  const kutular = await araclar.getByRole('link').evaluateAll(links => links.map(l => {
    const { left, right, top } = l.getBoundingClientRect();
    return { left, right, top };
  }));
  expect(kutular.every(x => x.left >= 0 && x.right <= 320)).toBe(true);
  expect(kutular[1].top).toBeGreaterThan(kutular[0].top);
  await page.goto('/kart/?gtip=999999999999');
  await expect(page.getByText(/2026 cetvelinde yok/)).toBeVisible();
  await expect(araclar).toBeHidden();
});
