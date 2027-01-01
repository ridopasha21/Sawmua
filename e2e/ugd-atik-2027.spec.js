import { test, expect } from './ortak.js';

test('Atıklar · Ek-1 arşivi, koşullu pozisyon ve Ek-2/B ve atık kodu ayrımı', async ({ page }) => {
  const row = page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  const kart = (gtip, tarih='2027-01-01') => page.goto('/kart/?gtip='+gtip+'&tarih='+tarih+'#tum-bilgiler');
  await kart('262011000000','2026-12-31');
  await expect(row).toContainText('(2026/3)');
  await expect(row).not.toContainText('(2027/3)');
  await kart('262011000000');
  for(const s of ['(2027/3)','>%90 Zn','<%90 Zn','tam eşitse veya nitelikler örtüşüyor ya da çelişiyorsa kapsam doğrulanmadı','yetkili idare incelemesi gereklidir','Uygunluk Yazısı','3 iş günü','45 gün','Avrupa Atık Kataloğu','Ek-2/A’da yalnız 01 bölümü işlendi. 02–20 bölümleri doğrulanmadı']) await expect(row).toContainText(s);
  await expect(row).not.toContainText('(2026/3) · Ek-1');
  await expect(row.getByRole('link',{name:/2027\/3 —/})).toHaveAttribute('href',/20261231M4-29.pdf$/);
  await kart('390110100000');
  for(const s of ['sıra 5','39.01 pozisyonu','Serbest Bölge Müdürlüğünden izin','Ek-7 Üretici Belgesi']) await expect(row).toContainText(s);
  await kart('251720000011');
  await expect(row).toContainText('m.12/3’ün ilk cümlesi yalnız Ek-1 atıklarına uygulanır');
  await expect(row).toContainText('m.7/4 · Yasak atık tespitinde');
  await expect(row).toContainText('Ek-2/A’da yalnız 01 bölümü işlendi. 02–20 bölümleri doğrulanmadı');
  await expect(row).toContainText('Ek-2/B, sıra 1 · Moloz');
  await expect(row).not.toContainText('(2026/3) · Ek-2/B');
  await kart('262190009000');
  for(const s of ['ISO-11126-4','93924-19-7','71630-92-7','onaylı tercümesi','m.9/5','Transit izni ithalat izni sağlamaz']) await expect(row).toContainText(s);
  await kart('854999900000');
  for(const s of ['Ek-1, sıra 39','Ek-2/B, sıra 62','Yalnızca baskı devre kartları','Baskı devre kartları hariç']) await expect(row).toContainText(s);
  await expect(row.getByRole('link',{name:/2027\/3 —/})).toHaveCount(1);
});
