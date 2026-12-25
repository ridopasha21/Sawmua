import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { aracPaketi } from '../modules/cevrimdisi-araclar.js';
import { cevrimdisiAraclar } from '../modules/cevrimdisi-ekran.js';

test('çevrimdışı ekran paketlerindeki tüm dizin girdileri depoda bulunur', async () => {
  for (const ad of cevrimdisiAraclar) {
    const { ilk, ekler } = aracPaketi(ad);
    const dosyalar = [...ilk, ...await ekler(u => JSON.parse(readFileSync(u, 'utf8')))];
    for (const u of dosyalar) assert.ok(existsSync(u), ad + ' → ' + u.pathname);
  }
});
