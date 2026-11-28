// RencanaKeluarga 2 — data & state.
// Satu sumber kebenaran: semua halaman membaca state ini, jadi angka di
// Beranda, Rencana, Tujuan, Dana Darurat, Belanja, Visualisasi, Tips dan
// Banding Bulan selalu cocok satu sama lain.

export const BULAN_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

// Bulan berjalan situs ini: November 2026. Skenario dana darurat dihitung
// dari bulan ini (12 bulan lagi = Nov 2027, 13 = Des 2027, 15 = Feb 2028).
export const BULAN_BERJALAN = { tahun: 2026, bulan: 10 }; // bulan 0-based: 10 = Nov

export function bulanKeDepan(n) {
  const total = BULAN_BERJALAN.tahun * 12 + BULAN_BERJALAN.bulan + n;
  const tahun = Math.floor(total / 12);
  const bulan = total % 12;
  return `${BULAN_ID[bulan]} ${tahun}`;
}

export const state = {
  // Keluarga: 2 dewasa + 2 anak.
  keluarga: { dewasa: 2, anak: 2 },
  pemasukan: { ayah: 11500000, ibu: 7250000 },

  // Pos wajib — total Rp 13.285.000.
  wajib: [
    { nama: 'Sewa / cicilan rumah', nilai: 4500000 },
    { nama: 'Makan & dapur', nilai: 3600000 },
    { nama: 'Sekolah anak', nilai: 2000000 },
    { nama: 'Transport', nilai: 1200000 },
    { nama: 'Listrik & air', nilai: 650000 },
    { nama: 'Asuransi', nilai: 750000 },
    { nama: 'Pulsa & internet', nilai: 585000 },
  ],

  // Pos fleksibel — total Rp 2.150.000.
  fleksibel: [
    { nama: 'Hiburan & rekreasi', nilai: 600000 },
    { nama: 'Jajan & nongkrong', nilai: 500000 },
    { nama: 'Pakaian', nilai: 350000 },
    { nama: 'Langganan streaming', nilai: 250000 },
    { nama: 'Hadiah & sosial', nilai: 450000 },
  ],

  // Tujuan tabungan: alokasi/bulan dijumlahkan Rp 3.000.000,
  // masih di bawah sisa Rp 3.315.000 (cadangan Rp 315.000).
  tujuan: [
    { nama: 'DP Rumah', target: 50000000, terkumpul: 18400000, perBulan: 1000000 },
    { nama: 'Dana Pendidikan Anak', target: 30000000, terkumpul: 9600000, perBulan: 700000 },
    { nama: 'Umrah Keluarga', target: 60000000, terkumpul: 12000000, perBulan: 900000 },
    { nama: 'Laptop Anak', target: 8500000, terkumpul: 5200000, perBulan: 400000 },
  ],

  // Dana darurat: target 6x pos wajib, terkumpul Rp 31.500.000.
  darurat: { terkumpul: 31500000, cadanganBulanan: 101000 },

  // Belanja mingguan — total Rp 796.000/minggu.
  belanja: [
    { nama: 'Beras 10 kg', harga: 145000, qty: 1, dibeli: false },
    { nama: 'Ayam potong 2 kg', harga: 38000, qty: 2, dibeli: false },
    { nama: 'Telur 1 kg', harga: 28000, qty: 2, dibeli: false },
    { nama: 'Minyak goreng 2 L', harga: 42000, qty: 2, dibeli: false },
    { nama: 'Sayur & buah', harga: 65000, qty: 1, dibeli: false },
    { nama: 'Tahu & tempe', harga: 15000, qty: 4, dibeli: false },
    { nama: 'Ikan 1 kg', harga: 55000, qty: 1, dibeli: false },
    { nama: 'Susu anak 800 g', harga: 95000, qty: 1, dibeli: false },
    { nama: 'Bumbu & kecap', harga: 40000, qty: 1, dibeli: false },
    { nama: 'Sabun & deterjen', harga: 60000, qty: 2, dibeli: false },
  ],

  // 12 tips hemat — potensi maksimal Rp 3.135.000/bulan.
  // Dua tips bawaan yang dicentang: bekal (320rb) + daftar belanja (240rb)
  // = Rp 560.000/bulan.
  tips: [
    { teks: 'Masak di rumah 5x seminggu', hemat: 450000, aktif: false },
    { teks: 'Bawa bekal kerja', hemat: 320000, aktif: true },
    { teks: 'Belanja mingguan pakai daftar', hemat: 240000, aktif: true },
    { teks: 'Matikan AC 2 jam lebih awal', hemat: 180000, aktif: false },
    { teks: 'Naik transportasi umum 2x seminggu', hemat: 260000, aktif: false },
    { teks: 'Berhenti langganan streaming tak terpakai', hemat: 150000, aktif: false },
    { teks: 'Beli baju saat diskon saja', hemat: 200000, aktif: false },
    { teks: 'Kurangi jajan kopi', hemat: 280000, aktif: false },
    { teks: 'Gunakan air hemat & lampu LED', hemat: 120000, aktif: false },
    { teks: 'Meal-prep di akhir pekan', hemat: 310000, aktif: false },
    { teks: 'Jual barang tak terpakai', hemat: 175000, aktif: false },
    { teks: 'Bandingkan harga sebelum beli', hemat: 450000, aktif: false },
  ],

  // Riwayat 6 bulan (Jun–Nov 2026). Setiap baris konsisten:
  // sisa = pemasukan - wajib - fleksibel.
  riwayat: [
    { bulan: 'Jun', pemasukan: 18050000, wajib: 12800000, fleksibel: 2500000 },
    { bulan: 'Jul', pemasukan: 18250000, wajib: 12950000, fleksibel: 2400000 },
    { bulan: 'Agu', pemasukan: 18500000, wajib: 13050000, fleksibel: 2350000 },
    { bulan: 'Sep', pemasukan: 18250000, wajib: 12950000, fleksibel: 2400000 },
    { bulan: 'Okt', pemasukan: 18500000, wajib: 13100000, fleksibel: 2300000 },
    { bulan: 'Nov', pemasukan: 18750000, wajib: 13285000, fleksibel: 2150000 },
  ],
};

