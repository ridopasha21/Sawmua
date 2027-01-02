import { expect, test } from './ortak.js';

test.beforeEach(async ({ page }) => { page.hatalar = []; page.on('pageerror', e => page.hatalar.push(e.message)); });
test.afterEach(async ({ page }) => { expect(page.hatalar).toEqual([]); });
const tasma = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('Ne sormalı: eşya adından soruya, cevaplardan koda', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kart/');
  await page.locator('#q').fill('klima');
  await page.getByRole('button', { name: 'Ne sormalı: 84.15' }).click();
  await expect(page.locator('#soru .soru-poz')).toContainText('84.15');
  for (let i = 0; i < 12 && !(await page.locator('#soru .soru-kodlar').count()); i++) {
    const once = await page.locator('#soru .soru-yol li').count();
    await page.locator('#soru .soru-secenek button').first().click();
    await expect(page.locator('#soru .soru-yol li')).toHaveCount(once + 1);
  }
  await expect(page.locator('#soru .soru-kodlar a').first()).toContainText('8415.');
  const adim = await page.locator('#soru .soru-yol li').count();
  await page.getByRole('button', { name: 'Bir soru geri' }).click();
  await expect(page.locator('#soru .soru-yol li')).toHaveCount(adim - 1);
  expect(await tasma(page)).toBe(0);
});

