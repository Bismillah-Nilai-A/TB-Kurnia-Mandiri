# Pembuatan Sistem Informasi pada CV Kurnia Mandiri

Aplikasi web **Sistem Point of Sale (POS) dan Pengelolaan Persediaan** untuk toko bahan bangunan **CV Kurnia Mandiri**. Proyek ini dikembangkan oleh **Tim 5 (Bismillah Nilai A)** kelas **4KA25**, Program Studi Sistem Informasi, Fakultas Ilmu Komputer dan Teknologi Informasi, Universitas Gunadarma.

---

## Tentang Aplikasi

Sistem ini dibangun untuk menggantikan pencatatan manual di CV Kurnia Mandiri menjadi sistem operasional terpusat berbasis web. Fokus utama aplikasi meliputi pencatatan penjualan material bangunan, pemantauan stok dan mutasi barang, pengelolaan piutang pelanggan serta utang pemasok, hingga koordinasi pengiriman barang di lapangan.

### Fitur Utama

- **Kasir & Transaksi Penjualan (POS)**: Pencatatan penjualan material bangunan dengan dukungan pemindai barcode USB, penawaran/nego harga, pemilihan satuan (dasar maupun grosir/proyek), serta cetak struk untuk printer thermal 58 mm.
- **Pembayaran Tunai & Non-Tunai**: Mendukung pembayaran tunai, kasbon, serta QRIS dan Virtual Account yang terintegrasi dengan **Midtrans Payment Gateway** (termasuk webhook pembaruan status pembayaran otomatis).
- **Pengelolaan Barang & Persediaan**: Manajemen katalog material bangunan (kode barang, kategori, barcode, harga beli/jual, konversi satuan, stok minimum), pencatatan barang masuk, barang keluar non-penjualan, pesanan pembelian (PO) ke pemasok, dan penerimaan barang.
- **Pelanggan, Kasbon, Piutang & Utang Pemasok**: Pendataan pelanggan perorangan maupun proyek, pengajuan dan persetujuan kasbon oleh Pemilik, pelunasan piutang pelanggan, serta pencatatan dan pembayaran termin utang pemasok.
- **Koordinasi Pengiriman & Penukaran Barang**: Penugasan armada kepada karyawan lapangan, pembaruan status pengiriman, unggah foto bukti penerimaan ke Supabase Storage, pelaporan kendala pengiriman, serta pengelolaan penukaran barang.
- **Notifikasi & Audit Sistem**: Pengiriman notifikasi otomatis melalui **Email (Resend)** dan **WhatsApp (Fonnte)**, pencatatan log aktivitas pengguna, ekspor laporan operasional, dan pengaturan hak akses berbasis peran.

---

## Hak Akses Pengguna (3 Peran)

Aplikasi membagi alur kerja dan akses halaman ke dalam tiga peran internal:

1. **Pemilik / Admin**
   Memantau rekapitulasi penjualan, stok barang hampir habis, laporan pesanan pembelian, menyetujui pengajuan kasbon, membayar tagihan utang pemasok, meninjau kendala pengiriman, memantau catatan aktivitas, serta mengelola akun dan hak akses pengguna.
2. **Pegawai Toko (Kasir)**
   Menangani transaksi penjualan di kasir, riwayat transaksi, penukaran barang, pengelolaan data pelanggan dan pembayaran piutang, pembuatan pesanan pembelian ke pemasok, penerimaan barang, pencatatan barang keluar, pengelolaan katalog/stok barang, serta penugasan armada pengiriman.
3. **Karyawan Lapangan / Pengirim**
   Melihat daftar penugasan pengiriman, memproses status pengiriman, mengunggah bukti penerimaan barang, melaporkan kendala pengiriman di lapangan, dan melihat riwayat pengiriman.

---

## Teknologi yang Digunakan

