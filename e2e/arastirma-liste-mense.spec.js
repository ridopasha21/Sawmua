import { test, expect } from '@playwright/test';

test('masaüstünde ülke sütunu DÜ’den ayrıdır; tarih ve kart seçimi korunur', async ({ page }) => {
  await page.goto('/kart/?gtip=851632&tarih=2026-12-22');
  const satir = page.locator('button[data-gtip="851632000019"]');
  await expect(satir).toBeVisible();
  const gv = satir.locator('.kod-liste-vergi').first();
  await expect(gv).toContainText('%2,7');
  await page.locator('#liste-mense').selectOption('Almanya');
  await expect(gv).toContainText('%0');
  await expect(gv).toContainText('DÜ: %2,7');
  await expect(page.locator('#liste-mense-not')).toContainText('belge');
  const tarih = page.locator('#tarih');
  await tarih.fill('2027-01-01');
  await tarih.dispatchEvent('change');
  await expect(gv).toContainText('%0');
  await expect(gv).toContainText('DÜ: %2,7');
  await tarih.fill('2028-01-01');
  await tarih.dispatchEvent('change');
  await expect(gv).toContainText('Doğrulanmadı');
  await tarih.fill('2026-12-22');
  await tarih.dispatchEvent('change');
  await expect(gv).toContainText('%0');
  await satir.click();
  await expect(page.locator('#mense')).toHaveValue('Almanya');
  await expect(page.locator('#agac-arama')).toBeVisible();
});

test('mobilde 3904 ABD damping kaydı menşeye göre değişir ve kaynağı görünür', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kart/?gtip=3904&tarih=2026-12-22');
  await page.locator('#liste-mense').selectOption('ABD');
  const detay = page.locator('summary[aria-label="İzinler ve önlemler · 3904.10.00.00.19"]');
  const onlemler = page.locator('.kod-liste-onlem').filter({ has: detay });
  await detay.click();
  await expect(onlemler).toContainText('%7,93');
  await expect(onlemler).toContainText('KKDF');
  await expect(onlemler).toContainText('Gözetim');
  await expect(onlemler.getByRole('link', { name: 'GV ülke sütunu dayanağı', exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.locator('#liste-mense').selectOption('İtalya');
  await expect(detay).toBeVisible();
  await detay.click();
  await expect(onlemler).toContainText('İtalya menşei için önlem yok');
  await expect(onlemler.locator('.onlem-satir').filter({ hasText: 'Damping ve telafi edici vergi' })).not.toContainText('ABD: %7,93');
});

test('özel ÖTV tek oran gibi gösterilmez', async ({ page }) => {
  await page.goto('/kart/?gtip=220830&tarih=2026-12-22');
  await expect(page.locator('.kod-liste-vergi.v-ozel').first()).toContainText('Özel hesap');
});

test('tarım payının ülke ve Diğer Ülkeler sütunları alternatif karşılaştırmadır', async ({ page }) => {
  await page.goto('/kart/?gtip=190531&tarih=2026-12-22');
  const secim = page.locator('#liste-mense');
  const detay = page.locator('summary[aria-label="İzinler ve önlemler · 1905.31.91.00.00"]');
  const onlemler = page.locator('.kod-liste-onlem').filter({ has: detay });
  const du = onlemler.locator('.onlem-satir').filter({ has: page.locator('.onlem-bas strong').filter({ hasText: /^Ek Mali Yükümlülük(?: · Diğer Ülkeler karşılaştırması)?$/ }) });
  for (const [ulke, pay] of [['Almanya','bileşime göre (T2)'], ['Arnavutluk','yok'], ['Bosna-Hersek','Doğrulanmadı'], ['Şili','bileşime göre (T2)']]) {
    await secim.selectOption(ulke);
    await expect(detay).toBeVisible();
    await detay.click();
    await expect(onlemler).toContainText('Tarım payı (' + ulke + ' ülke sütunu): ' + pay);
    await expect(onlemler).toContainText('Diğer Ülkeler sütunuyla birlikte toplanmaz.');
    await expect(du).toContainText('Diğer Ülkeler karşılaştırması');
    await expect(du).toContainText('seçili ülkenin vergisine otomatik olarak eklenmez');
    await expect(du).toContainText('bileşime göre (T1)');
    await expect(du.locator('.onlem-durum')).toHaveText('Bilgi');
  }
  await secim.selectOption('');
  await expect(detay).toBeVisible();
  await detay.click();
  await expect(du).toContainText('bileşime göre (T1)');
  await expect(du.locator('.onlem-durum')).toHaveText('Var');
  await expect(du).not.toContainText('Diğer Ülkeler karşılaştırması');
});
