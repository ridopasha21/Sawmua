import { test, expect } from './ortak.js';

const CEKIM = process.env.CEKIM;
const alan = (page, n) => page.locator(`#kalem [name=${n}]`);
const oran = (page, ad) => page.getByLabel(ad + ' oranı (%)', { exact: true });

for (const [ad, w, h, tema] of [['bilgisayar', 1440, 900, 'light'], ['telefon', 390, 844, 'light'], ['telefon-koyu', 390, 844, 'dark']]) test('Sigara, Almanya: A.TR teyit edilince GV %0, yoksa Diğer Ülkeler (' + ad + ')', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message));
  await page.setViewportSize({ width: w, height: h }); await page.emulateMedia({ colorScheme: tema });
  await page.goto('/hesap/?gtip=240220900018&kiymet=1600&ad=Sigara&miktar=32&birim=paket');
  await alan(page, 'psf').fill('1600');
  await page.locator('#ek-alan summary').click();
  await expect(alan(page, 'atr')).toBeDisabled(); await expect(alan(page, 'belge')).toBeDisabled();
  await alan(page, 'mense').selectOption('Almanya');
  await expect(alan(page, 'atr')).toBeEnabled();
  await expect(oran(page, 'GV')).toHaveValue('57,6');
  await expect(page.locator('#belge-not')).toContainText('belge seçilmedi');
  await expect(page.locator('#deger')).not.toHaveText('—');
  await alan(page, 'belge').selectOption('sahadet');
  await expect(page.locator('#belge-onay')).toBeHidden(); await expect(oran(page, 'GV')).toHaveValue('57,6');
  await alan(page, 'belge').selectOption('');
  await alan(page, 'atr').selectOption('var');
  await expect(oran(page, 'GV')).toHaveValue('57,6'); await expect(page.locator('#belge-not')).toContainText('teyit edilene kadar');
  await alan(page, 'belgeOnay').check();
  await expect(oran(page, 'GV')).toHaveValue('0'); await expect(page.locator('#belge-not')).toContainText('AB oranı uygulandı');
  await expect(page.locator('#ek-ozet')).toContainText('Almanya · A.TR');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (CEKIM) { await alan(page, 'mense').scrollIntoViewIfNeeded(); await page.screenshot({ path: `${CEKIM}/${ad}.png` }); }
  // Kalem belgesini korur; yeni kalemde ve başka ülkede eski belge kalmaz.
  await page.locator(w > 920 ? '#ekle' : '.alt-cubuk .tus-ana').click();
  await expect(page.locator('#kalem-tablo tbody tr')).toContainText('Almanya · A.TR');
  await expect(alan(page, 'atr')).toHaveValue('');
  await page.reload();
  await page.getByRole('button', { name: '1. kalemi düzenle' }).click();
  await expect(alan(page, 'atr')).toHaveValue('var'); await expect(alan(page, 'belgeOnay')).toBeChecked();
  await alan(page, 'mense').selectOption('Fransa');
  await expect(alan(page, 'atr')).toHaveValue(''); await expect(oran(page, 'GV')).toHaveValue('57,6');
  await alan(page, 'atr').selectOption('var'); await alan(page, 'belgeOnay').check();
  await alan(page, 'gtip').fill('6403.99.93.00.00');
  await expect(alan(page, 'atr')).toHaveValue(''); await expect(page.locator('#belge-onay')).toBeHidden();
  expect(hatalar).toEqual([]);
});

test('Çin menşeli ayakkabı A.TR ile: GV AB oranından, İGV Diğer Ülkeler oranından', async ({ page }) => {
  await page.goto('/hesap/?gtip=640399930000&kiymet=1000&ad=Ayakkabı');
  await page.locator('#ek-alan summary').click();
  await alan(page, 'mense').selectOption('Çin');
  await expect(oran(page, 'GV')).toHaveValue('8');
  await alan(page, 'atr').selectOption('var'); await alan(page, 'belgeOnay').check();
  await expect(oran(page, 'GV')).toHaveValue('0'); await expect(oran(page, 'İGV')).toHaveValue('40');
  await expect(page.locator('#belge-not')).toContainText('3351 m.2/2');
});

test('Vergiye esas tarih değişince belge kalır, teyit düşer', async ({ page }) => {
  await page.goto('/hesap/?gtip=640399930000&kiymet=1000&ad=Ayakkabı&date=2026-12-01');
  await page.locator('#ek-alan summary').click();
  await alan(page, 'mense').selectOption('Almanya');
  await alan(page, 'atr').selectOption('var'); await alan(page, 'belgeOnay').check();
  await expect(oran(page, 'GV')).toHaveValue('0');
  await alan(page, 'tarih').fill('2026-12-20');
  await expect(alan(page, 'atr')).toHaveValue('var'); await expect(alan(page, 'belgeOnay')).not.toBeChecked();
  await expect(oran(page, 'GV')).toHaveValue('8');
  await alan(page, 'belgeOnay').check(); await expect(oran(page, 'GV')).toHaveValue('0');
});
