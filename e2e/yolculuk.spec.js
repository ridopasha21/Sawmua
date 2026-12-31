import { BUGUN, test, expect as temel } from './ortak.js';
const expect = temel.configure({ timeout: 25_000 });   // geçiş birkaç saniye sürer

// Sayfa geçişini tarayıcı kendisi iptal edebilir (yeni sayfanın stili geç geldiyse); geçiş oynamadan sayfa açılır, sitenin hatası değildir.
const hataTopla = page => { const l = []; page.on('pageerror', e => { if (!/^(Transition was|ViewTransition)/.test(e.message)) l.push(e.message); }); return l; };
// CI makinesinin işlemci sayısından bağımsız olarak tam film yolunu sına.
const sahneAcik = page => page.addInitScript(() => {
  delete window.sahneKapali;
  Object.defineProperties(navigator, {
    hardwareConcurrency: { value: 4 }, deviceMemory: { value: 4 }, connection: { value: { effectiveType: '4g' } },
  });
});
// Bölüm geçişi yavaş cihazda atlanabilir (gecis.js: BEKLE). Hazırlık sırasında test saati durur.
async function saatiDurdur(page) { const an = new Date(BUGUN + 'T12:00:00+03:00'); await page.clock.setFixedTime(an); await page.clock.pauseAt(an); }
/** Bölüm bağlantısına dokunur; sahne ekrana gelince saat yeniden işler. */
async function gecir(page, dokun, parca = '.gecis canvas') {
  await saatiDurdur(page);
  await dokun();
  await expect(page.locator(parca)).toBeAttached();
  await page.clock.resume();
}

for (const tema of ['light', 'dark']) test('Siteye ilk girişte sahne oynar, dokununca normal sayfaya döner: ' + tema, async ({ page }) => {
  test.setTimeout(90_000);
  const hata = hataTopla(page); page.on('console', m => { if (m.type() === 'warning' && /Sahne/.test(m.text())) hata.push(m.text()); });
  await page.emulateMedia({ colorScheme: tema });
  await page.setViewportSize({ width: 390, height: 664 });
  await sahneAcik(page);
  await page.goto('/');
  const sahne = page.locator('.yolculuk');
  await expect(sahne.locator('video')).toBeVisible();
  await sahne.click({ position: { x: 190, y: 200 } });
  await expect(sahne).toHaveCount(0, { timeout: 2000 });
  await expect(page.locator('html')).not.toHaveClass(/acilis/);
  await expect(page.getByRole('heading', { name: 'Gümrük Asistanı' })).toBeVisible();
  expect(await page.evaluate(() => [scrollY, document.documentElement.scrollWidth <= innerWidth])).toEqual([0, true]);
  // Site içinden ana sayfaya dönünce açılış değil, bölüm geçişi oynar.
  await page.locator('a[href="./hesap/"]:visible').first().click();
  await expect(page).toHaveURL(/\/hesap\/$/);
  await page.locator('a[href="../"]:visible').first().click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await page.waitForTimeout(600);
  await expect(sahne).toHaveCount(0);
  expect(hata).toEqual([]);
});

