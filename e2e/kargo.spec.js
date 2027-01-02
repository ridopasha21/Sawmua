import { test, expect } from './ortak.js';

test('Hızlı kargo: ithalat ve ihracat yolu, vergi, anlatım, olay, mevzuat; hata, ağ yazması ve taşma yok', async ({ page }) => {
  const hatalar = [], istekler = [];
  page.on('pageerror', e => hatalar.push(e.message));
  page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('request', r => { if (r.method() !== 'GET') istekler.push(r.url()); });
  await page.goto('/kargo/');
  await expect(page.locator('[role=tab]')).toHaveCount(10);
  const sonuc = page.locator('#yol-sonuc'), gonder = () => page.click('#yol-form button[type=submit]');

  // Kişiye gelen ucuz eşya: detaylı beyan
  await expect(page.locator('#yol-form [name=tur] option').nth(1)).toHaveText('Diğer eşya');
  await page.selectOption('#yol-form [name=tur]', { label: 'Diğer eşya' });
  await gonder(); await expect(sonuc).toContainText('Önce eksik bilgi tamamlanır');
  await page.selectOption('#yol-form [name=alici]', 'gercek');
  await page.selectOption('#yol-form [name=ticari]', '0');
  await page.fill('#yol-form [name=kiymet]', '12');
  await gonder(); await expect(sonuc.locator('.secenekler')).toContainText('BS20');
  await expect(sonuc.locator('.secenekler')).toContainText('yetkili operatör alıcı adına beyan verebilir');
  await expect(sonuc.locator('.secenekler')).toContainText('Alıcı işlemi kendisi veya gümrük müşaviri aracılığıyla da yürütebilir');
  // Telefon: gelemez, gereksiz alanlar gizlenir, eski sonuç silinir
  await page.selectOption('#yol-form [name=tur]', 'telefon');
  await expect(sonuc).toBeEmpty();
  await expect(page.locator('[data-alan=kiymet]')).toBeHidden();
  await gonder(); await expect(sonuc.locator('.secenekler')).toContainText('teslim edilemez');
  // İhracat: konsinye ve sınır
  await page.click('#yon-sec [data-yon=ihracat]');
  await page.selectOption('#yol-form [name=tur]', 'konsinye');
  await page.fill('#yol-form [name=kiymet]', '2500'); await page.fill('#yol-form [name=kg]', '60');
  await gonder(); await expect(sonuc.locator('.secenekler')).toContainText('KNSY');
  await page.fill('#yol-form [name=kg]', '601');
  await gonder(); await expect(sonuc.locator('.secenekler')).toContainText('Normal ihracat beyannamesi');
  // Atıf: Tebliğ metni yerinde açılır
  await sonuc.locator('[data-ref="kargo:m.10/7"]').first().click();
  await expect(sonuc.locator('.atif-panel .atif-fikra').first()).toContainText('600 kilogramı');

  await page.click('#t-muayene');
  await expect(page.locator('#muayene')).toContainText('aynı takvim ayında alıcı adına düzenlenen taşıma senedi sayısını');
  await expect(page.locator('#muayene')).not.toContainText('ayki');

  // Vergi
  await page.click('#t-vergi');
  await page.fill('#mv-form [name=kiymet]', '100');
  await page.selectOption('#mv-form [name=navlunDurumu]', 'ayri');
  await page.fill('#mv-form [name=navlun]', '20'); await page.fill('#mv-form [name=kur]', '50');
  await page.selectOption('#mv-form [name=ab]', '1'); await page.selectOption('#mv-form [name=otv4]', '0');
  await page.click('#mv-form button.primary');
  await expect(page.locator('#mv-sonuc')).toContainText('36,00 Avro = 1.800,00 TL');
  await page.fill('#v-gtip', '610910000000'); await expect(page.locator('#v-GV')).toHaveValue('12');
  await page.fill('#v-cif', '10000'); await page.click('#v-form button.primary');
  await expect(page.locator('#v-sonuc .toplam')).toBeVisible();

  // Olay ve arama
  await page.click('#t-olaylar');
  await page.click('#olay-kat [data-yon=ihracat]');
  await expect(page.locator('#olay-e2')).toBeVisible(); await expect(page.locator('#olay-i1')).toBeHidden();
  await page.locator('#olay-e2 input[value=ihr-detayli]').check(); await page.locator('#olay-e2 button.cevap').click();
  await expect(page.locator('#olay-e2 .olay-cevap')).toContainText('Doğru');
  await page.click('#t-mevzuat');
  await page.fill('#ara-q', '10/10'); await page.click('#ara-form button');
  await expect(page.locator('#ara-sonuc details').first()).toContainText('m.10/10');

  // Bütün bölümler dar ekranda da taşmadan açılır
  for (const boy of [{ width: 390, height: 800 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(boy);
    for (const s of ['yol', 'ithalat', 'ihracat', 'esya', 'muayene', 'vergi', 'ceza', 'sss', 'olaylar', 'mevzuat']) {
      await page.click('#t-' + s);
      await page.evaluate(id => document.querySelectorAll('#' + id + ' details').forEach(d => { d.open = true; }), s);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), s + ' ' + boy.width).toBeLessThanOrEqual(0);
    }
  }
  expect(istekler).toEqual([]);
  expect(hatalar).toEqual([]);
});

