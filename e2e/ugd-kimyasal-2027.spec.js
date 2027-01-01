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
