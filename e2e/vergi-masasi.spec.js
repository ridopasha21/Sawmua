import { test, expect } from './ortak.js';

const alan = (page, n) => page.locator(`#kalem [name=${n}]`);
async function airwrap(page) {
  await alan(page, 'ad').fill('Airwrap');
  await alan(page, 'gtip').fill('8516.32.00.00.11');
  await alan(page, 'kiymet').fill('11000');
}
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(new Date('2026-12-22T12:00:00+03:00')); });

test('Ana sayfadan tek hareketle hesap: GTİP ve kıymet masada hazır gelir', async ({ page }) => {
  await page.goto('/');
  await page.locator('.hizli-hesap [name=gtip]').fill('8516.32.00.00.11');
  await page.locator('.hizli-hesap [name=kiymet]').fill('11.000,00');
  await page.keyboard.press('Enter');
  await expect(page.locator('#deger')).toHaveText('18.690,00 TL');
  await expect(page).toHaveURL(/\/hesap\/$/);
});

test('Vergiler toplamı 235/3 seçeneğinin hemen üstünde; normal ve iki kat tutar ayrıdır', async ({page}) => {
  await page.goto('/hesap/');
  const toplam = page.locator('#vergi-toplam');
  await expect(toplam).toHaveText('Vergi toplamı: —');
  await airwrap(page);
  await expect(toplam).toHaveText('Vergi toplamı: 7.690,00 TL');
  await expect(page.locator('#vergi-toplam + .iki-kat-sec #iki-kat')).toBeVisible();
  await page.locator('#iki-kat').check();
  await expect(toplam).toHaveText('Vergi toplamı: 7.690,00 TL');
  await expect(page.locator('#iki-kat-sonuc')).toContainText('235/3 toplamı');
  await page.locator('#ek-alan > summary').press('Enter');
  await alan(page,'diger').fill('100');
  await expect(toplam).toHaveText('Vergi toplamı: 7.718,04 TL');
  await expect(page.locator('#iki-kat-sonuc')).toContainText('15.436,08 TL');
});

test('Canlı hesap, elle KDV, kalem ekleme, yenileme, silme ve geri alma', async ({ page }) => {
  await page.goto('/hesap/');
  await airwrap(page);
  await expect(page.locator('#deger')).toHaveText('18.690,00 TL');
  await expect(page.getByLabel('KDV tutarı (TL)')).toHaveValue('3.115,00');
  await page.getByLabel('KDV tutarı (TL)').fill('3000,50');
  await expect(page.locator('#deger')).toHaveText('18.575,50 TL');
  await expect(page.getByRole('button', { name: 'KDV dayanağı: Elle' })).toBeVisible();
  await page.getByRole('button', { name: 'KDV dayanağı: Elle' }).click();
  await page.getByRole('button', { name: 'Otomatik değere dön' }).click();
  await expect(page.locator('#deger')).toHaveText('18.690,00 TL');
  await page.locator('#ekle').click();
  const satir = page.locator('#kalem-tablo tbody tr');
  await expect(satir).toHaveCount(1);
  for (const v of ['11.000,00', '297,00', '3.300,00', '978,00', '3.115,00', '7.690,00', '18.690,00']) await expect(satir).toContainText(v);
  await expect(alan(page, 'ad')).toHaveValue('');
  await page.reload();
  await expect(satir).toContainText('18.690,00');
  await page.getByRole('button', { name: '1. kalemi sil' }).click();
  await expect(satir).toHaveCount(0);
  await page.getByRole('button', { name: 'Geri al' }).click();
  await expect(satir).toHaveCount(1);
  await page.getByRole('button', { name: '1. kalemi düzenle' }).click();
  await alan(page, 'kiymet').fill('22000');
  await page.getByRole('button', { name: 'Değişikliği kaydet' }).click();
  await expect(satir).toHaveCount(1);
  await expect(satir).toContainText('37.380,00');
});

