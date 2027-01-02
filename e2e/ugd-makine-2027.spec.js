import { test, expect } from './ortak.js';

test('Makine kartı · arşiv, birlikte gösterim ve süre', async ({page}) => {
  const row = page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  for (const [kod,tarih,aranan] of [
    ['841350619000','2026-12-31',['(2026/32)']],
    ['841350619000','2027-01-01',['(2027/32)','Ek-2/A, sıra 1','Her durumda']],
    ['841510100000','2027-01-01',['(2027/6)','(2027/32)']],
    ['842230000011','2027-02-28',['Ek-2/B, sıra 31','geçişte de zorunludur']],
    ['847989979014','2027-03-01',['Ek-2/B, sıra 289','Yeni başvurular için süre doldu']],
  ]) {
    await page.goto('/kart/?gtip='+kod+'&tarih='+tarih+'#tum-bilgiler');
    for (const text of aranan) await expect(row).toContainText(text,{timeout:15000});
    if (tarih.startsWith('2027')) await expect(row).not.toContainText('(2026/32)');
    if (tarih <= '2027-02-28') await expect(row).not.toContainText('Yeni başvurular için süre doldu');
  }
});
