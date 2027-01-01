import { test, expect } from './ortak.js';

test('ÜGD 2027/11 · kartta arşiv, maske, belgeler ve liste dışı ürün', async ({ page }) => {
  const row = page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  const kart = (gtip, tarih='2027-01-01') => page.goto('/kart/?gtip='+gtip+'&tarih='+tarih+'#tum-bilgiler');
  await kart('392690600000','2026-12-31');
  await expect(row).toContainText('2026/11');
  await expect(row).not.toContainText('2027/11');
  await kart('392690600000');
  await expect(row).toContainText('Koruyucu yüz siperliği');
  await expect(row).not.toContainText('(2026/11)');
  await kart('630790930000');
  for (const s of ['(2027/11)','sıra 21','EN 149','Ek-2/3–5','20 iş günü','Türkçe tanıtım ve kullanım kılavuzu','28.02.2027']) await expect(row).toContainText(s);
  await expect(row.getByRole('link',{name:/2027\/11/})).toHaveAttribute('href',/20261231M4-37.pdf$/);
  await kart('851632000019');
  await expect(row).toContainText('(2027/9)');
  await expect(row).not.toContainText('(2027/11)');
});