test('Eksik oran sıfır görünmez; kalem eklenir ama genel toplam kesinleşmez ve KEMT’e gitmez', async ({ page }) => {
  await page.goto('/hesap/');
  await alan(page, 'ad').fill('Bilinmeyen'); await alan(page, 'kiymet').fill('1000');
  await expect(page.locator('#deger')).toHaveText('—');
  await expect(page.locator('#durum')).toContainText('Eksik: GV, İGV');
  await expect(page.getByLabel('GV tutarı (TL)', { exact: true })).toHaveValue('');
  await page.locator('#ekle').click();
  await airwrap(page); await page.locator('#ekle').click();
  await expect(page.locator('#kalem-tablo tfoot .gd')).toHaveText('—');
  await page.getByRole('button', { name: 'KEMT varakasına aktar' }).click();
  await expect(page.locator('#bildirim')).toContainText('1. kalem aktarılamaz');
});

test('4 Ocak 2027: 2402.90’da tür sorulur; puroda ÖTV tutarı yazılmaz', async ({ page }) => {
  await page.goto('/hesap/');
  await alan(page, 'tarih').evaluate((x, v) => { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); }, '2027-01-04');
  await alan(page, 'gtip').fill('2402.90.00.00.00');
  await alan(page, 'kiymet').fill('1000');
  const secim = page.locator('#ozel-secim');
  await expect(secim.getByRole('button')).toHaveCount(2);
  await expect(page.locator('#ozel-not')).toHaveText('');
  await secim.getByRole('button', { name: /purolar/ }).click();
  await expect(page.locator('#ozel-not')).toContainText('tutar doğrulanmadı');
  await expect(page.getByLabel('ÖTV tutarı (TL)')).toHaveValue('');
  await secim.getByRole('button', { name: /sigaralar/ }).click();
  await expect(page.locator('#ozel-not')).toContainText('28,0500');
});

test('Denatüre etil alkolde içki ÖTV’si yazılmaz, neden görünür', async ({ page }) => {
  await page.goto('/hesap/');
  await alan(page, 'gtip').fill('2207.20.00.10.01');
  await alan(page, 'kiymet').fill('1000');
  await expect(page.locator('#ozel-alan')).toBeHidden();
  await expect(page.getByText(/Doğrulanmadı: III sayılı listedeki 2207\.20 satırı/).first()).toBeVisible();
  await expect(page.getByLabel('ÖTV tutarı (TL)')).toHaveValue('');
});

test('Alkol, sigara, altın ve 235/3 aynı akışla hesaplanır', async ({ page }) => {
  await page.goto('/hesap/#alkol');
  await page.getByRole('button', { name: 'Viski', exact: true }).click();
  await page.locator('#alt-kodlar button').first().click();
  await alan(page, 'miktar').fill('2'); await alan(page, 'kiymet').fill('4000');
  await expect(page.locator('#durum')).toContainText('ÖTV');
  await alan(page, 'hacim').fill('700'); await alan(page, 'derece').fill('40');
  await expect(page.locator('#deger')).toHaveText('6.297,17 TL');

  await page.getByRole('button', { name: 'Sigara ve tütün' }).click();
  await page.getByRole('button', { name: 'Sigara', exact: true }).click();
  await page.locator('#alt-kodlar button').filter({ hasText: '2402.20.90.00.18' }).click();
  await alan(page, 'birim').selectOption('karton'); await alan(page, 'miktar').fill('10'); await alan(page, 'kiymet').fill('5000');
  await alan(page, 'psf').fill('110'); await alan(page, 'psfTuru').selectOption('paket');
  await expect(page.locator('#deger')).toHaveText('17.848,85 TL');

  await page.getByRole('button', { name: 'Altın ve ziynet' }).click();
  await page.getByRole('button', { name: 'Altın takı', exact: true }).click();
  await alan(page, 'miktar').fill('163,6'); await alan(page, 'kiymet').fill('6.150,0000');
  await expect(page.locator('#deger')).toHaveText('—');
  await expect(page.locator('#durum')).toContainText('Külçe düşümü');
  await alan(page, 'ayar').selectOption('22'); await alan(page, 'kulceFiyat').fill('5.900');
  await expect(page.locator('#deger')).toHaveText('1.634.220,03 TL');
  await page.getByRole('button', { name: 'Düşümsüz, matrahı doğruladım' }).click();
  await expect(page.locator('#deger')).toHaveText('1.811.052,00 TL');

  await page.getByRole('button', { name: 'Alanları temizle' }).click();
  await page.getByRole('button', { name: 'GK 235/3' }).click();
  await alan(page, 'birim').selectOption('adet'); await page.getByText('Toplam', { exact: true }).click();
  await airwrap(page);
  await expect(page.locator('#iki-kat-sonuc')).toContainText('15.380,00 TL');
});

