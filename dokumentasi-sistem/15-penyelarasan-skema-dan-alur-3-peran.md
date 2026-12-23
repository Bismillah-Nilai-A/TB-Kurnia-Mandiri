# 15 - Penyelarasan Skema Database, Diagram & Alur 3 Peran Terbaru

Dokumentasi ini mencatat perubahan menyeluruh pada commit `ca2590a` untuk menyelaraskan skema database PostgreSQL (Supabase), model Prisma (`prisma/schema.prisma`), tipe TypeScript (`lib/types.ts`), file diagram (`wireframe/diagram/Diagram CV Kurnia Mandiri.drawio`), serta alur kerja dan hak akses 3 peran (`admin`, `kasir`, `pengirim`) pada aplikasi Next.js.

---

## 1. Penyelarasan Skema Database (20 Entitas Class Diagram)

Seluruh definisi tabel pada [`prisma/schema.prisma`](../prisma/schema.prisma), [`supabase_schema.sql`](../supabase_schema.sql), dan [`lib/types.ts`](../lib/types.ts) diperbarui mengikuti **Class Diagram** terbaru pada [`Diagram CV Kurnia Mandiri.drawio`](../wireframe/diagram/Diagram%20CV%20Kurnia%20Mandiri.drawio) dan telah diterapkan ke database Supabase online melalui `npx prisma db execute --file supabase_schema.sql --schema prisma/schema.prisma`.

### Perubahan Tabel
- **Dihapus**: `rencana_restok` dan `tagihan_pemasok`.
- **Ditambahkan**:
  - `pesanan_pembelian` (`id_pesanan`, `pemasok_id`, `pengguna_id`, `no_pesanan`, `nama_sales`, `tanggal_pesan`, `jenis_bayar`, `total`, `sisa_tagihan`, `status_barang`, `status_bayar`).
  - `detail_pesanan` (`id_detail_pesanan`, `pesanan_id`, `satuan_barang_id`, `jumlah_pesan`, `harga_beli`, `jumlah_diterima`, `subtotal`, `jumlah_retur`, `alasan_retur`, `foto_retur`, `status_retur`).

### Penyesuaian Kolom & Relasi
- **`pembayaran_pemasok`**: Menggunakan `pesanan_id` (menggantikan `tagihan_id`), serta menambahkan `termin_ke`, `tanggal_jatuh_tempo`, dan `status`.
- **`mutasi_barang`**: Menggunakan `pesanan_id` (menggantikan `pemasok_id` dan `jenis_bayar`), serta menambahkan `foto_surat_jalan` dan `nama_pengantar`.
- **`detail_mutasi_barang`**: Menggunakan `satuan`, `jumlah`, dan `jumlah_rusak` (menggantikan `satuan_pembelian`, `harga_beli`, dan `subtotal`).
- **`pengiriman`**: Menggunakan `pengguna_id` (menggantikan `pengirim_id`), `alamat_tujuan` (`varchar(255)`), dan `foto_barang_url`.
- **`kasbon`**: Menghapus kolom `tanggal_pengajuan` dan `tanggal_keputusan`.
- **`notifikasi`**: Menambahkan relasi `pengguna_id` (FK) beserta covering index `idx_notifikasi_pengguna_id`.
- **Presisi tipe data**: Menyesuaikan `varchar` dan `numeric(10,2)` / `numeric(12,2)` (misalnya `pengguna.password` menjadi `varchar(100)`, `log_aktivitas.aktivitas` menjadi `varchar(100)`, `barang.nama` dan `pemasok.nama` menjadi `varchar(100)`), lengkap dengan covering index foreign key, kebijakan RLS, dan data seed awal.

---

## 2. Penyelarasan Hak Akses & Alur 3 Peran pada Aplikasi Next.js

### Hak Akses & Navigasi
- **[`lib/db.ts`](../lib/db.ts)**: Menghapus akses `/transaksi` dari peran `pengirim` sehingga `pengirim` hanya dapat membuka `/dashboard` dan `/pengiriman`.
- **[`lib/use-session-user.ts`](../lib/use-session-user.ts)** & **[`lib/supabase.ts`](../lib/supabase.ts)**: Menambahkan event `cvkm-session-change` dan hook `useSessionUser` agar perpindahan peran di sidebar langsung memperbarui tampilan halaman secara reaktif.
- **[`components/layout/layanan-layout.ts`](../components/layout/layanan-layout.ts)** & **[`components/layout/SidebarUtama.tsx`](../components/layout/SidebarUtama.tsx)**: Menambahkan `labelByRole` agar label menu sidebar menyesuaikan tugas tiap peran.

### Perubahan per Modul
1. **Dashboard ([`DashboardPage.tsx`](../components/dashboard/DashboardPage.tsx), [`layanan-dashboard.ts`](../components/dashboard/layanan-dashboard.ts))**:
   - Menghapus angka fallback statis dan mengambil seluruh metrik langsung dari Supabase.
   - `Pemilik`: Ringkasan penjualan, hutang pemasok aktif, stok hampir habis, pengajuan kasbon menunggu, dan tombol `Buka Laporan & Rekap`.
   - `Kasir`: Ringkasan penjualan, stok hampir habis, jumlah pelanggan, dan tombol `Mulai Transaksi Baru`.
   - `Pengirim`: Ringkasan tugas pengiriman (`Menunggu Dikirim`, `Dalam Perjalanan`, `Selesai`, `Kendala / Penukaran`) dan tabel penugasan terbaru.
