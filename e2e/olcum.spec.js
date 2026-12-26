// GEÇİCİ ÖLÇÜM: Akademi'nin açılış ve gezinme süresi. Sonucu hata iletisi olarak yazar; birleştirmeden önce kaldırılır.
import { test } from './ortak.js';

const BOLUM = ['ders', 'ozet', 'gorsel', 'soru', 'cikmis', 'deneme', 'yanlis', 'kart', 'plan', 'analiz', 'sozlu'];
for (const yavas of [1, 4]) test(`ölçüm: işlemci ${yavas} kat yavaş`, async ({ browser }) => {
  test.setTimeout(170000);
  const acilis = [], satir = [];
  for (let i = 0; i < 3; i++) {
    const c = await browser.newContext(), p = await c.newPage();
    await p.addInitScript(() => { window.sahneKapali = true; });
    const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: yavas });
    let t = Date.now(); await p.goto('http://127.0.0.1:4173/akademi/'); await p.locator('.ak-bolum').first().waitFor({ timeout: 60000 }); acilis.push(Date.now() - t);
    if (i) { await c.close(); continue; }
    for (const k of BOLUM) {
      t = Date.now(); await p.locator(`[data-bolum=${k}]`).click({ timeout: 60000 }); const tik = Date.now() - t;
      t = Date.now(); await p.locator('#ekran .panel').first().waitFor({ timeout: 60000 }); const panel = Date.now() - t;
      t = Date.now(); await p.goto('http://127.0.0.1:4173/akademi/#/'); const git = Date.now() - t; t = Date.now(); await p.locator('[data-bolum]').first().waitFor({ timeout: 60000 });
      const kare = await p.evaluate(async () => { const b = performance.now(); document.body.style.paddingTop = '1px'; document.body.offsetHeight; const y = performance.now() - b; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); document.body.style.paddingTop = ''; return [Math.round(y), Math.round(performance.now() - b), document.querySelectorAll('*').length]; });
      satir.push(`${k}:tik${tik}/panel${panel}/git${git}/ana${Date.now() - t}/duzen${kare}`);
    }
    await c.close();
  }
  throw new Error(`OLCUM x${yavas} acilis=${acilis} ${satir.join(' ')}`);
});
