"""Bakanlık Excel'indeki kayan nokta artıklarının ayrı regresyonu.

python3 tests/import-gv-ulkeler.test.py
"""
import importlib.util
import unittest
from pathlib import Path

p = Path(__file__).resolve().parents[1] / 'scripts' / 'import-gv-ulkeler.py'
spec = importlib.util.spec_from_file_location('gvu', p)
gvu = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gvu)


class OranTest(unittest.TestCase):
    def test_sayisal_sifir_artigi(self):
        for v in (0, 0.0, -0.0, 3.552713678800501e-15, -1.7763568394002505e-14, -4.440892098500626e-15):
            self.assertEqual(gvu.rate(v), '0')

    def test_bos_maktu_ve_diger_oranlar(self):
        for v in (None, '', '200 $/ton', '1.000 $/ton', -0.01):
            self.assertIsNone(gvu.rate(v), v)
        for v, beklenen in ((36.72, '36.72'), (5.4545, '5.4545'), (86.4, '86.4'), ('2,7(1)', '2.7')):
            self.assertEqual(gvu.rate(v), beklenen)


if __name__ == '__main__':
    unittest.main()
