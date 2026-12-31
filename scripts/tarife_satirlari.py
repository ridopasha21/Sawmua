"""Arama dizini ve tarife ağacı için ortak Excel satırları."""
import re
from tgtc_kod import DIPNOT, kod_oku

DASHES = re.compile(r'^(?:-\s*)+')
# Fasıl içi ara bölüm başlığı (“II. TAKIMLAR”, “V. ALDEHİT FONKSİYONLU BİLEŞİKLER”): önceki satırın tanımı değildir, ağaca alınmaz.
ARA_BOLUM = re.compile(r'^[IVX]+\s*\.\s*[-–]?\s*[A-ZÇĞİÖŞÜ]{4,}')


def compact(v):
    return ' '.join(str(v).split())


def satirlar(sheet, fasil):
    out, poz, ara_bolum = [], None, False
    for raw_code, raw_label, *_ in (sheet.row_values(i) for i in range(sheet.nrows)):
        code, label = str(raw_code).strip(), compact(raw_label)
        girinti = len(str(raw_label)) - len(str(raw_label).lstrip(' '))
        if not label:
            continue
        digits = kod_oku(raw_code)
        if digits:
            if digits[:2] != fasil:
                raise ValueError((fasil, code))
        elif not code and out:
            digits = ''
        else:
            continue
        dashes = DASHES.match(label)
        if digits or dashes:
            ara_bolum = False
        elif ara_bolum or ARA_BOLUM.match(label):
            ara_bolum = True
            continue
        # Tanım içindeki girintili “- …” maddeleri (ör. 28 ve 29. fasıllarda parantez içi koşullar) ağaç satırı değil, devam satırıdır.
        if not digits and (not dashes or girinti >= 4):
            prev = out[-1]
            prev[2] = prev[2][:-1] + label if prev[2].endswith('-') else prev[2] + ' ' + label
            continue
        tire = 0 if not dashes else dashes[0].count('-')
        if tire == 0 and len(digits) > 4:
            # Tiresiz kodlu satır: pozisyon satırı yazılmamışsa (ör. 0501.00.00.00.00, 1101.00) pozisyon düzeyindedir;
            # pozisyon satırının hemen altındaysa (ör. 0205 › 0205.00) onun alt pozisyonudur.
            tire = 0 if digits[:4] != poz else 1
        if digits:
            poz = digits[:4]
        out.append([digits, tire, (label[dashes.end():] if dashes else label)])
    for r in out:
        r[2] = r[2].rstrip(' :')
    return out


def dipnot_ayir(rows):
    m = DIPNOT.match(rows[-1][2])
    if not m:
        return []
    rows[-1][2] = m[1]
    return [d.replace('15 0C', '15 °C') for d in re.split(r' (?=\(\d\) )', m[2])]
