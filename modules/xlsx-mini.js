// Dış kütüphane olmadan küçük .xlsx yazma ve okuma (tek sayfa, metin hücreleri).
// Yazma: sıkıştırmasız ZIP (stored) + SpreadsheetML; bütün hücreler “inlineStr” olduğundan Excel sayıları tarihe çevirmez.
// Okuma: ZIP merkez dizini, sıkıştırılmış girdiler için tarayıcının DecompressionStream('deflate-raw') desteği; paylaşılan metinler ve satır içi metinler.

const enc = new TextEncoder();
const xml = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
const sutun = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - 1 - m) / 26; } return s; };

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

function zip(dosyalar) {
  const parcalar = [], merkez = []; let ofset = 0;
  for (const [ad, icerik] of dosyalar) {
    const a = enc.encode(ad), v = typeof icerik === 'string' ? enc.encode(icerik) : icerik, c = crc32(v);
    const yerel = new DataView(new ArrayBuffer(30));
    yerel.setUint32(0, 0x04034b50, true); yerel.setUint16(4, 20, true); yerel.setUint16(6, 0x0800, true);
    yerel.setUint32(14, c, true); yerel.setUint32(18, v.length, true); yerel.setUint32(22, v.length, true); yerel.setUint16(26, a.length, true);
    parcalar.push(new Uint8Array(yerel.buffer), a, v);
    const m = new DataView(new ArrayBuffer(46));
    m.setUint32(0, 0x02014b50, true); m.setUint16(4, 20, true); m.setUint16(6, 20, true); m.setUint16(8, 0x0800, true);
    m.setUint32(16, c, true); m.setUint32(20, v.length, true); m.setUint32(24, v.length, true); m.setUint16(28, a.length, true); m.setUint32(42, ofset, true);
    merkez.push(new Uint8Array(m.buffer), a);
    ofset += 30 + a.length + v.length;
  }
  const mBoy = merkez.reduce((n, p) => n + p.length, 0), son = new DataView(new ArrayBuffer(22));
  son.setUint32(0, 0x06054b50, true); son.setUint16(8, dosyalar.length, true); son.setUint16(10, dosyalar.length, true);
  son.setUint32(12, mBoy, true); son.setUint32(16, ofset, true);
  const hepsi = [...parcalar, ...merkez, new Uint8Array(son.buffer)], out = new Uint8Array(hepsi.reduce((n, p) => n + p.length, 0));
  let i = 0; for (const p of hepsi) { out.set(p, i); i += p.length; }
  return out;
}

