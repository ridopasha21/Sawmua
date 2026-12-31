// 12203, I sayılı liste, 8. fasıl, dipnot 2 ve 3. DÜ hücresi yüzde yerine
// dolar/ton içerir. Önceki maktu tutarlar 31.12.2026 kaydının dipnotlarından.
// [Excel satırı, önceki, yeni]. Yeni menşe sütununun vergisi ayrıca kontrol edilir.
export const TON_EMY = Object.freeze({
  '080131000000': [10, 0, 200], '080132000000': [11, 0, 1000],
  '080211100000': [12, 580, 1210], '080211900000': [13, 580, 1210],
  '080212100000': [14, 1110, 2320], '080212900000': [15, 1110, 2320],
  '080231000000': [18, 738, 1190], '080232000000': [19, 1772, 2725],
  '080440000000': [42, 0, 565], '080711000000': [63, 0, 260], '081050000000': [95, 350, 450],
});
