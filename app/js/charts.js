// Grafik CANVAS (bukan SVG): donat, batang, garis, dan batang berkelompok.
// Semua digambar dari data yang sama dengan halaman lain.

import { fmtJt, fmtRp, fmtPersen } from './format.js';

function siapkan(canvas, tinggiCss) {
  const dpr = window.devicePixelRatio || 1;
  const lebar = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  const tinggi = tinggiCss;
  canvas.width = Math.round(lebar * dpr);
  canvas.height = Math.round(tinggi * dpr);
  canvas.style.height = tinggi + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, lebar, tinggi };
}

const WARNA = {
  wajib: '#5B2A6E',
  fleksibel: '#C98A2E',
  sisa: '#2E7D5B',
  pemasukan: '#7D3C98',
  grid: '#E5DCC8',
  teks: '#3D1C4E',
  redup: '#6B5A72', // digelapkan dari #8A7A90: label sumbu grafik kini kontras > 4,5:1
};

// Donat alokasi: segmen + label persen di tengah.
export function gambarDonat(canvas, segmen) {
  const { ctx, lebar, tinggi } = siapkan(canvas, 260);
  const total = segmen.reduce((n, s) => n + s.nilai, 0);
  const cx = lebar / 2;
  const cy = tinggi / 2;
  const jariLuar = Math.min(lebar, tinggi) / 2 - 14;
  const jariDalam = jariLuar * 0.62;
  let sudut = -Math.PI / 2;
  ctx.clearRect(0, 0, lebar, tinggi);
  for (const s of segmen) {
    const bagian = total === 0 ? 0 : (s.nilai / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, jariLuar, sudut, sudut + bagian);
    ctx.closePath();
    ctx.fillStyle = s.warna;
    ctx.fill();
    sudut += bagian;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, jariDalam, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF7';
  ctx.fill();
  const sisaSegmen = segmen.find((s) => s.kunci === 'sisa');
  ctx.fillStyle = WARNA.teks;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('Sisa', cx, cy - 16);
  ctx.font = '700 26px system-ui, sans-serif';
  const persenSisa = total === 0 ? 0 : ((sisaSegmen ? sisaSegmen.nilai : 0) / total) * 100;
  ctx.fillText(fmtPersen(persenSisa), cx, cy + 12);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = WARNA.redup;
  ctx.fillText('dari pemasukan', cx, cy + 36);
}

// Batang tegak dengan label nilai 1 desimal di atas tiap batang.
export function gambarBatang(canvas, label, nilai, warnaBar = WARNA.wajib) {
  const { ctx, lebar, tinggi } = siapkan(canvas, 260);
  const padAtas = 34;
  const padBawah = 30;
  const padKiri = 14;
  const padKanan = 14;
  const maks = Math.max(...nilai, 1) * 1.15;
  const areaW = lebar - padKiri - padKanan;
  const areaH = tinggi - padAtas - padBawah;
  const slot = areaW / nilai.length;
  const lebarBar = Math.min(52, slot * 0.55);
  ctx.clearRect(0, 0, lebar, tinggi);
  ctx.strokeStyle = WARNA.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padKiri, tinggi - padBawah);
  ctx.lineTo(lebar - padKanan, tinggi - padBawah);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  nilai.forEach((v, i) => {
    const x = padKiri + slot * i + slot / 2;
    const h = (v / maks) * areaH;
    const y = tinggi - padBawah - h;
    ctx.fillStyle = i === nilai.length - 1 ? WARNA.sisa : warnaBar;
    ctx.beginPath();
    const r = 6;
    ctx.moveTo(x - lebarBar / 2, tinggi - padBawah);
    ctx.lineTo(x - lebarBar / 2, y + r);
    ctx.arcTo(x - lebarBar / 2, y, x - lebarBar / 2 + r, y, r);
    ctx.lineTo(x + lebarBar / 2 - r, y);
    ctx.arcTo(x + lebarBar / 2, y, x + lebarBar / 2, y + r, r);
    ctx.lineTo(x + lebarBar / 2, tinggi - padBawah);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = WARNA.teks;
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(fmtJt(v), x, y - 8);
    ctx.fillStyle = WARNA.redup;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(label[i], x, tinggi - 10);
  });
}

