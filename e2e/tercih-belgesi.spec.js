import { test, expect } from './ortak.js';

const alan = (page, n) => page.locator(`#kalem [name=${n}]`);
const gv = page => page.getByLabel('GV oranı (%)', { exact: true });
async function sigara(page) {
  await page.goto('/hesap/?gtip=240220900018&kiymet=1600&ad=Sigara&miktar=32&birim=paket');
  await alan(page, 'psf').fill('1600');
  await page.locator('#ek-alan summary').click();
}

test('Sigara: menşe tek başına indirim vermez, iki belge aynı kalemde saklanır', async ({ page }) => {
  await sigara(page);
  await alan(page, 'mense').selectOption('Almanya');
  await expect(page.locator('#notlar')).toContainText('Menşe seçimi tek başına indirim sağlamaz');
  await expect(gv(page)).toHaveValue('57,6');
  await expect(page.locator('#deger')).toHaveText('—');
  await alan(page, 'belgeTuru').selectOption('sahadet');
  await expect(gv(page)).toHaveValue('57,6');
  await expect(alan(page, 'belgeUygun')).toBeHidden();
  await alan(page, 'atrVar').selectOption('var');
  await expect(gv(page)).toHaveValue('57,6');
  await alan(page, 'belgeUygun').check();
  await expect(gv(page)).toHaveValue('0');
  await page.locator('#ekle').click();
  await expect(page.locator('#kalem-tablo tbody tr')).toContainText('A.TR · Menşe şahadetnamesi');
  await expect(alan(page, 'atrVar')).toHaveValue('');
  await page.reload();
  await page.getByRole('button', { name: '1. kalemi düzenle' }).click();
  await expect(alan(page, 'atrVar')).toHaveValue('var');
  await expect(alan(page, 'belgeTuru')).toHaveValue('sahadet');
  await expect(alan(page, 'belgeUygun')).toBeChecked();
  await alan(page, 'tarih').fill('2026-12-28');
  await expect(alan(page, 'belgeUygun')).not.toBeChecked();
  await expect(gv(page)).toHaveValue('57,6');
});

test('AB dışı menşe ve A.TR: menşe korunur, tercih kendiliğinden uygulanmaz (mobil)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/hesap/?gtip=640399930000&kiymet=1000&ad=Ayakkabı');
  await page.locator('#ek-alan summary').click();
  await alan(page, 'mense').selectOption('Çin');
  await alan(page, 'atrVar').selectOption('var');
  await expect(page.locator('#notlar')).toContainText('A.TR menşe ispatı değildir');
  await expect(page.locator('#notlar')).toContainText('3351 sayılı Karar m.2/2');
  await expect(alan(page, 'mense')).toHaveValue('Çin');
  await expect(gv(page)).toHaveValue('8');
  await expect(page.locator('#deger')).toHaveText('—');
  await alan(page, 'belgeUygun').check();
  await expect(gv(page)).toHaveValue('0');
  await expect(page.getByLabel('İGV oranı (%)', { exact: true })).toHaveValue('40');
  await expect(alan(page, 'mense')).toHaveValue('Çin');
  await expect(page.locator('#notlar')).toContainText('İGV varsa 3351 sayılı Karar m.2/2 uyarınca Diğer Ülkeler sütunu kullanıldı');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