test('Ne sormalı: sınıflandırma vergisi aynı kodları da tek koda kadar ayırır', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kart/');
  await page.locator('#q').fill('8501');
  await page.getByRole('button', { name: 'Ne sormalı: 85.01' }).click();
  await expect(page.getByRole('button', { name: 'Sınıflandırma', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#soru .soru-notlar summary').click();
  await expect(page.locator('#soru .soru-notlar')).toContainText('Fasıl 85 notu');
  for (let i = 0; i < 12 && !(await page.locator('#soru .soru-kodlar').count()); i++) {
    const once = await page.locator('#soru .soru-yol li').count();
    await page.locator('#soru .soru-secenek button').first().click();
    await expect(page.locator('#soru .soru-yol li')).toHaveCount(once + 1);
  }
  await expect(page.locator('#soru .soru-kodlar li')).toHaveCount(1);
  expect(await tasma(page)).toBe(0);
  await page.getByRole('button', { name: 'Gerekçeyi yaz' }).click();
  await expect(page.locator('#gerekce-kap')).toBeInViewport();
  await expect(page.locator('#gerekce')).toContainText('Kural 1 · Pozisyon metni ve notlar');
  expect(await tasma(page)).toBe(0);
});

test('Gerekçe: öbür pozisyonun notları gelir, Kural 1 onayı yenilenir; eski tarih kendi cetvelini okur', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000011#gerekce-kap');
  const onay = page.locator('.g-kutu', { hasText: 'Kontrol ettim:' }).locator('input');
  await onay.check();
  await page.locator('#g-karsi').fill('961511000000'); await page.locator('#g-karsi').blur();
  await expect(page.locator('.g-poz')).toContainText('96.15');
  await expect(onay).not.toBeChecked();
  await expect(page.locator('.g-tumnot summary')).toContainText('Fasıl 96');
  await onay.check();
  await page.goto('/kart/?gtip=851632000011&tarih=2026-12-20#gerekce-kap');
  await expect(page.locator('#gerekce-kagit')).toContainText('2026 Türk Gümrük Tarife Cetveli');
  await page.goto('/kart/?gtip=851632000011&tarih=2025-06-20#gerekce-kap');
  await expect(page.locator('#gerekce .degisim').first()).toContainText('doğrulanmadı');
  await expect(page.locator('#gerekce-kagit')).not.toContainText('2027');
  await page.goto('/kart/?gtip=851632000011&tarih=2022-02-01#gerekce-kap');
  await expect(page.locator('#gerekce-kagit')).toContainText('29.03.2022 tarihinde yürürlüğe girdi; işlem tarihi için doğrulanmadı');
});

test('Gerekçe: eşya ya da aday değişince teyit ve not taşınmaz; eksik gerekçe çıktıda ve kopyada yazar', async ({ page }) => {
  await page.addInitScript(() => { window.print = () => {}; navigator.clipboard.writeText = async t => { window.kopya = t; }; });
  await page.goto('/kart/?gtip=851632000011#gerekce-kap');
  const onay = page.locator('.g-kutu', { hasText: 'Kontrol ettim:' }).locator('input'), kagit = page.locator('#gerekce-kagit');
  await page.locator('#g-esya').fill('Saç maşası');
  await page.locator('#g-karsi').fill('961511000000');
  await expect(page.locator('.g-tumnot summary')).toContainText('Fasıl 96');
  await page.locator('.g-tumnot summary').click();
  await page.locator('.g-tumnot [data-not="Fasıl 96 notu#1"] input').check();
  await expect(kagit).toContainText('Fasıl 96 notu');
  await onay.check();
  await page.getByLabel('Birden çok pozisyona girebiliyor').check();
  await page.getByLabel('Sonuç vermiyor; pozisyonlar eşit derecede özel').check();
  await page.getByLabel('Sonuç vermiyor; esas nitelik belirlenemiyor').check();
  await page.locator('.g-kutu', { hasText: 'Kural 3 (c)' }).locator('input').check();
  await expect(page.locator('.g-eksik')).toContainText('96.15 daha sonra');
  await page.locator('#g-karsi').fill('');
  await expect(onay).not.toBeChecked();
  await expect(kagit).not.toContainText('Fasıl 96 notu');
  await expect(kagit).not.toContainText('Kural 3');
  await onay.check(); await page.getByLabel('Tek pozisyona götürüyor').check();
  await page.locator('#g-esya').fill('Saç kurutma makinesi');
  await expect(onay).not.toBeChecked();
  await page.getByRole('button', { name: 'Metni kopyala' }).click();
  expect(await page.evaluate(() => window.kopya)).toContain('Durum: tamamlanmadı');
  await page.getByRole('button', { name: 'Yazdır / PDF kaydet' }).click();
  await expect(page.locator('#gerekce-cikti')).toContainText('Durum: tamamlanmadı');
  await page.getByRole('button', { name: 'Kararlarıma ekle' }).click();
  await expect(page.locator('#karar-liste')).toContainText('Tamamlanmamış gerekçe.');
});

test('Gerekçe: izahnamesi okunamayan kod doğrulanmadı, 99. fasıl kapsam dışı yazar', async ({ page }) => {
  await page.route('**/tarife/izahname/85.json', r => r.abort());
  await page.goto('/kart/?gtip=851632000011#gerekce-kap');
  await expect(page.locator('#gerekce-kagit')).toContainText('aslından kontrol edilmedi, doğrulanmadı');
  await page.goto('/kart/?gtip=990500000000#gerekce-kap');
  await expect(page.locator('#gerekce-kagit')).toContainText('Kapsam dışı: 99. fasıl');
  await expect(page.locator('.g-eksik')).not.toContainText('İzahname');
});

test('Ne sormalı: vergi kaydı olmayan yılda cetvel okunur, vergi uydurulmaz', async ({ page }) => {
  await page.goto('/kart/?tarih=2023-05-05');
  await page.locator('#tarih').fill('2023-05-05');
  await page.locator('#q').fill('8501');
  await page.getByRole('button', { name: 'Ne sormalı: 85.01' }).click();
  await expect(page.locator('#soru .soru-secenek button').first()).toContainText('Vergi doğrulanmadı');
  await expect(page.locator('#soru')).toContainText('2023 vergi, belge ve önlem kayıtları sitede yok');
  await expect(page.locator('#soru')).not.toContainText('2023 cetveli sitede yok');
});

test('Gerekçe: fasıl notu yüklenemezse “not yok” denmez', async ({ page }) => {
  await page.route('**/tarife/fasil/85.json', r => r.abort());
  await page.goto('/kart/?gtip=851632000011#gerekce-kap');
  await expect(page.locator('#gerekce .degisim').first()).toContainText('yüklenemedi');
  await expect(page.locator('#gerekce')).not.toContainText('Bu bölüm ve fasılda not yok');
});

test('Kararlarım: saklar, aramada hatırlatır, farklı kodda uyarır, kişi bilgisini almaz', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000011#tum-bilgiler');
  await expect(page.locator('#karar-gtip')).toHaveValue('8516.32.00.00.11');
  await page.locator('#karar-ad').fill('Isıtmalı saç düzleştirici');
  await page.locator('#karar-neden').fill('Yolcu 12345678901');
  await page.getByRole('button', { name: 'Kararı sakla' }).click();
  await expect(page.locator('#karar-durum')).toContainText('kimlik numarası');
  await page.locator('#karar-neden').fill('Elektrikle ısınır, kıvırma için de kullanılır.');
  await page.getByRole('button', { name: 'Kararı sakla' }).click();
  await expect(page.locator('#karar-liste')).toContainText('Isıtmalı saç düzleştirici');
  await expect(page.locator('#karar-not')).toContainText('Bu kodu daha önce verdin');
  await page.locator('#karar-ad').fill('Saç düzleştirici ısıtmalı');
  await page.locator('#karar-gtip').fill('8516.31.00.00.19');
  await page.getByRole('button', { name: 'Kararı sakla' }).click();
  await expect(page.locator('.karar-uyari')).toContainText('8516.32.00.00.11');
  await page.getByRole('button', { name: 'Vazgeç' }).click();
  await expect(page.locator('#karar-liste > li')).toHaveCount(1);
  await page.reload();
  await page.locator('#q').fill('saç düz');
  await expect(page.locator('#oneriler')).toContainText('Geçen sefer');
});