test('Açılış yerel ve sessiz oynar, yalnız tam yazı logosuyla kendiliğinden biter', async ({ page }) => {
  const hata = hataTopla(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await sahneAcik(page);
  await page.goto('/');
  const sahne = page.locator('.yolculuk'), video = sahne.locator('video');
  // Medya saati tarayıcıdaki sahte saatten bağımsızdır.
  await page.waitForFunction(() => document.querySelector('.yolculuk video')?.currentTime > .2, null, { timeout: 5000 });
  const bas = await video.evaluate(v => performance.now() - v.currentTime * 1000);
  expect(await video.evaluate(v => v.muted && v.playsInline && v.currentSrc === location.origin + '/assets/acilis/yatay.webm')).toBe(true);
  expect(await video.evaluate(v => [v.videoWidth, v.videoHeight])).toEqual([1280, 720]);
  expect(await video.evaluate(v => v.duration)).toBeCloseTo(9.5, 2);
  await expect(sahne).not.toHaveClass(/final/);
  await page.waitForFunction(() => {
    const marka = document.querySelector('.yolculuk-marka');
    return marka && Number(getComputedStyle(marka).opacity) > .9 && marka.querySelector('img')?.naturalWidth > 0;
  }, null, { timeout: 11000 });
  const marka = sahne.locator('.yolculuk-marka');
  expect(await video.evaluate(v => v.currentTime)).toBeGreaterThanOrEqual(7.95);
  await expect(marka.locator('img')).toHaveAttribute('src', /assets\/marka\/logo-koyu\.svg$/);
  await expect(marka).toHaveText('');
  await expect(sahne).toHaveCount(0, { timeout: 4000 });
  const sure = await page.evaluate(() => performance.now()) - bas;
  expect(sure).toBeGreaterThan(9500);
  expect(sure).toBeLessThan(12000); // Kapanış ve testin yoklama aralığına pay bırak.
  await expect(page.locator('.hero .muted')).toContainText('Memur, mükellef, müşavir, firma ya da yolcu');
  await expect(page.locator('html')).not.toHaveClass(/acilis/);
  expect(hata).toEqual([]);
});

test('Geç düğmesi odağı anahtara taşır ve animasyon tercihini değiştirmez', async ({ page }) => {
  await sahneAcik(page);
  await page.goto('/');
  await page.locator('.yolculuk-tuslar button').last().click();
  await expect(page.locator('.yolculuk')).toHaveCount(0, { timeout: 2000 });
  const tus = page.getByRole('switch', { name: 'Animasyon' });
  await expect(tus).toBeFocused();
  await expect(tus).toHaveAttribute('aria-checked', 'true');
});

test('Video yüklenemezse sayfa kullanılabilir kalır', async ({ page }) => {
  const hata = hataTopla(page);
  await sahneAcik(page);
  const film = /\.(webm|mp4)\b/;
  await page.route(film, route => route.abort());
  await Promise.all([page.waitForRequest(film), page.goto('/')]);
  await expect(page.locator('.yolculuk')).toHaveCount(0, { timeout: 4500 });
  await expect(page.locator('html')).not.toHaveClass(/acilis/);
  await page.locator('#site-ara').click();
  await expect(page.locator('#site-ara')).toBeFocused();
  expect(hata).toEqual([]);
});

for (const bolum of ['akademi', 'kart']) test('Bölüme geçerken dünya oynar, geri dönünce örtü kalmaz: ' + bolum, async ({ page }) => {
  test.setTimeout(60_000);
  const hata = hataTopla(page);
  await sahneAcik(page);
  await page.goto('/mevzuat/');
  await page.waitForLoadState('networkidle');
  await gecir(page, () => page.locator(`a[href="../${bolum}/"]:visible`).first().click({ noWaitAfter: true }), '.gecis-dunya');
  await expect(page).toHaveURL(new RegExp(`/${bolum}/$`));
  await expect(page.locator('.gecis')).toHaveCount(0);
  await expect(page.locator('main')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/mevzuat\/$/);
  await expect(page.locator('.gecis')).toHaveCount(0);
  expect(hata).toEqual([]);
});

for (const tekSayfa of [false, true]) test('Telefonda bölüm geçişi kesilmeden görünür' + (tekSayfa ? ' (sayfa geçişi olmayan tarayıcı)' : ''), async ({ page }) => {
  test.setTimeout(90_000);
  const hata = hataTopla(page); page.on('console', m => { if (m.type() === 'error' && /Sahne|WebGL/.test(m.text())) hata.push(m.text()); });
  await page.setViewportSize({ width: 390, height: 844 });
  await sahneAcik(page);
  if (tekSayfa) await page.addInitScript(() => { delete window.CSSViewTransitionRule; });
  const yarilar = []; page.on('console', m => { if (m.text().startsWith('GECIS ')) yarilar.push(m.text().slice(6)); });   // yeni sayfada oynayan yarı
  await page.addInitScript(() => addEventListener('pagereveal', e => e.viewTransition?.ready.then(() => console.log('GECIS ' + document.getAnimations().map(a => a.animationName).filter(a => /^gecis/.test(a)).sort().join()), () => {})));
  await page.goto('/mevzuat/');
  await page.waitForLoadState('networkidle');
  // Eski sayfada sahnenin süresi (ms) ve ilerledikçe renkleri: kara ışığı, altın (nokta sayısı)
  const olc = () => page.evaluate(() => {
    let bas = 0, son = 0; sessionStorage.clear();
    const bak = t => {
      const d = document.querySelector('.gecis canvas');
      if (d) {
        bas ||= t; sessionStorage.sure = t - bas; if (document.querySelector('.gecis-cikis')) sessionStorage.cikis = 1;
        if (t - son > 200 && !sessionStorage.cikis) {
          son = t; const k = Object.assign(document.createElement('canvas'), { width: 390, height: 844 }), c = k.getContext('2d'); c.drawImage(d, 0, 0, 390, 844); const v = c.getImageData(0, 0, 390, 844).data, n = { parlak: 0, altin: 0 };
          for (let i = 0; i < v.length; i += 4) { if (v[i + 1] > 110) n.parlak++; if (v[i] > 110 && v[i + 2] < v[i] * .55) n.altin++; }
          for (const ad in n) sessionStorage[ad] = Math.max(sessionStorage[ad] || 0, n[ad]);
        }
      }
      requestAnimationFrame(bak);
    };
    requestAnimationFrame(bak);
  }), oku = () => page.evaluate(() => Object.fromEntries(Object.entries(sessionStorage).map(([k, v]) => [k, Number(v)])));
  await olc();
  await gecir(page, () => page.evaluate(() => document.querySelector('a[href="../akademi/"]').click()));
  await expect(page).toHaveURL(/\/akademi\/$/);
  await expect(page.locator('.gecis')).toHaveCount(0);
  const dunya = await oku();
  expect(dunya.sure).toBeGreaterThan(600); expect(dunya.parlak).toBeGreaterThan(2000); expect(dunya.altin).toBeGreaterThan(300); expect(dunya.cikis).toBe(tekSayfa ? 1 : undefined);
  await page.waitForLoadState('networkidle');
  await olc();
  await gecir(page, () => page.evaluate(() => document.querySelector('a[href="../kart/"]').click()));
  await expect(page).toHaveURL(/\/kart\/$/);
  await expect(page.locator('.gecis')).toHaveCount(0);
  const kart = await oku();
  if (!tekSayfa) expect(yarilar).toEqual(['gecis-belir,gecis-belir', 'gecis-belir,gecis-belir']);
  expect(kart.sure).toBeGreaterThan(600); expect(kart.sure).toBeLessThan(3500); expect(kart.altin).toBeGreaterThan(300); expect(kart.cikis).toBe(tekSayfa ? 1 : undefined);
  expect(hata).toEqual([]);
});

test('Animasyonlar kapatılınca açılış ve geçiş oynamaz, tercih kalır; açılınca sahne oynar', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 360, height: 740 });
  await sahneAcik(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Animasyonları kapat', exact: true }).click();
  await expect(page.locator('.yolculuk')).toHaveCount(0, { timeout: 10000 });
  const tus = page.getByRole('switch', { name: 'Animasyon' });
  await expect(tus).toHaveAttribute('aria-checked', 'false');
  await page.reload();
  await page.waitForTimeout(600);
  await expect(page.locator('.yolculuk')).toHaveCount(0);
  await expect(tus).toHaveAttribute('aria-checked', 'false');
  await page.locator('a[href="./hesap/"]:visible').first().click({ noWaitAfter: true });
  await expect(page.locator('.gecis')).toHaveCount(0);
  await expect(page).toHaveURL(/hesap/);
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await tus.click();
  await expect(tus).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('.yolculuk video')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.yolculuk')).toHaveCount(0, { timeout: 2000 });
  await expect(tus).toBeFocused();
});

