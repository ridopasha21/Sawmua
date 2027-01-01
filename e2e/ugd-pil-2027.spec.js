import { test, expect } from './ortak.js';

test('ÜGD 2027/15 · kartta arşiv, pil, belgeler ve liste dışı ürün', async ({ page }) => {
  const row = page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  const kart = (gtip, tarih='2027-01-01') => page.goto('/kart/?gtip='+gtip+'&tarih='+tarih+'#tum-bilgiler');
  await kart('850610110000','2026-12-31');
  await expect(row).toContainText('2026/15');
  await expect(row).not.toContainText('2027/15');
  await kart('850610110000');
  await expect(row).toContainText('Silindirik piller');
  await expect(row).not.toContainText('(2026/15)');
  for(const s of ['Çevre Uyum İzni','AQAP','Ek-2/3–4','20 iş günü','zararlı madde','28.02.2027']) await expect(row).toContainText(s);
  await kart('850760100030');
  for(const s of ['(2027/9)','Power bank, Taşınabilir Güç Kaynağı','(2027/15)','sıra 29','Powerbank ve taşınabilir güç kaynakları hariç']) await expect(row).toContainText(s);
  await expect(row.getByRole('link',{name:/2027\/15/})).toHaveAttribute('href',/20261231M4-41.pdf$/);
  await expect(row.getByRole('link',{name:/2027\/9/})).toHaveAttribute('href',/20261231M4-35.pdf$/);
  await kart('851632000019');
  await expect(row).not.toContainText('(2027/15)');
});
