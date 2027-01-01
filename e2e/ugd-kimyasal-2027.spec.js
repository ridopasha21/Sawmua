import { test, expect } from './ortak.js';

test('Kimyasallar · kartta geçiş ve KKS tarihi ile kaynak bağlantısı', async ({page})=>{
  const row=page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  const kart=t=>page.goto('/kart/?gtip=290314000000&tarih='+t+'#tum-bilgiler');
  await kart('2026-12-31');
  await expect(row).toContainText('(2026/6)');
  await expect(row).not.toContainText('(2027/6)');
  await kart('2027-01-01');
  await expect(row).toContainText('ilk 45 gün');
  await expect(row).toContainText('henüz yürürlükte değil');
  await kart('2027-07-01');
  await expect(row).toContainText('Ek-5 OTİM Kontrol Belgesi');
  await expect(row).toContainText('27336589000007766800120');
  await expect(row).not.toContainText('ilk 45 gün');
  await expect(row.getByRole('link',{name:/2027\/6 —/})).toHaveAttribute('href',/20261231M4-32.pdf$/);
});

test('Kimyasal kartı · Ek-4 rozet sınırı, R508B ve 8415.90 istisnası',async ({page})=>{
  const row=page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  const kart=(k,t)=>page.goto('/kart/?gtip='+k+'&tarih='+t+'#tum-bilgiler');
  await kart('280110000000','2027-06-30');
  await expect(row.locator('.onlem-durum')).toHaveText('Bilgi');
  await expect(row).toContainText('1 Temmuz 2027');
  await kart('280110000000','2027-07-01');
  await expect(row.locator('.onlem-durum')).toHaveText('Var');
  await kart('382751000020','2027-03-01');
  await expect(row).toContainText('R508B · PFC-116/HFC-23 (%54/46)');
  await kart('841590001000','2026-12-31');
  await expect(row).toContainText('(2026/6)');
  await kart('841590001000','2027-03-01');
  await expect(row).toBeVisible();
  await expect(row).not.toContainText('(2026/6)');
  await expect(row).not.toContainText('(2027/6)');
});