test('KEMT’e aktarılan kalem aynı değeri verir ve KEMT’in kendi hesabıyla örtüşür', async ({ page }) => {
  await page.goto('/hesap/');
  await airwrap(page); await page.locator('#ekle').click();
  await page.getByRole('button', { name: 'KEMT varakasına aktar' }).click();
  await expect(page).toHaveURL(/\/kemt\/$/);
  await expect(page.locator('#screen-summary')).toContainText('18.690,00');
  await page.getByRole('button', { name: '1. kalemi hesapla' }).click();
  await expect(page.locator('#calc-preview')).toContainText('18.690,00');
  await expect(page.locator('#calc-error')).toBeHidden();
});

test('Telefon: taşma yok, tek elle ekleme çubuğu, “Tümü” menüsü ve dağılım penceresi', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await page.goto('/hesap/'); await airwrap(page);
  await expect(page.locator('#cubuk-deger')).toHaveText('18.690,00 TL');
  const sigar = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  expect(await sigar()).toBeTruthy();
  await page.getByRole('button', { name: 'Ekle', exact: true }).click();
  await expect(page.locator('#kalem-tablo tbody tr')).toHaveCount(1);
  expect(await sigar()).toBeTruthy();
  await airwrap(page);
  await page.getByRole('button', { name: 'Vergi dağılımını aç' }).click();
  await expect(page.locator('#dagilim')).toContainText('3.115,00 TL');
  await page.locator('#dagilim-kapat').click();
  await page.getByRole('button', { name: 'Tümü' }).click();
  await expect(page.getByRole('navigation', { name: 'Mobil gezinme' }).getByRole('link', { name: 'Taşıt' })).toBeVisible();
});

test('Hareket azaltma tercihinde animasyon çalışmaz; baskıda tablo ve dayanaklar var', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/hesap/'); await airwrap(page);
  expect(await page.locator('.katman').first().evaluate(e => getComputedStyle(e).animationName)).toBe('none');
  await page.locator('#ekle').click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#kalem-tablo')).toBeVisible();
  await expect(page.locator('#baski-ayrinti')).toContainText('3350 sayılı');
  await expect(page.locator('#kalem')).toBeHidden();
});

test('Menşe seçilmiş kalem KEMT’e haber verilerek Diğer Ülkeler oranıyla geçer', async ({ page }) => {
  await page.goto('/hesap/'); await airwrap(page);
  await page.locator('#ek-alan summary').click();
  await alan(page, 'mense').selectOption('Almanya');
  await alan(page, 'atr').selectOption('var');
  await alan(page, 'belgeOnay').check();
  await expect(page.locator('#deger')).toHaveText('14.084,40 TL', { timeout: 20000 });
  await page.locator('#ekle').click();
  await page.getByRole('button', { name: 'KEMT varakasına aktar' }).click();
  await expect(page.locator('#bildirim')).toContainText('Diğer Ülkeler oranıyla');
  await page.getByRole('button', { name: 'Aktar', exact: true }).click();
  await expect(page).toHaveURL(/\/kemt\/$/);
  await expect(page.locator('#screen-summary')).toContainText('18.690,00');
});

test('Elle yazılmamış tarih eski günde kalmaz; elle yazılan ve listedeki kalemin tarihi korunur', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-31T12:00:00+03:00'));
  await page.goto('/hesap/');
  await airwrap(page); await page.locator('#ekle').click();
  await airwrap(page);
  await page.clock.setFixedTime(new Date('2027-01-02T12:00:00+03:00'));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(alan(page, 'tarih')).toHaveValue('2027-01-02');
  await page.reload();
  await expect(alan(page, 'tarih')).toHaveValue('2027-01-02');
  await expect(page.locator('#deger')).toHaveText('—');
  await expect(page.locator('#notlar')).toContainText('31 Ocak 2027 dahil');
  await expect(page.locator('#kalem-tablo tbody tr')).toContainText('18.690,00');
  await page.locator('#ek-alan summary').click();
  await alan(page, 'tarih').fill('2026-12-15');
  await page.reload();
  await expect(alan(page, 'tarih')).toHaveValue('2026-12-15');
  await expect(page.locator('#deger')).toHaveText('18.690,00 TL');
});

