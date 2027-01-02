import { test, expect } from './ortak.js';

const SEKMELER = ['belge', 'temel', 'belgeler', 'kumulasyon', 'hesap', 'anlasmalar', 'ithalat', 'ihracat', 'tev', 'sss', 'olaylar', 'mevzuat'];

test('Menşe: belge, süre, kümülasyon, hesap, anlaşma, olay ve mevzuat; veri dışarı gitmez, hata yok', async ({ page }) => {
  const hatalar = [], istekler = [];
  page.on('pageerror', e => hatalar.push(e.message));
  page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('request', r => { if (r.method() !== 'GET') istekler.push(r.url()); });
  await page.goto('/mense/');
  await expect(page.locator('[role=tab]')).toHaveCount(SEKMELER.length);

  await page.selectOption('[name=ulke]', 'Almanya'); await page.selectOption('[name=esya]', 'sanayi');
  await page.click('#belge-form button[type=submit]');
  await expect(page.locator('#belge-sonuc .sonuc-baslik')).toHaveText('A.TR Dolaşım Belgesi');
  await page.selectOption('[name=ulke]', 'Sırbistan'); await page.fill('[name=kiymet]', '8.500');
  await page.click('#belge-form button[type=submit]');
  await expect(page.locator('#belge-sonuc')).toContainText('beyanı yalnız onaylanmış ihracatçı yazabilir');

  await page.fill('#sure-tarih', '2026-03-10'); await page.fill('#sure-ibraz', '2026-07-20');
  await page.click('#sure-form button[type=submit]');
  await expect(page.locator('#sure-sonuc')).toContainText('Süre 10.07.2026 günü doldu');
  await expect(page.locator('#sure-sonuc')).toContainText('A.TR yine kabul edilir');

  await page.click('#t-kumulasyon');
  await page.selectOption('#c-g1', 'MA'); await page.selectOption('#c-v', 'CH'); await page.click('#capraz-form button[type=submit]');
  await expect(page.locator('#capraz-sonuc .sonuc-baslik')).toHaveText('Çapraz kümülasyon kurulmaz');
  await page.selectOption('#c-g1', 'NO'); await page.click('#capraz-form button[type=submit]');
  await expect(page.locator('#capraz-sonuc .sonuc-baslik')).toHaveText('Çapraz kümülasyon kurulur');
  await page.selectOption('#c-g1', 'KO'); await page.click('#capraz-form button[type=submit]');
  await expect(page.locator('#capraz-sonuc .sonuc-baslik')).toHaveText('Çapraz kümülasyon kurulur');
  await page.selectOption('#c-g1', 'UA'); await page.click('#capraz-form button[type=submit]');
  await expect(page.locator('#capraz-sonuc .sonuc-baslik')).toHaveText('Çapraz kümülasyon kurulmaz');
  await page.selectOption('#c-v', 'MK'); await page.click('#capraz-form button[type=submit]');
  await expect(page.locator('#capraz-sonuc .sonuc-baslik')).toHaveText('Çapraz kümülasyon kurulur');

  await page.selectOption('#c-g1', 'CH'); await page.selectOption('#c-u', 'UA'); await page.selectOption('#c-v', 'TR');
  await page.click('#capraz-form button[type=submit]');
  await expect(page.locator('#capraz-sonuc')).toContainText('Ek-1 listesinde bu zincir açıkça sayılmıyor');
  await page.selectOption('#c-v', 'EU'); await page.click('#capraz-form button[type=submit]');
  await expect(page.locator('#capraz-sonuc')).not.toContainText('Ek-1 listesinde bu zincir açıkça sayılmıyor');

  await page.click('#t-hesap');
  await page.selectOption('#h-anlasma', 'karadag'); await page.fill('#h-fabrika', '1.000'); await page.fill('#h-yabanci', '320'); await page.fill('#h-disi', '90'); await page.selectOption('#h-basit', '0');
  await page.click('#hesap-form button[type=submit]');
  await expect(page.locator('#hesap-sonuc')).toContainText('%32');
  await expect(page.locator('#hesap-sonuc .sonuc-baslik')).toHaveText('Bu verilerle menşe koşulu sağlanıyor');

  await page.click('#t-anlasmalar'); await page.fill('#anl-q', 'katar');
  await expect(page.locator('.anl')).toHaveCount(1);
  // Dayanağa dokununca maddenin metni kitaplıktan, yerinde açılır
  await page.locator('.anl [data-ref="katar:m.24"]').click();
  await expect(page.locator('.anl .atif-panel')).toContainText('dört ay');

  await page.click('#t-olaylar');
  await page.locator('.olay').first().getByRole('radio').first().check(); await page.locator('[data-olay="0"]').click();
  await expect(page.locator('.olay').first().locator('.olay-cevap')).toContainText('Ne yapılır?');

  await page.click('#t-mevzuat'); await page.fill('#ara-q', 'teknik ret'); await page.click('#ara-form button');
  await expect(page.locator('#ara-sonuc')).toContainText('PEM m.30');
  expect(hatalar).toEqual([]); expect(istekler).toEqual([]);
});

