import { test, expect } from './ortak.js';

test('KEMT, 8. fasıl DÜ için ton başına EMY gereken günlerde boş tutar satırı açar', async ({ page }) => {
  await page.goto('/kemt/');
  await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
  const alan = n => page.locator('#row-calc [name="' + n + '"]');
  await alan('taxDate').fill('2027-01-31');
  await alan('gtip').fill('0802.11.10.00.00');
  await expect(alan('emy-amount')).toHaveValue('');
  await expect(page.locator('#calc-tariff-note')).toContainText('580 USD/ton');
  await alan('gtip').fill('0801.31.00.00.00');
  await expect(alan('emy-amount')).toHaveCount(0);
  await alan('taxDate').fill('2027-02-01');
  await expect(alan('emy-amount')).toHaveValue('');
  await expect(page.locator('#calc-tariff-note')).toContainText('200 USD/ton');
});

test('Vergi Masası ve Araştırma, Kore menşeli bademde Ocak ve Şubat oranlarını ayırır', async ({ page }) => {
  const alan = n => page.locator('#kalem [name="' + n + '"]');
  const gv = page.getByLabel('GV oranı (%)', { exact: true });
  await page.goto('/hesap/?gtip=080211100000&kiymet=100000&ad=Badem&date=2027-01-31');
  await page.locator('#ek-alan summary').click();
  await alan('mense').selectOption('Güney Kore');
  await alan('belge').selectOption('kore:beyan');
  await alan('belgeOnay').check();
  await expect(gv).toHaveValue('15');
  await alan('tarih').fill('2027-02-01');
  await expect(alan('belgeOnay')).not.toBeChecked();
  await expect(gv).toHaveValue('');
  await alan('belgeOnay').check();
  await expect(gv).toHaveValue('43,2');
  for (const [tarih, oran] of [['2027-01-31', '15'], ['2027-02-01', '43,2']]) {
    await page.goto('/kart/?gtip=080211100000&mense=Güney%20Kore&tarih=' + tarih + '#tum-bilgiler');
    await expect(page.locator('#vergiler')).toContainText('Menşe Güney Kore: GV %' + oran);
    await expect(page.locator('#vergi-haddi')).toContainText('ödenecek vergi tutarına eklenmez');
  }
});

test('KEMT, dipnotla EMY gelen çayda ve otomobilde boş tutar satırı açar, dipnotsuz kodda açmaz', async ({ page }) => {
  await page.goto('/kemt/');
  await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
  const alan = n => page.locator('#row-calc [name="' + n + '"]');
  await alan('taxDate').fill('2026-12-22');
  for (const [kod, metin] of [['0902.40.00.00.00', '3.620 $/ton'], ['8703.23.19.11.00', '6.000 ABD Doları/adedin']]) {
    await alan('gtip').fill(kod);
    await expect(alan('emy-amount')).toHaveValue('');
    await expect(page.locator('#calc-tariff-note')).toContainText(metin);
  }
  await alan('gtip').fill('0101.21.00.00.00');
  await expect(alan('emy-amount')).toHaveCount(0);
});

test('7480 kapsamındaki takıda KEMT EMY satırını açar, Vergi Masası KDV tutarı göstermez', async ({ page }) => {
  await page.goto('/kemt/');
  await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
  const alan = n => page.locator('#row-calc [name="' + n + '"]');
  await alan('taxDate').fill('2025-06-01');
  await alan('gtip').fill('7113.19.00.00.11');
  await expect(alan('emy-amount')).toHaveValue('');
  await alan('taxDate').fill('2026-02-01');
  await expect(alan('emy-amount')).toHaveCount(0);
  await page.goto('/hesap/?gtip=711319000011&kiymet=100000&ad=Takı&date=2025-06-01');
  await expect(page.getByText('EMY de KDV matrahına girer, önce onu yaz.').first()).toBeVisible();
});
