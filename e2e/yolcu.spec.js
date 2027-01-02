import { test, expect } from './ortak.js';

test('Yolcu muayenesi: karar ağacı, ticari mahiyet, 235/3, 5607, terk, vergi, bilgi bankası, olay, mevzuat; ağ isteği ve hata yok', async ({ page }) => {
  const hatalar = [], istekler = [];
  page.on('pageerror', e => hatalar.push(e.message));
  page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('request', r => { if (r.method() !== 'GET') istekler.push(r.url()); });
  await page.goto('/yolcu/');
  await expect(page.locator('[role=tab]')).toHaveCount(9);

  // Yeşil hatta ikinci telefon → 235/3
  await page.selectOption('[name=hat]', 'yesil');
  await page.selectOption('[name=telefonHakki]', '1');
  await page.selectOption('.esya [name=tur]', 'ek9:telefon');
  await page.fill('.esya [name=miktar]', '1');
  await page.click('#islem-form button[type=submit]');
  await expect(page.locator('#islem-sonuc .secenekler')).toContainText('Gümrük Kanunu 235/3');
  await expect(page.locator('#islem-sonuc')).toContainText('Gümrüğe terk edilmiş sayılma');
  await expect(page.locator('#islem-sonuc .zincir')).toContainText('Genelge');

  // Kırmızı hatta 900 € tablet (AB) → tek ve maktu
  await page.click('#islem-form button[type=reset]');
  await page.selectOption('[name=hat]', 'kirmizi');
  await page.selectOption('[name=beyanDogru]', '1');
  await page.selectOption('[name=ulke]', 'Almanya');
  await page.fill('[name=kur]', '45');
  await page.selectOption('.esya [name=tur]', 'grup:elektronik');
  await page.fill('.esya [name=miktar]', '1');
  await page.fill('.esya [name=kiymet]', '40500');
  await page.click('#islem-form button[type=submit]');
  await expect(page.locator('#islem-sonuc .secenekler')).toContainText('Tek ve maktu vergi');
  await expect(page.locator('#islem-sonuc')).toContainText('6.345,00 TL'); // (40500 − 19350) × %30
  await page.selectOption('[name=beyanDogru]', '0');
  await page.click('#islem-form .yolcu-gosterge summary');
  await page.selectOption('#islem-form [name=satisBelirtisi]', '1');
  await page.click('#islem-form button[type=submit]');
  await expect(page.locator('#islem-sonuc .secenekler')).toContainText('Ek inceleme gerekli');
  await expect(page.locator('#islem-sonuc')).toContainText('ilgili bendin tüm koşullarını');

  // Ticari mi
  await page.click('#t-ticari');
  await page.selectOption('#ticari-form [name=grup]', 'saat');
  await page.fill('#ticari-form [name=miktar]', '15');
  await page.fill('#ticari-form [name=ayniModel]', '15');
  await page.selectOption('#ticari-form [name=satisBelirtisi]', '1');
  await page.click('#ticari-form button[type=submit]');
  await expect(page.locator('#ticari-sonuc .sonuc-baslik')).toHaveText(/kuvvetli/);

  await page.click('#t-g2353'); await expect(page.locator('#g2353 details:not(.ceza-karar-rehberi)')).toHaveCount(12);
  await page.click('#t-k5607'); await page.click('[data-senaryo=D]');
  await expect(page.locator('#senaryo-sonuc')).toContainText('Cumhuriyet savcılığına');
  await page.click('[data-senaryo=C]'); await expect(page.locator('#senaryo-sonuc')).toContainText('235/3');
  await page.click('#t-terk'); await expect(page.locator('#terk details')).toHaveCount(4);

  // Vergi: GTİP’ten oran
  await page.click('#t-vergi');
  await page.fill('#v-gtip', '610910000000');
  await expect(page.locator('#v-GV')).toHaveValue('12');
  await page.fill('#v-cif', '10000');
  await page.click('#v-hesapla');
  await expect(page.locator('.vergi-tablo .toplam')).toBeVisible();

  await page.click('#t-sss');
  const sayi = Number((await page.locator('#sss-sayi').textContent()).split(' ')[0]);
  expect(sayi).toBeGreaterThanOrEqual(100);

  await page.click('#t-olaylar');
  await expect(page.locator('#olay-liste .olay')).toHaveCount(42);
  const y1 = page.locator('#olay-y1');
  await y1.locator('input[value=g2353]').check();
  await y1.locator('button.cevap').click();
  await expect(y1.locator('.olay-cevap')).toContainText('Doğru');

  await page.click('#t-mevzuat');
  await page.fill('#ara-q', '235/3'); await page.click('#ara-form button');
  await expect(page.locator('#ara-sonuc details').first()).toContainText('m.235/3');
  await page.locator('#ara-sonuc .ref').first().click();
  await expect(page.locator('details.madde[open]')).toContainText('m.235/3');
  await expect(page.locator('#celiskiler')).toContainText('%18');

  expect(istekler).toEqual([]);
  expect(hatalar).toEqual([]);
});

