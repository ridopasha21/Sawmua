import { test, expect, BUGUN } from './ortak.js';
import { alistirmalar } from '../modules/ingilizce.js';
import { BASAMAKLAR } from '../data/ingilizce/yerlestirme.js';

const ANAHTAR = 'sawmua-ingilizce-v1', oku = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), ANAHTAR), unite = async id => (await import(`../data/ingilizce/uniteler/${id}.js`)).default;
const ac = async (page, yol = '', durum = { seviye: 'pa1' }) => { if (durum) await page.addInitScript(([k, d]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ s: 1, ...d })); }, [ANAHTAR, durum]); await page.goto('/ingilizce/#/' + yol); await expect(page.locator('#ekran h1')).toBeVisible(); await expect(page.locator('#ekran')).not.toContainText('Yükleniyor'); };
const bitmis = idler => Object.fromEntries(idler.map(id => [id, Object.fromEntries(['kelime', 'dil', 'telaffuz', 'oku', 'dinle', 'konus', 'yaz'].map(a => [a, { g: BUGUN, o: 1 }]))]));
/** Sıradaki alıştırmaları doğru cevaplarıyla çözer; `yanlis` içindeki sıra numaraları yanlış cevaplanır. */
async function coz(page, L, yanlis = []) {
  const k = page.locator('.in-alistirma');
  for (const [i, x] of L.entries()) {
    await expect(k.locator('.in-sira')).toHaveText(`${i + 1} / ${L.length}`);
    if (x.tur === 'sec') await k.locator('.in-siklar button').and(page.locator(`[data-c=${JSON.stringify(yanlis.includes(i) ? x.c[1] : x.c[0])}]`)).click();
    else if (x.tur === 'sirala') { for (const w of x.d[0].split(' ')) await k.locator('.in-havuz').getByRole('button', { name: w, exact: true }).first().click(); await k.getByRole('button', { name: 'Kontrol et' }).click(); }
    else for (let n = 0; n < (yanlis.includes(i) ? 2 : 1); n++) { await k.getByLabel('Cevabın').fill(yanlis.includes(i) ? 'zzz' : x.d[0]); await k.getByRole('button', { name: 'Kontrol et' }).click(); }
    await expect(k.locator('.in-sonuc')).toHaveText(yanlis.includes(i) ? 'Doğru değil.' : 'Doğru.'); await k.locator('.in-geri button').click();
  }
}
/** Başlayan ve hatasız süren her çalmayı sayar; kısa sözcükte düğmenin anlık görünümüne bakmak yavaş makinede güvenilmez. */
const calmaSay = page => page.addInitScript(() => { window.calma = 0; const p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { return p.call(this).then(() => { window.calma++; }); }; });
const calindi = async (page, n = 1) => { await expect.poll(() => page.evaluate(() => window.calma)).toBe(n); await expect(page.locator('.in-ses.caliyor')).toHaveCount(0); await expect(page.locator('#bildirim')).toBeHidden(); };
const mikrofon = (page, izin = true) => page.addInitScript(ver => { navigator.mediaDevices.getUserMedia = async () => { if (!ver) throw new DOMException('', 'NotAllowedError'); const c = new AudioContext(), o = c.createOscillator(), d = c.createMediaStreamDestination(); o.connect(d); o.start(); await c.resume(); window.mikrofonAkisi = d.stream; return d.stream; }; }, izin);

test('İngilizce: ilk açılışta başlangıç seçilir, plan süreye göre değişir, yenileyince durur', async ({ page }) => {
  await ac(page, '', null); await expect(page.getByText('A2, B1, B2 ve C1’in yalnız müfredatı yazıldı')).toBeVisible(); await page.getByRole('button', { name: '20 dakika' }).click(); await page.getByRole('button', { name: 'Pre-A1’den başla' }).click();
  await expect(page.getByRole('heading', { name: 'Bugünün dersi' })).toBeVisible(); const yirmi = await page.locator('.in-plan li').count(); await page.getByRole('button', { name: '10 dk' }).click(); expect(await page.locator('.in-plan li').count()).toBeLessThan(yirmi);
  await page.reload(); await expect(page.getByText('Pre-A1 yolundasın.')).toBeVisible(); expect((await oku(page)).hedef.dk).toBe(20); await page.getByRole('link', { name: 'Başla' }).click(); await expect(page.locator('h1')).toHaveText('Kelimeler');
});

