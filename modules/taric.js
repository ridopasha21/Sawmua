// AB Komisyonu’nun TARIC sayfasında, çıkış ülkesi Türkiye seçili kod sorgusu. Yalnız bağlantıdır; oran alınmaz.
// AB ile ortak olan ilk 8 hanedir (Kombine Nomenklatür); 9-12. haneler ulusaldır, aktarılmaz.
// 98 ve 99. fasıllar ulusal kullanıma ayrıldığından bağlantı verilmez.
const TARIC = 'https://ec.europa.eu/taxation_customs/dds2/taric/measures.jsp';

export function taricUrl(gtip) {
  const g = String(gtip ?? '').replace(/[.\s]/g, '');
  if (!/^\d{12}$/.test(g) || /^9[89]/.test(g)) return '';
  return TARIC + '?Lang=en&Taric=' + g.slice(0, 8) + '&Area=TR';
}