- **Framework & Bahasa**: Next.js (App Router), React, TypeScript, Tailwind CSS
- **Basis Data & ORM**: PostgreSQL (Supabase), Prisma ORM
- **Penyimpanan Berkas**: Supabase Storage
- **Payment Gateway**: Midtrans API (QRIS & Virtual Account)
- **Notifikasi**: Resend (Email REST API) & Fonnte (WhatsApp REST API)
- **Hosting**: Vercel

---

## Struktur Proyek

```text
TB-Kurnia-Mandiri/
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx                              # Tata letak halaman autentikasi
│   │   └── login/page.tsx                          # Halaman masuk sistem (3 peran)
│   ├── (dashboard)/(protected)/
│   │   ├── layout.tsx                              # Shell terproteksi & validasi sesi server
│   │   ├── dashboard/page.tsx                      # Ringkasan operasional sesuai peran
│   │   ├── barang/page.tsx                         # Katalog barang, mutasi, restok & utang pemasok
│   │   ├── transaksi/page.tsx                      # Kasir POS, riwayat transaksi & penukaran barang
│   │   ├── piutang/page.tsx                        # Data pelanggan, kasbon & pelunasan piutang
│   │   ├── pengiriman/page.tsx                     # Penugasan armada, proses kirim, kendala & bukti
│   │   └── pengaturan/page.tsx                     # Pengguna & hak akses, log aktivitas & notifikasi
│   ├── api/
│   │   ├── auth/
│   │   │   ├── hash/route.ts                       # Utilitas hash kata sandi bcrypt
│   │   │   ├── login/route.ts                      # Endpoint login dan pembuatan sesi
│   │   │   └── logout/route.ts                     # Endpoint logout dan penghapusan sesi
│   │   ├── cron/notifikasi/route.ts                # Pengiriman notifikasi terjadwal
│   │   ├── payment/create-transaction/route.ts     # Pembuatan transaksi Midtrans QRIS / VA
│   │   ├── webhook/gateway/route.ts                # Penerima webhook status pembayaran Midtrans
│   │   └── whatsapp/test/route.ts                  # Pengujian integrasi API WhatsApp Fonnte
│   ├── globals.css                                 # Gaya global dan token tema Tailwind
│   ├── layout.tsx                                  # Root layout aplikasi
│   ├── not-found.tsx                               # Halaman 404 kustom
│   └── page.tsx                                    # Pengalihan halaman awal
├── components/
│   ├── dashboard/
│   │   ├── DashboardPage.tsx                       # Tampilan dashboard Admin, Kasir & Pengirim
│   │   └── layanan-dashboard.ts                    # Pengambilan data ringkasan dashboard
│   ├── login/
│   │   ├── LoginPage.tsx                           # Form login dan pemilihan peran
│   │   └── layanan-login.ts                        # Logika autentikasi klien
│   ├── layout/
│   │   ├── HeaderUtama.tsx                         # Header, pencarian global & profil pengguna
│   │   ├── SidebarUtama.tsx                        # Navigasi sidebar dinamis sesuai peran
│   │   ├── ProtectedLayoutView.tsx                 # Wrapper tata letak halaman terproteksi
│   │   ├── NotFoundView.tsx                        # Tampilan halaman tidak ditemukan
│   │   └── layanan-layout.ts                       # Konfigurasi menu dan akses per peran
│   ├── barang/
│   │   ├── BarangPage.tsx                          # Halaman utama manajemen barang & stok
│   │   ├── layanan-barang.ts                       # Layanan CRUD barang, PO & utang pemasok
│   │   ├── use-barang.ts                           # Hook state modul barang
│   │   └── komponen/
│   │       ├── TabelKatalogBarang.tsx              # Tabel daftar barang & batas stok
│   │       ├── TabelMutasiBarang.tsx               # Riwayat barang masuk & keluar
│   │       ├── FormKasirPesanan.tsx                # Form pesanan pembelian (PO) dari kasir
│   │       ├── KasirBatasStokDanBarcode.tsx        # Pengaturan stok minimum & label barcode
│   │       ├── PanelRestokBarang.tsx               # Penerimaan barang & restok gudang
│   │       ├── TabelHutangPemasok.tsx              # Daftar & pembayaran termin utang pemasok
│   │       └── ModalBarang.tsx                     # Modal tambah/ubah data barang
│   ├── transaksi/
│   │   ├── TransaksiPage.tsx                       # Halaman utama kasir POS & riwayat
│   │   ├── layanan-transaksi.ts                    # Layanan transaksi, pembayaran & penukaran
│   │   ├── use-transaksi.ts                        # Hook state transaksi & keranjang
│   │   └── komponen/
│   │       ├── KatalogPos.tsx                      # Katalog pilih barang di kasir POS
│   │       ├── KeranjangPos.tsx                    # Keranjang belanja, nego harga & metode bayar
│   │       ├── ModalStrukTransaksi.tsx             # Pratinjau & cetak struk thermal 58 mm
│   │       ├── TabelRiwayatTransaksi.tsx           # Tabel riwayat penjualan & filter tanggal
│   │       ├── TabelPenukaranBarang.tsx            # Pengelolaan pengajuan penukaran barang
│   │       └── DetailTransaksiAsalCard.tsx         # Kartu rincian transaksi asal saat penukaran
│   ├── piutang/
│   │   ├── PiutangPage.tsx                         # Halaman pelanggan, kasbon & piutang
│   │   ├── layanan-piutang.ts                      # Layanan data pelanggan & tagihan piutang
│   │   ├── use-piutang.ts                          # Hook state piutang pelanggan
│   │   └── komponen/
│   │       ├── TabelDataPelanggan.tsx              # Tabel pelanggan perorangan & proyek
│   │       ├── TabelTagihanPiutang.tsx             # Daftar tagihan kasbon & persetujuan Pemilik
│   │       ├── KasirPembayaranPiutang.tsx          # Antarmuka pelunasan cicilan/piutang kasir
│   │       └── ModalPiutangPelanggan.tsx           # Modal detail pelanggan & riwayat tagihan
│   ├── pengiriman/
│   │   ├── PengirimanPage.tsx                      # Halaman koordinasi pengiriman barang
│   │   ├── layanan-pengiriman.ts                   # Layanan penugasan, kendala & bukti kirim
│   │   ├── use-pengiriman.ts                       # Hook state pengiriman
│   │   └── komponen/
│   │       ├── TabelPengiriman.tsx                 # Tabel penugasan armada & status kirim
│   │       ├── PengirimDaftarDanProses.tsx         # Daftar tugas & pembaruan status pengirim
│   │       ├── PengirimKendalaDanRiwayat.tsx       # Pelaporan kendala & riwayat pengiriman
│   │       └── ModalPengiriman.tsx                 # Modal rincian pengiriman & bukti foto
│   ├── pengaturan/
│   │   ├── PengaturanPage.tsx                      # Halaman pengguna, audit & pengaturan
│   │   ├── layanan-pengaturan.ts                   # Layanan manajemen akun & log aktivitas
│   │   ├── use-pengaturan.ts                       # Hook state pengaturan
│   │   └── komponen/
│   │       └── TabelPenggunaLogNotif.tsx           # Tabel pengguna, log aktivitas & notifikasi
│   └── ui/                                         # Komponen UI reusable (Button, Card, Input, CustomSelect, CustomDatePicker, dll.)
├── lib/
│   ├── auth-server.ts                              # Verifikasi sesi & otorisasi peran di server
│   ├── db.ts                                       # Inisialisasi koneksi data aplikasi
│   ├── prisma.ts                                   # Singleton Prisma Client
│   ├── supabase.ts                                 # Klien Supabase PostgreSQL & Storage
│   ├── midtrans.ts                                 # Helper integrasi Midtrans API
│   ├── resend.ts                                   # Pengiriman email melalui Resend API
│   ├── notif.ts                                    # Orkestrator notifikasi Email & WhatsApp
│   ├── notif-penerima.ts                           # Penentu penerima notifikasi per kejadian
│   ├── katalog-barang.ts                           # Helper perhitungan stok & konversi satuan
│   ├── excel-export.ts                             # Generator ekspor laporan ke format Excel
│   ├── types.ts                                    # Tipe domain aplikasi
│   ├── use-session-user.ts                         # Hook sesi pengguna di klien
│   └── utils.ts                                    # Utilitas format rupiah, tanggal & kelas CSS
├── prisma/
│   └── schema.prisma                               # Skema model database Prisma ORM
├── scripts/
│   ├── seed.js                                     # Seeder data awal pengguna, barang & demo
│   └── test-db.js                                  # Skrip uji konektivitas database
├── types/
│   ├── global.d.ts                                 # Deklarasi tipe global
│   └── index.ts                                    # Ekspor tipe bersama
├── middleware.ts                                   # Middleware proteksi rute berbasis peran
├── next.config.ts                                  # Konfigurasi Next.js
├── package.json                                    # Daftar dependensi & skrip npm
└── supabase_schema.sql                             # Skema DDL PostgreSQL untuk Supabase
```

