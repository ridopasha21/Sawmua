// İhracat ve Özel Gümrük Rejimleri: kaynaklar ve içeriğin birleştirilmesi. Resmî işlem, süre veya vergi kararı üretmez.
import { BELGELER } from '../../modules/muayene-atif.js';
import { DERSLER } from './ihracat-dersler.js';
import { SSS } from './ihracat-sss.js';
import { OLAYLAR } from './ihracat-olaylar.js';
import { SORULAR } from './ihracat-sorular.js';
import { AGAC, KARSILASTIRMA, SURELER, BELGELER_ORNEK, GUVENCE, TERIMLER } from './ihracat-arac.js';
import { DEGISIKLIK } from './ihracat-degisiklik.js';

const checked = '2026-12-25';
const source = (id, title, url, provision, scope, yururluk) => ({ id, title, url, provision, checked, scope, yururluk });
const u = id => BELGELER[id].url;
const sources = [
  source('ex-gk', '4458 sayılı Gümrük Kanunu', u('GK'), 'm.60–73, 150–151, 163–166, 235, 238, 241, 242', 'Beyan, düzeltme, iptal, muayene, çıkış, yaptırım ve itiraz.', 'Yürürlükte. Cezalarla ilgili m.234, 235 ve 238 en son 24.10.2019 tarihli kanunla değişti.'),
  source('ex-gy', 'Gümrük Yönetmeliği', u('GY'), 'm.114, 121, 127, 131, 152–158, 170, 180–193, 397–411, 415–417, 444–453', 'Beyannameye eklenen belgeler, kontrol türleri, fiilî ihracat, geçici ihracat ve geri gelen eşya.', 'Yürürlükte. Düzeltmeyle ilgili m.121 en son 09.01.2024’te değişti.'),
  source('ex-ihk', 'İhracat Rejimi Kararı (95/7623)', u('IHK'), 'm.4', 'İhracatın genel ilkeleri ve ihracatta istenebilecek belgelerin sınırı.', 'Yürürlükte.'),
  source('ex-yon', 'İhracat Yönetmeliği', u('IHY'), 'm.6–17', 'Ön izin, kayıt, konsinye, fuar, geri çevrilen mal ve birlik onayı.', 'Yürürlükte. Kayıt ve konsinye hükümleri 06.05.2025’te değişti; önceki işlemde eski sürelere bak.'),
  source('ex-rejim', 'Ticaret Bakanlığı · İhracat Rejimi', 'https://www.ticaret.gov.tr/ihracat/mevzuat/ihracat-rejimi', 'Karar, yönetmelik ve tebliğ listesi', 'Yasak ve izne bağlı malların güncel listelerine buradan ulaşılır.', 'Liste sayfası; her tebliğin yürürlüğünü kendi metninden kontrol et.'),
  source('ex-kay', 'İhracı Kayda Bağlı Mallara İlişkin Tebliğ (2006/7)', u('KAY'), 'm.1–4 ve ek liste', 'İhracatçı birliğinin kayda alacağı mallar.', 'Yürürlükte. m.4 en son 11.09.2025’te değişti.'),
  source('ex-genelge', 'Gümrükler Genel Müdürlüğü genelgeleri', 'https://ticaret.gov.tr/gumruk-islemleri/mevzuat', 'Metinde numarasıyla anılan genelgeler', 'Her genelge numarasına basınca sitenin Mevzuat bölümündeki kaydı açılır.', 'Yalnız yürürlükteki genelgeler anıldı.'),
  source('ex-dir-kan', '4458 sayılı Gümrük Kanunu · Dahilde işleme', u('GK'), 'm.108–122, 238, 241', 'Şartlı muafiyet, geri ödeme, eşdeğer eşya ve ihlalin sonuçları.', 'Yürürlükte.'),
  source('ex-dir-karar', 'Dahilde İşleme Rejimi Kararı (2005/8391)', u('DIRK'), 'm.3, 5, 20–22', 'Tanımlar, eşdeğer eşya ve müeyyide.', 'Yürürlükte. m.5, 20, 21 ve 22 en son 16.08.2025’te değişti.'),
  source('ex-dir', 'Dahilde İşleme Rejimi Tebliği (2006/12)', u('DIRT'), 'm.9, 13–27, 31–45', 'Belge, izin, süre, teminat, kapatma ve müeyyide.', 'Yürürlükte. Birçok madde 14.09.2022’de değişti; eski belgelerde geçiş hükümlerine bak.'),
  source('ex-dir-dys', 'Ticaret Bakanlığı · Dahilde işleme mevzuatı', 'https://ticaret.gov.tr/ihracat/mevzuat/dahilde-isleme-rejimi', 'Karar, tebliğler ve sektör genelgeleri', 'Belge kaydı Bakanlığın kendi sisteminde görülür; bu rehber o sisteme bağlı değildir.', 'Liste sayfası.'),
  source('ex-hir', '4458 sayılı Gümrük Kanunu · Hariçte işleme', u('GK'), 'm.135–149', 'İzin, süre, vergi hesabı, bedelsiz ve bedelli tamir, standart değişim.', 'Yürürlükte. m.141 ve m.145 en son 18.06.2009 tarihli kanunla değişti.'),
  source('ex-hirt', 'Hariçte İşleme Rejimi Tebliği (2007/5)', u('HIRT'), 'm.6–21', 'İzin mercii, süre, teminat, KDV ve kapatma.', 'Yürürlükte. İzin ve kapatma hükümleri 31.12.2019’da değişti.'),
  source('ex-temp', 'Gümrük Genel Tebliği (Hariçte İşleme, Geçici İhracat) Seri No: 1', u('GIT'), 'm.3–17', 'Tamir, standart değişim, kiralama, fuar ve süre uzatımı.', 'Yürürlükte. m.3, 4 ve 17 en son 17.08.2012’de değişti.'),
  source('ex-return', '4458 sayılı Gümrük Kanunu · Geri gelen eşya', u('GK'), 'm.168–170', 'Talep, üç yıl, ayniyet, istisnalar ve dahilde işleme ürünü.', 'Yürürlükte.'),
  source('ex-karar', '2009/15481 sayılı Karar', u('K15481'), 'm.113, 114, 118, 119', 'Geri gelen eşyada bakım ve onarım, verginin geri verilmesi.', 'Yürürlükte.'),
  source('ex-bed', 'Bedelsiz İhracat Tebliği (2008/12)', u('BED'), 'm.1–8', 'Bedelsiz ihraç edilebilecek mallar, izin mercii ve istisnalar.', 'Yürürlükte. m.3 en son 27.02.2009’da değişti.'),
  source('ex-iss', 'İhracat Sayılan Satışlar Tebliği (2005/2)', u('ISS'), 'm.5–10', 'İhracat sayılan yurt içi satışlar, süre, teminat ve kapatma.', 'Yürürlükte. m.5 en son 13.09.2024’te değişti.'),
  source('ex-kod', 'Ticaret Bakanlığı · Rejim kodları', 'https://ticaret.gov.tr/data/5d4835c513b8762b40ceae4a/rejim-kodlari-yeni.pdf', 'Beyannamenin 37 no.lu kutusu', 'Bölümdeki kodların kaynağı. Kodun sistemdeki güncel hâlini ayrıca doğrula.', 'Belgenin üzerinde yürürlük tarihi yok.'),
  source('ex-ata', 'Ticaret Bakanlığı · eATA-TR Genelgesi', 'https://ticaret.gov.tr/data/6a0eb05c269de16200e0950b/eATA-TR%20Genelge.pdf', 'Geçici ihracat ve geri giriş bölümleri', 'ATA Karnesiyle geçici çıkış ve dönüş.', 'Bakanlık sayfasında yayımda.'),
  source('ex-yys', 'Ticaret Bakanlığı · Ticaretin kolaylaştırılması', 'https://www.ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/ticari/ticaretin-kolaylastirilmasi', 'İhracatta yerinde gümrükleme ve izinli gönderici', 'Bakanlığın soru ve cevapları. Tesisteki ayrıntılı usul için güncel genelgeye bak.', 'Açıklama sayfası; mevzuat metni değildir.'),
];

export const IHRACAT = Object.freeze({
  id: 'ihracat', title: 'İhracat ve Özel Gümrük Rejimleri',
  intro: 'Önündeki beyannamede neyi kontrol edeceğini, hangi belgeyi arayacağını ve hangi hükme dayanacağını adım adım gösterir.',
  sources, lessons: DERSLER, faq: SSS, cases: OLAYLAR, sorular: SORULAR,
  agac: AGAC, karsilastirma: KARSILASTIRMA, sureler: SURELER, ornekBelgeler: BELGELER_ORNEK, guvence: GUVENCE, terimler: TERIMLER, degisiklik: DEGISIKLIK,
});
