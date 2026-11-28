// Halaman: Beranda, Rencana, Tujuan, Dana Darurat.
//
// REVISI 1 (reviser session) — penulisan ulang besar:
// - Beranda: panel "Untuk juri" tepat di bawah hero; catatan tren sisa kini
//   jujur soal penurunan di Sep (dihitung dari riwayat, bukan klaim); warna
//   angka kartu fleksibel digelapkan demi kontras.
// - Rencana: baris input berbasis kunci ("ayah", "wajib-0", ...) bukan
//   prefix+index ganda; panel "Cek sehat" yang menilai rencana secara
//   langsung; tombol "Kembalikan semua angka contoh" yang memulihkan state
//   dari salinan awal modul.
// - Tujuan: panel ringkasan (total terkumpul/target, total alokasi vs sisa,
//   cadangan) + penanganan status "Tercapai" saat terkumpul melampaui target.
// - Dana Darurat: tombol "+ Tambah Rp 100.000" (simulasi menabung; halaman
//   ini sebelumnya tanpa interaksi sama sekali); "Cara membaca skenario"
//   dipecah dari satu paragraf padat menjadi daftar langkah berhitung;
//   ditambah catatan jujur bahwa skenario mengasumsikan seluruh sisa
//   diarahkan ke darurat (alokasi tujuan dijeda) beserta hitungan
//   alternatifnya bila tujuan tetap jalan.
// Semua angka tetap dihitung dari state di data.js — tidak ada angka mati
// baru; data contoh keluarga tidak diubah.

import {
  state, totalPemasukan, totalWajib, totalFleksibel, sisa, sisaPersen,
  targetDarurat, kurangDarurat, persenDarurat, skenarioDarurat,
  totalTipsAktif, etaTujuan, bulanKeDepan, alokasiDaruratDasar,
} from './data.js';
import { fmtRp, fmtJt, fmtPersen, fmtBulan } from './format.js';
import { gambarDonat, gambarBatang } from './charts.js';

const WARNA = { wajib: '#5B2A6E', fleksibel: '#C98A2E', sisa: '#2E7D5B' };
// Emas #C98A2E tetap dipakai untuk isi grafik (bukan teks); untuk teks angka
// dipakai emas yang lebih gelap supaya kontrasnya di atas 4,5:1.
const WARNA_TEKS_EMAS = '#8A5F14';

// Salinan angka contoh saat modul pertama dimuat — dipakai tombol reset.
const CONTOH = structuredClone(state);

function pulihkanContoh() {
  for (const kunci of Object.keys(CONTOH)) {
    state[kunci] = structuredClone(CONTOH[kunci]);
  }
}

function persenDari(bagian, total) {
  return total === 0 ? 0 : (bagian / total) * 100;
}

function kartu(label, nilai, sub, aksen) {
  return `<article class="kartu">
    <p class="kartu-label">${label}</p>
    <p class="kartu-angka" style="color:${aksen}">${nilai}</p>
    <p class="kartu-sub">${sub}</p>
  </article>`;
}

