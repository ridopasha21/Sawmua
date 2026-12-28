import { test, expect, BUGUN } from './ortak.js';

const oku = p => p.evaluate(() => JSON.parse(localStorage.getItem('sawmua-akademi-v1')));
const ac = async (page, yol = '') => { await page.goto('/akademi/#/' + yol); await expect(page.locator('#ekran h1')).toBeVisible(); await expect(page.locator('#ekran')).not.toContainText('Dersler yükleniyor'); };

// Her bölüm ayrı testtir: ders sayısı büyüdükçe on bir bölümü tek testte gezmek 30 saniyelik süreye sığmamaya başladı.
const BOLUMLER = [['ders', 'Derslerim'], ['ozet', 'Konu Özetleri'], ['gorsel', 'Görsel Öğren'], ['soru', 'Soru Bankası'], ['cikmis', 'Çıkmış Sorular'], ['deneme', 'Deneme Sınavı'], ['yanlis', 'Yanlışlarım'], ['kart', 'Hafıza Kartları'], ['plan', 'Çalışma Planım'], ['analiz', 'Başarı Analizim'], ['sozlu', 'Sözlü Sınav']];
for (const [k, ad] of BOLUMLER) test(`Akademi: ana ekrandan “${ad}” dolu açılır, ana ekrana dönülür`, async ({ page }) => {
  const hata = []; page.on('pageerror', e => hata.push(e.message)); await ac(page);
  await expect(page.locator('.ak-bolum')).toHaveCount(BOLUMLER.length);
  await page.locator(`[data-bolum=${k}]`).click(); await expect(page.locator('#ekran h1')).toHaveText(ad); await expect(page.locator('#ekran .panel').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto('/akademi/#/'); await expect(page.locator('[data-bolum]')).toHaveCount(BOLUMLER.length);
  expect(hata).toEqual([]);
});

test('Akademi: kadro seçilince ortak ve özel konular gelir, yenileyince durur', async ({ page }) => {
  await ac(page, 'kadro'); await expect(page.getByText('örnek müfredattır')).toBeVisible();
  await page.getByRole('button', { name: 'Gümrük Müdürü', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Ortak konular (yüzde 40)' })).toBeVisible(); await expect(page.getByRole('heading', { name: 'Göreve özel konular (yüzde 60)' })).toBeVisible();
  const hazir = await page.evaluate(async () => { const [i] = (await (await fetch('../data/akademi/kadrolar.json')).json()).ilanlar; return [...i.ortakKonular, ...i.kadrolar.find(k => k.ad === 'Gümrük Müdürü').konular].filter(k => k.ders).length; });
  expect(hazir).toBeGreaterThan(8); await expect(page.locator('.ak-mufredat .hazir')).toHaveCount(hazir);
  await page.reload(); await expect(page.getByRole('button', { name: 'Gümrük Müdürü', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('Akademi: müşavirlik sınavı seçilince konular, deneme ve çıkmış sorular ona göre değişir', async ({ page }) => {
  await ac(page, 'kadro'); await page.getByRole('button', { name: 'Müşavir yardımcılığı', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Genel yetenek ve genel kültür (yüzde 20)' })).toBeVisible(); await expect(page.getByRole('heading', { name: 'Meslek konuları (yüzde 80)' })).toBeVisible();
  await ac(page, 'deneme'); await expect(page.getByRole('button', { name: '100 soru, 150 dakika' })).toBeVisible();
  await ac(page, 'cikmis'); await expect(page.locator('.ak-arsiv').first()).toContainText('Gümrük müşavir yardımcılığı sınavı');
  await ac(page, 'kadro'); await page.getByRole('button', { name: 'Gümrük müşavirliği', exact: true }).click(); await expect(page.getByRole('heading', { name: 'Sınav konuları', exact: true })).toBeVisible();
  await ac(page, 'sozlu'); await expect(page.locator('#ekran')).toContainText('yazılıyı kazananlar sözlüye girer');
});

test('Akademi: ders düzeylere göre açılır, madde metni ve karar ağacı çalışır', async ({ page }) => {
  await ac(page, 'ders/657/odev');
  for (let n = 4; n <= 11; n++) await expect(page.locator('#b' + n)).toBeVisible();
  await page.getByRole('button', { name: 'Uzman karşılaştırma' }).click(); await expect(page.locator('.ak-tablo').first()).toBeVisible();
  await page.locator('.ak-agac-ic button').first().click(); await expect(page.locator('.ak-iz')).toBeVisible();
  const m = page.locator('#b11 .ak-madde').first(); await m.locator('summary').click(); await expect(m.getByRole('link', { name: 'Resmî metin' })).toHaveAttribute('href', /mevzuat\.gov\.tr/);
  await page.getByRole('button', { name: 'Bu konuyu okudum' }).click(); await page.reload(); await expect(page.getByRole('button', { name: '✓ Okundu' })).toBeVisible();
});

test('Akademi: öğretmen anlatımı ilk sırada açılır, öbür düzeylere geçilir', async ({ page }) => {
  await ac(page, 'ders/4458/kavram');
  await expect(page.getByRole('button', { name: 'Öğretmen anlatımı' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.ak-parca').first()).toContainText('Dayanak: m.3'); await expect(page.locator('.ak-ornekle').first()).toBeVisible();
  await page.getByRole('button', { name: 'Sınav odaklı' }).click(); await expect(page.locator('.ak-parca')).toHaveCount(0);
});

test('Akademi: beş şık, dört yanlışın ayrı açıklaması, kaynak; yanlış deftere yazılır ve sonra çözülür', async ({ page }) => {
  await ac(page, 'soru/konu/657-disiplin'); await expect(page.locator('button.ak-sik')).toHaveCount(5); await expect(page.locator('.ak-cozum')).toHaveCount(0);
  await expect(page.locator('.ak-etiket-ai')).toHaveText('Yapay zekâ tarafından hazırlanmış özgün soru');
  // Doğru şıkkı veriden bul, yanlış olanı seç.
  const kok = await page.locator('.ak-soru').innerText();
  const dogru = await page.evaluate(async t => (await (await fetch('../data/akademi/sorular/657.json')).json()).sorular.find(s => t.includes(s.kok) && s.secenekler.every(x => t.includes(x))).dogru, kok);
  await page.locator('button.ak-sik').nth((dogru + 1) % 5).click();
  await expect(page.locator('.ak-sonuc')).toContainText('Yanlış'); await expect(page.locator('.ak-yanlislar li')).toHaveCount(4); await expect(page.getByText('Bu bir tahmindir')).toBeVisible();
  await expect(page.locator('.ak-gecerlilik a')).toHaveAttribute('href', /mevzuat\.gov\.tr/);
  await page.getByRole('button', { name: 'Hata bildir' }).click(); await expect(page.getByRole('heading', { name: 'Hata bildir' })).toBeVisible();
  await page.goto('/akademi/#/yanlis'); await expect(page.locator('.ak-defter > li')).toHaveCount(1);
  await page.getByRole('link', { name: 'Yalnızca yanlışlarımı çöz' }).click(); await page.locator('button.ak-sik').nth(dogru).click(); await expect(page.locator('.ak-sonuc')).toHaveText('Doğru.');
  await page.goto('/akademi/#/yanlis'); await expect(page.locator('.ak-defter')).toContainText('Toparlanıyor');
});

test('Akademi: denemede cevap gösterilmez, yenileyince sürer, süre bitince rapor çıkar', async ({ page }) => {
  await ac(page, 'deneme'); await page.getByRole('button', { name: '20 soru, 30 dakika' }).click();
  await expect(page.getByRole('timer')).toHaveText('30:00'); await page.locator('button.ak-sik').nth(1).click(); await expect(page.locator('.ak-sik.secili')).toHaveCount(1); await expect(page.locator('.ak-cozum')).toHaveCount(0);
  await page.getByRole('button', { name: 'Sonraki' }).click(); await page.getByRole('button', { name: 'İşaretle' }).click();
  await page.clock.setFixedTime(new Date(BUGUN + 'T12:10:00+03:00')); await page.reload();
  await expect(page.getByRole('timer')).toHaveText('20:00'); await expect(page.locator('.ak-kok')).toContainText('2.'); if (!await page.locator('.ak-izgara').isVisible()) await page.locator('.ak-numaralar summary').click();
  await expect(page.locator('.ak-izgara .dolu')).toHaveCount(1); await expect(page.locator('.ak-izgara .isaret')).toHaveCount(1);
  await page.clock.setFixedTime(new Date(BUGUN + 'T12:31:00+03:00')); await expect(page.locator('#ekran h1')).toHaveText('Deneme sonucu');
  await expect(page.getByText('Süre dolduğu için')).toBeVisible(); await expect(page.locator('.ak-rapor')).toContainText('19'); await expect(page.locator('.ak-ornek')).toHaveCount(20);
  await page.locator('.ak-ornek summary').first().click(); await expect(page.locator('.ak-ornek[open] .ak-yanlislar li')).toHaveCount(4);
  const d = await oku(page); expect(d.acik).toBe(null); expect(d.denemeler[0].d + d.denemeler[0].y).toBe(1); expect(d.denemeler[0].b).toBe(19);
});

test('Akademi: sınavı bitir onay ister', async ({ page }) => {
  await ac(page, 'deneme'); await page.getByRole('button', { name: '20 soru, 30 dakika' }).click(); await page.getByRole('button', { name: 'Sınavı bitir' }).click();
  await expect(page.locator('.ak-onay')).toContainText('20 soru boş'); await page.getByRole('button', { name: 'Evet, bitir' }).click(); await expect(page.locator('.ak-puan strong')).toHaveText('0');
});

test('Akademi: kart çevrilir, tekrar günü yazılır; plan ve eksik tamamlama çalışır', async ({ page }) => {
  await ac(page, 'kart/sure'); await page.getByRole('button', { name: 'Cevabı göster' }).click(); await page.getByRole('button', { name: 'Öğrendim' }).click();
  expect(Object.values((await oku(page)).kart)[0].g).toBe('2026-12-23');
  await page.goto('/akademi/#/plan'); await page.getByRole('button', { name: '60 günlük plan' }).click(); await expect(page.getByRole('heading', { name: /sınava 60 gün/ })).toBeVisible();
  await page.goto('/akademi/#/eksik/4458-beyan'); await expect(page.locator('#ekran h1')).toHaveText('Akıllı Eksik Tamamlama Sistemi');
  await page.getByRole('button', { name: 'Okudum, şemaya geç' }).click(); await page.getByRole('button', { name: 'Kartlara geç' }).click(); await expect(page.locator('.ak-serit .simdi')).toHaveText('Kart');
  for (let i = 0; i < 5; i++) { await page.getByRole('button', { name: 'Cevabı göster' }).click(); await page.getByRole('button', { name: 'Öğrendim' }).click(); }
  await page.getByRole('button', { name: 'Sonraki adım' }).click(); await expect(page.locator('.ak-serit .simdi')).toHaveText('İki kolay soru'); await expect(page.locator('button.ak-sik')).toHaveCount(5);
});

test('Akademi: çıkmış sorular yalnız resmî adrese gider, giriş isteyen kaynak açıkça yazar', async ({ page }) => {
  await ac(page, 'cikmis'); await expect(page.locator('.ak-arsiv')).not.toHaveCount(0); await expect(page.locator('#ekran')).toContainText('Giriş gerektirir'); await expect(page.locator('#ekran')).toContainText('Bunlar görevde yükselme sınavı değildir'); await expect(page.locator('.ak-etiket-ai')).toHaveCount(0);
  for (const h of await page.locator('.ak-arsiv a').evaluateAll(l => l.map(a => a.hostname))) expect(h).toMatch(/\.(gov|edu)\.tr$/);
});

test.describe('kaynak ve bağlantı', () => {
  test('Akademi: internet yokken açılmış ders okunur', async ({ page, context }) => {
    await ac(page); await page.evaluate(() => navigator.serviceWorker.ready);
    // waitForFunction söz (promise) döndüren denetimi beklemez; dersin gerçekten indiği poll ile beklenir.
    await expect.poll(() => page.evaluate(async () => Boolean(await caches.match(new URL('../data/akademi/sorular/5607.json', location.href)))), { timeout: 20000 }).toBe(true);
    await context.setOffline(true); await page.goto('/akademi/#/ders/5607/suc'); await page.reload(); await expect(page.locator('#ekran h1')).toHaveText('Kaçakçılık suçları'); await context.setOffline(false);
  });
});
test.describe('veri gelmezse', () => {
  test.use({ serviceWorkers: 'block' });
  test('Akademi: dersler ya da madde metni gelmezse uyarır, yeniden denenir', async ({ page }) => {
    await page.route('**/data/akademi/dizin.json', r => r.abort()); await page.goto('/akademi/'); await expect(page.getByText('Dersler yüklenemedi')).toBeVisible();
    await page.unroute('**/data/akademi/dizin.json'); await page.getByRole('button', { name: 'Yeniden dene' }).click(); await expect(page.locator('.ak-bolum')).toHaveCount(11);
    await page.route('**/data/akademi/sorular/gy.json', r => r.abort()); await page.goto('/akademi/#/kart/ders-gy'); await expect(page.getByText('Dersler yüklenemedi')).toBeVisible();
    await page.unroute('**/data/akademi/sorular/gy.json'); await page.getByRole('button', { name: 'Yeniden dene' }).click(); await expect(page.getByRole('button', { name: 'Cevabı göster' })).toBeVisible();
    await page.route('**/data/akademi/metin/**', r => r.abort()); await page.goto('/akademi/#/ders/657/odev'); const m = page.locator('#b11 .ak-madde').first(); await m.locator('summary').click(); await expect(m).toContainText('Resmî kaynaktan okuyabilirsin'); await expect(m.locator('a').first()).toHaveAttribute('href', /mevzuat\.gov\.tr/);
  });
  test('Akademi: açılışta ders inmez; ders, özet ve soru açılınca yalnız gereken iner', async ({ page }) => {
    const inen = []; page.on('request', r => { const m = /\/data\/akademi\/(?:dersler|sorular)\/(.+)\.json/.exec(r.url()); if (m) inen.push(m[1]); });
    await ac(page); await expect(page.locator('.ak-bolum')).toHaveCount(BOLUMLER.length); expect(inen).toEqual([]);
    await page.goto('/akademi/#/ders/657/odev'); await expect(page.locator('#b4')).toBeVisible(); expect(inen).toEqual(['657', '657']);
    await page.goto('/akademi/#/ozet'); const o = page.locator('.panel', { has: page.getByRole('heading', { name: '5607', exact: true }) }).locator('.ak-ozet').first();
    await o.locator('summary').click(); await expect(o.getByRole('heading', { name: 'Tuzaklar' })).toBeVisible(); expect(inen).toEqual(['657', '657', '5607', '5607']);
    await page.goto('/akademi/#/soru/konu/657-disiplin'); await expect(page.locator('button.ak-sik')).toHaveCount(5); expect(inen).toHaveLength(4);
  });
  test('Akademi: maddesi değişen soru sorulmaz, derste uyarı çıkar', async ({ page }) => {
    // Soru sayısı değişebilir; ölçüt, 125'e dayanan sorunun kalkması ve öbür maddelerin sorularının durmasıdır.
    const m125 = page.locator('.ak-ornek').filter({ hasText: /m(adde|\.) ?125(?!\d)/i });
    await page.goto('/akademi/#/ders/657/disiplin'); await expect(m125).not.toHaveCount(0);
    await page.route('**/data/akademi/askida.json', r => r.fulfill({ json: { maddeler: [{ belge: '1.5.657', madde: '125', tarih: '2026-12-20' }], kayitlar: [] } }));
    await page.reload(); await expect(page.locator('#ekran .warning')).toContainText('madde 125 değişti'); await expect(page.locator('.ak-ornek')).not.toHaveCount(0); await expect(m125).toHaveCount(0);
  });
});

test.describe('Akademi: askıdaki veriyi simüle et', () => {
  test.use({ serviceWorkers: 'block' });
test('Akademi: askıya alınan kart özet ve derste gösterilmez, eski denemede puanlanmaz', async ({ page }) => {
  const hata = []; page.on('pageerror', e => hata.push(e.message));
  await page.route('**/data/akademi/askida.json', r => r.fulfill({ json: { maddeler: [{ belge: '1.5.657', madde: '125', tarih: '2026-12-28' }], kayitlar: [] } }));
  await ac(page, 'ders/657/disiplin');
  await expect(page.locator('#ekran .warning')).toContainText('Doğrulama gerekli');
  await expect(page.locator('#b5')).not.toContainText('1/30');
  await expect(page.locator('#b11')).toContainText('Resmî kaynak');
  await ac(page, 'ozet');
  const d = page.locator('.ak-ozet').filter({ has: page.locator('summary').getByText(/Disiplin cezaları/)}).first();
  await d.locator('summary').click();
  await expect(d).toContainText('Doğrulama gerekli');
  await expect(d.locator('.ak-ezber')).toHaveCount(0);
  await page.addInitScript(() => {
    if (!location.search.includes('aski-testi')) return;
    const d = { v: 1, acik: { sorular: ['657-disiplin-02', '657-odev-01'], cevap: { '657-disiplin-02': 0 }, sure: {}, isaret: [], i: 0, dakika: 30, bitis: Date.now() + 1800000 } };
    localStorage.setItem('sawmua-akademi-v1', JSON.stringify(d));
  });
  await page.goto('/akademi/?aski-testi#/deneme');
  await expect(page.locator('#ekran h1')).toHaveText('Deneme değişti');
  expect((await oku(page)).acik.cevap['657-disiplin-02']).toBe(0);
  await page.getByRole('button', { name: 'Kalan soruları değerlendir' }).click();
  await expect(page.locator('#ekran h1')).toHaveText('Deneme sonucu');
  const kayit = await oku(page);
  expect(kayit.denemeler.at(-1).satir.map(x => x.id)).toEqual(['657-odev-01']);
  expect(kayit.soru['657-disiplin-02']).toBeUndefined();
  expect(hata).toEqual([]);
});
});

test('Akademi: mobilde metin türündeki harita öğeleri görünür ve karar ağacı odağı korunur', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ac(page, 'gorsel/igvkarar-istisna');
  await expect(page.locator('.ak-gorsel')).toContainText('Dahilde işlemede telafi edici vergi');
  await expect(page.locator('.ak-harita-metin').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await ac(page, 'ders/657/odev');
  await page.locator('.ak-agac-ic button').first().click();
  await expect(page.locator('.ak-agac-soru, .ak-agac-sonuc')).toBeFocused();
});


test('Akademi: mülga Muhafaza Alımları dersi güncel ders olarak açılmaz', async ({ page }) => {
  await ac(page, 'ders/muhafazaihale/usul');
  await expect(page.locator('#ekran .warning')).toContainText('5997');
  await expect(page.getByRole('link', { name: 'Yürürlükteki düzenleme' })).toHaveAttribute('href', /20220902-5\.pdf/);
  await expect(page.locator('.ak-ornek')).toHaveCount(0);
  await expect(page.locator('#b6')).toHaveCount(0);
});

test('Akademi: eski açık deneme aynı soru, işaret ve puanla tamamlanır', async ({ page }) => {
  await page.addInitScript(() => {
    const k = 'sawmua-akademi-v1', id = '4458-yukum-40';
    if (localStorage.getItem(k)) return;
    localStorage.setItem(k, JSON.stringify({ v: 1, acik: { sorular: [id, '657-odev-01'], cevap: { [id]: 4 },
      isaret: [id], sure: { [id]: 1500 }, i: 0, dakika: 30, basla: Date.now(), bitis: Date.now() + 1800000 } }));
  });
  await ac(page, 'deneme');
  await expect(page.locator('.ak-kok')).toContainText('Geri verme ile kaldırma arasındaki fark nedir?');
  await expect(page.locator('.ak-sik').nth(4)).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('.ak-sik').nth(4)).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Sınavı bitir' }).click();
  await page.getByRole('button', { name: 'Evet, bitir' }).click();
  await expect(page.locator('#ekran h1')).toHaveText('Deneme sonucu');
  const d = await oku(page), r = d.denemeler.at(-1);
  expect(r.toplam).toBe(2); expect(r.puan).toBe(50);
  expect(r.satir[0]).toMatchObject({ id: '4458-yukum-40', secilen: 4, sonuc: 'd' });
  expect(d.soru['4458-yukum-40']).toBeUndefined(); expect(d.soru['4458-yukum-40-v2']).toBeUndefined();
  const eski = page.locator('.ak-ornek').filter({ hasText: 'Geri verme ile kaldırma arasındaki fark nedir?' });
  await eski.locator('summary').click();
  await expect(eski).toContainText('İşaretlediğin: E · Geri verme ödenmiş, kaldırma ödenmemiş vergiyle ilgilidir');
  await expect(eski).not.toContainText('210’uncu');
});

test('Akademi: önceden tamamlanmış raporda eski soru ve işaretlenen şık korunur', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sawmua-akademi-v1', JSON.stringify({ v: 1, denemeler: [{
    t: '2026-12-27', dakika: 30, toplam: 1, d: 1, y: 0, b: 0, puan: 100, ort: 1, fark: null,
    ders: {}, konu: {}, zayif: [], guclu: [], satir: [{ id: '4458-yukum-40', secilen: 4, sonuc: 'd', ms: 1000 }],
  }] })));
  await ac(page, 'deneme/0');
  await expect(page.locator('.ak-puan strong')).toHaveText('100');
  const eski = page.locator('.ak-ornek').filter({ hasText: 'Geri verme ile kaldırma arasındaki fark nedir?' });
  await eski.locator('summary').click();
  await expect(eski).toContainText('İşaretlediğin: E · Geri verme ödenmiş, kaldırma ödenmemiş vergiyle ilgilidir');
  await expect(eski.locator('.ak-cozum')).toHaveCount(0);
});

test('Akademi: eski yanlış kaydı yeni doğru şıkla çelişmez', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sawmua-akademi-v1', JSON.stringify({ v: 1, soru: {
    '4458-yukum-40': { d: 0, y: 1, k: 0, g: '2026-12-24', u: 0, h: { t: '2026-12-24', s: 1, z: 'kavram' } },
  } })));
  await ac(page, 'yanlis');
  const eski = page.locator('.ak-gecmis-yanlis'); await expect(eski).toBeVisible();
  await eski.locator('summary').click();
  await expect(eski).toContainText('İşaretlediğin: B · Geri verme cezada, kaldırma vergide uygulanır');
  await expect(eski.locator('.ak-sik.dogru')).toContainText('Geri verme ödenmiş, kaldırma ödenmemiş vergiyle ilgilidir');
  await expect(page.locator('.ak-sonuc')).toHaveCount(0);
});
