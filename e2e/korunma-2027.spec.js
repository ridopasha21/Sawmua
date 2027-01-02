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

test('PET reçine için başvuru ve dönem sınırları, PET cips için ayrı lisans', async ({page}) => {
  const host = page.locator('#onlemler');
  const tarih = page.locator('#tarih');
  await page.goto('/kart/?gtip=390761000000&tarih=2026-07-24#onlem-bolum');
  await expect(host).toContainText('120 ABD Doları/Ton');
  await expect(host).not.toContainText('TPS-0951');
  await tarih.fill('2026-07-25');
  await expect(host).toContainText('en çok 150 ton');
  await expect(host.locator('a[href*="20260725-3.htm"]')).toBeVisible();
  await tarih.fill('2026-12-31');
  await expect(host).toContainText('115 ABD Doları/Ton');
  await expect(host).toContainText('24.081 ton');
  await expect(host).not.toContainText('11.079 ton');
  await page.goto('/kart/?gtip=390769100000&tarih=2027-01-02#onlem-bolum');
  await expect(host).toContainText('Bu GTİP için önlem kapsamı doğrulanmadı.', {timeout: 15000});
  await expect(host).toContainText('en çok 20 ton');
  await expect(host).toContainText('44 no.lu kutu');
  await expect(host.locator('a[href*="20261229-6.htm"]')).toBeVisible();
  await expect(host).not.toContainText('en çok 150 ton');
});
