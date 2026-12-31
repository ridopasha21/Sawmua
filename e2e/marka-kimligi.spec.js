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
      // Telefon da dahil olmak üzere tam sözcük logosu görünür; yalnız favicon yeterli değildir.
      const logo=top.locator('.ust-marka');
      await expect(logo).toBeVisible();
      const g=await logo.evaluate(x=>{const s=getComputedStyle(x),r=x.getBoundingClientRect(),t=x.closest('.topbar').getBoundingClientRect();return {image:s.backgroundImage,clip:s.clipPath,w:r.width,h:r.height,x:r.left,right:r.right,top:t.left,end:t.right};});
      expect(g.image,yol).toContain('logo-koyu.svg');
      expect(g.clip,yol).toBe('none');
      expect(g.w,yol).toBeGreaterThanOrEqual(90);
      expect(g.h,yol).toBeGreaterThanOrEqual(20);
      expect(g.x,yol).toBeGreaterThanOrEqual(g.top);
      expect(g.right,yol).toBeLessThanOrEqual(g.end);
      await expect(top.locator('.mark')).toBeHidden();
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

test('320 px: logo ve eylemler görünür, Araştırma da tam logoyu kullanır',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  for(const yol of ['/','/hesap/','/kemt/','/mevzuat/']){
    await page.goto(yol);
    const logo=page.locator('.topbar .ust-marka');
    await expect(logo).toBeVisible();await expect(logo).toHaveCSS('clip-path','none');
    expect((await logo.boundingBox()).width).toBeGreaterThanOrEqual(90);
    await expect(page.locator('.topbar .theme-control')).toBeVisible();
    if(yol==='/') await expect(page.locator('form.site-arama')).toBeAttached();
    else await expect(page.locator('.topbar .ara-ac')).toBeVisible();
    expect(await page.evaluate(()=>{const r=document.querySelector('.topbar').getBoundingClientRect();return [...document.querySelector('.topbar').children].every(x=>{const k=x.getBoundingClientRect();return k.left>=r.left-1&&k.right<=r.right+1;});}),yol).toBe(true);
  }
  await page.goto('/kart/');
  await expect(page.locator('.kart-marka img')).toBeVisible();
  await expect(page.locator('.kart-marka img')).toHaveAttribute('src',/logo-koyu\.svg$/);
});
