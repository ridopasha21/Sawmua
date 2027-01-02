import { test, expect } from './ortak.js';

test.describe('Yabancı plakalı taşıtlar', () => {
  test('piramit, işlem rehberi, 185 gün, SSS, olay, arama; ağ isteği ve konsol hatası yok', async ({ page }) => {
    const hatalar = [], istekler = [];
    page.on('pageerror', e => hatalar.push(e.message));
    page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
    page.on('request', r => { if (r.method() !== 'GET') istekler.push(r.url()); });
    await page.goto('/tasit/');
    await expect(page.locator('[role=tab]')).toHaveCount(8);
    await expect(page.locator('.katman')).toHaveCount(5);
    await expect(page.locator('.katman-aciklayici')).toContainText('bağlayıcı değil');
    await page.locator('.katman[data-katman=teblig]').click();
    await expect(page.locator('#katman-ayrinti h3')).toContainText('Tebliğ');
    await expect(page.locator('#katman-ayrinti .kunye').first()).toContainText('22.04.2011');
    await page.locator('#katman-ayrinti .madde summary').first().click();
    await expect(page.locator('#katman-ayrinti .muayene').first()).toContainText('Muayenede nasıl uygulanır?');

    // Olay metninden işlem rehberine
    await page.click('#t-rehber');
    await page.fill('#olay-metin', 'Almanya’da ikamet eden Türk vatandaşı, son bir yılda 200 gün yurt dışında bulunmuş ancak getirmek istediği araç kardeşinin adına kayıtlı.');
    await page.click('#olay-ayristir');
    await expect(page.locator('#olay-bilesen')).toContainText('200 gün');
    await expect(page.locator('[name=malik]')).toHaveValue('vekalet');
    await page.click('#rehber-form button[type=submit]');
    await expect(page.locator('#rehber-sonuc .sonuc-baslik')).toHaveText('Ek bilgi gerekli');
    for (const h of ['Olayın özeti', 'Hukuki gerekçe', 'İşlem sırası', 'Kontrol edilecek belgeler', 'Dikkat edilecek hususlar', 'Resmî kaynak'])
      await expect(page.locator('#rehber-sonuc h3', { hasText: h })).toHaveCount(1);
    await page.selectOption('[name=kayitUlke]', 'ikamet');
    await page.selectOption('[name=vekaletBelgesi]', 'gecerli');
    await page.selectOption('[name=malikYerlesik]', '1');
    await page.selectOption('[name=mulkiyetBelgesi]', '1');
    await page.selectOption('[name=sigorta]', 'gecerli');
    await page.click('#rehber-form button[type=submit]');
    await expect(page.locator('#rehber-sonuc .sonuc-baslik')).toHaveText('Şartlar sağlanıyor');
    await expect(page.locator('#rehber-sonuc')).toContainText('730 gün');

    // 185 gün (Bakanlık SSS örneği)
    await page.locator('#hesap185 summary').click();
    await page.fill('#h-giris', '2023-03-07');
    await page.click('#seyahat-ekle');
    const s = page.locator('.seyahat');
    for (const [i, c, g] of [[0, '2022-03-07', '2022-06-05'], [1, '2022-09-15', '2022-12-14'], [2, '2023-01-21', '2023-03-07']]) {
      await s.nth(i).locator('.s-cikis').fill(c); await s.nth(i).locator('.s-giris').fill(g);
    }
    await page.click('#hesapla');
    await expect(page.locator('#h-sonuc')).toContainText('225 gün');

    // Süre aşımı
    await page.locator('#asim summary').click();
    await page.fill('#a-son', '2026-03-01'); await page.fill('#a-cikis', '2026-04-15');
    await page.click('#asim-hesapla');
    await expect(page.locator('#a-sonuc')).toContainText('241/4-g');
    await expect(page.locator('#a-sonuc')).toContainText('5.976 TL');

    // SSS
    await page.click('#t-sss');
    await expect(page.locator('#sss-sayi')).toHaveText(/^(\d+) soru$/);
    expect(Number((await page.locator('#sss-sayi').textContent()).split(' ')[0])).toBeGreaterThanOrEqual(60);
    await page.locator('#sss-kat [data-kat=B]').click();
    await expect(page.locator('.sss-grup h2')).toHaveText([/Kimler getiremez/]);

    // Örnek olay
    await page.click('#t-olaylar');
    await expect(page.locator('#olay-liste .olay')).toHaveCount(15);
    const o2 = page.locator('#olay-o2');
    await o2.locator('input[value=uygun]').check();
    await o2.locator('button.cevap').click();
    await expect(o2.locator('.secenek.yanlis')).toHaveCount(1);
    await expect(o2.locator('.secenek.dogru')).toContainText('sağlanmıyor');

    // Arama ve atıf bağlantısı
    await page.click('#t-arama');
    await page.locator('[data-hizli="238. madde"]').click();
    await expect(page.locator('#ara-sonuc h2').first()).toContainText('GK m.238');
    await expect(page.locator('#ara-sonuc .zincir').first()).toContainText('Muayenede kontrol');
    await page.locator('#ara-sonuc h2 .ref').first().click();
    const panel = page.locator('.atif-panel').first();
    await expect(panel.locator('.resmi-metin-govde')).toContainText('Madde 238');   // madde metni yerinde açılır
    await panel.locator('[data-atif-git]').click();
    await expect(page.locator('#t-piramit')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('details.madde[open]')).toContainText('m.238');

    expect(istekler).toEqual([]);
    expect(hatalar).toEqual([]);
  });
});