test('İngilizce: seviye testi zorlandığın yerde durur; hazır olmayan seviye hazırmış gibi açılmaz', async ({ page }) => {
  await ac(page, 'test', null); const k = page.locator('.in-alistirma');
  for (const b of BASAMAKLAR.slice(0, 2)) for (const x of ['oku', 'dil', 'dinle'].flatMap(y => b[y])) { await expect(k).toContainText(x.ses ? 'Dinle' : x.s.split('___')[0].trim()); await k.locator(`[data-c=${JSON.stringify(x.c[0])}]`).click(); }
  for (let i = 0; i < 6; i++) await k.getByRole('button', { name: 'Bilmiyorum' }).click();
  await page.getByLabel('Adımı, ülkemi ve telefonumu söyleyebilirim.').check(); await page.getByRole('button', { name: 'Sonucu göster' }).click();
  await expect(page.getByRole('heading', { name: 'A2 seviyesinden başla' })).toBeVisible(); await expect(page.locator('#ekran')).toContainText('A2 dersleri henüz hazırlanıyor'); await expect(page.locator('#ekran')).toContainText('resmî seviye sonucu değildir');
  const d = await oku(page); expect(d.seviye).toBe('a1'); expect(d.test.beceri).toEqual({ oku: 'a1', dinle: 'a1', konus: 'pa1', yaz: null });
  await page.goto('/ingilizce/#/ders/a2-1'); await expect(page.locator('h1')).toHaveText('Bu ders henüz hazır değil');
});

test('İngilizce: kelime dersi, kayıtlı ses ve tekrar sırası', async ({ page }) => {
  await calmaSay(page); await ac(page, 'ders/pa1-1/kelime'); await page.getByRole('button', { name: 'name, İngiliz aksanı, kadın' }).click(); await calindi(page);
  await page.getByRole('button', { name: 'Sıradaki kelime' }).click(); await expect(page.locator('.in-kelime h3')).toHaveText('surname'); await page.getByRole('button', { name: 'Bu bölümü geç' }).click();
  await coz(page, alistirmalar(await unite('pa1-1'), 'kelime'), [1]); await expect(page.getByRole('heading', { name: 'Kelimeler dersi bitti' })).toBeVisible();
  const d = await oku(page); expect(Object.keys(d.kart)).toHaveLength(10); expect(d.kart['pa1-1/surname']).toMatchObject({ k: 0, y: 1, son: BUGUN }); expect(d.kart['pa1-1/name'].son > BUGUN).toBe(true);
  await page.goto('/ingilizce/#/tekrar'); await expect(page.locator('.in-sira').first()).toHaveText('Kalan 1'); await page.locator('[data-c="soyadı"]').click(); await page.getByRole('button', { name: 'Bitir' }).click(); await expect(page.locator('h1')).toHaveText('Tekrar bitti');
  await page.goto('/ingilizce/#/kelimeler'); await expect(page.locator('.in-defter li')).toHaveCount(10); await page.getByLabel('Defterde ara').fill('soyad'); await expect(page.locator('.in-defter li')).toHaveCount(1);
});

test('İngilizce: okumada sözcüğe dokununca bağlamdaki anlam çıkar, deftere eklenir; yanlış soru defterde birikir', async ({ page }) => {
  await ac(page, 'ders/a1-3/oku', { seviye: 'a1' }); await page.locator('.in-soz', { hasText: 'midnight' }).click(); await expect(page.locator('.in-sozluk')).toContainText('gece yarısı'); await page.getByRole('button', { name: 'Deftere ekle' }).click(); expect((await oku(page)).ozel.midnight.t).toBe('gece yarısı');
  const L = alistirmalar(await unite('a1-3'), 'oku'); await coz(page, L, [0]); await expect(page.getByRole('heading', { name: 'Okuma dersi bitti' })).toBeVisible(); expect((await oku(page)).beceri.oku).toMatchObject({ n: 6, d: 5 });
  for (const kalan of [1, 0]) { await page.goto('/ingilizce/#/'); await page.goto('/ingilizce/#/yanlis'); await expect(page.locator('#ekran')).toContainText('Metni aç'); await coz(page, [L[0]]); await expect.poll(async () => Object.keys((await oku(page)).yanlis).length).toBe(kalan); }
  await expect(page.getByRole('heading', { name: 'Defter boş' })).toBeVisible();
});