test('Atıfa tıklanınca maddenin resmî metni yerinde açılır; atıf yapılan fıkra vurgulanır', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', e => hatalar.push(e.message));
  await page.goto('/yolcu/#g2353');
  const r = page.locator('#g2353 [data-ref="kanun:m.235/3"]').first();
  await r.click();
  const panel = page.locator('.atif-panel[data-ref="kanun:m.235/3"]');
  await expect(panel).toBeVisible();
  await expect(panel.locator('.atif-fikra').first()).toContainText('iki kat');
  await expect(r).toHaveAttribute('aria-expanded', 'true');
  await r.click(); await expect(panel).toHaveCount(0);           // ikinci tıklama kapatır
  // Ek-9 atfı: liste
  await page.click('#t-sss');
  const s = page.locator('#sss-b1');
  await s.locator(':scope > summary').click();
  await s.locator('[data-ref="ek9:B"]').first().click();
  await expect(page.locator('.atif-panel .ek9-mini')).toBeVisible();
  // Mevzuat sekmesindeki madde kutusunda resmî metin
  await page.goto('/tasit/');
  const m = page.locator('#m-kanun-m_238');
  await m.locator(':scope > summary').click();
  await m.locator('details.resmi-metin > summary').click();
  await expect(m.locator('.resmi-metin-govde')).toContainText('Madde 238');
  expect(hatalar).toEqual([]);
});

test('Yolcu: Ek-9 dışı eşya Avro kıymetle girilir; karar ağacında 5607 adımı var', async ({ page }) => {
  await page.addInitScript(() => { window.kurYok = true; }); // Kur gelmezse hesap Avro üzerinden yapılır.
  await page.goto('/yolcu/');
  await page.selectOption('select[name=hat]', 'yesil');
  await page.selectOption('#esyalar select[name=tur]', 'grup:elektronik');
  await page.fill('#esyalar [name=miktar]', '1'); await page.fill('#esyalar [name=kiymet]', '900');
  await page.selectOption('#esyalar select[name=pb]', 'Avro');
  await page.click('#islem-form button[type=submit]');
  await expect(page.locator('#islem-sonuc')).toContainText('Toplam 900,00 Avro');
  await expect(page.locator('#islem-sonuc .adimlar')).toContainText('5607 sayılı Kanun uygulanır mı?');
  await expect(page.locator('#islem-sonuc .adimlar')).toContainText('GK 235/3');
});

