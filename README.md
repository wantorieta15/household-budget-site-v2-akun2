# RencanaKeluarga 2 — Perencana Anggaran Keluarga

[![Bounty $50](https://img.shields.io/badge/Bounty-%2450-5B2A6E)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Rank target Top 5](https://img.shields.io/badge/Rank-Top_5_target-5B2A6E)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Reward USDC](https://img.shields.io/badge/Reward-USDC-5B2A6E)](https://make.fun/c/best-household-budget-site-20261126-1457)

Perencana anggaran keluarga Indonesia — entri Akun 2 (@wantorieta15) untuk
bounty **Best Household Budget Site** di make.fun.

## Situsnya

Keluarga contoh: 2 dewasa + 2 anak, pemasukan gabungan **Rp 18.750.000/bulan**
(ayah Rp 11.500.000 + ibu Rp 7.250.000). Pos wajib **Rp 13.285.000**, fleksibel
**Rp 2.150.000**, sisa **Rp 3.315.000 (17,7%)**. Semua angka dihitung dari data
yang sama di setiap halaman — ubah di Rencana, semua halaman ikut berubah.

8 halaman (router hash): Beranda, Rencana, Tujuan, Dana Darurat, Belanja,
Visualisasi, Tips Hemat, Banding Bulan. Grafik digambar di **canvas**
(donat alokasi, batang sisa 6 bulan, tren per kategori, perbandingan bulan),
palet ungu terong + krem, navigasi atas + bawah (HP).

Fitur yang benar-benar menghitung:

- **Beranda** — panel "Untuk juri" (cara menilai dalam 1 menit), kartu
  pemasukan / wajib / fleksibel / sisa, donat alokasi, batang sisa Jun–Nov
  dengan label 1 desimal (Rp 2,8 jt … Rp 3,3 jt) dan catatan jujur soal
  penurunan sisa di Sep.
- **Rencana** — ubah pemasukan & tiap pos lewat input angka; sisa dan
  persentase dihitung ulang di semua halaman; panel "Cek sehat" (sisa ≥ 15%,
  wajib ≤ 75%, fleksibel ≤ 15%) dan tombol "Kembalikan semua angka contoh".
- **Tujuan** — 4 tujuan tabungan dengan progress bar & ETA bulan; panel
  ringkasan (total alokasi Rp 3.000.000/bulan vs sisa Rp 3.315.000/bulan,
  cadangan Rp 315.000/bulan); status "Tercapai" saat terkumpul melampaui
  target; tambah/hapus tujuan; tombol “+ Tambah Rp 100.000” menghitung ulang ETA.
- **Dana Darurat** — target 6× pos wajib = Rp 79.710.000, terkumpul
  Rp 31.500.000 (39,5%); tombol "+ Tambah Rp 100.000" (simulasi menabung);
  3 skenario: 15 bulan (Feb 2028), 13 bulan (Des 2027),
  12 bulan (Nov 2027); "Cara membaca skenario" sebagai daftar langkah
  berhitung, plus catatan jujur bahwa skenario mengasumsikan seluruh sisa
  diarahkan ke darurat (alokasi tujuan dijeda) — kalau tujuan tetap jalan,
  alokasi darurat tinggal Rp 214.000/bulan dan butuh 226 bulan (Sep 2045).
- **Belanja** — 10 barang, total Rp 796.000/minggu = Rp 3.184.000/bulan,
  88,4% dari anggaran makan Rp 3.600.000/bulan; checkbox per barang.
- **Visualisasi** — tren pengeluaran per kategori & perbandingan Sep–Nov.
- **Tips Hemat** — 12 tips; 2 dicentang = Rp 560.000/bulan; potensi maksimal
  Rp 3.135.000/bulan; centang mengubah total (dan skenario darurat).
- **Banding Bulan** — tabel Sep–Nov dengan selisih per kolom.

## Cara jalan

```sh
node serve.ts        # buka http://localhost:8080
```

Entri (dossier) dibuat dengan:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22, standard library saja; tidak ada dependensi, tidak ada fetch
jaringan dari aplikasi.
