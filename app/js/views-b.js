// Halaman: Belanja, Visualisasi, Tips Hemat, Banding Bulan.

import {
  state, totalBelanjaMingguan, anggaranMakan, totalTipsAktif,
  totalTipsMaksimal, barisBanding, totalPemasukan, totalWajib, totalFleksibel, sisa,
} from './data.js';
import { fmtRp, fmtJt, fmtPersen, fmtRpSigned } from './format.js';
import { gambarGaris, gambarBatangKelompok } from './charts.js';

function barPersen(persen, warna) {
  const p = Math.min(100, Math.max(0, persen));
  return `<div class="bar-luar"><div class="bar-dalam" style="width:${p.toFixed(1)}%;background:${warna}"></div></div>`;
}

// ---------------- Belanja ----------------

export function viewBelanja() {
  const mingguan = totalBelanjaMingguan();
  const bulanan = mingguan * 4;
  const makan = anggaranMakan();
  const persen = makan === 0 ? 0 : (bulanan / makan) * 100;
  const terbeli = state.belanja.filter((b) => b.dibeli).reduce((n, b) => n + b.harga * b.qty, 0);
  const baris = state.belanja.map((b, i) => `
    <tr>
      <td><input type="checkbox" data-belanja="${i}" ${b.dibeli ? 'checked' : ''} aria-label="Centang ${b.nama}"></td>
      <td>${b.nama}</td>
      <td class="angka">${fmtRp(b.harga)}</td>
      <td class="angka">&times; ${b.qty}</td>
      <td class="angka"><strong>${fmtRp(b.harga * b.qty)}</strong></td>
    </tr>`).join('');
  return `
  <section class="hero hero-kecil">
    <p class="hero-kicker">Belanja &middot; daftar mingguan, 10 barang</p>
    <h1>Belanja mingguan: ${fmtRp(mingguan)}</h1>
    <p class="hero-sub">Centang barang yang sudah dibeli. Total daftar ini
    ${fmtRp(mingguan)}/minggu &times; 4 minggu = ${fmtRp(bulanan)}/bulan, yaitu
    ${fmtPersen(persen)} dari anggaran makan ${fmtRp(makan)}/bulan.</p>
  </section>

  <section class="panel">
    <div class="tabel-wrap">
    <table class="tabel">
      <thead><tr><th></th><th>Barang</th><th>Harga satuan</th><th>Jumlah</th><th>Subtotal</th></tr></thead>
      <tbody>${baris}</tbody>
      <tfoot>
        <tr><td></td><td><strong>Total mingguan</strong></td><td></td><td></td><td class="angka"><strong>${fmtRp(mingguan)}</strong></td></tr>
        <tr><td></td><td>Sudah dicentang</td><td></td><td></td><td class="angka">${fmtRp(terbeli)}</td></tr>
      </tfoot>
    </table>
    </div>
    <p class="catatan">Perhitungan: ${fmtRp(mingguan)} &times; 4 minggu = ${fmtRp(bulanan)}.
    ${fmtRp(bulanan)} &divide; ${fmtRp(makan)} (anggaran makan) = ${fmtPersen(persen)}.
    Sisa anggaran makan: ${fmtRp(Math.max(0, makan - bulanan))}/bulan untuk jajan pasar &amp; stok darurat.</p>
  </section>`;
}

export function mountBelanja(rerender) {
  document.querySelectorAll('[data-belanja]').forEach((cb) => {
    cb.addEventListener('change', () => {
      state.belanja[Number(cb.dataset.belanja)].dibeli = cb.checked;
      rerender();
    });
  });
}

// ---------------- Visualisasi ----------------

