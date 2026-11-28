// Halaman: Beranda, Rencana, Tujuan, Dana Darurat.

import {
  state, totalPemasukan, totalWajib, totalFleksibel, sisa, sisaPersen,
  targetDarurat, kurangDarurat, persenDarurat, skenarioDarurat,
  totalTipsAktif, etaTujuan, bulanKeDepan,
} from './data.js';
import { fmtRp, fmtJt, fmtPersen, fmtBulan } from './format.js';
import { gambarDonat, gambarBatang } from './charts.js';

const WARNA = { wajib: '#5B2A6E', fleksibel: '#C98A2E', sisa: '#2E7D5B' };

function kartu(label, nilai, sub, aksen) {
  return `<article class="kartu">
    <p class="kartu-label">${label}</p>
    <p class="kartu-angka" style="color:${aksen}">${nilai}</p>
    <p class="kartu-sub">${sub}</p>
  </article>`;
}

function barPersen(persen, warna) {
  const p = Math.min(100, Math.max(0, persen));
  return `<div class="bar-luar"><div class="bar-dalam" style="width:${p.toFixed(1)}%;background:${warna}"></div></div>`;
}

// ---------------- Beranda ----------------

export function viewBeranda() {
  const pemasukan = totalPemasukan();
  const wajib = totalWajib();
  const fleksibel = totalFleksibel();
  const sisaRp = sisa();
  const persen = sisaPersen();
  const tujuanTerkumpul = state.tujuan.reduce((n, t) => n + t.terkumpul, 0);
  const tujuanTarget = state.tujuan.reduce((n, t) => n + t.target, 0);
  const persenTujuan = tujuanTarget === 0 ? 0 : (tujuanTerkumpul / tujuanTarget) * 100;
  const bulan = state.riwayat.map((r) => r.bulan);
  const sisaBulanan = state.riwayat.map((r) => r.pemasukan - r.wajib - r.fleksibel);
  return `
  <section class="hero">
    <p class="hero-kicker">Keluarga 2 dewasa + 2 anak &middot; November 2026</p>
    <h1>Rencana anggaran keluarga, tanpa tebak-tebakan.</h1>
    <p class="hero-sub">Pemasukan Rp 18,75 jt sebulan dibagi ke pos wajib, pos fleksibel,
    dan sisa untuk tabungan — semua angka di situs ini dihitung dari data yang sama.</p>
  </section>

  <section class="grid-kartu">
    ${kartu('Pemasukan / bulan', fmtRp(pemasukan), 'Ayah ' + fmtRp(state.pemasukan.ayah) + ' + Ibu ' + fmtRp(state.pemasukan.ibu), '#5B2A6E')}
    ${kartu('Pos wajib / bulan', fmtRp(wajib), fmtPersen((wajib / pemasukan) * 100) + ' dari pemasukan', '#5B2A6E')}
    ${kartu('Fleksibel / bulan', fmtRp(fleksibel), fmtPersen((fleksibel / pemasukan) * 100) + ' dari pemasukan', '#C98A2E')}
    ${kartu('Sisa / bulan', fmtRp(sisaRp), fmtPersen(persen) + ' dari pemasukan &middot; untuk tabungan &amp; darurat', '#2E7D5B')}
  </section>

  <section class="grid-dua">
    <article class="panel">
      <h2>Alokasi pemasukan</h2>
      <canvas id="donat" width="600" height="260" aria-label="Diagram donat alokasi pemasukan"></canvas>
      <ul class="legenda">
        <li><span class="dot" style="background:#5B2A6E"></span>Pos wajib — ${fmtRp(wajib)} (${fmtPersen((wajib / pemasukan) * 100)})</li>
        <li><span class="dot" style="background:#C98A2E"></span>Fleksibel — ${fmtRp(fleksibel)} (${fmtPersen((fleksibel / pemasukan) * 100)})</li>
        <li><span class="dot" style="background:#2E7D5B"></span>Sisa — ${fmtRp(sisaRp)} (${fmtPersen(persen)})</li>
      </ul>
    </article>
    <article class="panel">
      <h2>Sisa tiap bulan — 6 bulan terakhir</h2>
      <canvas id="batang-sisa" width="600" height="260" aria-label="Grafik batang sisa bulanan"></canvas>
      <p class="catatan">Sisa naik dari ${fmtJt(sisaBulanan[0])} (Jun) menjadi ${fmtJt(sisaBulanan[5])} (Nov).
      Batang terakhir berwarna hijau karena itu bulan berjalan.</p>
    </article>
  </section>

  <section class="grid-dua">
    <article class="panel">
      <h2>Tujuan tabungan</h2>
      <p class="angka-besar">${fmtRp(tujuanTerkumpul)}</p>
      <p class="catatan">terkumpul dari target ${fmtRp(tujuanTarget)} (${fmtPersen(persenTujuan)})</p>
      ${barPersen(persenTujuan, '#7D3C98')}
      <p class="catatan">4 tujuan aktif: DP Rumah, Dana Pendidikan Anak, Umrah Keluarga, Laptop Anak.
      <a href="#/tujuan">Lihat semua tujuan &rarr;</a></p>
    </article>
    <article class="panel">
      <h2>Dana darurat</h2>
      <p class="angka-besar">${fmtRp(state.darurat.terkumpul)}</p>
      <p class="catatan">dari target ${fmtRp(targetDarurat())} (6&times; pos wajib) — ${fmtPersen(persenDarurat())} tercapai, kurang ${fmtRp(kurangDarurat())}</p>
      ${barPersen(persenDarurat(), '#2E7D5B')}
      <p class="catatan"><a href="#/darurat">Lihat 3 skenario sampai penuh &rarr;</a></p>
    </article>
  </section>`;
}

