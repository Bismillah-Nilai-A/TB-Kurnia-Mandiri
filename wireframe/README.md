# Wireframe & Prototype Interaktif POS CV Kurnia Mandiri

Folder ini berisi implementasi **Low-Fidelity Grayscale Wireframe & Interactive Prototype** untuk perancangan antarmuka Sistem Informasi Inventaris dan Point of Sale (POS) **CV Kurnia Mandiri**.

Desain visual mempertahankan gaya *low-fidelity grayscale* (hitam, putih, abu-abu, tipografi `Plus Jakarta Sans`, `CustomSelect`, `ResponsiveTabs`, `TablePagination`, serta pratinjau unggah foto garis menyilang `.wf-upload-box`). Alur bisnis, pemisahan menu, sub-halaman, dan hak akses 3 aktor mengikuti diagram terbaru pada folder `wireframe/diagram/` (`Activity Diagram`, `Use Case Diagram`, `Struktur Navigasi`, `ERD` 20 entitas, dan `Diagram Arsitektur Sistem`).

## Struktur Folder

```text
wireframe/
├── index.html                      # Halaman utama (entry point) prototype interaktif
├── panduan-gaya.html               # Halaman panduan gaya komponen & dropdown statis untuk Figma
├── README.md                       # Panduan ringkas struktur & cara menjalankan prototype
├── css/
│   └── wireframe.css               # Stylesheet low-fidelity grayscale (Mode Terang & Gelap)
├── data/
│   └── mock-data.js                # Data simulasi lokal 20 entitas ERD (termasuk PesananPembelian & PembayaranPemasok)
├── diagram/                        # Referensi diagram sistem terbaru (tidak diubah)
│   ├── activity-diagram/
│   ├── diagram-arsitektur-sistem/
│   ├── erd/
│   ├── struktur-navigasi/
│   ├── usecase-diagram/
│   └── Diagram CV Kurnia Mandiri.drawio
└── js/
    ├── state.js                    # Manajemen state sesi, pemisahan menu & hak akses 3 peran
    ├── components.js               # Komponen UI bersama (Sidebar, Header, PageHeader, CustomSelect, StatusBadge, UploadBox, Modal)
    ├── pages-auth-dashboard.js     # Halaman Login split-screen & 3 Dashboard spesifik per peran
    ├── pages-master.js             # Stok Barang (Admin), Barang & Stok + Barcode + Batas Stok (Kasir), & Data Pelanggan (Kasir)
    ├── pages-transaksi-kasbon.js   # POS Kasir, Riwayat Transaksi, Penukaran Barang, Piutang Pelanggan (Admin), & Pembayaran Piutang (Kasir)
    ├── pages-stok-pemasok.js       # Pesanan Pembelian, Penerimaan/Retur PO, Barang Keluar (Kasir), Laporan Pesanan & Hutang Pemasok (Admin)
    ├── pages-pengiriman-sistem.js  # Penugasan Pengiriman (Kasir), Operasional Pengirim, Kendala Pengiriman, Catatan Aktivitas, & Akun (Admin)
    └── app.js                      # Router 43 rute halaman & event handler seluruh interaksi
```

## Cara Menjalankan Prototype

Prototype berjalan murni di sisi peramban tanpa koneksi Supabase atau backend aplikasi utama:

1. **Buka langsung di peramban**: klik dua kali `wireframe/index.html` di Google Chrome, Microsoft Edge, atau Firefox.
2. **Melalui server statis lokal (opsional)**:
   ```powershell
   npx serve wireframe -l 4000
   ```
   Lalu buka `http://localhost:4000`.

## Kredensial Simulasi Login (Ketik Manual)

Pilih tab peran yang sesuai (**Pemilik**, **Kasir**, atau **Pengirim**), kemudian ketik nama pengguna dan kata sandi secara manual:

| Tab Peran | Username | Kata Sandi | Pemisahan Hak Akses Sesuai Diagram Terbaru |
| :--- | :--- | :--- | :--- |
| **Pemilik** | `admin` | `123` | **Pemantauan, Persetujuan & Pembayaran Pemasok**: Dashboard Pemilik, Stok Barang (lihat & ekspor Excel), Riwayat Transaksi (lihat & ekspor rekap), Laporan Pesanan + Rincian Pesanan, Hutang Pemasok + Pembayaran Tagihan Pemasok (Kontan/Termin), Piutang Pelanggan + Persetujuan Kasbon, Kendala Pengiriman + Rincian Kendala, Catatan Aktivitas, Pengguna & Hak Akses. |
| **Kasir** | `kasir` | `123` | **Operasional Toko, Gudang & Pembelian**: Dashboard Kasir, Transaksi Penjualan (POS + saran alternatif barang habis + nego di atas modal), Riwayat Transaksi + Struk Transaksi, Penukaran Barang + Detail Transaksi Asal, Data Pelanggan + Riwayat Pelanggan, Pembayaran & Piutang + Sisa Tagihan, Pesanan Pembelian + Penerimaan/Pengganti + Retur Sales, Barang Keluar, Barang & Stok + Batas Stok + Cetak Barcode, Penugasan Pengiriman. |
| **Pengirim** | `pengirim` | `123` | **Operasional Pengiriman Lapangan**: Dashboard Pengirim, Daftar Penugasan Pengiriman + Detail Penugasan, Proses Pengiriman Barang (verifikasi muatan, serah terima foto bukti, pengajuan penukaran pelanggan), Laporan Kendala Pengiriman + Form Laporan Kendala, Riwayat Pengiriman + Detail & Bukti Penerimaan. |
