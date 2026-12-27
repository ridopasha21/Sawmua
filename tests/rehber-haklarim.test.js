import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const metin = i => JSON.parse(readFileSync(new URL(`../data/mevzuat/metin/${i}.json`, import.meta.url)));
const madde = (i, n) => metin(i).find(m => m.n === n)?.t || '';
// Kitaplık her akşam yenilenir. Süre değişirse bu test düşer; o zaman rehber metni de düzeltilir.
test('Haklarım rehberindeki süreler yürürlükteki metinle aynıdır', () => {
  assert.match(madde('1.5.4458', '242'), /onbeş gün içinde bir üst makama[\s\S]*otuz gün içinde karara/);
  assert.match(madde('1.5.4458', '211'), /üç yıl içinde gümrük idaresine/);
  assert.match(madde('1.5.4458', '213'), /bir yıl içerisinde gümrük idaresine/);
  assert.match(madde('1.5.4458', '214'), /bir yıl içinde ilgili gümrük idaresine/);
  assert.match(madde('1.5.4458', '216'), /İptal fıkra[\s\S]*dört ay içerisinde/);
  assert.match(madde('1.5.4458', '243'), /onbeş gün içinde/);
  assert.match(madde('1.5.4458', '244'), /onbeş gün içinde yapılır[\s\S]*beş güne tamamlanır[\s\S]*bir ay içinde ödenir/);
  assert.match(madde('1.5.2577', '7'), /idare mahkemelerinde altmış ve vergi mahkemelerinde otuz gün/);
  assert.match(madde('1.5.2577', '10'), /Otuz gün içinde bir cevap verilmezse[\s\S]*dört ayı geçemez/);
  assert.match(madde('1.3.6183', '58'), /15 gün içinde/);
  assert.match(madde('1.5.5326', '17'), /oranında indirim yapılır[\s\S]*kanun yoluna başvurma hakkını etkilemez/);
  assert.match(madde('7.5.13472', '504'), /otuz gün içerisinde/);
});
