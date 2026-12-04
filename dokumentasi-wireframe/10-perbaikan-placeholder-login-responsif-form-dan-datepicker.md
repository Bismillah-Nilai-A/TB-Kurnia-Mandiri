# 10 - Perbaikan Placeholder Login, Kesejajaran Responsif Form & Dropdown Tabel, serta Komponen `CustomDatePicker`

Dokumen ini mencatat perbaikan antarmuka pada **Low-Fidelity Grayscale Wireframe & Interactive Prototype** di folder [`../wireframe/`](../wireframe/README.md) berdasarkan temuan pengujian langsung di peramban serta penyelarasan terhadap [`../components/ui/custom-date-picker.tsx`](../components/ui/custom-date-picker.tsx), [`../dokumentasi-sistem/05-pembaruan-responsif-datepicker-dan-paginasi.md`](../dokumentasi-sistem/05-pembaruan-responsif-datepicker-dan-paginasi.md), dan [`../wireframe/panduan-gaya.html`](../wireframe/panduan-gaya.html).

## 1. Rincian Perbaikan

### A. Penyederhanaan Placeholder & Responsivitas Halaman Login
- **Placeholder Input Nama Pengguna**: Sebelumnya kolom `#wf-login-username` memakai placeholder panjang `Ketik nama pengguna (misal: admin, kasir, pengirim)` sehingga terpotong pada lebar kolom form maupun layar seluler. Placeholder dipersingkat menjadi **`Masukkan nama pengguna`** selaras dengan `Masukkan kata sandi` di bawahnya dan pola pada `LoginPage.tsx`.
- **Target Sentuh & Skala Layar Kecil (`320px-640px`)**:
  - Tinggi tombol tab peran (`.wf-role-tab`) dinaikkan menjadi `44px` (`min-height: 44px`), dan ikon pada tab peran disembunyikan otomatis di bawah lebar `380px` agar teks `Pemilik`, `Kasir`, dan `Pengirim` tampil utuh satu baris tanpa terpotong.
  - Kontainer `.wf-login-stage` menggunakan `min-height: 100dvh` dan bingkai `.wf-login-image-wireframe` menyesuaikan tinggi minimum `180px` pada layar seluler agar rasio `16:9` terjaga proporsional.

### B. Perbaikan Kesejajaran Vertikal Baris Input Form 2 & 3 Kolom
- **Penyebab ketimpangan sebelumnya**: Aturan `.wf-field { justify-content: flex-end; }` dan `.wf-label { margin-bottom: auto; }` menyebabkan kolom kanan yang tidak memiliki teks bantu (`.wf-hint`) terdorong turun mengikuti batas bawah teks bantu di kolom kiri, menyisakan ruang kosong lebar di bawah label pada halaman:
  - `Formulir Barang` & `Ubah Barang` (baris `Harga Beli per Satuan Pemasok` vs `Stok Awal/Terkini` & `Batas Stok Minimum`),
  - `Pembayaran Tagihan Pemasok` (baris `Nominal Pembayaran` vs `Keterangan / Referensi Pembayaran`),
  - `Piutang & Sisa Tagihan` (baris `Nominal Pembayaran Diterima` vs `Cetak Bukti Pembayaran`),
  - `Retur Barang` (baris `Jumlah Retur` vs `Alasan Retur & Komplain ke Sales`).
- **Perbaikan**:
  - Mengubah `.wf-field` menjadi `justify-content: flex-start;` dengan `.wf-label { margin-bottom: 0; }` serta `form .wf-grid-2, form .wf-grid-3 { align-items: start; }`, sehingga seluruh label dan kotak input setinggi `44px` pada baris yang sama sejajar lurus dari atas.
  - Mengganti grid bersarang pada baris harga beli dan stok di `Formulir Barang` / `Ubah Barang` menjadi kelas responsif `.wf-grid-form-3` (`1` kolom di ponsel, `2` kolom di tablet, dan `2fr 1fr 1fr` di desktop `>= 1024px`) agar label `Batas Stok Minimum` tidak terlipat pada layar menengah.
  - Menyamakan tinggi kotak centang `Cetak Struk Pembayaran Piutang` menjadi `min-height: 44px` agar sejajar rata dengan input `Nominal Pembayaran Diterima`.

