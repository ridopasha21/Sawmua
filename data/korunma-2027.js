// RG 31.12.2026/33477 (5. mükerrer), 12213 sayılı Karar, PDF s.2–4.
export const KORUNMA_12213 = Object.freeze({
  no: '12213', yururlukMadde:7,
  uygulama:{ad:'2027/3 Korunma Tebliği m.3/2',url:'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-25.pdf'},
  kaynak: {ad:'12213 sayılı Cumhurbaşkanı Kararı · RG 31.12.2026/33477 (5. mük.)', url:'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-4.pdf'},
  madde:'Muhtelif kâğıt ve karton (Diğerleri)',
  kodlar:['481029300019','481029809019','481092100019','481092300019','481092900019'],
  baslangic:'2027-01-30', bitis:'2030-01-29',
  donemler:[
    {bas:'2027-01-30',bit:'2028-01-29',miktar:'90 ABD Doları/Ton'},
    {bas:'2028-01-30',bit:'2029-01-29',miktar:'85 ABD Doları/Ton'},
    {bas:'2029-01-30',bit:'2030-01-29',miktar:'80 ABD Doları/Ton'}
  ],
  kontenjan:{miktar:'55.046',ulkeTavan:'18.349',birim:'ton',not:'Yalnız Kararın ekinde sayılan ülkeler ve gümrük bölgeleri menşeli eşya için, her bir dönem. Kalan miktar ya da koşulsuz muafiyet değildir.'}
});

// 12212 sayılı Karar, RG 31.12.2026/33477 5. Mükerrer, PDF s.2–5; 28 tam GTİP.
export const KORUNMA_12212 = Object.freeze({
  no:'12212',yururlukMadde:6,
  kaynak:{ad:'12212 sayılı Cumhurbaşkanı Kararı · RG 31.12.2026/33477 (5. mük.)',url:'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-3.pdf'},
  uygulama:{ad:'2027/1 Korunma Tebliği m.3/2',url:'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-24.pdf'},
  madde:'FİLMAŞİN ÜRÜNLERİ',
  kodlar:["721310000000","721391100000","721391410011","721391410012","721391410013","721391410019","721391490011","721391490012","721391490013","721391490019","721391701011","721391701012","721391701013","721391701019","721391709000","721391900000","721399100011","721399100013","721399100019","721399901011","721399901013","721399901019","721399909000","722710000000","722720000000","722790100000","722790500000","722790950000"],
  baslangic:'2027-01-07',bitis:'2030-01-06',
  donemler:[
    {bas:'2027-01-07',bit:'2028-01-06',miktar:'160 ABD Doları/Ton'},
    {bas:'2028-01-07',bit:'2029-01-06',miktar:'155 ABD Doları/Ton'},
    {bas:'2029-01-07',bit:'2030-01-06',miktar:'150 ABD Doları/Ton'}
  ],
  kontenjan:{miktar:'67.796',ulkeTavan:'22.599',birim:'ton',not:'Yalnız Kararın Ek-2’sinde sayılan ülkeler ve gümrük bölgeleri menşeli eşya için, her bir dönem. Kalan miktar ya da koşulsuz muafiyet değildir.'}
});
// Önceki 8693 sayılı Karar: RG 30.06.2024/32588, PDF s.2–4.
// Başlangıç 15.06.2024, üçüncü dönem 06.01.2027 dahil. Aynı 28 tam GTİP.
export const KORUNMA_8693 = Object.freeze({
  no:'8693',yururlukMadde:7,
  kaynak:{ad:'8693 sayılı Cumhurbaşkanı Kararı · RG 30.06.2024/32588',url:'https://www.resmigazete.gov.tr/eskiler/2024/06/20240630-7.pdf'},
  madde:KORUNMA_12212.madde,kodlar:KORUNMA_12212.kodlar,
  baslangic:'2024-06-15',bitis:'2027-01-06',
  donemler:[
    {bas:'2024-06-15',bit:'2025-01-06',miktar:'175 ABD Doları/Ton',kontenjan:{miktar:'33.898',ulkeTavan:'11.299'}},
    {bas:'2025-01-07',bit:'2026-01-06',miktar:'170 ABD Doları/Ton'},
    {bas:'2026-01-07',bit:'2027-01-06',miktar:'165 ABD Doları/Ton'}
  ],
  kontenjan:{...KORUNMA_12212.kontenjan}
});