test('Taşıt: 2027 süre aşımı tutarı Seri 219’dan gelir, geçiş yılı tutarı kesinleştirilmez', async ({ page }) => {
  await page.goto('/tasit/');
  await page.click('#t-rehber');
  await page.locator('#asim summary').click();
  await page.fill('#a-son', '2027-03-01');
  await page.fill('#a-cikis', '2027-04-02');
  await page.click('#asim-hesapla');
  await expect(page.locator('#a-sonuc')).toContainText('7.636 TL');
  await expect(page.locator('#a-sonuc')).toContainText('Seri 219');
  await page.fill('#a-cikis', '2027-06-02');
  await page.fill('#a-vergi', '20000');
  await page.click('#asim-hesapla');
  await expect(page.locator('#a-sonuc')).toContainText('5.000 TL');
  await expect(page.locator('#a-sonuc')).toContainText('Tutar: 15.272 TL');
  await page.fill('#a-son', '2026-12-20');
  await page.fill('#a-cikis', '2027-01-05');
  await page.click('#asim-hesapla');
  await expect(page.locator('#a-sonuc')).toContainText('farklı yıllarda');
  await expect(page.locator('#a-sonuc')).not.toContainText('Tutar:');
});

test('185 gün: çakışmada yalnız tekil günler sayılır, kayıt düzeltilmeden rehbere aktarılamaz', async ({ page }) => {
  await page.goto('/tasit/');
  await page.click('#t-rehber');
  await page.locator('#hesap185 summary').click();
  await page.fill('#h-giris', '2026-06-01');
  const s = page.locator('.seyahat');
  for (const [i, c, g] of [[0, '2026-01-01', '2026-05-01'], [1, '2026-03-01', '2026-06-01']]) {
    await s.nth(i).locator('.s-cikis').fill(c);
    await s.nth(i).locator('.s-giris').fill(g);
  }
  await page.click('#hesapla');
  await expect(page.locator('#h-sonuc')).toContainText('151 gün (ön hesap)');
  await expect(page.locator('#h-sonuc')).toContainText('Seyahatler çakışıyor');
  await expect(page.locator('#rehbere-aktar')).toHaveCount(0);
  await s.nth(1).locator('.s-cikis').fill('2026-05-02');
  await page.click('#hesapla');
  await expect(page.locator('#h-sonuc')).toContainText('150 gün yurt dışında');
  await page.click('#rehbere-aktar');
  await expect(page.locator('#rehber-form [name=yurtdisiGun]')).toHaveValue('150');
});
