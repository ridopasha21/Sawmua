// Yeni yılın verisi yazılmadan önce eski yılı arşive alır; o yılın tarihli işlemleri kendi oranlarıyla hesaplanmayı sürdürür.
// Kullanım: node scripts/donem-arsivle.mjs 2026
// Kopyalar: tgtc-kodlari.js, tgtc-degisiklik.js, ithalat-otv-kdv.js, gumruk/ulkeler.json, gumruk/igv-ulkeler.json → data/arsiv/<yıl>/
// ve data/donemler.js içinde o yılın yollarını arşive çevirir. data/gumruk-<yıl>.js zaten yıllıktır, yerinde kalır.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const yil = process.argv[2];
if (!/^20\d\d$/.test(yil ?? '')) throw new Error('Yıl yaz: node scripts/donem-arsivle.mjs 2026');
const veri = new URL('../data/', import.meta.url), arsiv = new URL('arsiv/' + yil + '/', veri), donemler = new URL('donemler.js', veri);
if (existsSync(arsiv)) throw new Error(yil + ' zaten arşivde; üzerine yazılmaz.');
if (!existsSync(new URL('gumruk-' + yil + '.js', veri))) throw new Error('data/gumruk-' + yil + '.js yok.');
let s = readFileSync(donemler, 'utf8');
const yollar = [
  [`TGTC_KODLARI as kodlar${yil} } from './tgtc-kodlari.js'`, 'tgtc-kodlari.js'],
  [`TGTC_DEGISIKLIK as degisiklik${yil} } from './tgtc-degisiklik.js'`, 'tgtc-degisiklik.js'],
  [`otvKdv${yil} from './ithalat-otv-kdv.js?v=kulce-kdv'`, 'ithalat-otv-kdv.js'],
  [`ulkeler: 'gumruk/ulkeler.json'`, 'gumruk/ulkeler.json'],
  [`igvUlkeler: 'gumruk/igv-ulkeler.json'`, 'gumruk/igv-ulkeler.json'],
];
for (const [ifade] of yollar) if (s.split(ifade).length !== 2) throw new Error('data/donemler.js içinde beklenen satır bulunamadı: ' + ifade);
mkdirSync(arsiv, { recursive: true });
for (const [ifade, dosya] of yollar) {
  const ad = dosya.split('/').at(-1);
  if (ad.endsWith('.js')) writeFileSync(new URL(ad, arsiv), readFileSync(new URL(dosya, veri), 'utf8').replace(/( from ')\.\//g, '$1../../')); // ortak veri dosyası data/ altında kalır
  else copyFileSync(new URL(dosya, veri), new URL(ad, arsiv));
  s = s.replace(ifade, ifade.replace(/'(\.\/)?[^']+'$/, (_, nokta) => `'${nokta ?? ''}arsiv/${yil}/${ad}'`));
}
writeFileSync(donemler, s);
console.log(yil + ' dönemi data/arsiv/' + yil + '/ altına alındı. Şimdi yeni yılın verisini yaz ve data/donemler.js’e yeni dönemi ekle.');