// ---- turunan: semua dihitung dari state, bukan angka mati ----

export function totalPemasukan() {
  return state.pemasukan.ayah + state.pemasukan.ibu;
}

export function totalWajib() {
  return state.wajib.reduce((n, p) => n + p.nilai, 0);
}

export function totalFleksibel() {
  return state.fleksibel.reduce((n, p) => n + p.nilai, 0);
}

export function sisa() {
  return totalPemasukan() - totalWajib() - totalFleksibel();
}

export function sisaPersen() {
  const total = totalPemasukan();
  return total === 0 ? 0 : (sisa() / total) * 100;
}

export function sum(arr, key) {
  return arr.reduce((n, item) => n + item[key], 0);
}

// Dana darurat: target = 6x pos wajib.
export function targetDarurat() {
  return 6 * totalWajib();
}

export function kurangDarurat() {
  return Math.max(0, targetDarurat() - state.darurat.terkumpul);
}

export function persenDarurat() {
  const target = targetDarurat();
  return target === 0 ? 0 : (state.darurat.terkumpul / target) * 100;
}

// Alokasi dasar dana darurat per bulan = sisa dikurangi cadangan bulanan.
export function alokasiDaruratDasar() {
  return Math.max(0, sisa() - state.darurat.cadanganBulanan);
}

export function totalTipsAktif() {
  return state.tips.filter((t) => t.aktif).reduce((n, t) => n + t.hemat, 0);
}

export function totalTipsMaksimal() {
  return state.tips.reduce((n, t) => n + t.hemat, 0);
}

// Skenario dana darurat: bulan = ceil(kurang / alokasi per bulan).
export function skenarioDarurat() {
  const kurang = kurangDarurat();
  const dasar = alokasiDaruratDasar();
  const denganTips = dasar + totalTipsAktif();
  const denganPotong = denganTips + 500000;
  const hitung = (alokasi) =>
    alokasi <= 0 ? null : { alokasi, bulan: Math.ceil(kurang / alokasi) };
  return {
    tanpaTips: hitung(dasar),
    denganTips: hitung(denganTips),
    potongFleksibel: hitung(denganPotong),
  };
}

// Belanja mingguan.
export function totalBelanjaMingguan() {
  return state.belanja.reduce((n, b) => n + b.harga * b.qty, 0);
}

export function anggaranMakan() {
  const pos = state.wajib.find((p) => p.nama === 'Makan & dapur');
  return pos ? pos.nilai : 0;
}

// ETA tujuan (bulan) dari alokasi per bulan.
export function etaTujuan(tujuan) {
  const kurang = tujuan.target - tujuan.terkumpul;
  if (kurang <= 0) return 0;
  if (tujuan.perBulan <= 0) return null;
  return Math.ceil(kurang / tujuan.perBulan);
}

// Baris banding bulan: Sep & Okt dari riwayat, Nov = rencana berjalan.
export function barisBanding() {
  const dariRiwayat = (r) => ({
    bulan: r.bulan,
    pemasukan: r.pemasukan,
    wajib: r.wajib,
    fleksibel: r.fleksibel,
    sisa: r.pemasukan - r.wajib - r.fleksibel,
  });
  const sep = dariRiwayat(state.riwayat[3]);
  const okt = dariRiwayat(state.riwayat[4]);
  const nov = {
    bulan: 'Nov',
    pemasukan: totalPemasukan(),
    wajib: totalWajib(),
    fleksibel: totalFleksibel(),
    sisa: sisa(),
  };
  return [sep, okt, nov];
}