---

## Cara Menjalankan di Lokal

### 1. Prasyarat

- Node.js (disarankan v20 atau lebih baru) dan npm
- Akun/proyek **Supabase** (PostgreSQL & Storage)
- Kunci API **Midtrans Sandbox**, **Resend**, dan **Fonnte** (opsional sesuai fitur integrasi yang diuji)

### 2. Instalasi & Konfigurasi

1. Clone repositori dan masuk ke direktori proyek:
   ```powershell
   git clone https://github.com/Bismillah-Nilai-A/TB-Kurnia-Mandiri.git
   cd TB-Kurnia-Mandiri
   ```
2. Pasang seluruh dependensi:
   ```powershell
   npm install
   ```
3. Salin `.env.example` menjadi `.env`, lalu isi variabel lingkungan yang diperlukan:
   ```powershell
   copy .env.example .env
   ```
   Variabel utama pada `.env`:
   - `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `MIDTRANS_SERVER_KEY`
   - `RESEND_API_KEY` & `RESEND_FROM_EMAIL`
   - `FONNTE_TOKEN` & `FONNTE_COUNTRY_CODE`

### 3. Sinkronisasi Database & Seed

```powershell
npx prisma generate
npm run db:push
npm run db:seed
```

### 4. Jalankan Server Pengembangan

```powershell
npm run dev
```

Buka `http://localhost:3000` di peramban web.

