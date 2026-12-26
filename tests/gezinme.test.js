import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Yan menüsü olan bütün sayfalar ana sayfadaki araç listesinin aynısını gösterir; yalnız kendi sayfası işaretlidir.
const SAYFALAR = ['index.html', 'vergi/index.html', 'alkol-tutun/index.html', 'kemt/index.html', 'avci/index.html', 'tasit/index.html', 'yolcu/index.html', 'kargo/index.html', 'sorf/index.html', 'hesap/index.html', 'oyunlar/index.html', 'tanitim/index.html', 'mevzuat/index.html', 'akademi/index.html', 'mense/index.html', 'kiymet/index.html', 'kullanilmis/index.html'];
const oku = dosya => {
  const html = readFileSync(new URL('../' + dosya, import.meta.url), 'utf8');
  const nav = html.slice(html.indexOf('<nav class="nav-list"'), html.indexOf('</nav>', html.indexOf('<nav class="nav-list"')));
  const kok = dosya.includes('/') ? '../' : './';
  return [...nav.matchAll(/<a class="nav-link" href="([^"]+)"( aria-current="page")?><span class="nav-code">(\d+)<\/span>\s*([^<]+)<\/a>/g)]
    .map(([, href, aktif, kod, ad]) => ({ yol: href.replace(kok, '/'), kod, ad: ad.trim(), aktif: Boolean(aktif) }));
};

