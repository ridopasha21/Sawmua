"""TGTC cetvelindeki kod hücresini okur. Üç içe aktarma betiği ortak kullanır.

Bakanlık paketinde bazı kodlar farklı yazılıyor (2026: “8462.29 00 00 00”, “0105.13.”). Bunlar normalleştirilir.
Koda benzeyip okunamayan hücre sessizce atlanmaz: ValueError verilir.
"""
import re

KOD = re.compile(r'\d{2}\.\d{2}|\d{4}\.\d{2}(?:\.\d{2}){0,3}')
KODA_BENZER = re.compile(r'\d{2}[.\s]?\d{2}(?:[.\s].*)?')

# Faslın dipnotları cetvelin son satırından sonra gelir (“(1) Çerçeve ve eşiği olsun olmasın …”): son kodun tanımı değildir, ayrı tutulur.
DIPNOT = re.compile(r'^(.+?) (\(1\) [A-ZÇĞİÖŞÜ0-9].*)$')


def kod_oku(hucre):
    """Hücre kodsa rakamları (4–12 hane), değilse '' döner."""
    s = re.sub(r'[.\s]+', '.', str(hucre).strip()).strip('.')
    if KOD.fullmatch(s):
        return s.replace('.', '')
    if KODA_BENZER.fullmatch(str(hucre).strip()):
        raise ValueError(f'Kod okunamadı: {str(hucre)!r}')
    return ''
