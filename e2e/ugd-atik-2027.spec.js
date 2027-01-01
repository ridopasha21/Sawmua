import { test, expect } from './ortak.js';

test('Atıklar · Ek-1 arşivi, koşullu pozisyon ve henüz işlenmeyen yasaklar', async ({ page }) => {
  const row = page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  const kart = (gtip, tarih='2027-01-01') => page.goto('/kart/?gtip='+gtip+'&tarih='+tarih+'#tum-bilgiler');
  await kart('262011000000','2026-12-31');
  await expect(row).toContainText('(2026/3)');
  await expect(row).not.toContainText('(2027/3)');
  await kart('262011000000');
  for(const s of ['(2027/3)','>%90 Zn','Uygunluk Yazısı','3 iş günü','45 gün','Avrupa Atık Kataloğu','Ek-2/A ve Ek-2/B yasak listeleri doğrulanmadı']) await expect(row).toContainText(s);
  await expect(row).not.toContainText('(2026/3) · Ek-1');
  await expect(row.getByRole('link',{name:/2027\/3 —/})).toHaveAttribute('href',/20261231M4-29.pdf$/);
  await kart('390110100000');
  for(const s of ['sıra 5','39.01 pozisyonu','Serbest Bölge Müdürlüğünden izin','Ek-7 Üretici Belgesi']) await expect(row).toContainText(s);
  await kart('251720000011');
  await expect(row).toContainText('Ek-2/A ve Ek-2/B yasak listeleri doğrulanmadı');
  await expect(row).not.toContainText('(2027/3)');
  await expect(row).toContainText('2026 karşılaştırması');
});
