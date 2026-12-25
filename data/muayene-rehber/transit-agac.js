// “Fark buldum, hangi yol?” karar ağacı. Sonuçlar, yardımcının (evalTransit) girdisine çevrilir; hüküm burada yinelenmez.
const G = (girdi, ders, ad, aciklama) => ({ ders, ad, aciklama, girdi });
const varis = x => ({ stage: 'varis', status: 'sdo', ...x });

export const TRANSIT_AGAC = {
  kok: 'asama',
  dugum: {
    asama: { soru: 'Farkı nerede buldun?', not: 'Aynı fark, aşamasına göre farklı hükme girer.',
      secenek: [['Hareket idaresinde, araç yola çıkmadan', 'hareket'], ['Yolda veya sınırdaki transit idaresinde', 'yolTur'], ['Varış idaresinde', 'statu']] },
    yolTur: { soru: 'Hangi belgeyle taşınıyor?', secenek: [['TR sembollü TRB (ulusal transit)', 'yolUlusal'], ['T1, T2 veya T sembollü TRB (ortak transit)', 'yolOrtak'], ['TIR karnesi', 'yolTir']] },
    statu: { soru: 'Eşya serbest dolaşımda mı?', not: 'İhracat beyannamesi tamamlanmış Türk eşyası serbest dolaşımdadır. İthalatı yapılmamış eşya değildir.',
      secenek: [['Hayır, serbest dolaşımda değil', 'tur'], ['Evet, ihraç eşyası', 'ihrac']] },
    tur: { soru: 'Hangi belgeyle geldi?', secenek: [['TR sembollü TRB (ulusal transit)', 'ulusal'], ['T1, T2 veya T sembollü TRB (ortak transit)', 'ortak'], ['TIR karnesi', 'tir']] },
    ulusal: { soru: 'Ne buldun?', not: 'Aynı cins, 6’lı tarife kodu aynı demektir.', secenek: [['Aynı cins eşya eksik', 'ulusalEksik'], ['Aynı cins eşya fazla', 'ulusalFazla'], ['Beyanda olmayan, 6’lı kodu farklı eşya', 'farkli'], ['Miktar tam, 6’lı kod aynı, eşya beyandakinden farklı', 'ayni6']] },
    ortak: { soru: 'Ne buldun?', not: 'Aynı cins, 6’lı tarife kodu aynı demektir.', secenek: [['Aynı cins eşya eksik', 'ortakMuhur'], ['Aynı cins eşya fazla', 'ortakFazla'], ['Beyanda olmayan, 6’lı kodu farklı eşya', 'farkliOrtak'], ['Miktar tam, 6’lı kod aynı, eşya beyandakinden farklı', 'ayni6Ortak']] },
    ortakMuhur: { soru: 'Orijinal mühür sağlam mı?', not: 'Mührü değiştiren kayıtlı bir olay varsa kayıttaki yeni numarayı esas al. Boşaltma izi varsa “sağlam değil” yolunu seç.',
      secenek: [['Evet, sağlam ve boşaltma izi yok', 'ortakSaglam'], ['Hayır, bozuk, sökük veya boşaltma izi var', 'ortakBozuk']] },
    tir: { soru: 'Ne buldun?', secenek: [['Kap eksik', 'tirEksik'], ['Kap fazla', 'tirFazla']] },
  },
  sonuc: {
    hareket: G({ stage: 'hareket', issue: 'eksik', status: 'sdo', guarantee: 'yes' }, 'hareket', 'Sevkten önce bulunan fark', 'Eşyayı serbest bırakma. Sorun hareket idaresinde çözülür, varış hükümleri uygulanmaz.'),
    yolUlusal: G({ transitType: 'ulusal', stage: 'transit', issue: 'eksik', status: 'sdo' }, 'yol', 'Ulusal transitte yolda bulunan fark', 'Tespiti yapan idare, varış idaresinin yapacağı işlemi yapar (Gümrük Yönetmeliği m.241/4).'),
    yolOrtak: G({ transitType: 'ortak', stage: 'transit', issue: 'eksik', status: 'sdo', hs6: 'same' }, 'kap-farki', 'Ortak transitte, transit idaresinde bulunan fark', 'Hareket idaresine bildirilir, kalan eşya ulusal transitle sevk edilir.'),
    yolTir: G({ transitType: 'tir', stage: 'transit', issue: 'eksik', status: 'sdo' }, 'tir', 'TIR taşımasında yolda bulunan fark', 'Tutanak karneye işlenir, TIR Tebliği uygulanır.'),
    ihrac: G({ stage: 'varis', issue: 'eksik', status: 'sd' }, 'cins-farki', 'İhraç eşyasında fark', 'Eksik ve fazla eşya cezası bu eşyaya uygulanmaz. Yol, Gümrük Yönetmeliği m.242/1’dir.'),
    ulusalEksik: G(varis({ transitType: 'ulusal', issue: 'eksik', hs6: 'same' }), 'kap-farki', 'Ulusal transitte eksik eşya', 'Hareket idaresine uyuşmazlık bildir. Yükümlünün 28 gün ispat süresi vardır.'),
    ulusalFazla: G(varis({ transitType: 'ulusal', issue: 'fazla', hs6: 'same' }), 'kap-farki', 'Ulusal transitte fazla eşya', 'Fazlayı ayır, faturaya bak. Fatura açıklamıyorsa ispat süresi işler.'),
    farkli: G(varis({ transitType: 'ulusal', issue: 'beyan', hs6: 'diff', seal: 'intact' }), 'cins-farki', 'Beyan edilmemiş farklı eşya', 'Mühür sağlam ve gizleme yoksa fazla eşya usulü uygulanır.'),
    ayni6: G(varis({ transitType: 'ulusal', issue: 'beyan', hs6: 'same', seal: 'intact' }), 'cins-farki', '6’lı kodu aynı, tanımı farklı eşya', 'Yönetmelik eşyayı cinsine uygun sayar. Dayanağı idare amiriyle değerlendir.'),
    farkliOrtak: G(varis({ transitType: 'ortak', issue: 'beyan', hs6: 'diff', seal: 'intact' }), 'cins-farki', 'Beyan edilmemiş farklı eşya', 'Mühür sağlam ve gizleme yoksa fazla eşya usulü uygulanır.'),
    ayni6Ortak: G(varis({ transitType: 'ortak', issue: 'beyan', hs6: 'same', seal: 'intact' }), 'cins-farki', '6’lı kodu aynı, tanımı farklı eşya', 'Yönetmelik eşyayı cinsine uygun sayar. Dayanağı idare amiriyle değerlendir.'),
    ortakFazla: G(varis({ transitType: 'ortak', issue: 'fazla', hs6: 'same' }), 'kap-farki', 'Ortak transitte fazla eşya', 'Ulusal transitteki fazla eşya usulü uygulanır.'),
    ortakSaglam: G(varis({ transitType: 'ortak', issue: 'eksik', hs6: 'same', seal: 'intact' }), 'kap-farki', 'Ortak transitte eksik, mühür sağlam', 'Eksik miktarla sonlandır ve hareket idaresine bildir.'),
    ortakBozuk: G(varis({ transitType: 'ortak', issue: 'eksik', hs6: 'same', seal: 'broken' }), 'kap-farki', 'Ortak transitte eksik, mühür sağlam değil', 'Vergi tahsilatı ve ceza değerlendirmesi Türkiye’de yapılır.'),
    tirEksik: G(varis({ transitType: 'tir', issue: 'eksik' }), 'tir', 'TIR’da eksik kap', 'Şartlı ibra kaydı düş, üç ay ispat süresi ver.'),
    tirFazla: G(varis({ transitType: 'tir', issue: 'fazla' }), 'tir', 'TIR’da fazla kap', 'Fazlayı ayır, şartlı ibra kaydı düş, üç ay ispat süresi ver.'),
  },
};
