// Format angka rupiah gaya Indonesia: Rp 18.750.000 dan Rp 2,8 jt.

export function fmtRp(n) {
  const bulat = Math.round(n);
  return 'Rp ' + String(Math.abs(bulat)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function fmtRpSigned(n) {
  const bulat = Math.round(n);
  const tanda = bulat < 0 ? '−' : bulat > 0 ? '+' : '';
  return tanda + fmtRp(bulat);
}

export function fmtJt(n) {
  const jt = n / 1000000;
  const satu = (Math.round(jt * 10) / 10).toFixed(1).replace('.', ',');
  return 'Rp ' + satu + ' jt';
}

export function fmtPersen(n, desimal = 1) {
  return n.toFixed(desimal).replace('.', ',') + '%';
}

export function fmtBulan(n) {
  if (n === 0) return 'Tercapai';
  if (n === 1) return '1 bulan';
  return n + ' bulan';
}