test('Kırmızı hatta yanlış beyan ve aldatma şüphesi muafiyet veya otomatik adli işlem üretmez', async ({ page }) => {
  await page.goto('/yolcu/');
  await page.selectOption('[name=hat]', 'kirmizi');
  await page.selectOption('[name=beyanDogru]', '0');
  await page.selectOption('[name=aldatici]', '1');
  await page.selectOption('.esya [name=tur]', 'grup:elektronik');
  await page.fill('.esya [name=miktar]', '1');
  await page.fill('.esya [name=kiymet]', '100');
  await page.selectOption('.esya [name=pb]', 'Avro');
  await page.click('#islem-form button[type=submit]');
  const sonuc = page.locator('#islem-sonuc');
  await expect(sonuc.locator('.adimlar')).toContainText('beyan ile bulunan eşya farklı');
  await expect(sonuc.locator('.adimlar')).toContainText('ödenmesi gereken gümrük vergilerinin');
  await expect(sonuc.locator('.secenekler')).toContainText('Ek inceleme gerekli');
  await expect(sonuc.locator('.secenekler')).not.toContainText('Muafiyet uygulanması');
  await expect(sonuc.locator('.secenekler')).not.toContainText('adli işlem');
  await expect(sonuc).toContainText('İnceleme tamamlanmadan muafiyet veya teslim sonucu gösterilmez.');
  await expect(sonuc).not.toContainText('Yeşil hatta yakalanan eşyada');
});

test('Ek-9: aynı tür iki alkollü içki satırı bir hakkı paylaşır', async ({ page }) => {
  await page.goto('/yolcu/');
  await page.selectOption('[name=hat]', 'yesil');
  await page.fill('[name=yas]', '30');
  await page.selectOption('.esya [name=tur]', 'ek9:alkol-yuksek');
  await page.fill('.esya [name=miktar]', '0.75');
  await page.click('#islem-form button[type=submit]');
  await expect(page.locator('#islem-sonuc')).toContainText('Ek-9 sınırı içinde');
  await page.click('#esya-ekle');
  const yeni = page.locator('.esya').nth(1);
  await yeni.locator('[name=tur]').selectOption('ek9:alkol-yuksek');
  await yeni.locator('[name=miktar]').fill('0,75');
  await page.click('#islem-form button[type=submit]');
  await expect(page.locator('#islem-sonuc')).toContainText('0,5 litre fazla');
  await expect(page.locator('#islem-sonuc')).toContainText('2 kalem birlikte değerlendirildi');
});

test('235/3 Rehberi: açıklama içindeki madde numarası, maddeyi sayfadan ayrılmadan altında açar', async ({ page }) => {
  await page.goto('/yolcu/#g2353');
  const kutu = page.locator('#g2353 .sss-madde', { hasText: 'Yeşil hattan geçmenin hukuki anlamı' });
  await kutu.locator('summary').first().click();
  await expect(kutu).toContainText('“Gümrüğe tabi eşyam yoktur” demiş sayılır');
  await kutu.locator('[data-ref="yonetmelik:m.178/2"]').click();
  const not = kutu.locator('.atif-panel');
  await expect(not.locator('.atif-baslik')).toContainText('Gümrük Yönetmeliği m.178/2');
  await expect(not.locator('.atif-fikra').first()).toContainText('eşyanın teslim edildiği kabul edilir');
  await expect(not.locator('.resmi-metin-govde').first()).not.toContainText('cezai işlem');
  await not.locator('.madde-tamami > summary').click();
  await expect(not.locator('.madde-tamami')).toContainText('cezai işlem yapılır');
  await expect(not).toHaveCount(1);
  await not.locator('[data-atif-kapat]').click();
  await expect(kutu.locator('.atif-panel')).toHaveCount(0);
  await expect(page).toHaveURL(/#g2353$/);
});

test('Yolcu Ek-9: yaş bilinmezken tütün muafiyeti kesinleşmez', async ({ page }) => {
  await page.goto('/yolcu/');
  await page.selectOption('[name=hat]', 'yesil');
  await page.selectOption('.esya [name=tur]', 'ek9:sigara');
  await page.fill('.esya [name=miktar]', '200');
  const sonuc = page.locator('#islem-sonuc');
  await page.click('#islem-form button[type=submit]');
  await expect(sonuc).toContainText('yolcunun tamamladığı yaşı gir');
  await expect(sonuc).not.toContainText('Sigara: Ek-9 sınırı içinde');
  await page.fill('#islem-form [name=yas]', '18');
  await page.click('#islem-form button[type=submit]');
  await expect(sonuc).toContainText('Ek-9 sınırı içinde');
});