export function mountBeranda() {
  const donat = document.getElementById('donat');
  if (donat) {
    gambarDonat(donat, [
      { kunci: 'wajib', nilai: totalWajib(), warna: WARNA.wajib },
      { kunci: 'fleksibel', nilai: totalFleksibel(), warna: WARNA.fleksibel },
      { kunci: 'sisa', nilai: sisa(), warna: WARNA.sisa },
    ]);
  }
  const batang = document.getElementById('batang-sisa');
  if (batang) {
    gambarBatang(
      batang,
      state.riwayat.map((r) => r.bulan),
      state.riwayat.map((r) => r.pemasukan - r.wajib - r.fleksibel),
    );
  }
}

// ---------------- Rencana ----------------

function inputPos(prefix, i, nama, nilai) {
  return `<div class="baris-input">
    <label for="${prefix}-${i}">${nama}</label>
    <span class="rp">Rp</span>
    <input id="${prefix}-${i}" type="number" min="0" step="5000" value="${nilai}" data-prefix="${prefix}" data-index="${i}">
  </div>`;
}

export function viewRencana() {
  const pemasukan = totalPemasukan();
  return `
  <section class="hero hero-kecil">
    <p class="hero-kicker">Rencana &middot; ubah angkanya, semua halaman ikut berubah</p>
    <h1>Atur rencana bulan ini</h1>
    <p class="hero-sub">Ketik angka baru lalu tekan Enter atau klik di luar kolom.
    Pemasukan, pos wajib, dan pos fleksibel di bawah ini adalah data yang sama
    dengan yang tampil di Beranda, Dana Darurat, dan Banding Bulan.</p>
  </section>

  <section class="grid-dua">
    <article class="panel">
      <h2>Pemasukan gabungan</h2>
      ${inputPos('ayah', 0, 'Gaji ayah / bulan', state.pemasukan.ayah)}
      ${inputPos('ibu', 0, 'Gaji ibu / bulan', state.pemasukan.ibu)}
      <p class="hasil">Total pemasukan: <strong>${fmtRp(pemasukan)}</strong></p>
    </article>
    <article class="panel">
      <h2>Ringkasan rencana</h2>
      <p class="angka-besar">${fmtRp(sisa())}</p>
      <p class="catatan">sisa per bulan = ${fmtRp(pemasukan)} &minus; ${fmtRp(totalWajib())} &minus; ${fmtRp(totalFleksibel())}</p>
      <p class="catatan">Sisa ${fmtPersen(sisaPersen())} dari pemasukan.
      ${sisa() < 0 ? '<strong class="peringatan">Sisa negatif — kurangi pos wajib atau fleksibel.</strong>' : 'Sehat: di atas 15% pemasukan.'}</p>
      ${barPersen(sisaPersen(), '#2E7D5B')}
    </article>
  </section>

  <section class="grid-dua">
    <article class="panel">
      <h2>Pos wajib <span class="total-pos">${fmtRp(totalWajib())}</span></h2>
      ${state.wajib.map((p, i) => inputPos('wajib', i, p.nama, p.nilai)).join('')}
    </article>
    <article class="panel">
      <h2>Pos fleksibel <span class="total-pos">${fmtRp(totalFleksibel())}</span></h2>
      ${state.fleksibel.map((p, i) => inputPos('fleksibel', i, p.nama, p.nilai)).join('')}
      <p class="catatan">Fleksibel yang dipotong Rp 500.000 dipakai di skenario
      dana darurat tercepat — lihat <a href="#/darurat">Dana Darurat</a>.</p>
    </article>
  </section>`;
}

