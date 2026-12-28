import { readFileSync } from 'node:fs';
import { test, expect } from './ortak.js';

// Test tarayıcısında ses yoktur; konuşma motorunun yerine söyleneni kaydeden bir taklit konur.
const taklit = (page, diller = ['tr-TR']) => page.addInitScript(diller => {
  window.soylenen = [];
  const s = { speaking: false, pending: false, getVoices: () => diller.map(lang => ({ lang, name: lang, voiceURI: lang })), speak(u) { s.speaking = true; window.soylenen.push({ metin: u.text, hiz: u.rate, dil: u.lang }); window.soz = u; u.onstart?.(); }, cancel() { s.speaking = false; }, addEventListener() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: s }); window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  window.bitir = () => { s.speaking = false; window.soz.onend(); };
}, diller);
const son = page => page.evaluate(() => window.soylenen.at(-1));

test('Mevzuat: madde dinlenir, hız seçilir, duraklatılır; belge değişince ses susar', async ({ page }) => {
  const hata = []; page.on('pageerror', e => hata.push(e.message)); await taklit(page);
  await page.goto('/mevzuat/#belge=1.5.4458&m=235'); await page.getByRole('button', { name: 'm.235 metninden başlayarak dinle' }).click();
  const cubuk = page.getByRole('region', { name: 'Sesli anlatım' }); await expect(cubuk).toBeVisible(); await expect(cubuk).toContainText('m.235');
  expect((await son(page)).metin).toBe('Madde 235'); await expect(page.locator('#m-235 h3')).toHaveClass(/sesli-okunan/);
  await page.evaluate(() => window.bitir()); expect((await son(page)).metin).toContain('28 Mart 2013'); await expect(page.locator('#m-235 .mvz-yazi p').first()).toHaveClass(/sesli-okunan/);
  await cubuk.getByLabel('Okuma hızı').selectOption('2'); await expect.poll(async () => (await son(page)).hiz).toBe(2);
  expect(await cubuk.getByLabel('Okuma hızı').locator('option').allTextContents()).toEqual(['0,5x', '0,75x', '1x', '1,25x', '1,5x', '1,75x', '2x']);
  await cubuk.getByRole('button', { name: 'Duraklat' }).click(); expect(await page.evaluate(() => speechSynthesis.speaking)).toBe(false); await expect(cubuk.getByRole('button', { name: 'Oynat' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('link', { name: '‹ Mevzuat listesi' }).click(); await expect(cubuk).toBeHidden();
  await page.goto('/mevzuat/#belge=1.5.4458&m=235'); await page.getByRole('button', { name: 'Metni dinle' }).click(); await expect(cubuk.getByLabel('Okuma hızı')).toHaveValue('2'); expect(hata).toEqual([]);
});

test('Akademi: ders dinlenir; şema, düğme ve sorular okunmaz', async ({ page }) => {
  await taklit(page); await page.route('**/akademi/ses/dizin.json', r => r.fulfill({ json: {} })); await page.goto('/akademi/#/ders/657/odev'); await page.getByRole('button', { name: 'Dersi dinle' }).click();
  await expect(page.getByRole('region', { name: 'Sesli anlatım' })).toBeVisible();
  await page.evaluate(() => { for (let i = 0; i < 600 && speechSynthesis.speaking; i++) window.bitir(); });
  const hepsi = (await page.evaluate(() => window.soylenen.map(x => x.metin))).join('\n');
  expect(hepsi).toContain('Konunun amacı'); expect(hepsi).toContain('Sınav tuzakları'); await expect(page.locator('#b7')).toContainText('Bağlayıcı kuralı resmî metinden kontrol et.'); expect(hepsi).not.toContain('Bağlayıcı kuralı'); expect(hepsi).not.toMatch(/Hiç bilmeyene|Adım adım oynat|Örnek 1:|Testi başlat|m\.\d|metnini oku/);
  await expect(page.getByRole('region', { name: 'Sesli anlatım' })).toContainText('Bitti');
});

test('Türkçe ses yoksa metin yabancı sesle okunmaz, ne yapılacağı yazar', async ({ page }) => {
  await taklit(page, ['en-US']); await page.route('**/akademi/ses/dizin.json', r => r.fulfill({ json: {} })); await page.goto('/akademi/#/ders/657/odev'); await page.getByRole('button', { name: 'Dersi dinle' }).click();
  await expect(page.getByRole('region', { name: 'Sesli anlatım' })).toContainText('Türkçe ses yüklü değil'); expect(await page.evaluate(() => window.soylenen.length)).toBe(0);
});

const rehberler = [
  '/muayene-kontrol/',
  '/muayene-rehber/?mod=ihracat',
  '/muayene-rehber/?mod=transit',
  '/kiymet/',
  '/mense/#temel',
  '/kargo/#muayene',
  '/yolcu/#sss',
  '/tasit/',
];
for (const yol of rehberler) {
  test(`Rehber sesi: ${yol}`, async ({ page }) => {
    await taklit(page);
    await page.goto(yol);
    const dinle = page.getByRole('button', { name: 'Rehber metnini dinle' });
    await dinle.first().click();
    await expect.poll(async () => (await son(page))?.metin?.length ?? 0).toBeGreaterThan(2);
    await expect(page.getByRole('region', { name: 'Sesli anlatım' })).toBeVisible();
    await page.getByRole('button', { name: 'Sesli anlatımı kapat' }).click();
    expect(await page.evaluate(() => speechSynthesis.speaking)).toBe(false);
  });
}

test('Rehber sesi: form değeri, sonuç bölümü, gizli kutu ve düğme okunmaz', async ({ page }) => {
  await taklit(page); await page.goto('/kiymet/');
  await page.locator('#dersler').evaluate(el => {
    const f = document.createElement('form'), p = document.createElement('p'), i = document.createElement('input'), b = document.createElement('button');
    p.textContent = 'GİZLİ_FORM_NOTU'; i.value = 'GİZLİ_MİKTAR'; b.textContent = 'GİZLİ_BUTON';
    f.append(p, i, b); el.append(f);
    for (const attr of ['aria-live', 'hidden']) {
      const d = document.createElement('div'), p = document.createElement('p');
      d.setAttribute(attr, attr === 'aria-live' ? 'polite' : '');
      p.textContent = 'GİZLİ_SONUÇ'; d.append(p); el.append(d);
    }
  });
  await page.getByRole('button', { name: 'Rehber metnini dinle' }).first().click();
  await page.evaluate(() => { for (let i = 0; i < 700 && speechSynthesis.speaking; i++) window.bitir(); });
  const okunan = await page.evaluate(() => window.soylenen.map(x => x.metin).join(' '));
  expect(okunan.length).toBeGreaterThan(30);
  expect(okunan).not.toContain('GİZLİ');
});

test('Hukuki Güvence: iki ses kaydı ve metinleri yerel ve erişilebilir', async ({ page, request }) => {
  await page.goto('/hukuki-guvence/#dinle');
  const s = page.getByRole('region', { name: 'Ceza ve denetim: dinle' });
  await expect(s).toBeVisible();
  await expect(s.locator('audio[controls][preload="none"]')).toHaveCount(2);
  await expect(s.getByRole('link', { name: 'Kayıt metni' })).toHaveCount(2);
  for (const ses of await s.locator('audio').all()) {
    const r = await request.get('/hukuki-guvence/' + (await ses.getAttribute('src')).replace('./', ''));
    expect(r.ok()).toBe(true);
    expect(r.headers()['content-type']).toContain('audio/');
    expect((await r.body()).length).toBeGreaterThan(50000);
  }
});

test('Rehber sesi: sekme değiştiğinde önceki rehber susar', async ({ page }) => {
  await taklit(page); await page.goto('/kiymet/');
  await page.getByRole('button', { name: 'Rehber metnini dinle' }).first().click();
  await expect(page.getByRole('region', { name: 'Sesli anlatım' })).toBeVisible();
  await page.locator('#t-hesapla').click();
  await expect(page.getByRole('region', { name: 'Sesli anlatım' })).toBeHidden();
  expect(await page.evaluate(() => speechSynthesis.speaking)).toBe(false);
});

test('Akademi: kaydı olan ders doğal sesle çalar; başka düzey seçilince cihaz sesi okur', async ({ page }) => {
  await taklit(page); await page.addInitScript(() => { const O = window.Audio; window.Audio = function () { return window.kayit = new O(); }; });
  await page.goto('/akademi/#/ders/657/odev'); await expect(page.getByText('Ses yapay zekâyla üretildi')).toBeVisible();
  await page.getByRole('button', { name: 'Dersi dinle' }).click(); const cubuk = page.getByRole('region', { name: 'Sesli anlatım' });
  await expect.poll(() => page.evaluate(() => window.kayit.currentTime)).toBeGreaterThan(0.3); expect(await page.evaluate(() => window.soylenen.length)).toBe(0);
  await cubuk.getByLabel('Okuma hızı').selectOption('2'); expect(await page.evaluate(() => window.kayit.playbackRate)).toBe(2);
  await cubuk.getByRole('button', { name: 'Sonraki paragraf' }).click(); await cubuk.getByRole('button', { name: 'Sonraki paragraf' }).click(); await expect(page.locator('.sesli-okunan')).toHaveCount(1);
  await cubuk.getByRole('button', { name: 'Duraklat' }).click(); expect(await page.evaluate(() => window.kayit.paused)).toBe(true);
  await page.locator('.ak-duzeyler [data-s=temel]').click(); await page.getByRole('button', { name: 'Dersi dinle' }).click(); await expect.poll(() => page.evaluate(() => window.soylenen.length)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.kayit.paused)).toBe(true);
});

test('Akademi: 20 hazır kayıt korunur, metni değişen dört derste cihaz sesi kullanılır', async ({ page }) => {
  test.setTimeout(120000);
  const eski = new Set(['2577-yargilama', '4458-yukum', '657-izin', 'anayasa-yurutme']);
  const dizin = JSON.parse(readFileSync(new URL('../data/akademi/ses/dizin.json', import.meta.url), 'utf8'));
  expect(Object.keys(dizin)).toHaveLength(24);
  await taklit(page);
  // Diğer test gerçek medya oynatımını sınar. Burada bütün kayıtlar için gerçek sayfanın ses seçimi ölçülür.
  await page.addInitScript(() => {
    window.kayitOynatmalari = [];
    HTMLMediaElement.prototype.play = function () { window.kayitOynatmalari.push(this.getAttribute('src')); return Promise.resolve(); };
  });
  for (const konu of Object.keys(dizin)) {
    await test.step(konu, async () => {
      await page.goto('/akademi/?ses-denetimi=' + konu + '#/ders/' + konu.replace('-', '/'));
      await page.getByRole('button', { name: 'Dersi dinle' }).click();
      await expect(page.getByRole('region', { name: 'Sesli anlatım' })).toBeVisible();
      const durum = await page.evaluate(() => [window.kayitOynatmalari.length, window.soylenen.length]);
      expect(durum).toEqual(eski.has(konu) ? [0, 1] : [1, 0]);
    });
  }
});