test('Menşe: telefonda ve bilgisayarda hiçbir bölüm yana taşmaz', async ({ page }) => {
  for (const [w, h] of [[390, 844], [1366, 850]]) {
    await page.setViewportSize({ width: w, height: h }); await page.goto('/mense/');
    for (const s of SEKMELER) {
      await page.click('#t-' + s);
      await page.locator('#' + s).evaluate(b => b.querySelectorAll('details').forEach(d => { d.open = true; }));
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${s} ${w}`).toBeLessThanOrEqual(0);
    }
  }
});

test('Menşe: TEV doğar mı? Ülke, belge ve girdiye göre sonuç gelir, TEV hesabına bağlanır', async ({ page }) => {
  // Sayfadan hemen çıkınca tarayıcı yarım kalan sayfa geçişini bildirir; site hatası değildir (yolculuk.spec.js ile aynı)
  const hatalar = []; page.on('pageerror', e => { if (!/^(Transition was|ViewTransition)/.test(e.message)) hatalar.push(e.message); });
  await page.goto('/mense/#tev');
  const f = page.locator('#tev-form'), baslik = page.locator('#tev-sonuc .sonuc-baslik');
  await expect(f.locator('[data-tev=tekstil]')).toBeHidden();
  await f.locator('[name=varis]').selectOption('Almanya'); await f.locator('[name=mense]').selectOption('Çin');
  await expect(baslik).toHaveText('VAR TEV doğar');
  await expect(page.locator('#tev-girdiler li')).toHaveCount(3);
  await f.locator('[name=varis]').selectOption('Bosna-Hersek');
  await expect(baslik).toHaveText('ŞARTA BAĞLI Ürünün faslına bağlı');
  await f.locator('[name=tekstil]').selectOption('0'); await expect(baslik).toHaveText('YOK TEV doğmaz');
  await f.locator('[name=tekstil]').selectOption('1'); await expect(baslik).toHaveText('VAR Genel kurala göre TEV doğar');
  // Tam kümülasyon: beyan ülkesi ve menşe şartı sorulur; varış değişince eski cevap silinir
  await expect(f.locator('[data-tev=tamSart]')).toBeHidden();
  await f.locator('[name=beyanUlke]').selectOption('Bosna-Hersek'); await expect(baslik).toHaveText('ŞARTA BAĞLI Tam kümülasyon şartlarına bağlı');
  await f.locator('[name=tamSart]').selectOption('1'); await expect(baslik).toHaveText('YOK TEV doğmaz');
  await f.locator('[name=varis]').selectOption('Gürcistan'); await expect(baslik).toHaveText('VAR Genel kurala göre TEV doğar'); await expect(f.locator('[name=beyanUlke]')).toHaveValue(''); await expect(f.locator('[name=tamSart]')).toHaveValue('');
  await f.locator('[name=beyanUlke]').selectOption('Bosna-Hersek'); await expect(baslik).toHaveText('VAR TEV doğar'); await expect(f.locator('[data-tev=tamSart]')).toBeHidden();
  await f.locator('[name=varis]').selectOption('Bosna-Hersek');
  await page.locator('#tev-sonuc [data-ref="pem:m.18"]').first().click();
  await expect(page.locator('#tev-sonuc .atif-panel')).toContainText('50 ila 63');
  await f.locator('[name=varis]').selectOption('Mısır'); await f.locator('[name=kumul]').selectOption('0');
  await expect(baslik).toHaveText('YOK TEV doğmaz');
  // Kümülasyon işlem gününün matrisine bakar; 0 tutar ayrı yazılır
  await f.locator('[name=varis]').selectOption('Sırbistan'); await f.locator('[name=mense]').selectOption('Arnavutluk'); await f.locator('[name=girdiBelge]').selectOption('sifir');
  await f.locator('[name=tarih]').fill('2026-02-14'); await expect(baslik).toHaveText('ŞARTA BAĞLI Geçirgenlik şartlarına bağlı');
  await f.locator('[name=tarih]').fill('2026-12-26'); await expect(baslik).toHaveText('YOK TEV doğmaz');
  // Tablo II ile teyit edilen Kosova–Norveç bağı 1.9.2026’da başlar
  await f.locator('[name=varis]').selectOption('Norveç'); await f.locator('[name=mense]').selectOption('Çin'); await f.locator('[name=beyanUlke]').selectOption('Kosova'); await expect(baslik).toHaveText('ŞARTA BAĞLI Tam kümülasyon şartlarına bağlı');
  await f.locator('[name=tarih]').fill('2026-08-31'); await expect(baslik).toHaveText('VAR TEV doğar'); await f.locator('[name=tarih]').fill('2026-12-26');
  await f.locator('[name=mense]').selectOption('Arnavutluk'); await f.locator('[name=girdiBelge]').selectOption('sifir');
  await f.locator('[name=varis]').selectOption('Venezuela'); await expect(baslik).toHaveText('DOĞRULANMADI TEV doğup doğmadığı teyit edilmedi');
  // Tarih silinince sonuç da kalkar
  await f.locator('[name=tarih]').fill(''); await expect(baslik).toContainText('tarihini gir'); await expect(page.locator('#tev-girdiler')).toBeEmpty(); await f.locator('[name=tarih]').fill('2026-12-26');
  await f.locator('[name=mense]').selectOption('Arnavutluk'); await f.locator('[name=girdiBelge]').selectOption('sifir');
  await f.locator('[name=varis]').selectOption('Güney Kore'); await expect(baslik).toHaveText('YOK TEV doğmaz');
  await f.locator('[name=varis]').selectOption('Almanya'); await expect(baslik).toHaveText('TUTAR 0 Yükümlülük var, ödenecek tutar 0');
  await f.locator('[name=varis]').selectOption('Şili'); await f.locator('[name=girdiBelge]').selectOption(''); await expect(f.locator('[data-tev=kapsam]')).toContainText('anlaşmanın uygulandığı türden');
  await page.getByText('Bütün anlaşma ülkeleri tek bakışta').click();
  await page.locator('[data-tev-git="Tunus|eur1"]').click();
  await expect(f.locator('[name=varis]')).toHaveValue('Tunus');
  await expect(baslik).toHaveText('ŞARTA BAĞLI Kümülasyon yapılıp yapılmadığına bağlı'); // önceki ülkenin cevabı taşınmaz
  await page.locator('#tev-sonuc a.action').click();
  await expect(page).toHaveURL(/muayene-kontrol\/#tev$/);
  await page.getByRole('link', { name: 'Önce bak: TEV doğar mı?' }).click();
  await expect(page.locator('#tev-form')).toBeVisible();
  expect(hatalar).toEqual([]);
});

test('Menşe: TEV kontrol sınırı aşılınca kesin karar ve hesap bağlantısı kalkar', async ({ page }) => {
  await page.goto('/mense/#tev');
  const f = page.locator('#tev-form'), sonuc = page.locator('#tev-sonuc');
  await f.locator('[name=varis]').selectOption('Almanya');
  await f.locator('[name=mense]').selectOption('Çin');
  await f.locator('[name=tarih]').fill('2026-12-31');
  await expect(sonuc.locator('.sonuc-baslik')).toHaveText('VAR TEV doğar');
  await f.locator('[name=tarih]').fill('2027-01-01');
  await expect(sonuc.locator('.sonuc-baslik')).toContainText('DOĞRULANMADI');
  await expect(sonuc).toContainText('yürürlük sonu değildir');
  await expect(sonuc.getByText('TEV tutarını hesapla')).toHaveCount(0);
  await expect(page.locator('#tev-girdiler li')).toHaveCount(0);
  await f.locator('[name=varis]').selectOption('Ukrayna');
  await expect(sonuc).toContainText('vergi indirimi 1.1.2027');
  await expect(sonuc).toContainText('PEM Matrisini kontrol et');
});