export function viewVisualisasi() {
  const bulan = state.riwayat.map((r) => r.bulan);
  const wajib = state.riwayat.map((r) => r.wajib);
  const fleksibel = state.riwayat.map((r) => r.fleksibel);
  const pemasukan = state.riwayat.map((r) => r.pemasukan);
  return `
  <section class="hero hero-kecil">
    <p class="hero-kicker">Visualisasi &middot; tren 6 bulan, Jun–Nov 2026</p>
    <h1>Lihat polanya, bukan sekadar angkanya</h1>
    <p class="hero-sub">Pos wajib naik pelan seiring sekolah anak, fleksibel turun
    sejak keluarga disiplin pakai daftar belanja — sisa pun naik.</p>
  </section>

  <section class="panel">
    <h2>Tren pengeluaran per kategori</h2>
    <canvas id="grafik-tren" width="600" height="280" aria-label="Grafik garis tren pengeluaran"></canvas>
    <ul class="legenda">
      <li><span class="dot" style="background:#5B2A6E"></span>Pos wajib — ${fmtJt(wajib[wajib.length - 1])} di Nov</li>
      <li><span class="dot" style="background:#C98A2E"></span>Fleksibel — ${fmtJt(fleksibel[fleksibel.length - 1])} di Nov</li>
      <li><span class="dot" style="background:#7D3C98"></span>Pemasukan — ${fmtJt(pemasukan[pemasukan.length - 1])} di Nov</li>
    </ul>
  </section>

  <section class="panel">
    <h2>Perbandingan bulan: Sep vs Okt vs Nov</h2>
    <canvas id="grafik-banding" width="600" height="280" aria-label="Grafik batang perbandingan bulan"></canvas>
    <ul class="legenda">
      <li><span class="dot" style="background:#5B2A6E"></span>Pos wajib</li>
      <li><span class="dot" style="background:#C98A2E"></span>Fleksibel</li>
      <li><span class="dot" style="background:#2E7D5B"></span>Sisa</li>
    </ul>
    <p class="catatan">Nilai pada grafik dalam Rp juta. Angka yang sama dengan tabel di
    <a href="#/banding">Banding Bulan</a>:
    sisa Nov ${fmtRp(sisa())} adalah yang tertinggi dalam 6 bulan.</p>
  </section>`;
}

export function mountVisualisasi() {
  const tren = document.getElementById('grafik-tren');
  if (tren) {
    gambarGaris(
      tren,
      state.riwayat.map((r) => r.bulan),
      [
        { label: 'Pemasukan', nilai: state.riwayat.map((r) => r.pemasukan), warna: '#7D3C98' },
        { label: 'Pos wajib', nilai: state.riwayat.map((r) => r.wajib), warna: '#5B2A6E' },
        { label: 'Fleksibel', nilai: state.riwayat.map((r) => r.fleksibel), warna: '#C98A2E' },
      ],
    );
  }
  const banding = document.getElementById('grafik-banding');
  if (banding) {
    const tiga = barisBanding();
    gambarBatangKelompok(
      banding,
      tiga.map((b) => b.bulan),
      [
        { label: 'Pos wajib', nilai: tiga.map((b) => b.wajib), warna: '#5B2A6E' },
        { label: 'Fleksibel', nilai: tiga.map((b) => b.fleksibel), warna: '#C98A2E' },
        { label: 'Sisa', nilai: tiga.map((b) => b.sisa), warna: '#2E7D5B' },
      ],
    );
  }
}

// ---------------- Tips Hemat ----------------