export function mountRencana(rerender) {
  document.querySelectorAll('#app input[type="number"]').forEach((el) => {
    el.addEventListener('change', () => {
      const nilai = Math.max(0, Math.round(Number(el.value) || 0));
      const prefix = el.dataset.prefix;
      const i = Number(el.dataset.index);
      if (prefix === 'ayah') state.pemasukan.ayah = nilai;
      else if (prefix === 'ibu') state.pemasukan.ibu = nilai;
      else if (prefix === 'wajib') state.wajib[i].nilai = nilai;
      else if (prefix === 'fleksibel') state.fleksibel[i].nilai = nilai;
      rerender();
    });
  });
}

// ---------------- Tujuan ----------------

export function viewTujuan() {
  const kartuTujuan = state.tujuan.map((t, i) => {
    const persen = t.target === 0 ? 0 : (t.terkumpul / t.target) * 100;
    const eta = etaTujuan(t);
    return `<article class="panel">
      <div class="tujuan-kepala">
        <h3>${t.nama}</h3>
        <button class="tombol-hapus" data-hapus-tujuan="${i}" type="button">Hapus</button>
      </div>
      <p class="angka-besar">${fmtRp(t.terkumpul)}</p>
      <p class="catatan">dari target ${fmtRp(t.target)} &middot; kurang ${fmtRp(Math.max(0, t.target - t.terkumpul))}</p>
      ${barPersen(persen, '#7D3C98')}
      <p class="catatan"><strong>${fmtPersen(persen)}</strong> tercapai &middot;
      alokasi ${fmtRp(t.perBulan)}/bulan &middot;
      ETA <strong>${eta === null ? 'atur alokasi dulu' : fmtBulan(eta)}</strong></p>
      <button class="tombol" data-tambah-tujuan="${i}" type="button">+ Tambah Rp 100.000</button>
    </article>`;
  }).join('');
  const totalTerkumpul = state.tujuan.reduce((n, t) => n + t.terkumpul, 0);
  const totalTarget = state.tujuan.reduce((n, t) => n + t.target, 0);
  return `
  <section class="hero hero-kecil">
    <p class="hero-kicker">Tujuan &middot; ${state.tujuan.length} tujuan aktif</p>
    <h1>Tabungan punya nama, bukan sekadar sisa</h1>
    <p class="hero-sub">Total terkumpul ${fmtRp(totalTerkumpul)} dari target ${fmtRp(totalTarget)}.
    Tekan “+ Tambah Rp 100.000” dan ETA dihitung ulang seketika.</p>
  </section>
  <section class="grid-dua">${kartuTujuan}</section>
  <section class="panel">
    <h2>Tambah tujuan baru</h2>
    <form id="form-tujuan" class="form-grid">
      <label>Nama tujuan <input name="nama" type="text" required maxlength="60" placeholder="cth. Renovasi dapur"></label>
      <label>Target (Rp) <input name="target" type="number" min="100000" step="50000" required value="10000000"></label>
      <label>Sudah terkumpul (Rp) <input name="terkumpul" type="number" min="0" step="50000" value="0"></label>
      <label>Alokasi / bulan (Rp) <input name="perBulan" type="number" min="0" step="50000" value="500000"></label>
      <button class="tombol tombol-utama" type="submit">Tambah tujuan</button>
    </form>
  </section>`;
}

