# 17 - Implementasi Wireframe Peran Pengirim & Responsivitas Mobile

Dokumentasi ini merangkum penyelarasan lengkap peran **Karyawan Lapangan (`pengirim`)** terhadap [`wireframe/index.html`](../wireframe/index.html) sekaligus memastikan tata letak antarmuka responsif untuk perangkat *mobile* / *handphone* (mulai 375px hingga layar desktop).

---

## 1. Label Peran & Navigasi Sidebar Pengirim

1. **[`components/layout/layanan-layout.ts`](../components/layout/layanan-layout.ts)**
   - Memperbarui `ROLE_LABEL.pengirim` menjadi `Karyawan Lapangan (Pengirim)`.
   - Memecah menu sidebar tunggal menjadi 4 sub-menu di bawah **Operasional Lapangan > Pengiriman Barang**:
     - `Daftar Penugasan Pengiriman` (`/pengiriman`)
     - `Proses Pengiriman Barang` (`/pengiriman?tab=proses`)
     - `Laporan Kendala Pengiriman` (`/pengiriman?tab=kendala`)
     - `Riwayat Pengiriman` (`/pengiriman?tab=riwayat`)
2. **[`components/layout/SidebarUtama.tsx`](../components/layout/SidebarUtama.tsx)** & **[`ProtectedLayoutView.tsx`](../components/layout/ProtectedLayoutView.tsx)**
   - Memperbarui deteksi `isRouteActive` untuk rute `/pengiriman` agar tab `daftar`, `proses`, `kendala`, dan `riwayat` disorot secara akurat.
   - Menambahkan `grup-pengirim-tugas` pada `openSubMenus` bawaan.

---

## 2. Dashboard Pengirim

- **[`components/dashboard/DashboardPage.tsx`](../components/dashboard/DashboardPage.tsx)** & **[`layanan-dashboard.ts`](../components/dashboard/layanan-dashboard.ts)**:
  - Menambahkan query `detail_transaksi` pada data pengiriman agar kolom `Daftar Barang` tampil lengkap di ringkasan dashboard.
  - Menyelaraskan 4 kartu KPI netral (`Penugasan Hari Ini`, `Menunggu Dikirim`, `Dalam Perjalanan`, `Terkirim`) dengan sub-teks deskriptif (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`).
  - Menyediakan tampilan kartu tumpuk (*stacked cards*) pada layar handphone (`md:hidden`) dengan tombol `Detail` dan `Proses` minimal tinggi `40px-44px` serta tabel 6 kolom pada tablet/desktop (`hidden md:block`).

---

## 3. Modul Operasional Pengirim (4 Sub-Menu & 3 Sub-Halaman)

1. **Layanan Data & Hook Lapangan ([`layanan-pengiriman.ts`](../components/pengiriman/layanan-pengiriman.ts), [`use-pengiriman.ts`](../components/pengiriman/use-pengiriman.ts))**
   - Memperluas query `pengiriman` dengan `kontak` pelanggan dan rincian `detail_transaksi`.
   - Menambahkan `laporBarangTidakLengkapDB` (mencatat laporan ke `laporan_kendala`, mengirim notifikasi ke kasir, serta mencatat log aktivitas).
   - Menambahkan `handleSubmitFieldUpdate` dan memperbarui penyimpanan `foto_barang_url` ketika pengirim mencatat pengajuan penukaran di lokasi.
2. **Daftar Penugasan, Detail Penugasan, & Proses Pengiriman ([`PengirimDaftarDanProses.tsx`](../components/pengiriman/komponen/PengirimDaftarDanProses.tsx))**
   - **`PengirimDaftarCard`**: menyelaraskan judul `Saring Penugasan Berdasarkan Tanggal & Status` di sisi kiri `CardHeader` bersama `CustomDatePicker` (`Semua Tanggal`, `sm:w-52`, tombol `Reset`) dan `CustomSelect` status pengiriman di sisi kanan, kartu mobile (`md:hidden`) dengan tombol sentuh `min-h-11`, serta tabel 6 kolom desktop (`No. Nota & Waktu`, `Pemesan`, `Alamat Tujuan`, `Daftar Barang`, `Status`, `Detail Penugasan` / `Proses`), paginasi `5 / hal`.
   - **`PengirimDetailPenugasanCard`**: rincian nota, pemesan, kontak, alamat tujuan, petugas pengirim, dan daftar barang yang harus diantar.
   - **`PengirimProsesCard`**: pemilih tugas aktif dan alur 2 tahap (`1. Pemeriksaan Kelengkapan & Muat Kendaraan` dan `2. Serah Terima & Pemeriksaan Pelanggan di Lokasi`) dengan grid `items-stretch` serta `h-full flex flex-col` agar panjang kedua kartu selalu seimbang.
3. **Laporan Kendala & Riwayat Pengiriman ([`PengirimKendalaDanRiwayat.tsx`](../components/pengiriman/komponen/PengirimKendalaDanRiwayat.tsx), [`PengirimanPage.tsx`](../components/pengiriman/PengirimanPage.tsx))**
   - **`PengirimKendalaCard`** & **`PengirimFormKendalaCard`**: daftar laporan kendala (kartu mobile + tabel 5 kolom, paginasi `5 / hal`) dan form pelaporan kendala lapangan lengkap dengan pilihan jenis kendala, deskripsi, dan foto situasi.
   - **`PengirimRiwayatCard`** & **`PengirimDetailBuktiCard`**: riwayat pengiriman dengan filter periode & status, paginasi `5 / hal`, serta halaman 2 kartu `Detail & Bukti Penerimaan` (`items-stretch` + `h-full flex flex-col`) yang menjaga tinggi kartu informasi pengiriman dan kartu pratinjau bukti serah terima tetap seimbang.
