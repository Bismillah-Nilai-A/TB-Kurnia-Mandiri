# 16 - Implementasi Wireframe Bagian Admin (Pemilik) & Kasir

Dokumentasi ini merangkum penyelarasan antarmuka aplikasi Next.js untuk peran **Pemilik (`admin`)** dan **Kasir (`kasir`)** agar mengikuti struktur, ukuran tipografi, kepadatan komponen, dan alur kerja pada [`wireframe/index.html`](../wireframe/index.html), sembari mempertahankan palet warna utama [`DESIGN.md`](../DESIGN.md) (`#2563EB`, `#1D4ED8`, `#EFF6FF`, `#1E293B`, `#64748B`, dan `#F8FAFC`).

---

## 1. Penyelarasan Global: Tipografi, Ukuran Kontrol, & Komponen UI

1. **Skala Tipografi & Judul Halaman ([`app/globals.css`](../app/globals.css))**
   - Menyesuaikan variabel tema `@theme` (`--text-xs` hingga `--text-3xl`) agar sejajar dengan skala proporsional `wireframe.css` (`12px` hingga `28px`) dan mengatur `.page-title` ke `clamp(1.375rem, 2.2vw, 1.75rem)`.
2. **Tinggi Tombol, Input, Select, & Kartu ([`components/ui/button.tsx`](../components/ui/button.tsx), [`input.tsx`](../components/ui/input.tsx), [`custom-select.tsx`](../components/ui/custom-select.tsx), [`card.tsx`](../components/ui/card.tsx), [`page-header.tsx`](../components/ui/page-header.tsx))**
   - Menyeragamkan tinggi kontrol formulir ke `h-10` / `h-9` (menghapus `min-h-11` yang terlalu tinggi) dan menyelaraskan `PageHeader` serta `Card` dengan ritme spasi wireframe.
3. **Badge Status & Paginasi Tabel ([`components/ui/status-badge.tsx`](../components/ui/status-badge.tsx), [`table-pagination.tsx`](../components/ui/table-pagination.tsx), [`tab-param-sync.tsx`](../components/ui/tab-param-sync.tsx))**
   - Mengubah `StatusBadge` menjadi pill kompak (`rounded-full`, tanpa lebar tetap `min-w-[9.25rem]`).
   - Menjadikan `showPageJump = false` sebagai bawaan pada `TablePagination` serta mengatur batas awal tabel ke **5 data per halaman (`5 / hal`)** dengan pilihan `[5, 10, 25]`.
   - Menambahkan dukungan `paramName` dan `defaultTab` pada `TabParamSync` agar sinkronisasi parameter URL (`?tab=` maupun `?mode=`) akurat untuk sidebar Kasir dan Admin.

---

## 2. Shell Aplikasi, Sidebar, & Header

1. **[`components/layout/SidebarUtama.tsx`](../components/layout/SidebarUtama.tsx) & [`components/layout/layanan-layout.ts`](../components/layout/layanan-layout.ts)**
   - Menggunakan warna aktif Sidebar dari `DESIGN.md` (`#EFF6FF`, `#1D4ED8`, `#2563EB`) dengan struktur submenu vertikal bertanda garis kiri (`border-l`) sesuai wireframe.
   - Menghapus kartu pengguna duplikat pada footer sidebar.
   - Memisahkan navigasi Kasir menjadi 4 grup wireframe (`Utama`, `Penjualan & Kasir`, `Persediaan & Pembelian`, `Koordinasi Kirim`) dengan deteksi status aktif berbasis query string (`?mode=` dan `?tab=`), serta memperbarui `ROLE_LABEL.kasir` menjadi `Pegawai Toko (Kasir)`.
2. **[`components/layout/HeaderUtama.tsx`](../components/layout/HeaderUtama.tsx) & [`components/layout/ProtectedLayoutView.tsx`](../components/layout/ProtectedLayoutView.tsx)**
   - Memindahkan ikon pencarian global ke sisi kiri kolom input pada `HeaderUtama`.
   - Memindahkan fitur ganti peran simulasi ke dropdown profil di `HeaderUtama` dengan latar putih bersih.

---

## 3. Penyelarasan Halaman Admin (Pemilik) & Kasir

1. **Dashboard ([`components/dashboard/DashboardPage.tsx`](../components/dashboard/DashboardPage.tsx), [`layanan-dashboard.ts`](../components/dashboard/layanan-dashboard.ts))**
   - Menyamakan tata letak `Dashboard Pemilik` dan `Dashboard Kasir` menjadi **4 kartu KPI sejajar** (`sm:grid-cols-2 lg:grid-cols-4`) dan **2 tabel ringkasan bertumpuk**.
   - Menambahkan daftar `pesananMenungguList`, `stokMenipisList`, serta metrik `penukaranMenungguCount` dari Supabase.
