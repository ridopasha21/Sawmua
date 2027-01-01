import { test, expect } from './ortak.js';

const KOD = '8516.32.00.00.19';
const ocak = page => page.clock.setFixedTime(new Date('2028-01-03T12:00:00+03:00'));
async function kalem(page, gtip) {
  await page.goto('/kemt/');
  const dialog = page.locator('#row-dialog'), alan = n => dialog.locator(`input[name="${n}"]`);
  await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
  await alan('description').fill('Deneme eşyası'); await alan('directValue').fill('11000'); await alan('quantity').fill('1'); await alan('unit').fill('adet');
  await alan('gtip').fill(gtip);
  return { dialog, alan, dugme: dialog.getByRole('button', { name: '2027 oranlarıyla doldur' }) };
}

test('KEMT: 2028’de alanlar boş gelir, düğmeyle 2027 oranı dolar; kod değişince boşalır, yazdırmada sorar', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message));
  await ocak(page);
  const { dialog, alan, dugme } = await kalem(page, KOD);
  await expect(dugme).toBeVisible();
  await expect(alan('gv-rate')).toHaveValue('');
  await alan('kdv-rate').fill('10');   // elle yazılan ezilmez
  await dugme.click();
  await expect(alan('gv-rate')).toHaveValue('2.7'); await expect(alan('igv-rate')).toHaveValue('30');
  await expect(alan('otvTotal-rate')).toHaveValue('6.7'); await expect(alan('kdv-rate')).toHaveValue('10');
  await expect(dialog.locator('#calc-gecen-yil-not')).toContainText('2028’de değişmiş olabilir');
  await expect(dugme).toBeHidden();
  await alan('gtip').fill('8516.32.00.00.11');
  await expect(alan('gv-rate')).toHaveValue(''); await expect(alan('kdv-rate')).toHaveValue('10');
  await alan('gtip').fill(KOD); await alan('kdv-rate').fill('');
  await dugme.click();
  await expect(alan('otvTotal-rate')).toHaveValue('6.7');
  await expect(alan('kdv-rate')).toHaveValue('20');
  await alan('culture-amount').fill('0');
  await expect(dialog.locator('#calc-preview')).toContainText('7690,00 TL');
  await dialog.getByRole('button', { name: 'Kaydet', exact: true }).click();
  await expect(page.locator('#lines tbody tr')).toHaveCount(1);
  await page.locator('#print').click();
  await expect(page.locator('#ikinci-goz')).toContainText('2027 oranları kullanıldı');
  // Yeniden açılınca değerler ve uyarı durur.
  await page.locator('#ikinci-goz').getByRole('button', { name: '1. kalemi aç' }).click();
  await expect(alan('gv-rate')).toHaveValue('2.7'); await expect(alan('culture-amount')).toHaveValue('0');
  await expect(dialog.locator('#calc-gecen-yil-not')).toContainText('2027 oranları kullanıldı');
  expect(hatalar).toEqual([]);
});

test('KEMT: 2026 tarihinde düğme yok; Ek Mali Yükümlülüklü kodda EMY satırı dolar', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message));
  const { dialog, alan, dugme } = await kalem(page, '0301.11.00.00.00');
  await expect(alan('emy-rate')).toHaveValue('35');
  await expect(dialog.locator('#calc-preview')).toContainText('Vergi toplamı');
  await expect(dugme).toBeHidden();
  await alan('gtip').fill(KOD);
  await expect(alan('emy-rate')).toHaveCount(0);
  await expect(alan('gv-rate')).toHaveValue('2.7');
  expect(hatalar).toEqual([]);
});

test('Vergi Masası: düğmeyle 2027 oranı girer, geri alınır; KEMT’e uyarısıyla geçer', async ({ page }) => {
  await ocak(page);
  await page.goto('/hesap/');
  const f = n => page.locator(`#kalem [name="${n}"]`), dugme = page.locator('#gecen-yil-dugme');
  await f('ad').fill('Deneme eşyası'); await f('gtip').fill(KOD); await f('kiymet').fill('11000');
  await expect(dugme).toHaveText('2027 oranlarıyla doldur');
  await expect(page.locator('#deger')).toHaveText('—');
  await dugme.click();
  await expect(page.locator('#deger')).toHaveText('—');
  await page.getByLabel('ÖTV tutarı (TL)', {exact:true}).fill('978');
  await page.getByLabel('KDV tutarı (TL)', {exact:true}).fill('3115');
  await page.getByLabel('Kültür kesintisi tutarı (TL)', {exact:true}).fill('0');
  await expect(page.locator('#deger')).toHaveText('18.690,00 TL');
  await expect(page.locator('#gecen-yil-not')).toContainText('2028’de değişmiş olabilir');
  await dugme.click(); await expect(page.locator('#deger')).toHaveText('—');
  await dugme.click();
  await page.locator('#ekle').click();
  await expect(page.locator('#kalem-tablo')).toContainText('2027 oranları kullanıldı');
  await page.locator('#kemt-aktar').click();
  await expect(page).toHaveURL(/\/kemt\//);
  // Adres değişince sayfa henüz kurulmamış olabilir: kalem belgeye gelmeden Yazdır'a basılırsa uyarı çıkmaz.
  await expect(page.locator('#lines tbody tr')).toHaveCount(1);
  await page.locator('#print').click();
  await expect(page.locator('#ikinci-goz')).toContainText('2027 oranları kullanıldı');
});
