"""Eski yılların İthalat Rejimi ve İGV ZIP'lerini içeri alma betiklerinin okuduğu düzene getirir.

Kullanım: python3 scripts/rejim-zip-duzle.py <resmî zip> <çıktı zip>
Klasör adları kaldırılır, .xls olan II sayılı liste dosyaları hücre hücre .xlsx'e çevrilir, 2024 ve 2025 dosya adları tek biçime alınır.
Oran değiştirilmez. İçeri alırken --resmi-zip ile resmî dosyanın kendisi verilir; ad ve SHA-256 ondan yazılır. Gerekli: openpyxl, xlrd.
"""
import io, sys, unicodedata, zipfile
import openpyxl
import xlrd


def xlsx(b):
    wb, w = xlrd.open_workbook(file_contents=b), openpyxl.Workbook()
    w.remove(w.active)
    for s in wb.sheets():
        t = w.create_sheet(s.name[:31])
        for r in range(s.nrows):
            t.append([None if c.ctype == 0 or c.value == '' else c.value for c in s.row(r)])
    f = io.BytesIO()
    w.save(f)
    return f.getvalue()


def main(kaynak, hedef):
    with zipfile.ZipFile(kaynak) as z, zipfile.ZipFile(hedef, 'w', zipfile.ZIP_DEFLATED) as o:
        for i in z.infolist():
            ad = unicodedata.normalize('NFC', i.filename).split('/')[-1]
            if not ad:
                continue
            b = z.read(i)
            if ad.lower().endswith('.xls') and ad.startswith('II S'):
                b, ad = xlsx(b), ad + 'x'
            if ad.startswith('Ek-2 Ek-3'):
                ad = 'EK 2 -3.xlsx'
            elif ad == 'İGV Ek2-Ek3.xlsx':          # 2024
                ad = 'EK 2 -3.xlsx'
            elif ad == 'İGV Ek1.xlsx':
                ad = 'EK-1.xlsx'
            elif ad.lower() == 'ek-1.xlsx':
                ad = 'EK-1.xlsx'
            if ad.startswith(('I ', 'IV ')):
                ad = ad.replace('Sayılı', 'sayılı')
            o.writestr(ad, b)


if __name__ == '__main__':
    main(*sys.argv[1:3])