2. **Stok Barang, Pesanan PO, Hutang Pemasok, & Riwayat Mutasi ([`components/barang/BarangPage.tsx`](../components/barang/BarangPage.tsx), [`layanan-barang.ts`](../components/barang/layanan-barang.ts), [`use-barang.ts`](../components/barang/use-barang.ts))**
   - Menghapus bar tab ganda (`ResponsiveTabs`) pada halaman barang karena perpindahan sub-halaman ditangani langsung oleh submenu sidebar (`?tab=`).
   - **[`TabelKatalogBarang.tsx`](../components/barang/komponen/TabelKatalogBarang.tsx)** & **[`KasirBatasStokDanBarcode.tsx`](../components/barang/komponen/KasirBatasStokDanBarcode.tsx)**: Menyelaraskan sel 2 baris (kode & barcode, nama & kategori, harga beli & modal, satuan jual +30%, stok & batas minimum), memindahkan filter kategori/stok ke `CardHeader`, serta memakai paginasi `5 / hal`. Untuk Kasir ditambahkan tombol dan tampilan **Atur Batas Stok Minimum** (`ubahBatasStokMinimumDB`, paginasi `6 / hal`) serta **Cetak Label Barcode** vektor `<svg>` siap cetak ke printer thermal/PDF (`BarcodeGraphic` dipakai bersama di `ModalBarang.tsx`).
   - **[`PanelRestokBarang.tsx`](../components/barang/komponen/PanelRestokBarang.tsx)** & **[`FormKasirPesanan.tsx`](../components/barang/komponen/FormKasirPesanan.tsx)**: Menambahkan modal **Rincian Pesanan PO** lengkap dengan jadwal termin untuk Admin; serta menuntaskan tampilan PO Kasir sesuai wireframe (`Buat Pesanan Baru` multi-baris dengan skema kontan/termin mingguan, `Penerimaan Barang / Pengganti` dengan cek fisik per baris, surat jalan, nama pengantar, & foto, serta `Retur Barang` ke sales dengan pengurangan stok otomatis).
   - **[`TabelHutangPemasok.tsx`](../components/barang/komponen/TabelHutangPemasok.tsx)** & **[`TabelMutasiBarang.tsx`](../components/barang/komponen/TabelMutasiBarang.tsx)**: Menambahkan filter `Status Bayar`, riwayat pelunasan termin pemasok, dan paginasi `5 / hal` untuk Admin; serta menuntaskan tampilan **Barang Keluar** Kasir (`Catat Pengeluaran Barang Non-Penjualan` multi-baris, fitur cepat `Pindai Barcode Barang`, dan tabel `Riwayat Barang Keluar` khusus mutasi keluar lengkap dengan perubahan stok dan nama petugas).
3. **Transaksi POS, Penukaran Barang, & Riwayat Transaksi ([`components/transaksi/TransaksiPage.tsx`](../components/transaksi/TransaksiPage.tsx))**
   - Menghubungkan parameter `?mode=` melalui `TabParamSync` dan menghapus tab ganda di dalam halaman; menambahkan tombol pintas `Riwayat Transaksi` pada mode POS Kasir.
   - **[`KatalogPos.tsx`](../components/transaksi/komponen/KatalogPos.tsx)**: Menampilkan jumlah produk terfilter, dukungan pindai alat scan barcode langsung ke keranjang saat menekan `Enter`, tombol eksplisit `Tambah ke Keranjang` / `Tambah Lagi`, dan tombol `Tawarkan Alternatif` pada stok habis beserta banner filter alternatif kategori.
   - **[`KeranjangPos.tsx`](../components/transaksi/komponen/KeranjangPos.tsx)**: Menambahkan panel informasi **Midtrans (QRIS / Virtual Account)** serta pengecekan batas & status kasbon pelanggan (tombol otomatis berubah menjadi `Ajukan Kasbon & Simpan Transaksi` dan menonaktifkan kirim jika kasbon tidak aktif atau melebihi batas).
   - **[`TabelPenukaranBarang.tsx`](../components/transaksi/komponen/TabelPenukaranBarang.tsx)** & **[`DetailTransaksiAsalCard.tsx`](../components/transaksi/komponen/DetailTransaksiAsalCard.tsx)**: Menambahkan filter status (`SEMUA`, `menunggu`, `selesai`, `ditolak`), lencana pengajuan menunggu, paginasi `5 / hal`, serta halaman **Detail Transaksi Asal** (periksa nota asal & ketentuan batas 7 hari, tabel item nota asal, keputusan terima/tolak ketentuan toko, perhitungan selisih harga langsung, serta cetak struk penukaran thermal).
   - **[`TabelRiwayatTransaksi.tsx`](../components/transaksi/komponen/TabelRiwayatTransaksi.tsx)**: Menambahkan 4 kartu KPI riwayat, menempatkan pencarian & filter status di `CardHeader`, menyembunyikan kolom `Aksi` untuk peran Admin (hanya pantau), dan mengatur `5 / hal`.