test('Damping ve korunma önlemi sonucun yanında haber verilir, tutara eklenmez', async ({ page }) => {
  await page.goto('/hesap/');
  await airwrap(page);
  await expect(page.locator('#durum')).toHaveText('Bütün vergiler belirli');
  await expect(page.locator('#onlem')).toBeHidden();
  await alan(page, 'ad').fill('Kakao yağı'); await alan(page, 'gtip').fill('1804.00.00.00.00'); await alan(page, 'kiymet').fill('100000');
  await expect(page.locator('#onlem')).toContainText('Malezya');
  await expect(page.locator('#onlem summary')).toHaveText('Damping veya telafi edici vergi var; bu hesaba girmedi');
  await expect(page.locator('#durum')).toHaveText('Vergiler belirli; ek önlem hesaba girmedi');
  await expect(page.locator('#deger')).toHaveText('108.777,00 TL');
  await page.locator('#ekle').click();
  await expect(page.locator('#kalem-tablo tbody tr')).toContainText('önlemi var; hesaba girmedi');
  await expect(page.locator('#onlem')).toBeHidden();
});

test('Aynı kalem KEMT’e ikinci kez uyarısız aktarılmaz; 235/3 işareti Genel’e taşınmaz', async ({ page }) => {
  await page.goto('/hesap/');
  await page.locator('[data-mod=gk235]').click(); await expect(page.locator('#iki-kat')).toBeChecked();
  await page.locator('[data-mod=genel]').click(); await expect(page.locator('#iki-kat')).not.toBeChecked();
  await airwrap(page); await page.locator('#ekle').click();
  await page.locator('#kemt-aktar').click(); await page.waitForURL('**/kemt/');
  const adet = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('saw-gumruk-kemt-tab-draft-v1')).rows.filter(r => r.description).length);
  await expect.poll(adet).toBe(1);
  await page.goto('/hesap/');
  await page.locator('#kemt-aktar').click();
  await expect(page.locator('#bildirim')).toContainText('1 kalem KEMT belgesinde zaten var');
  expect(await adet()).toBe(1);
  await page.getByRole('button', { name: 'Yine de aktar' }).click(); await page.waitForURL('**/kemt/');
  await expect.poll(adet).toBe(2);
});

test('Telefonun kültür kesintisi oranı girilince otomatik matrahlar kaybolmaz', async ({ page }) => {
  await page.goto('/hesap/');
  await alan(page, 'gtip').fill('8517.13.00.00.00');
  await alan(page, 'kiymet').fill('10000');
  const gir = (ad,oran) => page.getByLabel(ad + ' oranı (%)',{exact:true}).fill(oran);
  for (const [ad,oran] of [['GV','5'],['İGV','0'],['TRT bandrolü','12'],['KDV','20']]) await gir(ad,oran);
  const tutar = ad => page.getByLabel(ad + ' tutarı (TL)',{exact:true});
  await tutar('ÖTV').fill('5000');
  await gir('Kültür kesintisi','1,2');
  await expect(tutar('Kültür kesintisi')).toHaveValue('120,00');
  await expect(tutar('TRT bandrolü')).toHaveValue('1.274,40');
  await expect(tutar('ÖTV')).toHaveValue('5000');
  await expect(tutar('KDV')).toHaveValue('3.378,88');
  const matrah = ad => page.getByLabel(ad + ' matrahı (TL)',{exact:true});
  await expect(matrah('Kültür kesintisi')).toHaveAttribute('placeholder','10.000,00');
  await expect(matrah('KDV')).toHaveAttribute('placeholder','16.894,40');
});

