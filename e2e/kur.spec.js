import { test, expect } from './ortak.js';

test('Vergi Masası: kur tarihle gelir, elle yazılan ezilmez', async ({ page }) => {
  await page.goto('/hesap/');
  const kur = page.locator('[name=kur]'), not = page.locator('#kur-not');
  await page.fill('[name=kiymet]', '100'); await page.selectOption('[name=doviz]', 'EUR');
  await expect(kur).toHaveValue('45,2000'); await expect(not).toContainText('21.12.2026 bülteni');
  await expect(page.locator('#kiymet-not')).toContainText('4.520,00 TL');
  await page.selectOption('[name=doviz]', 'USD'); await expect(kur).toHaveValue('40,2000');
  await kur.fill('41'); await expect(not).toContainText('TCMB döviz satış kuru: 40,2000');
  await page.locator('#kur-not button').click(); await expect(kur).toHaveValue('40,2000');
  await page.locator('[name=tarih]').evaluate(e => { e.closest('details')?.setAttribute('open', ''); });
  await page.fill('[name=tarih]', '2026-12-21'); await expect(kur).toHaveValue('40,1000');
  await kur.fill('42'); await page.fill('[name=tarih]', '2026-12-22'); await expect(not).toContainText('40,2000'); await expect(kur).toHaveValue('42');
  await page.selectOption('[name=doviz]', 'TL'); await expect(not).toBeHidden();
});
test('Avroyla alınan gümrük vergisinde ve tarım payında kur kendiliğinden gelir', async ({ page }) => {
  await page.goto('/hesap/');
  const gv = page.locator('[name=gvKur]'), tp = page.locator('[name=tpKur]'), not = page.locator('#gv-kur-not'), tutar = page.getByLabel('GV tutarı (TL)', { exact: true });
  await page.fill('[name=gtip]', '9101.11.00.00.00'); await page.fill('[name=kiymet]', '100000'); await page.fill('[name=miktar]', '10');
  await expect(gv).toHaveValue('45,2000'); await expect(tutar).toHaveValue('361,60');   // en çok 0,8 € × 10 × 45,20
  await expect(not).toContainText('21.12.2026 bülteni'); await expect(not).toContainText('Doğrulanmadı');
  // Elle yazılan ezilmez; tarih değişince kendiliğinden gelen kur yenilenir.
  await gv.fill('50'); await expect(tutar).toHaveValue('400,00'); await page.locator('#gv-kur-not button').click(); await expect(tutar).toHaveValue('361,60');
  await page.locator('#ek-alan').evaluate(e => { e.open = true; });
  await page.fill('[name=tarih]', '2026-12-21'); await expect(gv).toHaveValue('45,1000'); await expect(tutar).toHaveValue('360,80');
  await page.fill('[name=tarih]', '2026-12-22'); await expect(gv).toHaveValue('45,2000');
  // Kıymet avro olunca tek kur kullanılır: kıymetin kuru.
  await page.selectOption('[name=doviz]', 'EUR'); await page.fill('[name=kiymet]', '2000'); await expect(page.locator('[name=kur]')).toHaveValue('45,2000');
  await expect(gv).toHaveValue(''); await expect(not).toBeHidden(); await expect(tutar).toHaveValue('361,60');
  await page.fill('[name=kur]', '50'); await expect(tutar).toHaveValue('400,00');
  await page.selectOption('[name=doviz]', 'TL'); await page.fill('[name=kiymet]', '100000'); await expect(gv).toHaveValue('45,2000');
  // Kaleme eklenince kur kalemle saklanır, yeni kalemde alan boş ve kapalıdır; düzenlemede geri gelir.
  await page.locator('#ekle').click(); await expect(page.locator('#ozgul-alan')).toBeHidden(); await expect(gv).toHaveValue('');
  await page.fill('[name=gtip]', '1902.19.10.00.19'); await page.fill('[name=kiymet]', '100000'); await page.fill('[name=tpKg]', '1000');
  await expect(tp).toHaveValue('45,2000'); await expect(page.locator('#tp-kur-not')).toContainText('Doğrulanmadı');
  await expect(page.getByLabel('Tarım payı tutarı (TL)')).toHaveValue('4.822,84');      // 10,67 € × 10 × 45,20
  await page.fill('[name=gtip]', '8516.32.00.00.11'); await expect(tp).toHaveValue('');
  await page.getByRole('button', { name: '1. kalemi düzenle' }).click(); await expect(gv).toHaveValue('45,2000'); await expect(tutar).toHaveValue('361,60');
});
test('Doğrulanmamış avro kuru satırda, toplamda, listede ve KEMT’te ön hesap diye görünür', async ({ page }) => {
  await page.goto('/hesap/');
  const durum = page.locator('#durum'), satir = page.locator('#vergiler .vergi').first(), ON = 'Ön hesap: avro kuru doğrulanmadı';
  await page.fill('[name=ad]', 'Kol saati'); await page.fill('[name=gtip]', '9101.11.00.00.00'); await page.fill('[name=kiymet]', '100000'); await page.fill('[name=miktar]', '10');
  // TL yolu: TCMB önerisi.
  await expect(durum).toHaveText(ON); await expect(durum).toHaveClass(/d-eksik/); await expect(satir).toContainText('1 € = 45,2000 TL, TCMB önerisi'); await expect(page.locator('#cubuk-ad')).toContainText('Ön hesap');
  // Elle yazılan kur kullanıcınındır; öneri düğmesiyle uyarı döner.
  await page.fill('[name=gvKur]', '50'); await expect(durum).toHaveText('Bütün vergiler belirli'); await expect(satir).not.toContainText('Ön hesap');
  await page.locator('#gv-kur-not button').click(); await expect(durum).toHaveText(ON);
  // Avro yolu: kıymetin kuru vergiye uyarısız girmez.
  await page.selectOption('[name=doviz]', 'EUR'); await page.fill('[name=kiymet]', '2000');
  await expect(satir).toContainText('kıymetin kuru'); await expect(durum).toHaveText(ON);
  await page.locator('#ekle').click(); await expect(page.locator('#kalem-tablo tbody')).toContainText(ON); await expect(page.locator('#genel-not')).toContainText('genel toplam kesin değildir');
  await page.reload(); await expect(page.locator('#kalem-tablo tbody')).toContainText(ON);
  await page.locator('#kemt-aktar').click(); await page.waitForURL('**/kemt/');
  await page.locator('#print').click(); await expect(page.locator('#ikinci-goz')).toContainText('doğrulanmamış avro kuru');
  await page.locator('#ikinci-goz').getByRole('button', { name: '1. kalemi aç' }).click();
  const not = page.locator('#calc-avro-kuru'); await expect(not).toContainText('GV: 1 € = 45,2000 TL');
  const d = page.locator('#row-dialog'), gvTutar = d.locator('[name=gv-amount]'), ilk = await gvTutar.inputValue();
  // Matrah ve oran yazmak tutarı değiştirmez; işaret kalır.
  await d.locator('[name=gv-base]').fill('90000'); await expect(not).toBeVisible(); await d.locator('[name=gv-rate]').fill('5'); await expect(not).toBeVisible();
  // Tutar dururken matrah ya da oran kabul edilmez; silinip yeniden kaydedilince işaret kaybolmaz.
  await d.locator('#calculate-item').click(); await expect(d.locator('#calc-error')).toContainText('Ya doğrudan TL tutarını girin'); await expect(d.locator('#save-item')).toBeDisabled();
  await d.locator('[name=gv-base]').fill(''); await d.locator('[name=gv-rate]').fill('');
  await d.getByRole('button', { name: 'Hesapla', exact: true }).click(); await d.locator('#save-item').click(); await expect(d).toBeHidden();
  await page.locator('#print').click(); await expect(page.locator('#ikinci-goz')).toContainText('doğrulanmamış avro kuru');
  await page.locator('#ikinci-goz').getByRole('button', { name: '1. kalemi aç' }).click(); await expect(not).toBeVisible();
  await gvTutar.fill('400'); await expect(not).toBeHidden(); await gvTutar.fill(ilk); await expect(not).toBeVisible();
});
test('Avro kuru alınamazsa vergi sıfır sayılmaz', async ({ page }) => {
  await page.addInitScript(() => { window.kurYok = true; });
  await page.goto('/hesap/'); await page.fill('[name=gtip]', '9101.11.00.00.00'); await page.fill('[name=kiymet]', '100000');
  await expect(page.locator('#gv-kur-not')).toHaveText('Kur alınamadı. Kuru elle yaz.');
  await expect(page.getByLabel('GV tutarı (TL)', { exact: true })).toHaveValue(''); await expect(page.locator('#deger')).toHaveText('—');
});
test('Kur alınamazsa alan boş kalır ve elle yazılır', async ({ page }) => {
  await page.addInitScript(() => { window.kurYok = true; });
  await page.goto('/hesap/'); await page.selectOption('[name=doviz]', 'EUR');
  await expect(page.locator('#kur-not')).toHaveText('Kur alınamadı. Kuru elle yaz.'); await expect(page.locator('[name=kur]')).toHaveValue('');
});
test('Kıymet, TEV ve Yolcu sayfalarında kur dolar', async ({ page }) => {
  await page.goto('/kiymet/#hesapla');
  await page.selectOption('#kiymet-form [name=doviz]', 'GBP'); await expect(page.locator('#kiymet-form [name=kur]')).toHaveValue('55,2000');
  await page.fill('#kiymet-form [name=tescil]', '2026-12-20'); await expect(page.locator('#kiymet-form [name=kur]')).toHaveValue('55,1000');
  await page.goto('/muayene-kontrol/'); await page.locator('#tev-kur').evaluate(e => { for (let d = e.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; });
  await expect(page.locator('#tev-kur')).toHaveValue('');
  await page.fill('#tev-tarih', '2026-12-21'); await expect(page.locator('#tev-kur')).toHaveValue('40,1000');
  await page.fill('#tev-tarih', '2023-05-08'); await expect(page.locator('#tev-kur')).toHaveValue(''); await expect(page.locator('#tev-kur-not')).toContainText('kaydı yok');
  await page.goto('/yolcu/#vergi'); await expect(page.locator('#tm-kur')).toHaveValue('45,2000');
  await expect(page.locator('#yolcu-alanlar [name=kur]')).toHaveValue('45,2000');
});

test('Vergi Masası: yılbaşı tatili, 404 sonrası aynı sayfada yeni yıl bülteni', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-02T12:00:00+03:00'));
  await page.goto('/hesap/');
  await page.evaluate(() => {
    const onceki = window.fetch;
    window.fetch = (...args) => {
      const url = String(args[0]?.url ?? args[0]);
      if (url.endsWith('/kur-verisi/2026.json')) return Promise.resolve(Response.json({
        kontrol:'2026-12-31',kurlar:{'2026-12-31':{no:'2026/248',USD:'51.6922',EUR:'54.7361'}}
      }));
      if (url.endsWith('/kur-verisi/2027.json')) return Promise.resolve(window.kur27Aktif
        ? Response.json({kontrol:'2027-01-04',kurlar:{'2027-01-04':{no:'2027/1',USD:'52.1234'}}})
        : new Response('',{status:404}));
      return onceki.apply(window,args);
    };
  });
  const kur = page.locator('[name=kur]'), not = page.locator('#kur-not');
  await page.fill('[name=kiymet]', '100');
  await page.selectOption('[name=doviz]','USD');
  await expect(kur).toHaveValue('51,6922');
  await expect(not).toContainText('31.12.2026 bülteni');
  await page.locator('[name=tarih]').evaluate(e=>{e.closest('details')?.setAttribute('open','');});
  await page.fill('[name=tarih]','2027-01-04');
  await expect(kur).toHaveValue('51,6922');
  await page.fill('[name=tarih]','2027-01-05');
  await expect(kur).toHaveValue('');
  await expect(not).toContainText('kur kaydı yok');
  // Test için kurgusal 4 Ocak bülteni; gerçek TCMB bülteni değildir.
  await page.evaluate(()=>{window.kur27Aktif=true;});
  await page.fill('[name=tarih]','2027-01-04');
  await expect(kur).toHaveValue('51,6922');
  await page.fill('[name=tarih]','2027-01-05');
  await expect(kur).toHaveValue('52,1234');
  await expect(not).toContainText('04.01.2027 bülteni');
});