4. **Piutang, Persetujuan Kasbon, & Data Pelanggan ([`components/piutang/PiutangPage.tsx`](../components/piutang/PiutangPage.tsx), [`layanan-piutang.ts`](../components/piutang/layanan-piutang.ts), [`use-piutang.ts`](../components/piutang/use-piutang.ts))**
   - Menghapus `ResponsiveTabs` sehingga navigasi `Tagihan Piutang`, `Persetujuan Kasbon`, dan `Data Pelanggan` mengikuti URL sidebar (`?tab=`).
   - **[`TabelTagihanPiutang.tsx`](../components/piutang/komponen/TabelTagihanPiutang.tsx)** & **[`KasirPembayaranPiutang.tsx`](../components/piutang/komponen/KasirPembayaranPiutang.tsx)**: Menambahkan modal **Rincian Kasbon** beserta riwayat bayar (`muatRiwayatBayarPelangganDB`) untuk Admin; serta membangun alur **Pembayaran & Piutang** khusus Kasir (tabel per pelanggan lengkap dengan nota belum lunas, batas kasbon, sisa piutang, & paginasi `5 / hal`, diikuti halaman detail **Piutang & Sisa Tagihan** per pelanggan berisi 4 kartu ringkasan, daftar nota piutang belum lunas, formulir bayar tunai/transfer + cetak struk thermal, serta riwayat pembayaran pelanggan).
   - **[`TabelDataPelanggan.tsx`](../components/piutang/komponen/TabelDataPelanggan.tsx)**: Menambahkan filter `Semua Jenis Pelanggan` di `CardHeader` serta tombol dan modal **Riwayat Pelanggan** yang memuat ringkasan batas kasbon, sisa piutang, kuota tersedia, daftar transaksi pembelian, dan riwayat pembayaran piutang.
5. **Pengiriman & Kendala ([`components/pengiriman/PengirimanPage.tsx`](../components/pengiriman/PengirimanPage.tsx), [`TabelPengiriman.tsx`](../components/pengiriman/komponen/TabelPengiriman.tsx))**
   - Menyelaraskan 4 kartu KPI netral, memindahkan pencarian dan filter status ke `CardHeader`, menampilkan tab `Laporan Kendala` untuk Admin dilengkapi modal `Rincian Kendala`, mengatur paginasi `5 / hal`, serta menuntaskan tampilan **Penugasan Pengiriman** Kasir (tanpa kartu KPI ekstra, tanpa tabel kendala, dan tombol `Buat Penugasan` membuka sub-halaman `Formulir Penugasan`).
6. **Catatan Aktivitas & Pengguna ([`components/pengaturan/PengaturanPage.tsx`](../components/pengaturan/PengaturanPage.tsx), [`TabelPenggunaLogNotif.tsx`](../components/pengaturan/komponen/TabelPenggunaLogNotif.tsx))**
   - Menghapus tab ganda, menambahkan filter peran & modul pada `Catatan Aktivitas`, serta menerapkan paginasi `5 / hal` pada tabel pengguna dan log aktivitas.

---

## 4. Audit & Perbaikan Chrome DevTools Peran Admin & Halaman Laporan

