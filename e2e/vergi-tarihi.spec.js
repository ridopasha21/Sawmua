import { test, expect, BUGUN } from './ortak.js';

const bugun = () => BUGUN;

test('KEMT: vergiye esas tarih olay tarihiyle, olay tarihi yoksa bugünle dolar; elle yazılan korunur', async ({ page }) => {
  await page.goto('/kemt/');
  const dialog = page.locator('#row-dialog');
  const tarih = dialog.locator('input[name="taxDate"]');
  const not = page.locator('#tax-date-note');
  await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
  await expect(tarih).toHaveValue(bugun());
  await expect(not).toHaveText('Olay tarihi girilmediği için bugünün tarihi yazıldı; farklıysa değiştir.');
  await tarih.fill('2026-11-02');
  await expect(not).toHaveText('');
  await page.keyboard.press('Escape');
  await page.locator('#event-date').fill('2026-12-10');
  await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
  await expect(tarih).toHaveValue('2026-12-10');
  await expect(not).toHaveText('Olay tarihinden dolduruldu; farklıysa değiştir.');
});

test('GTİP araştırması: vergiye esas tarih bugünle dolar, oranlar tarih girmeden gelir', async ({ page }) => {
  await page.goto('/gtip/');
  await expect(page.locator('#tariff-date')).toHaveValue(bugun());
  await page.fill('#tariff-search', '3303.00.10.00.00');
  await expect(page.locator('#tariff-tax-results')).toContainText('GV');
  await expect(page.locator('#tariff-tax-results')).not.toContainText('Doğrulanmış kayıt bulunamadı');
});

test('2027 GV, İGV ve kısmi ÖTV/KDV gösterilir, doğrulama sınırı belirtilir', async ({ page }) => {
  await page.goto('/gtip/');
  await page.fill('#tariff-date', '2027-01-02');
  await page.fill('#tariff-search', '8516.32.00.00.19');
  await expect(page.locator('#tariff-tax-results .kapsam-uyari')).toContainText('31.12.2026 tarihine kadar doğrulandı');
  await expect(page.locator('#tariff-tax-results')).toContainText('GV · %');
  await page.goto('/kart/?gtip=851632000019&tarih=2027-01-02');
  await expect(page.locator('#kapsam-uyari')).toBeVisible();
  await expect(page.locator('#kapsam-uyari')).toContainText('31 Ocak 2027 dahil');
  await expect(page.locator('#vergiler')).toContainText(/6[,.]7/);
  await expect(page.locator('#vergiler')).toContainText('%20');
  await page.goto('/kart/?gtip=851632000019');
  await expect(page.locator('#kapsam-uyari')).toBeHidden();
});

test('KEMT aynı kalemde 31 Ocak dahil eski oranı, 1 Şubat itibarıyla yeni oranı getirir', async ({ page }) => {
  await page.goto('/kemt/');
  await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
  const alan = ad => page.locator('#row-calc [name="' + ad + '"]');
  for (const [kod, ad, once, sonra, kdv] of [
    ['2308.00.11.00.00', 'gv-rate', '4', '54.9', ''],
    ['2515.11.00.00.00', 'igv-rate', '25', '30', '20'],
    ['2526.20.00.00.00', 'igv-rate', '0', '5', '20'],
  ]) {
    await alan('gtip').fill(kod);
    for (const tarih of ['2026-12-31', '2027-01-01', '2027-01-31', '2027-02-01', '2027-01-31']) {
      await alan('taxDate').fill(tarih);
      await expect(alan(ad)).toHaveValue(tarih === '2027-02-01' ? sonra : once);
      if (tarih.startsWith('2027')) await expect(alan('kdv-rate')).toHaveValue(kdv);
    }
  }
});

test('Telefonda Ukrayna menşeli eşyanın kartı yıl değiştirince doğru sütuna döner', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kart/?gtip=640399930000&mense=Ukrayna&tarih=2026-12-31#tum-bilgiler');
  const v = page.locator('#vergiler');
  await expect(v).toContainText('Menşe Ukrayna: GV %8');
  await page.locator('#tarih').fill('2027-01-01');
  await expect(v).toContainText('Menşe Ukrayna: GV %0');
  await page.locator('#tarih').fill('2026-12-31');
  await expect(v).toContainText('Menşe Ukrayna: GV %8');
});
