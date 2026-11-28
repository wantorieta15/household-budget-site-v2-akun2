# Screenshots — RencanaKeluarga 2

4 tangkapan layar dari situs yang sedang berjalan (Chromium headless,
serve lokal `node serve.ts`), JPEG kualitas 82, sisi panjang ≤ 1280 px,
masing-masing ≤ 256 KiB. File pertama menurut nama adalah cover.

| File | Halaman | Viewport | Yang terlihat |
| --- | --- | --- | --- |
| `1-dashboard.jpg` | `#/` Beranda | 1280 × 1000 | Panel "Untuk juri" (cara menilai dalam 1 menit), 4 kartu angka besar (pemasukan Rp 18.750.000, pos wajib Rp 13.285.000, fleksibel Rp 2.150.000, sisa Rp 3.315.000 / 17,7%), donat canvas alokasi, batang canvas sisa 6 bulan Jun–Nov dengan label 1 desimal (Rp 2,8 jt … Rp 3,3 jt) |
| `2-darurat.jpg` | `#/darurat` Dana Darurat | 1280 × 1000 | Target 6× pos wajib Rp 79.710.000, terkumpul Rp 31.500.000 (39,5%), tombol "+ Tambah Rp 100.000", 3 skenario: 15 bulan (selesai Feb 2028), 13 bulan (Des 2027), 12 bulan (Nov 2027), "Cara membaca skenario" sebagai daftar langkah berhitung |
| `3-tips.jpg` | `#/tips` Tips Hemat | 1280 × 1000 | Total hemat Rp 560.000/bulan dari 2 tips yang dicentang, potensi maksimal Rp 3.135.000/bulan, daftar 12 tips dengan estimasi per tips |
| `4-belanja-hp.jpg` | `#/belanja` Belanja | 390 × 844 | Tampilan HP: daftar belanja mingguan 10 barang, total Rp 796.000/minggu, 88,4% dari anggaran makan Rp 3.600.000/bulan, checkbox per barang, navigasi bawah — semua kolom tabel (barang, harga satuan, jumlah, subtotal) muat tanpa scroll horizontal (diperbaiki revisi 1) |

## Revisi 1 (reviser session)

- `app/js/views-a.js` ditulis ulang besar: panel "Untuk juri" di Beranda;
  "Cek sehat" + tombol reset angka contoh di Rencana; panel ringkasan +
  status "Tercapai" di Tujuan; tombol "+ Tambah Rp 100.000" + "Cara membaca
  skenario" sebagai daftar langkah + catatan jujur soal asumsi skenario di
  Dana Darurat.
- `app/css/site.css`: `--redup` digelapkan (#8A7A90 → #6B5A72, kontras 3,6:1
  → 5,7:1), tabel HP tidak lagi memaksa scroll horizontal, baris input
  ditumpuk di HP, spasi panel HP dirapikan.
- `app/js/charts.js`: warna label sumbu grafik digelapkan sama
  (#8A7A90 → #6B5A72).
