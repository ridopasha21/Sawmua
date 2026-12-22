"""TGTC cetvelindeki kod hücresini okur. Üç içe aktarma betiği ortak kullanır.

Bakanlık paketinde bazı kodlar farklı yazılıyor (2026: “8462.29 00 00 00”, “0105.13.”). Bunlar normalleştirilir.
Koda benzeyip okunamayan hücre sessizce atlanmaz: ValueError verilir.
"""
import re

KOD = re.compile(r'\d{2}\.\d{2}|\d{4}\.\d{2}(?:\.\d{2}){0,3}')
KODA_BENZER = re.compile(r'\d{2}[.\s]?\d{2}(?:[.\s].*)?')


def kod_oku(hucre):
    """Hücre kodsa rakamları (4–12 hane), değilse '' döner."""
    s = re.sub(r'[.\s]+', '.', str(hucre).strip()).strip('.')
    if KOD.fullmatch(s):
        return s.replace('.', '')
    if KODA_BENZER.fullmatch(str(hucre).strip()):
        raise ValueError(f'Kod okunamadı: {str(hucre)!r}')
    return ''


def fasil_deseni(yil):
    """“<yıl> TGTC/…/NN fasıl YYYY.xls”. Dosya adındaki yıl fasılın son değiştiği yıldır (2026 paketinde 2022 de var);
    paketin yılı klasör adından denetlenir."""
    return re.compile(rf'(?:[^/]*\b{int(yil)}\b[^/]*/)(?:[^/]+/)*(\d{{2}}) fasıl \d{{4}}\.xls')