test('Hareketi azalt açıkken sahne ve geçiş yüklenmez, anahtarla açılır', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await sahneAcik(page);
  const istek = []; page.on('request', r => istek.push(r.url()));
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(600);
  await expect(page.locator('.yolculuk')).toHaveCount(0);
  await page.locator('a[href="./mevzuat/"]:visible').first().click();
  await expect(page).toHaveURL(/mevzuat/);
  expect(istek.some(u => /yolculuk|gecis-dunya|assets\/acilis\/|\.(webm|mp4)\b/.test(u))).toBeFalsy();
  await page.goto('/');
  const tus = page.getByRole('switch', { name: 'Animasyon' });
  await expect(tus).toHaveAttribute('aria-checked', 'false');
  await tus.click();
  await expect(tus).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('.yolculuk video')).toBeVisible();
});

test('Telefonda, paylaşılan bağlantıdan ve yenileyince de açılış dokunmadan başlar', async ({ browser }) => {
  const baglam = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), page = await baglam.newPage();
  await sahneAcik(page);
  await page.goto('/?utm_source=paylasim');
  await expect(page.locator('.yolculuk video')).toBeVisible();
  // İki küçük düğme ortada; dokunma alanı görünen boydan geniş.
  const [a, b] = await page.locator('.yolculuk-tuslar button').evaluateAll(l => l.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.height]; }));
  expect(Math.abs((a[0] + b[1]) / 2 - 195)).toBeLessThan(1.5); expect(Math.max(a[2], b[2])).toBeLessThan(25);
  expect(await page.evaluate(([x]) => document.elementFromPoint(x, document.querySelector('.yolculuk-tuslar button').getBoundingClientRect().top - 9)?.textContent, [(a[0] + a[1]) / 2])).toBe('Animasyonları kapat');
  // Çerçevesiz ve zeminsiz: göz düğmeye değil sahneye gider.
  await expect(page.locator('.yolculuk-tuslar button').first()).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(page.locator('.yolculuk-tuslar button').first()).toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)');
  await page.reload();
  await expect(page.locator('.yolculuk video')).toBeVisible();
  await page.waitForFunction(() => document.querySelector('.yolculuk video')?.currentTime > .2, null, { timeout: 5000 });
  const video = page.locator('.yolculuk video');
  await expect(video).toHaveAttribute('src', /assets\/acilis\/dikey\.webm$/);
  expect(await video.evaluate(v => [v.videoWidth, v.videoHeight])).toEqual([640, 1280]);
  expect(await video.evaluate(v => v.duration)).toBeCloseTo(9.5, 2);
  await page.touchscreen.tap(195, 420);
  await expect(page.locator('.yolculuk')).toHaveCount(0, { timeout: 2000 });
  await baglam.close();
});