test('İngilizce: dinlemede transkript cevaplardan önce görünmez, dikte farkı gösterir', async ({ page }) => {
  const u = await unite('pa1-1'); await ac(page, 'ders/pa1-1/dinle'); await expect(page.getByText('Transkript ve Türkçesi')).toHaveCount(0); await expect(page.locator('#ekran')).not.toContainText(u.dinle.satir[1][1]);
  await page.getByLabel('Ses hızı').selectOption('1.2'); await page.getByRole('button', { name: 'Konuşmayı dinle' }).click(); await expect(page.locator('.in-konusan .simdi')).toHaveCount(1); await expect(page.locator('.in-konusan li').nth(1)).toHaveClass('simdi', { timeout: 9000 }); await page.getByRole('button', { name: 'Durdur' }).click();
  await coz(page, alistirmalar(u, 'dinle')); await page.getByText('Transkript ve Türkçesi').click(); await expect(page.locator('.in-transkript li')).toHaveCount(u.dinle.satir.length);
  const L = alistirmalar(u, 'duyduklarin'); await coz(page, L.slice(0, 0)); const k = page.locator('.in-alistirma'); for (const x of L.slice(0, 3)) { await k.getByLabel('Cevabın').fill(x.d[0]); await k.getByRole('button', { name: 'Kontrol et' }).click(); await k.locator('.in-geri button').click(); }
  for (let i = 0; i < 2; i++) { await k.getByLabel('Cevabın').fill('my name Tom'); await k.getByRole('button', { name: 'Kontrol et' }).click(); } await expect(k.locator('.in-fark ins')).toHaveText('is');
});

test('İngilizce: konuşmada kayıt alınır, dinlenir, puan uydurulmaz ve ekran değişince mikrofon kapanır', async ({ page }) => {
  await mikrofon(page); await ac(page, 'ders/pa1-1/konus'); const ilk = page.locator('.in-tekrar').nth(1); await ilk.getByRole('button', { name: 'Kaydet' }).click(); await expect(ilk.getByRole('button', { name: 'Bitir' })).toBeVisible(); await page.waitForTimeout(900); await ilk.getByRole('button', { name: 'Bitir' }).click();
  await expect(ilk.getByRole('button', { name: 'Kendini dinle' })).toBeVisible(); await expect(ilk.getByRole('button', { name: 'Önce örnek, sonra sen' })).toBeVisible(); await expect(ilk).toContainText('Puan verilmez'); await expect(ilk).toContainText(/Konuşma \d+,\d sn, örnek \d+,\d sn/); expect(await page.evaluate(() => window.mikrofonAkisi.getTracks().every(t => t.readyState === 'ended'))).toBe(true);
  await ilk.getByRole('button', { name: 'Yeniden kaydet' }).click(); await expect(ilk.getByRole('button', { name: 'Bitir' })).toBeVisible(); await page.goto('/ingilizce/#/'); await expect.poll(() => page.evaluate(() => window.mikrofonAkisi.getTracks().every(t => t.readyState === 'ended'))).toBe(true);
  expect(JSON.stringify(await oku(page))).not.toMatch(/blob:|audio/);
});

test('İngilizce: mikrofon izni verilmezse ders mikrofonsuz biter', async ({ page }) => {
  await mikrofon(page, false); await ac(page, 'ders/pa1-1/konus'); await page.locator('.in-tekrar').first().getByRole('button', { name: 'Kaydet' }).click(); await expect(page.getByText('Mikrofon izni verilmedi.')).toBeVisible();
  const b = page.locator('.in-tekrar').first(); await b.getByRole('button', { name: 'Sesli söyle, süreyi başlat' }).click(); await b.getByRole('button', { name: 'Bitirdim' }).click(); await expect(b).toContainText('saniye konuştun');
  for (const ad of ['Gölgeleme (shadowing)', 'Karşılıklı konuşma']) { await page.getByRole('button', { name: 'Sonraki bölüm' }).click(); await expect(page.getByRole('heading', { name: ad })).toBeVisible(); }
  await page.getByRole('button', { name: 'Konuşmayı başlat' }).click(); for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Devam' }).click(); await expect(page.getByText('Konuşma bitti.')).toBeVisible(); await expect(page.locator('.in-rol li')).toHaveCount(6);
  await page.getByRole('button', { name: 'Sonraki bölüm' }).click(); await page.getByRole('button', { name: 'Sonraki bölüm' }).click(); await expect(page.getByRole('img', { name: /Ad kartı/ })).toBeVisible(); await page.getByRole('button', { name: 'Sonraki bölüm' }).click();
  for (const ad of ['Telaffuz', 'Anlaşılabilirlik', 'Akıcılık', 'Dil bilgisi', 'Kelime kullanımı']) await page.getByRole('group', { name: ad }).getByRole('button', { name: 'İdare eder' }).click(); await page.getByRole('button', { name: 'Dersi bitir' }).click(); await expect(page.getByText('Kendi değerlendirmen kaydedildi.')).toBeVisible();
});

