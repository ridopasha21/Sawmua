import { test, expect } from './ortak.js';
test('12213 kâğıt/karton korunma önlemi 30 Ocak 2027 başlar',async({page})=>{
  await page.goto('/kart/?gtip=481029300019&tarih=2027-01-29#onlem-bolum');
  const host=page.locator('#onlemler');
  await expect(host).toContainText('12213 sayılı Karar 30.01.2027 tarihinde yürürlüğe girer');
  await page.locator('#tarih').fill('2027-01-30');
  await expect(host).toContainText('90 ABD Doları/Ton');
  await expect(host).toContainText('55.046 ton');
  await expect(host).toContainText('18.349 ton');
  await expect(host.locator('a[href*="20261231M5-4.pdf"]')).toBeVisible();
  await page.locator('#tarih').fill('2027-01-29');
  await expect(host).not.toContainText('90 ABD Doları/Ton');
});

test('12212 filmaşin 6 Ocak 165, 7 Ocak 160, kaynak ve ortak kota',async({page})=>{
 await page.goto('/kart/?gtip=721391410011&tarih=2027-01-06#onlem-bolum');
 const host=page.locator('#onlemler');
 await expect(host).toContainText('165 ABD Doları/Ton');
 await expect(host).toContainText('67.796 ton');
 await expect(host).toContainText('22.599 ton');
 await expect(host.locator('a[href*="20240630-7.pdf"]')).toBeVisible();
 await page.locator('#tarih').fill('2027-01-07');
 await expect(host).toContainText('160 ABD Doları/Ton');
 await expect(host).not.toContainText('165 ABD Doları/Ton');
 await expect(host.locator('a[href*="20261231M5-3.pdf"]')).toBeVisible();
 await expect(host.locator('a[href*="20261231M5-24.pdf"]')).toBeVisible();
});
