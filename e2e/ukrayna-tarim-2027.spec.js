import {test,expect} from './ortak.js';
test('12209: BSGTY ve TTY farklı yöntem; Ukrayna ve tarih kontrolü',async({page})=>{
  await page.goto('/kart/?gtip=070200100000&tarih=2027-01-01&mense=Ukrayna#onlem-bolum');
  const host=page.locator('#onlemler');
  await expect(host).toContainText('UKR010'); await expect(host).toContainText('50 ton');
  await expect(host).toContainText('7 gün');
  await expect(host.locator('a[href*="20261231M3-32.pdf"]')).toBeVisible();
  await page.locator('#mense').selectOption('Çin'); await expect(host).not.toContainText('UKR010');
  await page.goto('/kart/?gtip=040510110000&tarih=2027-01-01&mense=Ukrayna#onlem-bolum');
  await expect(host).toContainText('UKR006'); await expect(host).toContainText('20 iş günü'); await expect(host).toContainText('TPS-0956');
  await page.locator('#tarih').fill('2026-12-31'); await expect(host).not.toContainText('UKR006');
});
test('12209 kaynak GTİP uyuşmazlıkları kesin indirim üretmez',async({page})=>{
  for(const k of ['120740900011','190190999019']){
    await page.goto('/kart/?gtip='+k+'&tarih=2027-01-01&mense=Ukrayna#onlem-bolum');
    const host=page.locator('#onlemler');
    await expect(host).toContainText(/doğrulanmadı|doğrulama gerekli/);
    await expect(host).not.toContainText('GV ve varsa EMY sıfır');
  }
});

test('12209 TTY: öncelik sahibi kurumlarda m.7/9 istisnası görünür',async({page})=>{
 await page.goto('/kart/?gtip=100290000000&tarih=2027-01-01&mense=Ukrayna#onlem-bolum');
 const host=page.locator('#onlemler'); await expect(host).toContainText('UKR019'); await expect(host).toContainText('Toprak Mahsulleri Ofisi'); await expect(host).toContainText('Ek-2 belgelerini tam ve eksiksiz ibraz şartı aranmaz');
});
