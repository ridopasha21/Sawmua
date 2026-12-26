import { test, expect } from './ortak.js';

test('Vergi Masası: kur tarihle gelir, elle yazılan ezilmez', async ({ page }) => {
  await page.goto('/hesap/');
  const kur = page.locator('[name=kur]'), not = page.locator('#kur-not');
  await page.fill('[name=kiymet]', '100'); await page.selectOption('[name=doviz]', 'EUR');
  await expect(kur).toHaveValue('45,2000'); await expect(not).toContainText('21.12.2026 bülteni');
  await expect(page.locator('#kiymet-not')).toContainText('4.520,00 TL');
  await page.selectOption('[name=doviz]', 'USD'); await expect(kur).toHaveValue('40,2000');
  await kur.fill('41'); await expect(not).toContainText('TCMB döviz satış kuru: 40,2000');
  await page.locator('#kur-not button').click(); await expect(kur).toHaveValue('40,2000');
  await page.locator('[name=tarih]').evaluate(e => { e.closest('details')?.setAttribute('open', ''); });
  await page.fill('[name=tarih]', '2026-12-21'); await expect(kur).toHaveValue('40,1000');
  await kur.fill('42'); await page.fill('[name=tarih]', '2026-12-22'); await expect(not).toContainText('40,2000'); await expect(kur).toHaveValue('42');
  await page.selectOption('[name=doviz]', 'TL'); await expect(not).toBeHidden();
});
test('Kur alınamazsa alan boş kalır ve elle yazılır', async ({ page }) => {
  await page.route('https://raw.githubusercontent.com/**', r => r.abort());
  await page.goto('/hesap/'); await page.selectOption('[name=doviz]', 'EUR');
  await expect(page.locator('#kur-not')).toHaveText('Kur alınamadı. Kuru elle yaz.'); await expect(page.locator('[name=kur]')).toHaveValue('');
});
test('Kıymet, TEV ve Yolcu sayfalarında kur dolar', async ({ page }) => {
  await page.goto('/kiymet/#hesapla');
  await page.selectOption('#kiymet-form [name=doviz]', 'GBP'); await expect(page.locator('#kiymet-form [name=kur]')).toHaveValue('55,2000');
  await page.fill('#kiymet-form [name=tescil]', '2026-12-20'); await expect(page.locator('#kiymet-form [name=kur]')).toHaveValue('55,1000');
  await page.goto('/muayene-kontrol/'); await page.locator('#tev-kur').evaluate(e => { for (let d = e.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; });
  await expect(page.locator('#tev-kur')).toHaveValue('');
  await page.fill('#tev-tarih', '2026-12-21'); await expect(page.locator('#tev-kur')).toHaveValue('40,1000');
  await page.fill('#tev-tarih', '2024-05-06'); await expect(page.locator('#tev-kur')).toHaveValue(''); await expect(page.locator('#tev-kur-not')).toContainText('kaydı yok');
  await page.goto('/yolcu/#vergi'); await expect(page.locator('#tm-kur')).toHaveValue('45,2000');
  await expect(page.locator('#yolcu-alanlar [name=kur]')).toHaveValue('45,2000');
});
