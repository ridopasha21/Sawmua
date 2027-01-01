import { test, expect } from './ortak.js';

test('ÜGD 2027/12 · kartta arşiv, dezenfektan ve tebliğlerin ortak satırı', async ({ page }) => {
  const row = page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  const kart = (gtip, tarih='2027-01-01') => page.goto('/kart/?gtip='+gtip+'&tarih='+tarih+'#tum-bilgiler');
  await kart('340250100012','2026-12-31');
  await expect(row).toContainText('2026/12');
  await expect(row).not.toContainText('2027/12');
  await kart('340250100012');
  for (const s of ['(2027/12)','sıra 4','el ve yüzey','Ek-2/4','ruhsat','20 iş günü','Sağlık Bakanlığına','28.02.2027']) await expect(row).toContainText(s);
  await expect(row).not.toContainText('(2026/12)');
  await expect(row.getByRole('link',{name:/2027\/12/})).toHaveAttribute('href',/20261231M4-38.pdf$/);
  await kart('732393000011');
  for (const s of ['(2027/9)','(2027/10)','(2027/12)','96.17 pozisyonundakiler hariç','oyuncaklar hariç']) await expect(row).toContainText(s);
  await expect(row).not.toContainText('Ek-2/4 uyarınca bu eşya');
  await kart('851632000019');
  await expect(row).toContainText('(2027/9)');
  await expect(row).not.toContainText('(2027/12)');
});
