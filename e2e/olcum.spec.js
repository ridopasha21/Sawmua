// GEÇİCİ ÖLÇÜM: Akademi'nin açılış süresi. Sonucu hata iletisi olarak yazar; birleştirmeden önce kaldırılır.
import { test } from './ortak.js';

for (const yavas of [1, 4, 8]) test(`ölçüm: işlemci ${yavas} kat yavaş`, async ({ browser }) => {
  test.setTimeout(600000);
  const acilis = [], gezinti = [], istek = [];
  for (let i = 0; i < 8; i++) {
    const c = await browser.newContext(), p = await c.newPage(); let n = 0; c.on('request', () => n++);
    await p.addInitScript(() => { window.sahneKapali = true; });
    const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: yavas });
    let t = Date.now(); await p.goto('http://127.0.0.1:4173/akademi/'); await p.locator('.ak-bolum').first().waitFor({ timeout: 120000 }); acilis.push(Date.now() - t); istek.push(n);
    if (i < 3) { t = Date.now(); for (const k of ['ders', 'ozet', 'gorsel', 'soru', 'cikmis', 'deneme', 'yanlis', 'kart', 'plan', 'analiz', 'sozlu']) { await p.locator(`[data-bolum=${k}]`).click({ timeout: 120000 }); await p.locator('#ekran .panel').first().waitFor({ timeout: 120000 }); await p.goto('http://127.0.0.1:4173/akademi/#/'); await p.locator('[data-bolum]').first().waitFor({ timeout: 120000 }); } gezinti.push(Date.now() - t); }
    await c.close();
  }
  throw new Error(`OLCUM x${yavas} acilis=${acilis.sort((a, b) => a - b)} onbirBolum=${gezinti} istek=${istek}`);
});
