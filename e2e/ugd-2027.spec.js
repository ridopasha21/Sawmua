import { test, expect } from './ortak.js';

test('ÜGD 2027: taşıt kaynakları, kapsam ve 2026 arşiv ayrımı', async ({page})=>{
  const row=page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  await page.goto('/kart/?gtip=870323191111&tarih=2027-01-01#tum-bilgiler');
  await expect(row).toContainText('2027/31');
  await expect(row).toContainText('2027/33');
  await expect(row).toContainText('Diğer tebliğ ve ekler henüz doğrulanmadı');
  await expect(row.getByRole('link',{name:'2027/31 — Resmî Gazete, m.3'})).toHaveAttribute('href',/20261231M4-50.pdf/);
  await expect(row.getByRole('link',{name:'2027/33 — Resmî Gazete, m.3'})).toHaveAttribute('href',/20261231M4-52.pdf/);
  await page.goto('/kart/?gtip=870323191111&tarih=2026-12-31#tum-bilgiler');
  await expect(row).toContainText('2026/31');
  await expect(row).not.toContainText('2027/31');
  await page.goto('/kart/?gtip=851632000011&tarih=2027-01-01#tum-bilgiler');
  await expect(row).toContainText('Kontrol et');
  await expect(row).toContainText('2026 karşılaştırması');
});