/** rows: string[][] (ilk satır başlık). Dönen: .xlsx bayt dizisi. */
export function xlsxYaz(rows, sayfa = 'Sayfa1') {
  const satirlar = rows.map((r, i) => `<row r="${i + 1}">` + r.map((h, j) =>
    `<c r="${sutun(j)}${i + 1}" t="inlineStr"${i === 0 ? ' s="1"' : ''}><is><t xml:space="preserve">${xml(h)}</t></is></c>`).join('') + '</row>').join('');
  const genislik = (rows[0] ?? []).map((_, j) => `<col min="${j + 1}" max="${j + 1}" width="${Math.min(60, Math.max(10, ...rows.map(r => String(r[j] ?? '').length + 2)))}" customWidth="1"/>`).join('');
  return zip([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xml(sayfa).slice(0, 31)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>'],
    ['xl/worksheets/sheet1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${genislik}</cols><sheetData>${satirlar}</sheetData></worksheet>`],
  ]);
}

async function zipOku(bayt) {
  const d = new DataView(bayt.buffer, bayt.byteOffset, bayt.byteLength);
  let e = bayt.length - 22; while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Dosya .xlsx (ZIP) biçiminde değil.');
  const adet = d.getUint16(e + 10, true); let p = d.getUint32(e + 16, true);
  const dosyalar = new Map(), dec = new TextDecoder(), MAX_XML = 8 * 1024 * 1024;
  for (let k = 0; k < adet; k++) {
    if (d.getUint32(p, true) !== 0x02014b50) throw new Error('ZIP dizini okunamadı.');
    const yontem = d.getUint16(p + 10, true), boy = d.getUint32(p + 20, true), adB = d.getUint16(p + 28, true), ekB = d.getUint16(p + 30, true), yorumB = d.getUint16(p + 32, true), yerel = d.getUint32(p + 42, true);
    const ad = dec.decode(bayt.subarray(p + 46, p + 46 + adB));
    const basla = yerel + 30 + d.getUint16(yerel + 26, true) + d.getUint16(yerel + 28, true), veri = bayt.subarray(basla, basla + boy);
    dosyalar.set(ad, { yontem, veri });
    p += 46 + adB + ekB + yorumB;
  }
  const oku = async ad => {
    const f = dosyalar.get(ad); if (!f) return null;
    if (f.yontem === 0) { if(f.veri.byteLength>MAX_XML)throw new Error('Excel içeriği çok büyük.'); return dec.decode(f.veri); }
    if (f.yontem !== 8 || typeof DecompressionStream === 'undefined') throw new Error('Bu tarayıcı sıkıştırılmış Excel dosyasını açamıyor; yedeği JSON olarak geri yükle.');
    const reader=new Blob([f.veri]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), parts=[];
    let size=0;
    try {
      while(true){
        const {done,value}=await reader.read();
        if(done)break;
        size+=value.byteLength;
        if(size>MAX_XML){await reader.cancel();throw new Error('Excel içeriği çok büyük.');}
        parts.push(dec.decode(value,{stream:true}));
      }
      return parts.join('')+dec.decode();
    } finally {reader.releaseLock();}
  };
  return oku;
}

const metin = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
const tler = s => [...s.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(m => metin(m[1])).join('');
const sutunNo = ref => [...ref.replace(/\d+/g, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

/** .xlsx baytlarından ilk sayfayı string[][] olarak okur. */
export async function xlsxOku(bayt) {
  const oku = await zipOku(bayt instanceof Uint8Array ? bayt : new Uint8Array(bayt));
  const paylasilan = [...((await oku('xl/sharedStrings.xml')) ?? '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => tler(m[1]));
  const rels = (await oku('xl/_rels/workbook.xml.rels')) ?? '', wb = (await oku('xl/workbook.xml')) ?? '';
  const rid = wb.match(/<sheet\b[^>]*r:id="([^"]+)"/)?.[1];
  const hedef = rid && rels.match(new RegExp('Id="' + rid + '"[^>]*Target="([^"]+)"'))?.[1] || rels.match(new RegExp('Target="([^"]+)"[^>]*Id="' + rid + '"'))?.[1];
  const yol = hedef ? (hedef.startsWith('/') ? hedef.slice(1) : 'xl/' + hedef.replace(/^\.\//, '')) : 'xl/worksheets/sheet1.xml';
  const sayfa = await oku(yol) ?? await oku('xl/worksheets/sheet1.xml');
  if (!sayfa) throw new Error('Excel dosyasında sayfa bulunamadı.');
  const rows = [];
  for (const r of sayfa.matchAll(/<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const satir = [];
    for (const c of (r[1] ?? '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ref = c[1].match(/r="([A-Z]+\d+)"/)?.[1], t = c[1].match(/t="([^"]+)"/)?.[1], ic = c[2] ?? '';
      const v = ic.match(/<v>([\s\S]*?)<\/v>/)?.[1];
      const deger = t === 's' ? paylasilan[+v] ?? '' : t === 'inlineStr' ? tler(ic) : v !== undefined ? metin(v) : '';
      satir[ref ? sutunNo(ref) : satir.length] = deger;
    }
    rows.push(Array.from(satir, x => x ?? ''));
  }
  return rows;
}
