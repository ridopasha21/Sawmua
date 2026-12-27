import { test, expect } from './ortak.js';

test('Gecikme faizi ve zammı: resmî örnek, eksik bilgi ve temizleme', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message)); page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.goto('/hesap/#gecikme');
  const form = page.locator('#gecikme-form'), sonuc = page.locator('#gecikme-sonuc');
  await expect(page.locator('#gecikme')).toHaveAttribute('open', '');
  await expect(form.locator('[name=odeme]')).toHaveValue('2026-12-22');
  await form.locator('[name=tutar]').fill('10.000,00');
  await form.locator('[name=baslangic]').fill('2007-01-31');
  await form.locator('[name=odeme]').fill('2007-10-05');
  await form.locator('[name=vade]').fill('2007-07-31');
  await expect(sonuc).toContainText('Kesinleşme gününü yaz'); await expect(sonuc).not.toContainText('Ödenecek toplam');
  await form.locator('[name=kesinlesme]').fill('2007-07-31');
  await expect(sonuc).toContainText('Gecikme faizi (181 gün)1.508,33 TL');
  await expect(sonuc).toContainText('Gecikme zammı (2 ay 5 gün)541,67 TL');
  await expect(sonuc.locator('.gecikme-toplam')).toContainText('12.050,00 TL');
  await form.locator('[name=kesinlesme]').fill('2007-08-10');
  await expect(sonuc).toContainText('hem faize hem zamma'); await expect(sonuc).not.toContainText('12.050');
  await form.locator('[name=kesinlesme]').fill(''); await form.locator('[name=vade]').fill(''); await form.getByLabel('Vergi kesinleşmeden ödeniyor').check();
  await form.locator('[name=baslangic]').fill('2026-11-20'); await form.locator('[name=odeme]').fill('2026-12-02');
  await expect(sonuc.locator('.gecikme-toplam')).toContainText('Ön hesap toplamı (kesin değil)10.138,00 TL');
  await page.locator('.gecikme-oran > summary').click();
  await expect(page.locator('#gecikme-oranlar li').first()).toContainText('%3,2 · 27.11.2026 gününden itibaren · 12028 sayılı Karar');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await form.getByRole('button', { name: 'Temizle' }).click();
  await expect(form.locator('[name=odeme]')).toHaveValue('2026-12-22'); await expect(sonuc).toContainText('Vergi tutarını ve tarihleri yaz');
  expect(hatalar).toEqual([]);
});