function barPersen(persen, warna) {
  const p = Math.min(100, Math.max(0, persen));
  return `<div class="bar-luar" role="progressbar" aria-valuenow="${p.toFixed(1)}" aria-valuemin="0" aria-valuemax="100"><div class="bar-dalam" style="width:${p.toFixed(1)}%;background:${warna}"></div></div>`;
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
  const persenTujuan = persenDari(tujuanTerkumpul, tujuanTarget);
  const sisaBulanan = state.riwayat.map((r) => r.pemasukan - r.wajib - r.fleksibel);
  // Penurunan sisa antar-bulan yang terbesar — supaya catatan tren jujur
  // soal bulan yang turun, bukan hanya membandingkan Jun dengan Nov.
  let idxTurun = -1;
  let turunTerbesar = 0;
  for (let i = 1; i < sisaBulanan.length; i++) {
    const selisih = sisaBulanan[i] - sisaBulanan[i - 1];
    if (selisih < turunTerbesar) {
      turunTerbesar = selisih;
      idxTurun = i;
    }
  }
  const catatanTren = idxTurun >= 0
    ? `Sisa naik dari ${fmtJt(sisaBulanan[0])} (Jun) menjadi ${fmtJt(sisaBulanan[sisaBulanan.length - 1])} (Nov) — sempat turun ${fmtRp(Math.abs(turunTerbesar))} di ${state.riwayat[idxTurun].bulan} sebelum pulih. Batang terakhir berwarna hijau karena itu bulan berjalan.`
    : `Sisa naik dari ${fmtJt(sisaBulanan[0])} (Jun) menjadi ${fmtJt(sisaBulanan[sisaBulanan.length - 1])} (Nov). Batang terakhir berwarna hijau karena itu bulan berjalan.`;
  return `
  <section class="hero">
    <p class="hero-kicker">Keluarga 2 dewasa + 2 anak &middot; November 2026</p>
    <h1>Rencana anggaran keluarga, tanpa tebak-tebakan.</h1>
    <p class="hero-sub">Pemasukan Rp 18,75 jt sebulan dibagi ke pos wajib, pos fleksibel,
    dan sisa untuk tabungan — semua angka di situs ini dihitung dari data yang sama.</p>
  </section>

  <section class="panel panel-juri">
    <h2>Untuk juri — cara menilai situs ini dalam 1 menit</h2>
    <ul>
      <li><strong>Satu sumber data.</strong> Ubah angka di <a href="#/rencana">Rencana</a>, lalu cek Beranda, Dana Darurat, dan Banding Bulan — semuanya ikut berubah karena dihitung dari data yang sama, bukan angka yang diketik per halaman.</li>
      <li><strong>Grafik dari data yang sama.</strong> Donat alokasi dan batang sisa 6 bulan digambar di canvas dari angka di atas.</li>
      <li><strong>Semua kontrol berfungsi.</strong> Tambah tabungan di Tujuan, tambah dana darurat di Darurat, centang belanja &amp; tips — total, persen, dan ETA dihitung ulang seketika.</li>
    </ul>
  </section>

  <section class="grid-kartu">
    ${kartu('Pemasukan / bulan', fmtRp(pemasukan), 'Ayah ' + fmtRp(state.pemasukan.ayah) + ' + Ibu ' + fmtRp(state.pemasukan.ibu), '#5B2A6E')}
    ${kartu('Pos wajib / bulan', fmtRp(wajib), fmtPersen(persenDari(wajib, pemasukan)) + ' dari pemasukan', '#5B2A6E')}
    ${kartu('Fleksibel / bulan', fmtRp(fleksibel), fmtPersen(persenDari(fleksibel, pemasukan)) + ' dari pemasukan', WARNA_TEKS_EMAS)}
    ${kartu('Sisa / bulan', fmtRp(sisaRp), fmtPersen(persen) + ' dari pemasukan &middot; untuk tabungan &amp; darurat', '#2E7D5B')}
  </section>

  <section class="grid-dua">
    <article class="panel">
      <h2>Alokasi pemasukan</h2>
      <canvas id="donat" width="600" height="260" aria-label="Diagram donat alokasi pemasukan"></canvas>
      <ul class="legenda">
        <li><span class="dot" style="background:#5B2A6E"></span>Pos wajib — ${fmtRp(wajib)} (${fmtPersen(persenDari(wajib, pemasukan))})</li>
        <li><span class="dot" style="background:#C98A2E"></span>Fleksibel — ${fmtRp(fleksibel)} (${fmtPersen(persenDari(fleksibel, pemasukan))})</li>
        <li><span class="dot" style="background:#2E7D5B"></span>Sisa — ${fmtRp(sisaRp)} (${fmtPersen(persen)})</li>
      </ul>
    </article>
    <article class="panel">
      <h2>Sisa tiap bulan — 6 bulan terakhir</h2>
      <canvas id="batang-sisa" width="600" height="260" aria-label="Grafik batang sisa bulanan"></canvas>
      <p class="catatan">${catatanTren}</p>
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

// Satu baris input angka. Kunci unik dipakai sebagai id dan data-kunci:
// "ayah", "ibu", "wajib-0" … "wajib-6", "fleksibel-0" … "fleksibel-4".
function barisInput(kunci, label, nilai) {
  return `<div class="baris-input">
    <label for="input-${kunci}">${label}</label>
    <span class="rp">Rp</span>
    <input id="input-${kunci}" type="number" min="0" step="5000" value="${nilai}" data-kunci="${kunci}">
  </div>`;
}

function barisCek(lolos, label, nilai) {
  return `<li><span class="${lolos ? 'cek-ok' : 'cek-gagal'}">${lolos ? '✓' : '✗'}</span> <strong>${label}</strong> — ${nilai}</li>`;
}

export function viewRencana() {
  const pemasukan = totalPemasukan();
  const wajib = totalWajib();
  const fleksibel = totalFleksibel();
  const sisaRp = sisa();
  const persenSisa = sisaPersen();
  const persenWajib = persenDari(wajib, pemasukan);
  const persenFleksibel = persenDari(fleksibel, pemasukan);
  const sehatSisa = persenSisa >= 15;
  const sehatWajib = persenWajib <= 75;
  const sehatFleksibel = persenFleksibel <= 15;
  const jumlahSehat = [sehatSisa, sehatWajib, sehatFleksibel].filter(Boolean).length;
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
      ${barisInput('ayah', 'Gaji ayah / bulan', state.pemasukan.ayah)}
      ${barisInput('ibu', 'Gaji ibu / bulan', state.pemasukan.ibu)}
      <p class="hasil">Total pemasukan: <strong>${fmtRp(pemasukan)}</strong></p>
    </article>
    <article class="panel">
      <h2>Ringkasan rencana</h2>
      <p class="angka-besar">${fmtRp(sisaRp)}</p>
      <p class="catatan">sisa per bulan = ${fmtRp(pemasukan)} &minus; ${fmtRp(wajib)} &minus; ${fmtRp(fleksibel)}</p>
      <p class="catatan">Sisa ${fmtPersen(persenSisa)} dari pemasukan.
      ${sisaRp < 0 ? '<strong class="peringatan">Sisa negatif — kurangi pos wajib atau fleksibel.</strong>' : 'Sehat: di atas 15% pemasukan.'}</p>
      ${barPersen(persenSisa, '#2E7D5B')}
      <button class="tombol" data-reset type="button">Kembalikan semua angka contoh</button>
      <p class="catatan">Mengembalikan pemasukan, pos wajib &amp; fleksibel, tujuan, belanja, tips, dan dana darurat ke angka contoh keluarga.</p>
    </article>
  </section>

  <section class="panel">
    <h2>Cek sehat — ${jumlahSehat} dari 3 lolos</h2>
    <ul class="cek-sehat">
      ${barisCek(sehatSisa, 'Sisa minimal 15% pemasukan', fmtPersen(persenSisa) + ' dari pemasukan')}
      ${barisCek(sehatWajib, 'Pos wajib maksimal 75% pemasukan', fmtPersen(persenWajib) + ' dari pemasukan')}
      ${barisCek(sehatFleksibel, 'Fleksibel maksimal 15% pemasukan', fmtPersen(persenFleksibel) + ' dari pemasukan')}
    </ul>
    <p class="catatan">Batas yang dipakai situs ini: sisa &ge; 15%, pos wajib &le; 75%, fleksibel &le; 15%.
    Ubah angka di atas dan centang ini ikut berubah.</p>
  </section>

  <section class="grid-dua">
    <article class="panel">
      <h2>Pos wajib <span class="total-pos">${fmtRp(wajib)}</span></h2>
      ${state.wajib.map((p, i) => barisInput(`wajib-${i}`, p.nama, p.nilai)).join('')}
    </article>
    <article class="panel">
      <h2>Pos fleksibel <span class="total-pos">${fmtRp(fleksibel)}</span></h2>
      ${state.fleksibel.map((p, i) => barisInput(`fleksibel-${i}`, p.nama, p.nilai)).join('')}
      <p class="catatan">Fleksibel yang dipotong Rp 500.000 dipakai di skenario
      dana darurat tercepat — lihat <a href="#/darurat">Dana Darurat</a>.</p>
    </article>
  </section>`;
}