### C. Perbaikan Dropdown `CustomSelect` Terpotong di Dalam Daftar Barang Dinamis
- **Penyebab terpotongnya menu**: Pada halaman **`Formulir Pesanan`** (`Daftar Barang Dipesan`) dan **`Barang Keluar`** (`Daftar Barang & Jumlah Keluar`), komponen `CustomSelect` sebelumnya diletakkan di dalam `.wf-table-wrap` yang memiliki `overflow-x: auto`. Aturan tersebut memaksa peramban memotong menu melayang `.wf-custom-select-menu` secara vertikal dan memunculkan bilah gulir sempit di sisi kanan tabel.
- **Perbaikan**: Mengganti pembungkus tabel pada kedua daftar input baris dinamis tersebut dengan tata letak grid responsif `.wf-line-list` (`.wf-po-line-row` dan `.wf-keluar-line-row`) yang memiliki `overflow: visible`. Pada desktop baris tetap tersusun rapi menyerupai tabel berkolom, pada ponsel setiap baris berubah menjadi kartu susun yang nyaman diisi tanpa geser samping, dan menu `CustomSelect` terbuka penuh di atas elemen bawahnya tanpa terpotong.

### D. Perbaikan Bar Filter Tabel & Label Dropdown Pelanggan POS
- Menambahkan `flex-wrap: wrap` pada `.wf-filter-bar` dan kelas `.wf-header-filters` agar deretan filter pencarian dan dropdown menyusun ulang secara proporsional pada layar tablet (`640px-1024px`) maupun ponsel (`100%` lebar penuh).
- Mempersingkat label opsi pelanggan pada keranjang `Transaksi Penjualan` menjadi format `Nama Pelanggan (Limit: Rp ...)` sesuai panduan gaya agar tidak terpotong di tengah kata, serta merapikan baris `Harga Penawaran / Nego` dengan `.wf-pos-nego-row`.

### E. Implementasi Komponen Kalender Kustom `CustomDatePicker` Wireframe
- Menggantikan `<input type="date">` bawaan peramban pada halaman **`Pembayaran Tagihan Pemasok`** (`Tanggal Pembayaran`) dan saringan tanggal pada **`Daftar Penugasan Pengiriman`** dengan komponen `window.WFUI.customDatePicker` di [`../wireframe/js/components.js`](../wireframe/js/components.js) yang meniru desain `CustomDatePicker` proyek utama dan `panduan-gaya.html`:
  - Tombol pemicu `44px` (atau `36px` untuk varian filter `sm`) berisi kotak ikon kalender, tanggal berformat Indonesia (`24 Jan 2026`), dan panah indikator yang berputar saat terbuka.
  - Panel kalender melayang (`.wf-datepicker-popover`) terpusat otomatis pada layar ponsel (`position: fixed` di bawah `640px`) dan rata kanan (`.wf-datepicker-right`) pada kolom kanan form desktop agar tidak melewati tepi kartu.
  - Navigasi bulan dan tahun (`Januari 2026` dengan tombol `<` dan `>`), deretan hari `Sen` sampai `Min`, penanda hari aktif gelap kontras, serta tombol pintasan bawah **`Awal Tahun`** (atau **`Semua`** pada mode saringan), **`Awal Bulan`**, dan **`Hari Ini`**, tanpa menghapus ketikan pengguna pada input form lain.
- Menambahkan pratinjau statis **`Pilih Tanggal (Wireframe)`** berdampingan dengan `Pilih Tanggal (Projek Real)` pada [`../wireframe/panduan-gaya.html`](../wireframe/panduan-gaya.html).

## 2. Daftar File yang Diperbarui

1. [`wireframe/css/wireframe.css`](../wireframe/css/wireframe.css)
2. [`wireframe/js/state.js`](../wireframe/js/state.js)
3. [`wireframe/js/components.js`](../wireframe/js/components.js)
4. [`wireframe/js/pages-auth-dashboard.js`](../wireframe/js/pages-auth-dashboard.js)
5. [`wireframe/js/pages-master.js`](../wireframe/js/pages-master.js)
6. [`wireframe/js/pages-transaksi-kasbon.js`](../wireframe/js/pages-transaksi-kasbon.js)
7. [`wireframe/js/pages-stok-pemasok.js`](../wireframe/js/pages-stok-pemasok.js)
8. [`wireframe/js/pages-pengiriman-sistem.js`](../wireframe/js/pages-pengiriman-sistem.js)
9. [`wireframe/js/app.js`](../wireframe/js/app.js)
10. [`wireframe/panduan-gaya.html`](../wireframe/panduan-gaya.html)
11. [`dokumentasi-wireframe/10-perbaikan-placeholder-login-responsif-form-dan-datepicker.md`](./10-perbaikan-placeholder-login-responsif-form-dan-datepicker.md)
12. [`dokumentasi-wireframe/README.md`](./README.md)
