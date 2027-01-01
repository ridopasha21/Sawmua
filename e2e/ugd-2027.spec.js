import { test, expect } from './ortak.js';

test('ÜGD 2027: taşıt kaynakları, kapsam ve 2026 arşiv ayrımı', async ({page})=>{
  const row=page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  await page.goto('/kart/?gtip=870323191111&tarih=2027-01-01#tum-bilgiler');
  await expect(row).toContainText('2027/31');
  await expect(row).toContainText('2027/33');
  await expect(row).toContainText('Diğer tebliğ ve ekler henüz doğrulanmadı');
  await expect(row.getByRole('link',{name:'2027/31 — Resmî Gazete, m.3'})).toHaveAttribute('href',/20261231M4-50.pdf/);
  await expect(row.getByRole('link',{name:'2027/33 — Resmî Gazete, m.3'})).toHaveAttribute('href',/20261231M4-52.pdf/);
  await page.goto('/kart/?gtip=870323191111&tarih=2026-12-31#tum-bilgiler');
  await expect(row).toContainText('2026/31');
  await expect(row).not.toContainText('2027/31');
  await page.goto('/kart/?gtip=851632000011&tarih=2027-01-01#tum-bilgiler');
  await expect(row).toContainText('LVD, EMC, RoHS');
});

for(const [gtip,no,pdf,kosul,belge] of [
  ['851632000019','9','35','Ek-2, sıra 189 · Diğerleri · LVD, EMC','Ek-3 (3) AB Uygunluk Beyanı'],
  ['851830009011','8','34','Ek-1 · Kablosuz Kulaklıklar','Türkçe tanıtım ve kullanım kılavuzu'],
]) test('GTİP kartında 2027/'+no+' ve dönem geçişi',async({page})=>{
  const row=page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  await page.goto('/kart/?gtip='+gtip+'&tarih=2027-01-01#tum-bilgiler');
  for(const t of [kosul,belge,'20 iş günü','28.02.2027','44. hanesine']) await expect(row).toContainText(t);
  await expect(row.getByRole('link',{name:'2027/'+no+' — Resmî Gazete, metin ve ekler'})).toHaveAttribute('href','https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M4-'+pdf+'.pdf');
  for(const u of ['kriptolu olduğu beyan edilen','BTK’dan alınan kurum onayı','m.9/3 · Fiili denetimde']) {
    if(no==='8') await expect(row).toContainText(u);
    else await expect(row).not.toContainText(u);
  }
  await expect(row).not.toContainText('(2026/'+no+')');
  await page.goto('/kart/?gtip='+gtip+'&tarih=2026-12-31#tum-bilgiler');
  await expect(row).toContainText('(2026/'+no+')');
  await expect(row).not.toContainText('2027/'+no);
});

test('Oyuncak kartı, yıl geçişi, TAREKS ve çift kaynak',async({page})=>{
  const row=page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  await page.goto('/kart/?gtip=950300100011&tarih=2026-12-31#tum-bilgiler');
  await expect(row).toContainText('(2026/10)');
  await page.goto('/kart/?gtip=950300100011&tarih=2027-01-01#tum-bilgiler');
  for(const t of ['(2027/10)','sıra 25','Oyuncak bebekler için arabalar','KKDİK','m.10/3','yazıyla ve sistem üzerinden','m.12/4','Piyasa Gözetimi Genel Müdürlüğüne','20 iş günü','28.02.2027']) await expect(row).toContainText(t);
  await expect(row).not.toContainText('(2026/10)');
  await expect(row.getByRole('link',{name:/2027\/10/})).toHaveAttribute('href',/20261231M4-36.pdf$/);
  await page.goto('/kart/?gtip=732393000011&tarih=2027-01-01#tum-bilgiler');
  for(const t of ['(2027/9)','(2027/10)','yalnızca oyuncak benzeri olanlar']) await expect(row).toContainText(t);
});

test('Oyuncak kartında sele sınırı ve yüzme oturağı istisnası yalnız kendi satırlarında görünür',async({page})=>{
  const row=page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  for(const [gtip,kosul,diger] of [
    ['871200300000','435 mm veya daha az','Yüzme oturakları hariç'],
    ['950300490011','Yüzme oturakları hariç','435 mm'],
  ]) {
    await page.goto('/kart/?gtip='+gtip+'&tarih=2027-01-01#tum-bilgiler');
    await expect(row).toContainText(kosul);
    await expect(row).not.toContainText(diger);
  }
});
