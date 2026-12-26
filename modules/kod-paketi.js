// 12 haneli kodların sıkıştırılmış listesi: “8516:32000011,32000019|8517:…” (ortak baş kısım, sonra kalan haneler).
export const kodlariCoz = paket => paket ? paket.split('|').flatMap(g => { const [b, s] = g.split(':'); return s.split(',').map(x => b + x); }) : [];
