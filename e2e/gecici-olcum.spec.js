// GEÇİCİ: geçişin nerede zaman harcadığını yavaşlatılmış telefonda ölçer; birleşmeden silinir.
import { test } from '@playwright/test';
for (const [yavas, bekle, bolum] of [[4, 4000, 'akademi'], [4, 0, 'akademi'], [4, 4000, 'kart'], [1, 4000, 'akademi'], [1, 4000, 'kart']]) test(`olcum ${yavas} ${bekle} ${bolum}`, async ({ browser }) => {
  test.setTimeout(90_000);
  const b = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 }), page = await b.newPage();
  await page.addInitScript(() => {
    const S = sessionStorage, simdi = () => performance.timeOrigin + performance.now(), yaz = (k, v = simdi()) => { S[k] ??= v; };
    if (!S.tik) {
      addEventListener('click', () => { if (!S.tik) { yaz('tik'); let son = 0, l = []; const bak = t => { if (document.querySelector('.gecis')) yaz('ortu'); if (document.querySelector('.gecis canvas')) { yaz('tuval'); if (son) l.push(Math.round(t - son)); son = t; S.kareler = l.join(); } requestAnimationFrame(bak); }; requestAnimationFrame(bak); } }, true);
      addEventListener('pageswap', () => yaz('git'));
    } else {
      yaz('yeni', performance.timeOrigin);
      addEventListener('pagereveal', e => { yaz('goster'); if (e.viewTransition) { S.gecisli = 1; e.viewTransition.finished.then(() => yaz('bitti')); } else S.gecisli = 0; });
      addEventListener('DOMContentLoaded', () => yaz('dcl')); addEventListener('load', () => yaz('load'));
      new PerformanceObserver(o => { for (const e of o.getEntries()) S.uzunis = (S.uzunis ? S.uzunis + ',' : '') + Math.round(e.startTime) + '+' + Math.round(e.duration); }).observe({ type: 'longtask', buffered: true });
    }
  });
  const cdp = await b.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: yavas });
  await page.goto('/mevzuat/', { waitUntil: 'load' }); await page.waitForTimeout(bekle);
  await page.evaluate(x => document.querySelector(`a[href="../${x}/"]`).click(), bolum);
  await page.waitForURL(new RegExp(`/${bolum}/$`), { timeout: 40000 }); await page.waitForFunction(() => sessionStorage.gecisli === '0' || sessionStorage.bitti, null, { timeout: 30000 });
  const s = await page.evaluate(() => ({ ...sessionStorage })), t = Number(s.tik), f = k => s[k] ? Math.round(s[k] - t) : '-', k = (s.kareler || '').split(',').map(Number).sort((a, b) => a - b), y = p => k[Math.min(k.length - 1, k.length * p | 0)];
  await b.close();
  throw Error(`YENILE cpu/${yavas} bekle ${bekle} ${bolum}: ` + ['ortu', 'tuval', 'git', 'yeni', 'goster', 'dcl', 'load', 'bitti'].map(a => a + ' ' + f(a)).join(' | ') + ` | gecisli ${s.gecisli} kare ${k.length} orta ${y(.5)} p95 ${y(.95)} enuzun ${k.at(-1)} uzunis ${(s.uzunis || '').slice(0, 200)}`);
});