export function viewTips() {
  const aktif = totalTipsAktif();
  const maksimal = totalTipsMaksimal();
  const jumlahAktif = state.tips.filter((t) => t.aktif).length;
  const daftar = state.tips.map((t, i) => `
    <label class="tips-item">
      <input type="checkbox" data-tips="${i}" ${t.aktif ? 'checked' : ''}>
      <span class="tips-teks">${t.teks}</span>
      <span class="tips-hemat">${fmtRp(t.hemat)}/bln</span>
    </label>`).join('');
  return `
  <section class="hero hero-kecil">
    <p class="hero-kicker">Tips hemat &middot; 12 tips, potensi ${fmtRp(maksimal)}/bulan</p>
    <h1>Hemat ${fmtRp(aktif)} sebulan, mulai dari 2 centang</h1>
    <p class="hero-sub">Centang atau hapus centang — total hemat dihitung ulang seketika,
    dan ikut mempercepat skenario dana darurat di halaman Darurat.</p>
  </section>

  <section class="panel">
    <p class="angka-besar">${fmtRp(aktif)}<span class="satuan"> / bulan</span></p>
    <p class="catatan">${jumlahAktif} dari 12 tips dicentang &middot; potensi maksimal ${fmtRp(maksimal)}/bulan</p>
    ${barPersen(maksimal === 0 ? 0 : (aktif / maksimal) * 100, '#C98A2E')}
    <p class="catatan">Dua tips bawaan yang dicentang: “Bawa bekal kerja” (${fmtRp(320000)}) +
    “Belanja mingguan pakai daftar” (${fmtRp(240000)}) = ${fmtRp(560000)}/bulan.</p>
  </section>

  <section class="panel">
    <h2>Semua tips</h2>
    <div class="tips-daftar">${daftar}</div>
  </section>`;
}

export function mountTips(rerender) {
  document.querySelectorAll('[data-tips]').forEach((cb) => {
    cb.addEventListener('change', () => {
      state.tips[Number(cb.dataset.tips)].aktif = cb.checked;
      rerender();
    });
  });
}

// ---------------- Banding Bulan ----------------

export function viewBanding() {
  const baris = barisBanding();
  const selisih = (a, b, key) => a[key] - b[key];
  const sel = (n) => `<span class="${n > 0 ? 'naik' : n < 0 ? 'turun' : ''}">${fmtRpSigned(n)}</span>`;
  const barisHtml = baris.map((b, i) => {
    const sebelum = i === 0 ? null : baris[i - 1];
    return `<tr>
      <td><strong>${b.bulan} 2026</strong>${i === 2 ? ' <span class="lencana">berjalan</span>' : ''}</td>
      <td class="angka">${fmtRp(b.pemasukan)}</td>
      <td class="angka">${fmtRp(b.wajib)}</td>
      <td class="angka">${fmtRp(b.fleksibel)}</td>
      <td class="angka"><strong>${fmtRp(b.sisa)}</strong></td>
    </tr>
    ${sebelum ? `<tr class="baris-selisih">
      <td>Selisih vs ${sebelum.bulan}</td>
      <td class="angka">${sel(selisih(b, sebelum, 'pemasukan'))}</td>
      <td class="angka">${sel(selisih(b, sebelum, 'wajib'))}</td>
      <td class="angka">${sel(selisih(b, sebelum, 'fleksibel'))}</td>
      <td class="angka">${sel(selisih(b, sebelum, 'sisa'))}</td>
    </tr>` : ''}`;
  }).join('');
  return `
  <section class="hero hero-kecil">
    <p class="hero-kicker">Banding bulan &middot; Sep – Nov 2026</p>
    <h1>Apakah bulan ini lebih baik dari bulan lalu?</h1>
    <p class="hero-sub">Sisa naik dua bulan berturut-turut: Sep ${fmtRp(baris[0].sisa)} &rarr;
    Okt ${fmtRp(baris[1].sisa)} &rarr; Nov ${fmtRp(baris[2].sisa)}.
    Kuncinya: fleksibel turun, pemasukan naik.</p>
  </section>

  <section class="panel">
    <div class="tabel-wrap">
    <table class="tabel">
      <thead><tr><th>Bulan</th><th>Pemasukan</th><th>Pos wajib</th><th>Fleksibel</th><th>Sisa</th></tr></thead>
      <tbody>${barisHtml}</tbody>
    </table>
    </div>
    <p class="catatan">Baris “berjalan” (Nov) selalu sama dengan angka di
    <a href="#/rencana">Rencana</a> dan <a href="#/">Beranda</a>: pemasukan
    ${fmtRp(totalPemasukan())}, wajib ${fmtRp(totalWajib())}, fleksibel
    ${fmtRp(totalFleksibel())}, sisa ${fmtRp(sisa())}. Ubah di Rencana, tabel ini ikut berubah.</p>
  </section>`;
}

export function mountBanding() {}
