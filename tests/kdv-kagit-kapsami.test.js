import test from 'node:test';
import assert from 'node:assert/strict';
import { kdvKarari, otvKarari, reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';
test('2007/13033 II/13: 48.02 tamamına otomatik indirim uygulanmaz, 48.01 korunur', () => {
  for (const date of ['2024-12-31','2025-06-30','2026-12-31']) {
    for (const kod of ['480220000000','480240100000','480255151000']) {
      assert.equal(kdvKarari(kod,date).durum,'secim',kod+' '+date);
      assert.equal(reviewedImportRate('KDV',kod,date),null,kod+' '+date);
      assert.deepEqual(vatGuidance(kod,date).choices.map(x=>x.percent),['10','20'],kod+' '+date);
      assert.equal(otvKarari(kod,date).durum,'yok',kod+' '+date);
    }
    assert.equal(reviewedImportRate('KDV','480100001000',date)?.percent,'10',date);
  }
});
