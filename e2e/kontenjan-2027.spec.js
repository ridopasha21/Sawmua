import { test, expect } from './ortak.js';

test('12205: aynı tarihli iki karar ayrı miktar, eski ve yeni tarih sınırı', async ({page}) => {
  await page.goto('/kart/?gtip=291521000011&tarih=2027-01-01#onlem-bolum');
  await expect(page.locator('#tanim')).toContainText('Glasiyel asetikasit');
  const host=page.locator('#onlemler');
  await expect(host).toContainText('250.000 Ton');
  await expect(host).toContainText('70.000 Ton');
  await expect(host).toContainText('Miktarlar toplanmaz');
  await expect(host.locator('a[href*="20261231M3-3.pdf"]')).toBeVisible();
  await page.locator('#tarih').fill('2027-02-16');
  await expect(host).toContainText('250.000 Ton');
  await expect(host).not.toContainText('70.000 Ton');
});

test('12208 Ukrayna menşesi seçimi ve yürürlük tarihi',async ({page})=>{
  await page.goto('/kart/?gtip=720890201011&tarih=2027-01-01#onlem-bolum');
  const host=page.locator('#onlemler');
  await expect(host).toContainText('Ukrayna menşeini seç');
  await page.locator('#mense').selectOption('Ukrayna');
  await expect(host).toContainText('120.000 ton');
  await expect(host).toContainText('12208 sayılı Karar');
  await expect(host.locator('a[href*="20261231M3-6.pdf"]')).toBeVisible();
  await page.locator('#mense').selectOption('Çin');
  await expect(host).not.toContainText('120.000 ton');
  await page.locator('#mense').selectOption('Ukrayna');
  await page.locator('#tarih').fill('2026-12-31');
  await expect(host).not.toContainText('12208 sayılı Karar');
});

test('12206 2027/2 beyannameye bağlı tahsis ve azami miktar',async({page})=>{
 await page.goto('/kart/?gtip=380610000000&tarih=2027-01-01#onlem-bolum');
 const host=page.locator('#onlemler');
 await expect(host).toContainText('4.000.000 Kg');
 await expect(host).toContainText('BSGTY');
 await expect(host).toContainText('ayrı ithal lisansı aranmaz');
 await expect(host.locator('a[href*="20261231M3-29.pdf"]')).toBeVisible();
});

test('11499 ayçiçeği: 11 Ocak 2027’de başlar, bölünen ham yağ kodunda görünür', async ({page})=>{
 await page.goto('/kart/?gtip=151211910011&tarih=2027-01-11#onlem-bolum');
 const host=page.locator('#onlemler');
 await expect(host).toContainText('500.000 ton');
 await expect(host).toContainText('11499 sayılı');
 await expect(host.locator('a[href*="20260704-3.pdf"]')).toBeVisible();
 await page.locator('#tarih').fill('2027-06-01');
 await expect(host).not.toContainText('11499 sayılı');
});