// 26.12.2026: Kullanılmış makine (kullanilmis/) proje sahibinin isteğiyle Muayene başlığına eklendi.
// 24.12.2026: Gümrük kıymeti (kiymet/) proje sahibinin isteğiyle Muayene başlığına eklendi.
// 24.12.2026: Hızlı kargo (kargo/) proje sahibinin isteğiyle Muayene başlığına eklendi.
// 24.12.2026: Menşe (mense/) proje sahibinin isteğiyle Muayene başlığına alındı.
// 24.12.2026: Akademi (akademi/) proje sahibinin isteğiyle menüye alındı.
// 23.12.2026: Mevzuat (mevzuat/) proje sahibinin isteğiyle menüye alındı.
// 22.12.2026: GTİP tanıtım (tanitim/) proje sahibinin isteğiyle eklendi; 24.12.2026’da yine onun isteğiyle gizlendi (sayfa adresinden açılır).
// 22.12.2026: Oyunlar (oyunlar/) proje sahibinin isteğiyle eklendi.
// 22.12.2026: Vergi Masası (hesap/) menüye proje sahibinin SAWMUA 3.0 isteğiyle eklendi.
// 24.12.2026: sıra ana sayfayla aynı oldu; muayene işleri “Muayene” başlığında toplandı (proje sahibinin isteği).
// 24.12.2026: Oyunlar en alttan Akademi’nin hemen altına alındı (proje sahibinin isteği).
// 19.12.2026: menüde beş çalışma yeri var (Araştırma, KEMT, Tarife Karşılaştırma, Yabancı plakalı taşıt, Yolcu muayenesi). Menüden kalkan sayfalar adresinden açılmaya devam eder;
// yan menüleri aynı listeyi gösterir ama kendileri listede olmadığı için işaretli bağlantı yoktur.
const MENUDE = ['index.html', 'hesap/index.html', 'kemt/index.html', 'avci/index.html', 'tasit/index.html', 'yolcu/index.html', 'kargo/index.html', 'sorf/index.html', 'oyunlar/index.html', 'mevzuat/index.html', 'akademi/index.html', 'mense/index.html', 'kiymet/index.html', 'kullanilmis/index.html'];
test('yan menüler ana sayfadaki araç listesiyle aynı; menüdeki sayfada yalnız kendisi işaretli', () => {
  const ana = oku('index.html').map(({ yol, kod, ad }) => ({ yol, kod, ad }));
  assert.equal(ana.find(x => x.yol === '/avci/').ad, 'Tarife Karşılaştırma');
  assert.deepEqual(ana.map(x => x.yol), ['/', '/mevzuat/', '/akademi/', '/oyunlar/', '/hesap/', '/kart/', '/kemt/', '/avci/', '/sorf/', '/yolcu/', '/tasit/', '/kargo/', '/muayene-rehber/?mod=ihracat', '/muayene-rehber/?mod=transit', '/mense/', '/kiymet/', '/kullanilmis/']);
  for (const dosya of SAYFALAR) {
    const liste = oku(dosya);
    assert.deepEqual(liste.map(({ yol, kod, ad }) => ({ yol, kod, ad })), ana, dosya);
    const aktif = liste.filter(x => x.aktif).map(x => x.yol);
    // Muayene işleri tek başlıktadır; başlık yalnız içindeki bir sayfadayken açık gelir.
    const html = readFileSync(new URL('../' + dosya, import.meta.url), 'utf8');
    const grup = html.match(/<details class="nav-grup"( open)?><summary class="nav-link">.*? Muayene<\/summary>(.*?)<\/details>/);
    assert.deepEqual([...grup[2].matchAll(/href="\.\.?\/([^"]+)"/g)].map(m => m[1]), ['kemt/', 'avci/', 'sorf/', 'yolcu/', 'tasit/', 'kargo/', 'muayene-rehber/?mod=ihracat', 'muayene-rehber/?mod=transit', 'mense/', 'kiymet/', 'kullanilmis/'], dosya);
    assert.equal(Boolean(grup[1]), grup[2].includes('aria-current'), dosya);
    assert.deepEqual(aktif, MENUDE.includes(dosya) ? ['/' + dosya.replace('index.html', '')] : [], dosya);
  }
});

test('ana sayfada ve mobil menüde Araştırma, KEMT, Tarife Karşılaştırma, Taşıt, Yolcu ve Sörf', () => {
  for (const dosya of SAYFALAR) {
    const html = readFileSync(new URL('../' + dosya, import.meta.url), 'utf8');
    const mobil = html.slice(html.indexOf('<nav class="mobile-nav"'));
    assert.match(mobil, /href="\.\.?\/avci\/"(?: aria-current="page")?>Tarife<\/a>/);
    assert.deepEqual([...mobil.matchAll(/href="(?:\.\.?\/)([^"]*)"/g)].map(m => m[1]).slice(0, 17), ['', 'hesap/', 'kart/', 'kemt/', 'avci/', 'tasit/', 'yolcu/', 'kargo/', 'muayene-rehber/?mod=ihracat', 'muayene-rehber/?mod=transit', 'mense/', 'kiymet/', 'kullanilmis/', 'sorf/', 'oyunlar/', 'mevzuat/', 'akademi/'], dosya);
  }
  const ana = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.deepEqual([...ana.matchAll(/class="panel tool-card" href="\.\/([^"]+)"/g)].map(m => m[1]), ['mevzuat/', 'akademi/', 'oyunlar/', 'hesap/', 'kart/', 'kemt/', 'avci/', 'sorf/', 'yolcu/', 'tasit/', 'kargo/', 'muayene-rehber/?mod=ihracat', 'muayene-rehber/?mod=transit', 'mense/', 'kiymet/', 'kullanilmis/']);
  const mua = ana.slice(ana.indexOf('<details class="mua-grup">'), ana.indexOf('</details>', ana.indexOf('<details class="mua-grup">')));
  assert.deepEqual([...mua.matchAll(/href="\.\/([^"]+)"/g)].map(m => m[1]), ['kemt/', 'avci/', 'sorf/', 'yolcu/', 'tasit/', 'kargo/', 'muayene-rehber/?mod=ihracat', 'muayene-rehber/?mod=transit', 'mense/', 'kiymet/', 'kullanilmis/']);
  assert.match(ana, /<form class="hizli-hesap" action="\.\/hesap\/" method="get"/);
});

test('yan menü telefonda gizli olduğu için üst satırdaki marka ana sayfaya götürür', () => {
  for (const dosya of SAYFALAR.slice(1)) {
    const html = readFileSync(new URL('../' + dosya, import.meta.url), 'utf8');
    assert.match(html, /<p class="breadcrumb"><a class="ust-ev" href="\.\.\/"[^>]*>.*?sawmua<\/span><\/a><span class="ust-sayfa">[^<]+<\/span><\/p>/, dosya);
  }
});