test('İngilizce: yazıda önce taslak, sonra başlıklara ayrılmış denetim, en son model', async ({ page }) => {
  const u = await unite('a1-1'); await ac(page, 'ders/a1-1/yaz', { seviye: 'a1' }); await coz(page, alistirmalar(u, 'yaz')); await expect(page.getByText('Örnek yazılar')).toHaveCount(0);
  await page.getByLabel('Yazın').fill('this is my collegue Ali. He is driver. He have two brother'); await page.getByRole('button', { name: 'Yazımı denetle' }).click(); const r = page.locator('.in-bildirim');
  for (const m of ['colleague', 'a driver', 'two brothers', 'en az 25', 'Görevi karşılama', 'Akıcılık']) await expect(r).toContainText(m); await expect(page.getByText('puan vermez ve her hatayı bulamaz')).toBeVisible();
  await page.getByLabel('Yazın').fill(u.yaz.gorev.model[0]); await page.getByRole('button', { name: 'Düzelttim, yeniden denetle' }).click(); await expect(page.getByRole('heading', { name: 'Kurallara takılan bir yer yok' })).toBeVisible(); await page.getByText('Örnek yazılar').click(); await expect(page.locator('.in-model')).toHaveCount(2);
  await page.getByRole('button', { name: 'Dersi bitir' }).click(); const d = await oku(page); expect(d.yazi['a1-1'].ilk).toContain('collegue'); expect(d.yazi['a1-1'].son).toBe(u.yaz.gorev.model[0]);
});

test('İngilizce: Pre-A1 seviye sonu geçilince A1’e geçilir; konuşma yapılmadan geçilmez', async ({ page }) => {
  test.setTimeout(60000); const u = await unite('pa1-son'), durum = { seviye: 'pa1', ders: bitmis([1, 2, 3, 4, 5, 6].map(n => 'pa1-' + n)) }; await page.addInitScript(() => { delete Object.getPrototypeOf(navigator).mediaDevices; }); await ac(page, '', durum); await expect(page.locator('.in-plan li').first()).toContainText('Pre-A1 seviye sonu');
  const tur = async konus => { await page.goto('/ingilizce/#/'); await page.goto('/ingilizce/#/son/pa1'); await coz(page, alistirmalar(u, 'dil')); await coz(page, alistirmalar(u, 'oku')); await coz(page, [...alistirmalar(u, 'dinle'), ...alistirmalar(u, 'duyduklarin')]); await coz(page, alistirmalar(u, 'yaz'));
    await page.getByLabel('Yazın').fill(u.yaz.gorev.model[0]); await page.getByRole('button', { name: 'Yazımı denetle' }).click(); await page.getByRole('button', { name: 'Dersi bitir' }).click();
    if (konus) for (let i = 0; i < 3; i++) { const b = page.locator('.in-tekrar').nth(i); await b.getByRole('button', { name: /süreyi başlat/ }).click(); await b.getByRole('button', { name: 'Bitirdim' }).click(); }
    for (const g of await page.locator('.in-oz').all()) await g.getByRole('button', { name: 'Rahat' }).click(); await page.getByRole('button', { name: 'Dersi bitir' }).click(); };
  await tur(false); await expect(page.getByText('Yapılmayan bölüm: Konuşma görevleri.')).toBeVisible(); expect((await oku(page)).seviye).toBe('pa1');
  await tur(true); await expect(page.getByRole('heading', { name: 'Pre-A1 hedeflerine ulaştın görünüyor' })).toBeVisible(); await expect(page.locator('#ekran')).toContainText('belge ya da sınav sonucu değildir'); expect((await oku(page)).seviye).toBe('a1');
  await page.getByRole('link', { name: 'A1 derslerine geç' }).click(); await expect(page.locator('.in-plan li').first()).toContainText('Tanışma ve meslek');
});

