import { test, expect } from './ortak.js';

const yollar=['/','/hesap/','/kemt/','/sorf/','/mevzuat/','/akademi/','/oyunlar/','/yolcu/','/tasit/','/kargo/','/muayene-rehber/?mod=ihracat','/muayene-rehber/?mod=transit','/mense/','/kiymet/','/muayene-kontrol/','/gtip/','/tarife/','/tarife-yil/','/avci/','/karsilastir-tarih/','/alkol-tutun/','/vergi/','/egitim/','/rehber/','/tanitim/'];
for (const [width,theme] of [[1440,'light'],[390,'dark']]){
  test('Marka kimliği: tüm ortak paneller '+width+' '+theme,async({page})=>{
    test.setTimeout(180000);
    await page.setViewportSize({width,height:900});
    await page.addInitScript(theme=>{
      localStorage.setItem('saw-gumruk-theme',theme);
    },theme);
    const hatalar=[];page.on('pageerror', e=>hatalar.push(e.message));
    const simge=await page.request.get('/assets/marka/favicon.svg');expect(simge.ok()).toBe(true);
    for(const yol of yollar){
      await page.goto(yol);
      await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
      await expect(page.locator('link[rel~="icon"]')).toHaveAttribute('href',/assets\/marka\/favicon\.svg/);
      // Entegrasyon: Sayfa kimliği ve ana çalışma alanı taşmadan durur.
      const top=page.locator('.topbar');await expect(top).toBeVisible();
      const durum=await page.evaluate(()=>{
        const top=document.querySelector('.topbar'),main=document.querySelector('main');
        const s=getComputedStyle(top);
        return {bg:s.backgroundColor,scroll:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth,main:main?.getBoundingClientRect().width};
      });
      expect(durum.bg,yol).toBe('rgb(36, 59, 64)');
      expect(durum.scroll,yol).toBeLessThanOrEqual(durum.viewport+1);
      expect(durum.main,yol).toBeGreaterThan(100);
      if(width>920&&await page.locator(".sidebar").count()){
        await expect(page.locator('.sidebar .brand strong')).toBeVisible();
        expect(await page.locator('.sidebar .brand strong').evaluate(x=>getComputedStyle(x).backgroundImage)).toContain('logo-koyu.svg');
      }
    }
    expect(hatalar).toEqual([]);
  });
}
test('Hukuki Güvence kendi yerel ekranında ortak logo ve petrol rengi, CSP bozulmaz',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/hukuki-guvence/');
  await expect(page.locator('.home img')).toHaveAttribute('src','../assets/marka/logo-koyu.svg');
  await expect(page.locator('.home img')).toBeVisible();
  await expect(page.locator('.hero')).toHaveCSS('background-color','rgb(36, 59, 64)');
  await expect(page.locator('h1')).toContainText('Hukuki Güvence');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