// Garis tren multi-seri dengan titik dan label ujung.
export function gambarGaris(canvas, label, seri) {
  const { ctx, lebar, tinggi } = siapkan(canvas, 280);
  const padAtas = 26;
  const padBawah = 30;
  const padKiri = 64;
  const padKanan = 70;
  const semua = seri.flatMap((s) => s.nilai);
  const maks = Math.max(...semua, 1) * 1.12;
  const areaW = lebar - padKiri - padKanan;
  const areaH = tinggi - padAtas - padBawah;
  const langkahX = label.length > 1 ? areaW / (label.length - 1) : 0;
  ctx.clearRect(0, 0, lebar, tinggi);
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let g = 0; g <= 4; g++) {
    const v = (maks / 4) * g;
    const y = tinggi - padBawah - (v / maks) * areaH;
    ctx.strokeStyle = WARNA.grid;
    ctx.beginPath();
    ctx.moveTo(padKiri, y);
    ctx.lineTo(lebar - padKanan, y);
    ctx.stroke();
    ctx.fillStyle = WARNA.redup;
    ctx.fillText(fmtJt(v), padKiri - 8, y);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  label.forEach((t, i) => {
    ctx.fillStyle = WARNA.redup;
    ctx.fillText(t, padKiri + langkahX * i, tinggi - 10);
  });
  for (const s of seri) {
    ctx.strokeStyle = s.warna;
    ctx.lineWidth = 3;
    ctx.beginPath();
    s.nilai.forEach((v, i) => {
      const x = padKiri + langkahX * i;
      const y = tinggi - padBawah - (v / maks) * areaH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    s.nilai.forEach((v, i) => {
      const x = padKiri + langkahX * i;
      const y = tinggi - padBawah - (v / maks) * areaH;
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF7';
      ctx.fill();
      ctx.strokeStyle = s.warna;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });
    const akhir = s.nilai[s.nilai.length - 1];
    const yAkhir = tinggi - padBawah - (akhir / maks) * areaH;
    ctx.fillStyle = s.warna;
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(fmtJt(akhir), lebar - padKanan + 8, yAkhir + 4);
  }
}

// Batang berkelompok: beberapa seri per bulan.
export function gambarBatangKelompok(canvas, label, seri) {
  const { ctx, lebar, tinggi } = siapkan(canvas, 280);
  const padAtas = 34;
  const padBawah = 30;
  const padKiri = 14;
  const padKanan = 14;
  const semua = seri.flatMap((s) => s.nilai);
  const maks = Math.max(...semua, 1) * 1.15;
  const areaW = lebar - padKiri - padKanan;
  const areaH = tinggi - padAtas - padBawah;
  const slot = areaW / label.length;
  const lebarBar = Math.min(30, (slot * 0.7) / seri.length);
  ctx.clearRect(0, 0, lebar, tinggi);
  ctx.strokeStyle = WARNA.grid;
  ctx.beginPath();
  ctx.moveTo(padKiri, tinggi - padBawah);
  ctx.lineTo(lebar - padKanan, tinggi - padBawah);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '11px system-ui, sans-serif';
  label.forEach((t, i) => {
    const x0 = padKiri + slot * i + slot / 2;
    seri.forEach((s, j) => {
      const v = s.nilai[i];
      const h = (v / maks) * areaH;
      const y = tinggi - padBawah - h;
      const x = x0 + (j - (seri.length - 1) / 2) * lebarBar;
      ctx.fillStyle = s.warna;
      ctx.fillRect(x - lebarBar / 2 + 1, y, lebarBar - 2, h);
      // Label pendek (angka saja, dalam Rp juta) supaya label batang
      // tetangga yang tingginya mirip tidak bertabrakan.
      ctx.fillStyle = WARNA.teks;
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.fillText((Math.round((v / 1000000) * 10) / 10).toFixed(1).replace('.', ','), x, y - 6);
    });
    ctx.fillStyle = WARNA.redup;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(t, x0, tinggi - 10);
    ctx.font = '11px system-ui, sans-serif';
  });
}

// Donat kecil untuk satu persen (dipakai di kartu ringkasan).
export function gambarCincin(canvas, persen, warna) {
  const { ctx, lebar, tinggi } = siapkan(canvas, 110);
  const cx = lebar / 2;
  const cy = tinggi / 2;
  const r = Math.min(lebar, tinggi) / 2 - 8;
  ctx.clearRect(0, 0, lebar, tinggi);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#EFE6D2';
  ctx.lineWidth = 12;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.min(100, Math.max(0, persen)) / 100) * Math.PI * 2);
  ctx.strokeStyle = warna;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.fillStyle = WARNA.teks;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(fmtPersen(persen), cx, cy);
}