### Skrip Lainnya

- `npm run build` : Membangun aplikasi untuk produksi
- `npm run start` : Menjalankan hasil build produksi
- `npm run lint` : Menjalankan pemeriksaan ESLint
- `npm run db:test` : Menguji koneksi ke database

---

## Tim Pengembang

**Tim 5 (Bismillah Nilai A)** | Kelas **4KA25**  
Dosen Pengampu: Widiastuti, SKom., MMSI.

| No | NPM | Nama Lengkap | Peran dalam Tim | GitHub |
| :-: | :-: | --- | --- | --- |
| 1 | 10123180 | Arif Muhamad | Project Manager | [@Arif0021](https://github.com/Arif0021) |
| 2 | 10123276 | Cynthia Bella | System Analyst, Technical Writer | [@Bella225-a](https://github.com/Bella225-a) |
| 3 | 10123686 | Mohamad Irfan Maulana | Programmer | [@mohamadirfanm011](https://github.com/mohamadirfanm011) |
| 4 | 10123875 | Muhammad Rafly Romeo Nasution | System Designer, Tester | [@Raflyromeo](https://github.com/Raflyromeo) |

---

## Lisensi

Proyek ini menggunakan lisensi **MIT** yang dimiliki bersama oleh seluruh anggota **Tim 5 (Bismillah Nilai A)**: [Arif Muhamad](https://github.com/Arif0021), [Cynthia Bella](https://github.com/Bella225-a), [Mohamad Irfan Maulana](https://github.com/mohamadirfanm011), dan [Muhammad Rafly Romeo Nasution](https://github.com/Raflyromeo). Lihat berkas [LICENSE](./LICENSE) untuk rincian lengkapnya.
