import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exciseGuidance, otvKarari, requiresSpecialExcise, reviewedImportRate } from '../modules/ithalat-otv-kdv.js';
import { bosGirdi, kalemHesapla } from '../modules/hesap-motoru.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { AKARYAKIT, AKARYAKIT_DOGRULANMADI } from '../data/otv-ozel-listeler.js';

// Düzeltmeden önceki geniş önekler: bu kodların hepsi “özel hesap” görünüyordu.
const ESKI = '2707 2709 2710 2711 271220 2713 2715 3826 290110 290220 290230 290260 290919 3811 3814 382499 380120 3819 3403'.split(' ');
// GİB (I) sayılı listedeki kod ve pozisyonlar (16.12.2026; 2024–2026'nın altı listesinde aynı)
const LISTE = `271012110000 271012310000 271012410000 271012450011 271012450013 271012450018 271012490011 271012490012 271012490018 271012510000
 271012590000 271012700000 271019210000 271019430011 271019430017 271019430029 271019460018 271019460029 271019470018 271019470019 271019480011 271019480018
 271020110011 271020110019 271020150000 271020170000 271020190000 271020900000 271019620010 271019620011 271019620031 271019620039 271019640010 271019640011
 271019640031 271019640039 271019680011 271019680031 271019680039 271020310000 271020350000 271020390000 2711 2713 271500000000 3826
 270710000000 270720000000 270730000000 270750000011 270750000019 270799190000 270799200000 270900100000 271012210000 271012250000 271012900011 271012900019
 271019290000 290110009011 290110009012 290110009013 290110009019 290220000000 290230000000 290260000000 290919900013 3811 381400 382499969068 271019710000
 271019750000 271019810000 271019830000 271019850000 271019870000 271019910000 271019930000 271019990025 271019990011 271019990098 271220 380120100000
 381900000000 271019250011 271019250019 340311000000 340319100000 340319200000 340319800000 340391000000 340399000000`.split(/\s+/);
// 2024'ün listede yazmayan ama eski bir satırdan ayrılan kodları; 2025'ten sonrakiler AKARYAKIT'ta eski kodlarıyla durur.
const ESKI_2024 = ['271019430012', '271019430013', '271019670011', '271020160000', '271020320000', '271020380000'];

test('(I) liste: geniş önekte yalnız listedeki, eski satıra bağlanan ya da doğrulanmayan kod özel hesapta kalır', () => {
  const bagli = [...AKARYAKIT.filter(r => r.liste).flatMap(r => r.kodlar), ...AKARYAKIT_DOGRULANMADI, ...ESKI_2024];
  const bas = (dizi, d) => dizi.some(k => d.startsWith(k));
  for (const [tarih, degisen] of [['2024-06-03', 102], ['2025-06-02', 104], ['2026-12-20', 106], ['2027-01-04', 106]]) {
    let n = 0;
    for (const d of donemKodlari(donemBul(tarih))) {
      if (!bas(ESKI, d)) { assert.notEqual(otvKarari(d, tarih)?.liste, 'otv1', d); continue; }
      const beklenen = bas(LISTE, d) || bas(bagli, d) ? 'ozel' : 'yok';
      assert.equal(otvKarari(d, tarih).durum, beklenen, tarih + ' ' + d);
      assert.equal(requiresSpecialExcise(d, tarih), beklenen === 'ozel', d);
      if (beklenen === 'yok') { n++; const r = reviewedImportRate('ÖTV', d, tarih); assert.ok(r.notApplicable, d); assert.match(r.authority, /listede/); }
    }
    assert.equal(n, degisen, tarih);
  }
});

test('(I) liste dışı kodda toplam artık çıkar; listedeki kodda ÖTV hâlâ sorulur', () => {
  const hesap = (gtip, tarih) => kalemHesapla({ ...bosGirdi(tarih), gtip, kiymet: '100000' });
  // Önce: ÖTV tutarı ve toplam boştu. Sonra: ÖTV 0, toplam belli (kuruş).
  for (const tarih of ['2024-06-03', '2025-06-02', '2026-12-20']) for (const [d, toplam] of [['270900900000', 2000000n], ['271099000000', 2420000n], ['290919900011', 2660000n], ['382499640000', 2780000n]]) {
    const r = hesap(d, tarih);
    assert.equal(r.satirlar.find(s => s.key === 'otvTotal').tutar, 0n, d);
    assert.equal(r.toplam, toplam, tarih + ' ' + d);
  }
  for (const d of ['270750000019', '290919900013', '380120100000', '382499969068', '271012450011', '270750000012', '290110009014']) {
    const r = hesap(d, '2026-12-20');
    assert.equal(r.satirlar.find(s => s.key === 'otvTotal').tutar, null, d); assert.equal(r.toplam, null, d);
  }
});

test('2026: kapsam kararı 16 Aralık sınırına bağlı değil, otomatik tutar bağlı', () => {
  const otv = tarih => kalemHesapla({ ...bosGirdi(tarih), gtip: '290919900011', kiymet: '100000' }).satirlar.find(s => s.key === 'otvTotal').tutar;
  for (const t of ['2026-12-15', '2026-12-16']) { assert.equal(otvKarari('290919900011', t).durum, 'yok', t); assert.equal(requiresSpecialExcise('290919900011', t), false, t); }
  assert.equal(reviewedImportRate('ÖTV', '290919900011', '2026-12-15'), null); assert.equal(otv('2026-12-15'), null);
  assert.ok(reviewedImportRate('ÖTV', '290919900011', '2026-12-16').notApplicable); assert.equal(otv('2026-12-16'), 0n);
  for (const d of ['271012450011', '290919900013']) assert.match(exciseGuidance(d, '2026-12-20').message, /gümrükte ödenmez; ithalatta teminat/);
});