test('Veri tasarrufunda film indirilmez, düşük bellekte hafif film tamamlanır', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    delete window.sahneKapali;
    const tasarruf = location.search === '?tasarruf';
    Object.defineProperties(navigator, {
      connection: { value: { saveData: tasarruf } }, deviceMemory: { value: tasarruf ? 8 : 2 },
    });
  });
  const istek = [];
  page.on('request', r => istek.push(r.url()));
  await page.goto('/?tasarruf');
  await expect(page.locator('.yolculuk.kisa .yolculuk-marka img')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.yolculuk')).toHaveCount(0);
  expect(istek.some(u => /\.(webm|mp4)$/.test(u))).toBeFalsy();
  await page.goto('/?bellek', { referer: 'https://example.com/' });
  const video = page.locator('.yolculuk video');
  await page.waitForFunction(() => document.querySelector('.yolculuk video')?.currentTime > .2);
  await expect(video).toHaveAttribute('src', /dikey-hafif\.mp4$/);
  expect(await video.evaluate(v => [v.videoWidth, v.videoHeight])).toEqual([400, 800]);
  expect(await video.evaluate(v => v.duration)).toBeCloseTo(9.5, 2);
  await expect(page.locator('.yolculuk')).not.toHaveClass(/kisa/);
  // Film, 1.4 saniyelik gerçek zamanlı duraksamada erkenden bitmemeli.
  await video.evaluate(v => { v.pause(); v.dispatchEvent(new Event('waiting')); });
  await page.waitForTimeout(1400);
  await expect(page.locator('.yolculuk')).toBeVisible();
  await expect(page.locator('.yolculuk')).not.toHaveClass(/kisa|bitti/);
  await video.evaluate(v => v.play());
  await page.waitForFunction(() => document.querySelector('.yolculuk video')?.currentTime > 8);
  await expect(page.locator('.yolculuk')).toHaveCount(0);
  expect(istek.filter(u => /\.(webm|mp4)$/.test(u)).every(u => /dikey-hafif\.mp4$/.test(u))).toBeTruthy();
});

test('VP9 desteği yokken H264 seçilir; otomatik oynatma engellenirse sayfa açılır', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await sahneAcik(page);
  await page.addInitScript(() => {
    const gercek = HTMLMediaElement.prototype.canPlayType;
    HTMLMediaElement.prototype.canPlayType = function(t) {
      return t.includes('vp9') ? '' : gercek.call(this, t);
    };
  });
  await page.goto('/');
  const video = page.locator('.yolculuk video');
  await page.waitForFunction(() => document.querySelector('.yolculuk video')?.currentTime > .2);
  await expect(video).toHaveAttribute('src', /yatay-hafif\.mp4$/);
  await page.keyboard.press('Escape');
  await expect(page.locator('.yolculuk')).toHaveCount(0);
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('Engellendi', 'NotAllowedError'));
  });
  await page.reload();
  await expect(page.locator('.yolculuk.kisa')).toBeVisible();
  await expect(page.locator('.yolculuk')).toHaveCount(0);
  await page.locator('#site-ara').click();
});

test('Uzun süre ilerlemeyen video kullanıcıyı ekranda tutmaz', async ({ page }) => {
  await sahneAcik(page);
  await page.goto('/');
  await page.waitForFunction(() => document.querySelector('.yolculuk video')?.currentTime > .2);
  await page.locator('.yolculuk video').evaluate(v => v.pause());
  await expect(page.locator('.yolculuk')).toHaveCount(0, { timeout: 8500 });
  await page.locator('#site-ara').click();
});