test('Gerekçe sayfası: seçilenleri toplar, yalnız kendini yazdırır, karara eklenir', async ({ page }) => {
  await page.addInitScript(() => { window.print = () => { window.yazdi = true; }; });
  await page.goto('/kart/?gtip=851632000011#tum-bilgiler');
  await page.locator('#gerekce-kap > summary').click();
  await expect(page.locator('.g-eksik')).toContainText('Eşyanın tanımı yazılmadı');
  await page.locator('#g-esya').fill('Elektrikle ısınan saç düzleştirme cihazı');
  await page.locator('#g-deger').fill('Isıyla şekil verir.');
  await page.locator('#g-karsi').fill('8516.31.00.00.19');
  await page.locator('#g-neden').fill('Hava üflemez, kurutmaz.');
  await expect(page.locator('#gerekce-kagit')).toContainText('Ayrım “');
  // Kural 1 ve 6 kullanıcı işaretlemeden sayfaya yazılmaz; 2–4 yalnız gerekince açılır.
  await expect(page.locator('#gerekce-kagit')).not.toContainText('Genel yorum kuralları');
  await expect(page.locator('.g-eksik')).toContainText('Kural 6');
  await page.locator('.g-kutu', { hasText: 'Kontrol ettim:' }).locator('input').check();
  await expect(page.getByText('Kural 3 (a): daha özel tanım var mı?')).toHaveCount(0);
  await page.getByLabel('Birden çok pozisyona girebiliyor').check();
  await expect(page.getByText('Kural 3 (a): daha özel tanım var mı?')).toBeVisible();
  await expect(page.getByText('Kural 3 (b): esas niteliği ne veriyor?')).toHaveCount(0);
  await expect(page.locator('#gerekce-kagit')).toContainText('Durum: tamamlanmadı');
  await page.getByLabel('Tek pozisyona götürüyor').check();
  await page.locator('.g-kutu', { hasText: 'Karşılaştırdım:' }).locator('input').check();
  await page.getByLabel('Eşya örneklerde yok').check();
  await expect(page.locator('#gerekce-kagit')).toContainText('tek başına dışlama nedeni değildir');
  await expect(page.locator('.g-eksik')).toBeHidden();
  await expect(page.locator('#gerekce-kagit')).not.toContainText('tamamlanmadı');
  await expect(page.locator('#gerekce')).toContainText('ABD CROSS H157778', { timeout: 15000 });
  await page.locator('.g-kutu', { hasText: 'H157778' }).locator('input').check();
  await expect(page.locator('#gerekce-kagit')).toContainText('H157778');
  await expect(page.locator('#gerekce-kagit')).not.toContainText(/taslak|resmî değildir|undefined/i);
  // Başka koda bakıp dönünce yazılanlar durur.
  await page.locator('#sonraki').click();
  await expect(page.locator('#g-deger')).toHaveValue('');
  await page.locator('#onceki').click();
  await expect(page.locator('#g-deger')).toHaveValue('Isıyla şekil verir.');
  await page.getByRole('button', { name: 'Yazdır / PDF kaydet' }).click();
  expect(await page.evaluate(() => window.yazdi)).toBe(true);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#gerekce-cikti')).toBeVisible();
  await expect(page.locator('#workspace')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('button', { name: 'Kararlarıma ekle' }).click();
  await expect(page.locator('#gerekce-cikti')).toHaveCount(0);
  await expect(page.locator('#karar-liste')).toContainText('Elektrikle ısınan saç düzleştirme cihazı');
});

test('KEMT ikinci göz: tuhaflıkta ilk yazdırma durur, onaylayınca yazdırır, çıktıya yazılmaz', async ({ page }) => {
  await page.addInitScript(() => { window.sayi = 0; window.print = () => { window.sayi++; }; });
  await page.goto('/kemt/');
  for (const kod of ['611020990011', '611030990011']) {
    await page.getByRole('button', { name: 'Kalem ekle', exact: true }).click();
    const d = page.locator('#row-dialog'), f = n => d.locator('input[name="' + n + '"]');
    await f('description').fill('Kazak'); await f('gtip').fill(kod); await f('quantity').fill('1'); await f('unit').fill('adet'); await f('manualTariff').check();
    await d.getByText('Ayrıntılı kıymet girişi', { exact: true }).click(); await f('cif').fill('1000');
    for (const k of ['gv', 'igv', 'otvTotal', 'kdv', 'trt', 'culture']) await f(k + '-amount').fill('0');
    await d.locator('#all-taxes').check();
    await d.getByRole('button', { name: 'Hesapla', exact: true }).click();
    await d.getByRole('button', { name: 'Kaydet', exact: true }).click();
  }
  await page.locator('#print').click();
  await expect(page.locator('#ikinci-goz')).toContainText('iki farklı GTİP');
  expect(await page.evaluate(() => window.sayi)).toBe(0);
  await expect(page.locator('#document')).not.toContainText('dikkat çekiyor');
  await page.getByRole('button', { name: 'Kontrol ettim, yazdır' }).click();
  expect(await page.evaluate(() => window.sayi)).toBe(1);
  await page.locator('#print').click();
  expect(await page.evaluate(() => window.sayi)).toBe(2);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#ikinci-goz')).toBeHidden();
});

test('Ustalık haritası: cevaplardan dolar, zayıf fasıldan tur açar, silinir', async ({ page }) => {
  await page.goto('/oyunlar/');
  await expect(page.locator('#ustalik')).toContainText('fasıl fasıl toplanır');
  await page.locator('[data-oyun=ayrim]').click();
  await page.locator('[data-konu="-1"]').click();
  await page.locator('.secenekler button').first().click();
  await page.getByRole('button', { name: 'Bütün oyunlar' }).click();
  await expect(page.locator('.ustalik-liste li')).toHaveCount(1);
  await page.evaluate(() => localStorage.setItem('sawmua-ustalik-v1', '{"85":"000","61":"111"}'));
  await page.reload();
  await expect(page.locator('.ustalik-liste li').first()).toContainText('Fasıl 85');
  await page.getByRole('button', { name: 'Zayıf fasıllarımdan sor' }).click();
  await expect(page.locator('#alan')).toContainText('Önce zayıf fasıllarından: 85');
  await page.getByRole('button', { name: 'Bütün oyunlar' }).click();
  await page.getByRole('button', { name: 'Haritayı sil' }).click();
  await page.getByRole('button', { name: 'Eminim, sil' }).click();
  await expect(page.locator('.ustalik-liste')).toHaveCount(0);
});