1. **Perbaikan Query & KPI Halaman `/laporan` ([`components/laporan/layanan-laporan.ts`](../components/laporan/layanan-laporan.ts), [`use-laporan.ts`](../components/laporan/use-laporan.ts), [`LaporanPage.tsx`](../components/laporan/LaporanPage.tsx), [`TabelPratinjauLaporan.tsx`](../components/laporan/komponen/TabelPratinjauLaporan.tsx))**
   - Mengubah relasi query Supabase `detail_mutasi_barang` dari `mutasi_barang(pemasok:pemasok_id)` menjadi `mutasi_barang(pesanan:pesanan_id(no_pesanan, pemasok:pemasok_id(nama)))` sesuai skema terbaru sehingga tab `Keluar Masuk` bebas galat HTTP `400` (`PGRST200`).
   - Menyelaraskan `Total Penjualan` agar menghitung `Number(t.total || 0)` (konsisten dengan rekap nota), mengaktifkan saringan rentang tanggal `dariTanggal` / `sampaiTanggal`, menyelaraskan breadcrumb ke `Pengawasan & Sistem > Laporan & Rekap`, serta mengatur paginasi pratinjau ke `5 / hal`.
   - Memperbaiki tata letak cetak PDF (`Cetak PDF` / `@media print` di [`app/globals.css`](../app/globals.css), [`LaporanPage.tsx`](../components/laporan/LaporanPage.tsx), dan [`TabelPratinjauLaporan.tsx`](../components/laporan/komponen/TabelPratinjauLaporan.tsx)): menambahkan aturan `@page` A4 portrait dengan margin `12mm`, Kop Laporan khusus cetak (`CV Kurnia Mandiri`, subjudul tab aktif, periode, dan tanggal cetak), 4 kartu KPI sejajar 1 baris berbatas (`print:grid-cols-4`), menghapus scrollbar & pemotongan kolom (`print:overflow-visible` + `print:text-[10px]`), pengulangan header tabel (`print:table-header-group`), serta mencetak seluruh baris data pada tab aktif (`hidden print:table-row-group`) sementara tampilan layar tetap terpaginasi `5 / hal`.
   - Mengganti ekspor CSV bertanda `;` (yang menumpuk di Kolom A pada Excel locale US/Internasional) dengan generator workbook **Excel asli `.xlsx`** tanpa dependensi eksternal di [`lib/excel-export.ts`](../lib/excel-export.ts) (lebar kolom otomatis, format angka `#,##0`, baris judul & periode, baris total berumus `SUM`, tanggal ISO `YYYY-MM-DD`, perbaikan `tanggal_pengajuan` kasbon agar tidak tampil `-`, penghapusan kolom duplikat `Harga Beli Pemasok`, serta penyelarasan label tombol `Ekspor ... ke Excel` pada `/laporan`, `/barang`, `/transaksi`, dan `/pengaturan`).
2. **Label Peran Header & Log Login ([`components/layout/layanan-layout.ts`](../components/layout/layanan-layout.ts), [`components/login/layanan-login.ts`](../components/login/layanan-login.ts))**
   - Mengubah `ROLE_LABEL.admin` menjadi `"Pemilik / Admin"` dan merapikan format log login (`Login ${user.nama} (${user.role})`) agar tidak terpotong di tengah tanda kurung.
3. **Sub-Halaman Penuh & Kerapatan Tabel Admin ([`PanelRestokBarang.tsx`](../components/barang/komponen/PanelRestokBarang.tsx), [`TabelHutangPemasok.tsx`](../components/barang/komponen/TabelHutangPemasok.tsx), [`BarangPage.tsx`](../components/barang/BarangPage.tsx), [`layanan-barang.ts`](../components/barang/layanan-barang.ts))**
   - Menghapus 4 kartu KPI ekstra pada tab `Laporan Pesanan`, merapatkan kolom tabel agar tombol `Rincian Pesanan` tidak terpotong pada layar `1280x800`, serta mengubah `Rincian Pesanan` Admin menjadi sub-halaman penuh beserta kartu `Bukti Foto Retur Barang`.
   - Menampilkan seluruh PO (`Kontan` & `Termin`, `Lunas` & `Belum Lunas`) dengan kolom `Skema` pada `Hutang Pemasok`, serta mengubah dialog pembayaran menjadi sub-halaman penuh **Formulir Pembayaran Tagihan Pemasok** lengkap dengan pilihan termin & `CustomDatePicker` tanggal bayar.
4. **Filter Riwayat Transaksi, Piutang, Kendala, & Pengaturan ([`TabelRiwayatTransaksi.tsx`](../components/transaksi/komponen/TabelRiwayatTransaksi.tsx), [`TabelTagihanPiutang.tsx`](../components/piutang/komponen/TabelTagihanPiutang.tsx), [`TabelPengiriman.tsx`](../components/pengiriman/komponen/TabelPengiriman.tsx), [`TabelPenggunaLogNotif.tsx`](../components/pengaturan/komponen/TabelPenggunaLogNotif.tsx))**
   - Menambahkan filter periode (`7_HARI`, `30_HARI`, `BULAN_INI`), filter pelanggan, tautan klik nomor nota untuk rincian transaksi, serta label `Bayar Sebagian` pada `Riwayat Transaksi`.
   - Menyelaraskan kolom `Jatuh Tempo`, subteks nomor telepon pelanggan, & tombol `Kirim Tagihan (WA / Email)` pada `Piutang Pelanggan`.
   - Menyembunyikan tabel `Daftar Penugasan Armada Pengiriman` untuk Admin pada `/pengiriman` dan menamai KPI ke-4 `Pengajuan Penukaran Lokasi`.
   - Menghapus tombol duplikat ekspor/tambah pada `/pengaturan` dan menyembunyikan tombol `Nonaktifkan` untuk akun berstatus `admin`.