test('İngilizce: yedek indirilir, sıfırlanır, geri yüklenir; yabancı dosya reddedilir', async ({ page }) => {
  await ac(page, 'ayarlar', { seviye: 'a1', ders: bitmis(['a1-1']) }); page.on('dialog', d => d.accept()); const [dosya] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Yedeği indir' }).click()]), yol = await dosya.path(); expect(dosya.suggestedFilename()).toBe(`sawmua-ingilizce-${BUGUN}.json`);
  await page.getByRole('button', { name: 'İlerlemeyi sıfırla' }).click(); await expect(page.getByRole('heading', { name: 'Nereden başlayalım?' })).toBeVisible(); await page.goto('/ingilizce/#/ayarlar');
  const sec = page.locator('.in-dosya input'); await sec.setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') }); await expect(page.locator('#bildirim')).toContainText('yedeği değil'); await sec.setInputFiles(yol); await expect(page.getByText('A1 yolundasın.')).toBeVisible(); expect(Object.keys((await oku(page)).ders)).toEqual(['a1-1']);
});

test('İngilizce: internet yokken indirilen ders ve sesi çalışır', async ({ page, context }) => {
  test.setTimeout(60000); await calmaSay(page); await ac(page, 'ayarlar'); await page.evaluate(() => navigator.serviceWorker.ready); await page.getByRole('button', { name: /Hazır dersleri ve sesleri indir/ }).click(); await expect(page.getByText('Tamam. Dersler internetsiz açılır.')).toBeVisible({ timeout: 40000 });
  await context.setOffline(true); await page.goto('/ingilizce/#/ders/m-1/kelime'); await page.reload(); await expect(page.locator('.in-kelime h3')).toHaveText('customs'); await page.getByRole('button', { name: 'customs, İngiliz aksanı, kadın' }).click(); await calindi(page); await context.setOffline(false);
});

test('İngilizce: cihazda tanıma kendiliğinden sorgulanmaz, çöken denemeden sonra kapalı kalır', async ({ page }) => {
  await page.addInitScript(() => { window.sorgu = 0; const T = window.webkitSpeechRecognition ?? class {}; T.available = async () => { window.sorgu++; return 'unavailable'; }; window.SpeechRecognition = window.webkitSpeechRecognition = T; });
  await ac(page, 'ayarlar'); expect(await page.evaluate(() => window.sorgu)).toBe(0); await page.getByRole('button', { name: 'Bu cihazda dene' }).click(); await expect(page.locator('#ekran')).toContainText('konuşmayı cihazda yazıya çeviremiyor'); await page.evaluate(() => localStorage.setItem('sawmua-ingilizce-tanima', 'deneniyor')); await page.reload(); await expect(page.locator('#ekran')).toContainText('Önceki denemede tarayıcı sorun çıkardı'); await expect(page.getByRole('button', { name: 'Bu cihazda dene' })).toHaveCount(0);
});

const EKRANLAR = ['', 'dersler', 'mesleki', 'kelimeler', 'yanlis', 'seviyem', 'ayarlar', 'test', 'son/pa1', 'ders/a1-5', ...['kelime', 'dil', 'telaffuz', 'oku', 'dinle', 'konus', 'yaz'].flatMap(a => ['ders/pa1-1/' + a, 'ders/m-2/' + a])];
for (const [ad, boy] of [['telefon', { width: 360, height: 740 }], ['masaüstü', { width: 1280, height: 900 }]]) for (const tema of ['light', 'dark']) test(`İngilizce: ${ad}, ${tema === 'dark' ? 'koyu' : 'açık'} tema, bütün ekranlar taşmadan ve hatasız açılır`, async ({ page }) => {
  test.setTimeout(60000); const hata = []; page.on('pageerror', e => hata.push(e.message)); page.on('console', m => { if (m.type() === 'error') hata.push(m.text()); }); await page.setViewportSize(boy); await page.emulateMedia({ colorScheme: tema });
  for (const y of EKRANLAR) { await ac(page, y, { seviye: 'a1' }); const r = await page.evaluate(() => ({ tasma: document.documentElement.scrollWidth > innerWidth, adsiz: [...document.querySelectorAll('#ekran button, #ekran a, #ekran input, #ekran select, #ekran textarea')].filter(b => !(b.getAttribute('aria-label') || b.textContent.trim() || b.closest('label'))).length, kucuk: [...document.querySelectorAll('#ekran button:not(.in-soz), #ekran a.action')].filter(b => b.offsetParent && b.offsetHeight < 43).length })); expect(r, y || 'ana').toEqual({ tasma: false, adsiz: 0, kucuk: 0 }); }
  expect(hata).toEqual([]);
});
