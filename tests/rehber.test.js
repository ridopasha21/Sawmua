import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { REHBERLER } from '../data/rehber/dizin.js';
import { dayanak, kitapAdresi, rehberHatalari } from '../modules/rehber.js';

const kok = new URL('../', import.meta.url), json = yol => JSON.parse(readFileSync(new URL(yol, kok), 'utf8'));
const belgeler = new Map(json('data/mevzuat/dizin.json').belgeler.map(b => [b.i, b]));
const maddeVar = (belge, madde) => {
  if (!belgeler.has(belge)) return false; if (!madde) return true;
  const yol = `data/mevzuat/metin/${belge}.json`; if (!existsSync(new URL(yol, kok))) return false;
  const m = json(yol); return (Array.isArray(m) ? m : m.maddeler).some(x => x.n === madde);
};

test('her rehberin dosyası var; her adımın dayanağı kitaplıkta ya da resmî sitede', async () => {
  const kimlikler = [];
  for (const { id } of REHBERLER) {
    const { REHBER } = await import(`../data/rehber/${id}.js`);
    assert.equal(REHBER.id, id); assert.deepEqual(rehberHatalari(REHBER, maddeVar), [], id);
    kimlikler.push(...REHBER.bolumler.map(b => b.id));
    // Yürürlükten kalkmış belge dayanak gösterilmez.
    for (const b of REHBER.bolumler) for (const a of b.adimlar) for (const d of a.d) if (Array.isArray(d)) assert.ok(!belgeler.get(d[0]).y, `${id} › ${a.b}: ${d[0]} yürürlükte değil`);
    // Site içi bağlantılar var olan sayfalara gider.
    for (const b of REHBER.bolumler) for (const g of b.git ?? []) if (g.url.startsWith('../')) assert.ok(existsSync(new URL(g.url.slice(3).split(/[?#]/)[0] + 'index.html', kok)), g.url);
  }
  assert.equal(new Set(kimlikler).size, kimlikler.length, 'bölüm kimlikleri tekil olmalı');
});

test('denetim eksik ve ticari dayanağı yakalar; kitaplık adresi maddeye gider', () => {
  const r = d => ({ id: 'x', baslik: 'x', ozet: 'x', kontrol: '2026-12-26', bolumler: [{ id: 'b', ad: 'b', adimlar: [{ b: 'a', m: ['m'], d }] }] });
  assert.equal(rehberHatalari(r([])).length, 1);
  assert.equal(rehberHatalari(r([{ ad: 'x', url: 'https://ornek.com/' }])).length, 1);
  assert.equal(rehberHatalari(r([{ ad: 'x', url: 'https://ornek.com/gov.tr/' }])).length, 1);
  assert.equal(rehberHatalari(r([{ ad: 'x', url: 'https://ticaret.gov.tr/ithalat' }])).length, 0);
  assert.equal(kitapAdresi('1.5.4458', '35/A'), '../mevzuat/#belge=1.5.4458&m=35%2FA');
  assert.equal(dayanak(['1.5.4458', '5'], () => 'Gümrük Kanunu').ad, 'Gümrük Kanunu m.5');
});
