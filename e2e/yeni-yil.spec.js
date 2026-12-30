import { test, expect } from './ortak.js';

// Yeni yılın verisi işlenmeden önce: eski yılın oranı veya listesi yeni tarihte kesin sonuç gibi görünmez.
test('Araştırma: doğrulanmamış yılda ülke oranı ve yıllık liste sonucu gösterilmez', async ({ page }) => {
  await page.goto('/kart/?gtip=950300100011&tarih=2099-01-02&mense=Çin#tum-bilgiler');
  await expect(page.locator('#kapsam-uyari')).toContainText('02.01.2099 için yeni yılın kararları');
  await expect(page.locator('.mense-blok').first()).toContainText('oran gösterilmez');
  await expect(page.locator('.mense-blok').first()).not.toContainText('%');
  if (!await page.locator('#mense-kap').evaluate(x => x.open)) await page.locator('#mense-kap > summary').click();
  await expect(page.locator('#mense-tablo')).toContainText('oran gösterilmez');
  await expect(page.locator('#mense-tablo table')).toHaveCount(0);
  const denetim = page.locator('.onlem, li, div').filter({ hasText: /^Ürün güvenliği ve denetimi\s*Kontrol et/ }).first();
  await expect(denetim).toContainText('dönemine ait');

  // Doğrulanmış tarihte aynı kodun oranları gelir.
  await page.locator('#tarih').fill('2026-12-22');
  await expect(page.locator('#kapsam-uyari')).toBeHidden();
  await expect(page.locator('.mense-blok').first()).toContainText('GV %');
  await expect(page.locator('#mense-tablo table')).toHaveCount(1);
});
