import { test, expect } from './ortak.js';

test('ÜGD 2027/1 · kartta arşiv, standart, taahhütname ve bağımsız kaynaklar', async ({ page }) => {
  const row = page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  const kart = (gtip, tarih='2027-01-01') => page.goto('/kart/?gtip='+gtip+'&tarih='+tarih+'#tum-bilgiler');
  await kart('284910000000','2026-12-31');
  await expect(row).toContainText('(2026/1)');
  await expect(row).not.toContainText('(2027/1)');
  await kart('284910000000');
  await expect(row).toContainText('TS 2222');
  await expect(row).not.toContainText('(2026/1)');
  await kart('820750300000');
  for(const s of ['(2027/1)','sıra 151','Duvarcılığa mahsus matkaplar','TS 62','Ek-3','Teknik Problem','15 iş günü','28.02.2027']) await expect(row).toContainText(s);
  await expect(row.getByRole('link',{name:/2027\/1 —/})).toHaveAttribute('href',/20261231M4-27.pdf$/);
  await kart('850760100030');
  for(const s of ['(2027/9)','(2027/15)']) await expect(row).toContainText(s);
  await expect(row).not.toContainText('(2027/1)');
});