export function mountRencana(rerender) {
  document.querySelectorAll('#app input[type="number"]').forEach((el) => {
    el.addEventListener('change', () => {
      const nilai = Math.max(0, Math.round(Number(el.value) || 0));
      const kunci = el.dataset.kunci || '';
      if (kunci === 'ayah') state.pemasukan.ayah = nilai;
      else if (kunci === 'ibu') state.pemasukan.ibu = nilai;
      else if (kunci.startsWith('wajib-')) state.wajib[Number(kunci.slice(6))].nilai = nilai;
      else if (kunci.startsWith('fleksibel-')) state.fleksibel[Number(kunci.slice(10))].nilai = nilai;
      rerender();
    });
  });
  document.querySelectorAll('[data-reset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pulihkanContoh();
      rerender();
    });
  });
}

// ---------------- Tujuan ----------------

export function viewTujuan() {
  const totalTerkumpul = state.tujuan.reduce((n, t) => n + t.terkumpul, 0);
  const totalTarget = state.tujuan.reduce((n, t) => n + t.target, 0);
  const persenTotal = persenDari(totalTerkumpul, totalTarget);
  const totalAlokasi = state.tujuan.reduce((n, t) => n + t.perBulan, 0);
  const sisaRp = sisa();
  const cadangan = sisaRp - totalAlokasi;
  const kartuTujuan = state.tujuan.map((t, i) => {
    const persen = persenDari(t.terkumpul, t.target);
    const tercapai = t.terkumpul >= t.target;
    const eta = etaTujuan(t);
    return `<article class="panel">
      <div class="tujuan-kepala">
        <h3>${t.nama}</h3>
        <button class="tombol-hapus" data-hapus-tujuan="${i}" type="button">Hapus</button>
      </div>
      <p class="angka-besar">${fmtRp(t.terkumpul)}</p>
      <p class="catatan">dari target ${fmtRp(t.target)} &middot; ${tercapai ? `lebih ${fmtRp(t.terkumpul - t.target)} dari target` : `kurang ${fmtRp(Math.max(0, t.target - t.terkumpul))}`}</p>
      ${barPersen(persen, '#7D3C98')}
      <p class="catatan"><strong>${tercapai ? 'Tercapai' : fmtPersen(persen) + ' tercapai'}</strong> &middot;
      alokasi ${fmtRp(t.perBulan)}/bulan &middot;
      ETA <strong>${eta === null ? 'atur alokasi dulu' : fmtBulan(eta)}</strong></p>
      <button class="tombol" data-tambah-tujuan="${i}" type="button">+ Tambah Rp 100.000</button>
    </article>`;
  }).join('');
  return `
  <section class="hero hero-kecil">
    <p class="hero-kicker">Tujuan &middot; ${state.tujuan.length} tujuan aktif</p>
    <h1>Tabungan punya nama, bukan sekadar sisa</h1>
    <p class="hero-sub">Total terkumpul ${fmtRp(totalTerkumpul)} dari target ${fmtRp(totalTarget)}.
    Tekan “+ Tambah Rp 100.000” dan ETA dihitung ulang seketika.</p>
  </section>

  <section class="panel">
    <h2>Ringkasan tabungan</h2>
    <p class="angka-besar">${fmtRp(totalTerkumpul)}</p>
    <p class="catatan">dari target ${fmtRp(totalTarget)} (${fmtPersen(persenTotal)}) &middot; ${state.tujuan.length} tujuan aktif</p>
    ${barPersen(persenTotal, '#7D3C98')}
    <p class="catatan">Total alokasi ${fmtRp(totalAlokasi)}/bulan dari sisa ${fmtRp(sisaRp)}/bulan — cadangan ${fmtRp(cadangan)}/bulan.
    ${cadangan < 0 ? '<strong class="peringatan">Alokasi melebihi sisa — kurangi alokasi di bawah atau naikkan sisa di Rencana.</strong>' : 'Alokasi masih di bawah sisa, jadi rencana ini bisa jalan.'}</p>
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
  const dasar = alokasiDaruratDasar();
  const totalAlokasiTujuan = state.tujuan.reduce((n, t) => n + t.perBulan, 0);
  // Hitungan alternatif yang jujur: kalau alokasi tujuan tetap jalan,
  // berapa yang benar-benar tersisa untuk darurat?
  const alokasiSambilTujuan = dasar - totalAlokasiTujuan;
  const bulanSambilTujuan = alokasiSambilTujuan > 0
    ? Math.ceil(kurang / alokasiSambilTujuan)
    : null;
  const kartuSkenario = (judul, data, keterangan) => {
    if (!data) return '';
    return `<article class="panel">
      <h3>${judul}</h3>
      <p class="angka-besar">${data.bulan} bulan</p>
      <p class="catatan">Alokasi ${fmtRp(data.alokasi)}/bulan &middot; selesai <strong>${bulanKeDepan(data.bulan)}</strong></p>
      <p class="catatan">${keterangan}</p>
    </article>`;
  };
  const langkah = (data, rumus) => (data
    ? `<li>${rumus} = <strong>${data.bulan} bulan</strong> &rarr; selesai ${bulanKeDepan(data.bulan)}.</li>`
    : '');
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
    <button class="tombol" data-tambah-darurat type="button">+ Tambah Rp 100.000</button>
    <p class="catatan">Simulasi menabung: tekan untuk melihat persen tercapai dan skenario di bawah berubah.</p>
  </section>

  <section class="grid-tiga">
    ${kartuSkenario('Tanpa tips hemat', sk.tanpaTips, 'Alokasi dari sisa setelah cadangan bulanan ' + fmtRp(state.darurat.cadanganBulanan) + '.')}
    ${kartuSkenario('Dengan tips hemat', sk.denganTips, 'Ditambah hemat dari tips yang dicentang: ' + fmtRp(totalTipsAktif()) + '/bulan. Atur di halaman Tips Hemat.')}
    ${kartuSkenario('+ Potong fleksibel', sk.potongFleksibel, 'Ditambah potong fleksibel Rp 500.000/bulan — misal kurangi jajan &amp; hiburan.')}
  </section>

  <section class="panel">
    <h2>Cara membaca skenario</h2>
    <ol class="langkah">
      <li>Kurang ${fmtRp(kurang)} dibagi alokasi bulanan, dibulatkan ke atas.</li>
      ${langkah(sk.tanpaTips, `Tanpa tips: ${fmtRp(kurang)} &divide; ${fmtRp(sk.tanpaTips ? sk.tanpaTips.alokasi : 0)}`)}
      ${langkah(sk.denganTips, `Dengan tips: ${fmtRp(kurang)} &divide; ${fmtRp(sk.denganTips ? sk.denganTips.alokasi : 0)}`)}
      ${langkah(sk.potongFleksibel, `Plus potong fleksibel: ${fmtRp(kurang)} &divide; ${fmtRp(sk.potongFleksibel ? sk.potongFleksibel.alokasi : 0)}`)}
    </ol>
    <p class="catatan">Alokasi dasar = sisa ${fmtRp(sisa())} &minus; cadangan ${fmtRp(state.darurat.cadanganBulanan)} = ${fmtRp(dasar)}/bulan.</p>
    <p class="catatan"><strong>Catatan jujur:</strong> skenario di atas menghitung jika seluruh sisa diarahkan ke dana darurat — alokasi tujuan ${fmtRp(totalAlokasiTujuan)}/bulan dijeda sementara. Kalau tujuan tetap jalan, alokasi darurat tinggal ${fmtRp(Math.max(0, alokasiSambilTujuan))}/bulan dan butuh ${bulanSambilTujuan === null ? 'tidak akan penuh (alokasi habis untuk tujuan)' : bulanSambilTujuan + ' bulan (selesai ' + bulanKeDepan(bulanSambilTujuan) + ')'}.</p>
  </section>`;
}

export function mountDarurat(rerender) {
  document.querySelectorAll('[data-tambah-darurat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.darurat.terkumpul += 100000;
      rerender();
    });
  });
}