2. **Barang, PO & Hutang Pemasok ([`BarangPage.tsx`](../components/barang/BarangPage.tsx), [`TabelHutangPemasok.tsx`](../components/barang/komponen/TabelHutangPemasok.tsx))**:
   - `Pemilik`: Akses baca pada katalog stok (`Ekspor Stok ke CSV`), laporan pesanan PO, riwayat keluar masuk, serta tab `Hutang Pemasok` untuk membayar tagihan per termin.
   - `Kasir`: Mengelola katalog barang, cetak barcode, mutasi masuk/keluar, dan pembuatan/pembaruan status pesanan pembelian (`PO`).
   - Query dan mutasi pada [`layanan-barang.ts`](../components/barang/layanan-barang.ts) dialihkan sepenuhnya ke `pesanan_pembelian`, `detail_pesanan`, `pembayaran_pemasok`, `mutasi_barang`, dan `detail_mutasi_barang`.
3. **Transaksi POS & Penukaran Barang ([`TransaksiPage.tsx`](../components/transaksi/TransaksiPage.tsx), [`KatalogPos.tsx`](../components/transaksi/komponen/KatalogPos.tsx), [`TabelPenukaranBarang.tsx`](../components/transaksi/komponen/TabelPenukaranBarang.tsx))**:
   - `Pemilik`: Terkunci pada mode `Riwayat Transaksi & Rekap` dengan tombol `Ekspor Rekap ke CSV`.
   - `Kasir`: Mendapat tombol `Cari Alternatif` pada barang stok habis untuk menyaring kategori sejenis, serta tab `Penukaran Barang` untuk memproses atau menolak pengajuan penukaran (menghitung selisih harga dan menyesuaikan stok `layak_jual` / `rusak`).
4. **Piutang & Kasbon ([`PiutangPage.tsx`](../components/piutang/PiutangPage.tsx), [`TabelTagihanPiutang.tsx`](../components/piutang/komponen/TabelTagihanPiutang.tsx), [`TabelDataPelanggan.tsx`](../components/piutang/komponen/TabelDataPelanggan.tsx))**:
   - `Pemilik`: Memantau tagihan piutang, mengirim pengingat tagihan (`WhatsApp`/`Email`), serta menyetujui atau menolak pengajuan kasbon.
   - `Kasir`: Mengelola data pelanggan dan menerima pembayaran cicilan/pelunasan piutang tanpa tombol persetujuan kasbon.
   - Query `kasbon` pada modul piutang dan laporan tidak lagi memakai `tanggal_pengajuan` / `tanggal_keputusan`.
5. **Pengiriman ([`PengirimanPage.tsx`](../components/pengiriman/PengirimanPage.tsx), [`TabelPengiriman.tsx`](../components/pengiriman/komponen/TabelPengiriman.tsx), [`layanan-pengiriman.ts`](../components/pengiriman/layanan-pengiriman.ts))**:
   - `Kasir`: Membuat penugasan pengiriman baru.
   - `Pengirim`: Menjalankan aksi lapangan (`Berangkat`, `Terima`, `Kendala`, `Ajukan Tukar`) pada tugas miliknya.
   - `Pemilik`: Memantau status, bukti foto, dan laporan kendala secara *read-only*.
6. **Pengaturan ([`PengaturanPage.tsx`](../components/pengaturan/PengaturanPage.tsx), [`TabelPenggunaLogNotif.tsx`](../components/pengaturan/komponen/TabelPenggunaLogNotif.tsx))**:
   - Menghapus komponen usang `components/pengaturan/komponen/FormSistemGateway.tsx`.
   - Menyisakan tab `Pengguna & Hak Akses`, `Log Aktivitas` (dengan dialog `Lihat Sebelum & Sesudah`), dan `Riwayat Notifikasi`.

---

## 3. Diagram, Ikon Tab & Stabilitas Hidrasi

- **[`wireframe/diagram/Diagram CV Kurnia Mandiri.drawio`](../wireframe/diagram/Diagram%20CV%20Kurnia%20Mandiri.drawio)**: Diperbarui dari file diagram terbaru (14 halaman termasuk `Class Diagram` terbaru).
- **Pembersihan file diagram lama**: Menghapus 3 file `.png` struktur navigasi lama di `wireframe/diagram/struktur-navigasi/` yang sudah digantikan oleh file `.jpg`.
- **Ikon tab default**: Menambahkan [`app/icon.svg`](../app/icon.svg) (dan `<link rel="icon">` pada `wireframe/index.html` serta `wireframe/panduan-gaya.html`) sekaligus membersihkan folder sisa `public/icon/`.
- **Hidrasi HTML**: Menambahkan `suppressHydrationWarning` pada `<html>` dan `<body>` di [`app/layout.tsx`](../app/layout.tsx) untuk mencegah *hydration mismatch* dari atribut tema (`data-skin`, `data-size`) maupun ekstensi browser.

---

## 4. Verifikasi

- `npx prisma validate`: Valid.
- `npx prisma db execute --file supabase_schema.sql --schema prisma/schema.prisma`: Berhasil dijalankan ke Supabase.
- `npx tsc --noEmit`: Lulus tanpa galat.
- `npm run build`: Lulus tanpa galat (16 rute termasuk `/icon.svg`).
- Verifikasi REST API Supabase: `pesanan_pembelian` dan `pengiriman` (dengan kolom `pengguna_id`) sama-sama merespons HTTP `200`.