test('Gümrüklenmiş değer mobilde ana formu doldurur, temizlenince normal hesap döner', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/hesap/');
  const hedef = page.getByLabel('Gümrüklenmiş değer (TL)', {exact:true});
  await expect(hedef).toBeVisible();
  await hedef.fill('1.500,00');
  await expect(page.locator('#cif-onhesap-durum')).toContainText('12 haneli GTİP');
  await hedef.clear();
  await alan(page,'gtip').fill('8516.32.00.00.11');
  await alan(page,'kiymet').fill('1000');
  await expect(page.locator('#deger')).not.toHaveText('—');
  const onceki = await page.locator('#deger').textContent();
  await hedef.fill('1.500,00');
  await expect(alan(page,'kiymet')).toHaveValue('882,82');
  await expect(alan(page,'kiymet')).toHaveAttribute('readonly','');
  await expect(page.locator('#deger')).toHaveText('1.500,00 TL');
  await expect(page.locator('#vergi-toplam')).toHaveText('Vergi toplamı: 617,18 TL');
  await expect(page.getByLabel('KDV tutarı (TL)',{exact:true})).not.toHaveValue('');
  await expect(page.locator('#durum')).toContainText('ön hesap');
  await expect(page.locator('#ekle')).toBeDisabled();
  await expect(page.locator('#mobil-ekle')).toBeDisabled();
  await expect(page.locator('#kalem-bos')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await hedef.clear();
  await expect(alan(page,'kiymet')).not.toHaveAttribute('readonly','');
  await expect(alan(page,'kiymet')).toHaveValue('1.000,00');
  await expect(page.locator('#deger')).toHaveText(onceki);
  await expect(page.locator('#ekle')).toBeEnabled();
  await expect(page.locator('#mobil-ekle')).toBeEnabled();
});

test('Tarih, GK 235/3 veya geçersiz GTİP eski CIF ve vergi toplamını temizler', async ({page}) => {
  await page.goto('/hesap/');
  await alan(page,'gtip').fill('8516.32.00.00.11');
  await page.getByLabel('Gümrüklenmiş değer (TL)', {exact:true}).fill('1.500');
  await expect(alan(page,'kiymet')).toHaveValue('882,82');
  await page.locator('#iki-kat').check();
  await expect(page.locator('#cif-onhesap-durum')).toContainText('GK 235/3');
  await expect(alan(page,'kiymet')).toHaveValue('');
  await expect(page.locator('#vergi-toplam')).toHaveText('Vergi toplamı: —');
  await page.locator('#iki-kat').uncheck();
  await expect(alan(page,'kiymet')).toHaveValue('882,82');
  await page.locator('#ek-alan > summary').press('Enter');
  await alan(page,'tarih').fill('2028-01-05');
  await expect(page.locator('#cif-onhesap-durum')).toContainText('tarife cetveli doğrulanmadı');
  await expect(alan(page,'kiymet')).toHaveValue('');
  await expect(page.locator('#deger')).toHaveText('—');
  await alan(page,'tarih').fill('2026-12-22');
  await alan(page,'gtip').fill('999999999999');
  await expect(page.locator('#cif-onhesap-durum')).toContainText('tarife cetvelinde geçerli değil');
  await expect(alan(page,'kiymet')).toHaveValue('');
});


test('Vergi Masası: 4015.12 eldiven KDV’si ancak nitelik seçilince hesaplanır', async ({page})=>{
  await page.goto('/hesap/');
  await alan(page,'gtip').fill('4015.12.00.00.11');
  await alan(page,'kiymet').fill('10000');
  const kdv=page.getByLabel('KDV tutarı (TL)', {exact:true});
  await expect(kdv).toHaveValue('');
  await expect(page.getByRole('button',{name:/Tıbbi cihaz yönetmeliği kapsamında eldiven/})).toBeVisible();
  await page.getByRole('button',{name:/Tıbbi cihaz yönetmeliği kapsamında eldiven/}).click();
  await expect(kdv).not.toHaveValue('');
  const once=await kdv.inputValue();
  await page.getByRole('button',{name:/Kapsam dışı eldiven/}).click();
  await expect(kdv).not.toHaveValue(once);
  const tl=s=>Number(s.replaceAll('.','').replace(',','.'));
  expect(Math.abs(tl(await kdv.inputValue())-2*tl(once))).toBeLessThanOrEqual(0.011);
  await alan(page,'gtip').fill('4015.12.00.00.19');
  await expect(kdv).toHaveValue('');
});