test('Hızlı kargo: AYM kararı ve kanunda doğrudan düzenlenen ihracat cezası ayrılır', async ({ page }) => {
  await page.goto('/kargo/#ceza');
  const ceza = page.locator('#ceza');
  for (const metin of ['gerçeğe aykırı beyan', '235/1-e', '235/2-c', 'Ham ceza 400 × 3 = 1.200 TL', '2026 olayında ceza 1.494 TL', '2027 olayında ceza 1.909 TL']) await expect(ceza).toContainText(metin);
  await expect(ceza.getByRole('link', { name: 'AYM E.2025/269, K.2026/72' })).toHaveAttribute('href', 'https://normkararlarbilgibankasi.anayasa.gov.tr/kbb/ND/2026/72');
  await expect(ceza.getByRole('row').filter({ hasText: 'Operatörün yalnızca ikincil düzenlemeye aykırılığı' })).toContainText('Tek başına 241/1 cezası uygulanmaz');
  await expect(ceza.getByRole('row').filter({ hasText: 'miktar veya cins farkı' }).getByRole('button', { name: 'GK m.241/3-j' })).toBeVisible();
  await page.click('#t-olaylar');
  await page.click('#olay-kat [data-yon=muayene]');
  await expect(page.locator('#olay-m3')).toContainText('Beyanı düzelttir ve varsa kanuni yaptırım dayanağını incele');
});

test('Hızlı kargo: 12 Avro’luk telefon kılıfında detaylı beyan operatöre zorunlu değildir', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/kargo/#olaylar');
  const ornek = page.locator('#olay-i1');
  await expect(ornek).toBeVisible();
  await ornek.locator('input[value=detayli]').check();
  await ornek.getByRole('button', { name: 'Değerlendirmeyi göster' }).click();
  const cevap = ornek.locator('.olay-cevap');
  await expect(cevap).toContainText('Doğru. Normal usulde detaylı beyan, genel ithalat vergileri');
  await expect(cevap).toContainText('Yetkili operatör Ayşe adına beyan verebilir');
  await expect(cevap).toContainText('Ayşe işlemi kendisi veya gümrük müşaviri aracılığıyla da yürütebilir');
  await expect(cevap).toContainText('Beyanı operatör veriyorsa BS20 kodunu kontrol et');
});

test('Hızlı kargo: 12193 Ar-Ge hükmü genel alışveriş veya otomatik muafiyet değildir', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-01T09:00:00+03:00'));
  await page.goto('/kargo/');
  await page.selectOption('#yol-form [name=tur]', 'arge2027');
  await page.selectOption('#yol-form [name=ticari]', '0');
  await page.fill('#yol-form [name=kiymet]', '30');
  await page.fill('#yol-form [name=kg]', '30');
  await page.click('#yol-form button[type=submit]');
  const sonuc = page.locator('#yol-sonuc');
  await expect(sonuc).toContainText('Önce eksik bilgi tamamlanır');
  await expect(sonuc).toContainText('Bakanlığın eşya/ithalatçı belirlemeleri');
  await expect(sonuc.locator('[data-git=vergi]')).toHaveCount(0);
  await sonuc.locator('[data-ref="ck12193:m.1"]').first().click();
  await expect(sonuc.getByRole('link', { name: 'Resmî kaynağı aç' })).toHaveAttribute('href', 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231-11.pdf#page=2');
  await page.fill('#yol-form [name=kg]', '30,01');
  await page.click('#yol-form button[type=submit]');
  await expect(sonuc).toContainText('şartlarının en az biri sağlanmıyor');
  await page.click('#t-mevzuat');
  await page.fill('#ara-q', '12193');
  await page.click('#ara-form button');
  await expect(page.locator('#ara-sonuc')).toContainText('12193');
});