export function mountTujuan(rerender) {
  document.querySelectorAll('[data-tambah-tujuan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tujuan[Number(btn.dataset.tambahTujuan)].terkumpul += 100000;
      rerender();
    });
  });
  document.querySelectorAll('[data-hapus-tujuan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tujuan.splice(Number(btn.dataset.hapusTujuan), 1);
      rerender();
    });
  });
  const form = document.getElementById('form-tujuan');
  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      state.tujuan.push({
        nama: String(data.get('nama') || 'Tujuan baru').slice(0, 60),
        target: Math.max(1, Math.round(Number(data.get('target')) || 0)),
        terkumpul: Math.max(0, Math.round(Number(data.get('terkumpul')) || 0)),
        perBulan: Math.max(0, Math.round(Number(data.get('perBulan')) || 0)),
      });
      rerender();
    });
  }
}

// ---------------- Dana Darurat ----------------

export function viewDarurat() {
  const target = targetDarurat();
  const terkumpul = state.darurat.terkumpul;
  const kurang = kurangDarurat();
  const persen = persenDarurat();
  const sk = skenarioDarurat();
  const kartuSkenario = (judul, data, keterangan) => {
    if (!data) return '';
    return `<article class="panel">
      <h3>${judul}</h3>
      <p class="angka-besar">${data.bulan} bulan</p>
      <p class="catatan">Alokasi ${fmtRp(data.alokasi)}/bulan &middot; selesai <strong>${bulanKeDepan(data.bulan)}</strong></p>
      <p class="catatan">${keterangan}</p>
    </article>`;
  };
  return `
  <section class="hero hero-kecil">
    <p class="hero-kicker">Dana darurat &middot; target 6&times; pos wajib</p>
    <h1>Darurat: ${fmtRp(terkumpul)} dari ${fmtRp(target)}</h1>
    <p class="hero-sub">Enam bulan pengeluaran wajib adalah bantalan standar keluarga.
    Kurang ${fmtRp(kurang)} lagi — tiga skenario di bawah ini dihitung dari angka
    yang sama dengan halaman lain.</p>
  </section>

  <section class="panel">
    <p class="angka-besar">${fmtPersen(persen)}</p>
    <p class="catatan">tercapai — ${fmtRp(terkumpul)} dari target ${fmtRp(target)}</p>
    ${barPersen(persen, '#2E7D5B')}
    <p class="catatan">Target = 6 &times; pos wajib (${fmtRp(totalWajib())}) = ${fmtRp(target)}.
    Ubah pos wajib di <a href="#/rencana">Rencana</a> dan target ini ikut berubah.</p>
  </section>

  <section class="grid-tiga">
    ${kartuSkenario('Tanpa tips hemat', sk.tanpaTips, 'Alokasi dari sisa setelah cadangan bulanan ' + fmtRp(state.darurat.cadanganBulanan) + '.')}
    ${kartuSkenario('Dengan tips hemat', sk.denganTips, 'Ditambah hemat dari tips yang dicentang: ' + fmtRp(totalTipsAktif()) + '/bulan. Atur di halaman Tips Hemat.')}
    ${kartuSkenario('+ Potong fleksibel', sk.potongFleksibel, 'Ditambah potong fleksibel Rp 500.000/bulan — misal kurangi jajan &amp; hiburan.')}
  </section>

  <section class="panel">
    <h2>Cara membaca skenario</h2>
    <p class="catatan">Kurang ${fmtRp(kurang)} dibagi alokasi bulanan, dibulatkan ke atas.
    Tanpa tips: ${fmtRp(kurang)} &divide; ${fmtRp(sk.tanpaTips ? sk.tanpaTips.alokasi : 0)} = ${sk.tanpaTips ? sk.tanpaTips.bulan : '—'} bulan (selesai ${sk.tanpaTips ? bulanKeDepan(sk.tanpaTips.bulan) : '—'}).
    Dengan tips: ${fmtRp(sk.denganTips ? sk.denganTips.alokasi : 0)}/bulan &rarr; ${sk.denganTips ? sk.denganTips.bulan : '—'} bulan.
    Plus potong fleksibel: ${fmtRp(sk.potongFleksibel ? sk.potongFleksibel.alokasi : 0)}/bulan &rarr; ${sk.potongFleksibel ? sk.potongFleksibel.bulan : '—'} bulan.</p>
  </section>`;
}

export function mountDarurat() {}
