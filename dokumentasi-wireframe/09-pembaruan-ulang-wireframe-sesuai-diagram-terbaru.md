# 09 - Pembaruan Ulang Wireframe Sesuai Diagram Terbaru (3 Peran & 20 Entitas ERD)

Dokumen ini mencatat perombakan menyeluruh pada **Low-Fidelity Grayscale Wireframe & Interactive Prototype** di dalam folder [`../wireframe/`](../wireframe/README.md) dengan tetap mempertahankan desain visual awal (grayscale Dashbyte, tipografi `Plus Jakarta Sans`, `CustomSelect`, `ResponsiveTabs`, `TablePagination`, dan kotak pratinjau unggah foto garis menyilang `.wf-upload-box`), namun menyesuaikan seluruh alur bisnis, struktur navigasi, sub-halaman, dan pembatasan hak akses berdasarkan diagram terbaru di `wireframe/diagram/` (`Diagram CV Kurnia Mandiri.drawio`).

## 1. Pemisahan Hak Akses & Struktur Navigasi 3 Peran

Berbeda dengan versi sebelumnya di mana Pemilik/Admin ikut mengakses halaman operasional kasir dan pengirim, diagram terbaru memisahkan menu dan tanggung jawab ketiga aktor secara tegas:

### A. Pemilik / Admin (`admin` - 9 Menu Utama + 5 Sub-Halaman)
Fokus pada pemantauan toko, persetujuan kredit (kasbon), pelunasan tagihan pemasok, pengawasan kendala lapangan, audit log, dan kelola akun pengguna:
1. **Dashboard** (`dashboard`): Ringkasan penjualan hari ini/bulan ini, total piutang pelanggan aktif, total hutang pemasok belum lunas, pengajuan kasbon menunggu persetujuan, jumlah barang stok menipis, dan kendala pengiriman aktif.
2. **Stok Barang** (`stok-barang`): Pemantauan stok seluruh barang, harga modal, harga jual awal (+30%), nilai persediaan, filter kategori/status, serta tombol `Ekspor Stok ke Excel` (tanpa tombol tambah/ubah/hapus barang).
3. **Riwayat Transaksi** (`riwayat-transaksi`): Rekapitulasi seluruh transaksi penjualan beserta perhitungan estimasi laba kotor dari selisih harga jual/nego terhadap harga modal, filter periode/pelanggan/status, dan tombol `Ekspor Rekap ke Excel`.
4. **Laporan Pesanan** (`laporan-pesanan`) -> Sub-halaman **Rincian Pesanan** (`rincian-pesanan`): Pemantauan seluruh pesanan pembelian (`PO`) yang dibuat Kasir ke sales pemasok, lengkap dengan status penerimaan barang, rincian retur, foto surat jalan, dan jadwal pembayaran.
5. **Hutang Pemasok** (`hutang-pemasok`) -> Sub-halaman **Pembayaran Tagihan Pemasok** (`pembayaran-tagihan-pemasok`): Pemantauan tagihan pemasok berskema `Kontan` maupun `Termin` mingguan (maksimal 4 minggu / 1 bulan) serta pencatatan pelunasan per termin oleh Pemilik hingga status otomatis berubah menjadi `Lunas`.
6. **Piutang Pelanggan** (`piutang-pelanggan`) -> Sub-halaman **Rincian Pengajuan Kasbon** (`rincian-kasbon`): Pemantauan sisa piutang pelanggan aktif (beserta tombol pengingat penagihan WhatsApp/Email) dan tab persetujuan/penolakan pengajuan kasbon baru.
7. **Kendala Pengiriman** (`kendala-pengiriman`) -> Sub-halaman **Rincian Kendala Pengiriman** (`rincian-kendala`): Pemantauan laporan kendala lapangan dari pengirim beserta pratinjau foto bukti kendala.
8. **Catatan Aktivitas** (`catatan-aktivitas`): Audit jejak aktivitas seluruh peran dengan filter peran/modul, dialog perbandingan `Data Sebelum` vs `Data Sesudah`, dan ekspor Excel.
9. **Pengguna & Hak Akses** (`pengguna-dan-hak-akses`) -> Sub-halaman **Formulir Akun Pengguna** (`formulir-akun`): Penambahan akun baru, ubah peran, reset kata sandi sementara, dan penonaktifan akun (`aktif` / `nonaktif`).

### B. Pegawai Toko / Kasir (`kasir` - 10 Menu Utama + 12 Sub-Halaman)
Fokus pada transaksi kasir, penukaran barang, data pelanggan, penerimaan cicilan piutang, pengadaan barang ke sales pemasok, pengeluaran barang non-penjualan, master barang & barcode, serta penugasan pengiriman:
1. **Dashboard** (`dashboard`): Ringkasan transaksi kasir hari ini, penerimaan tunai/digital, kasbon baru, antrean pengajuan penukaran dari lapangan, pesanan `PO` menunggu barang/pengganti, dan daftar stok menipis.
2. **Transaksi Penjualan** (`transaksi-penjualan`): Kasir POS dengan pemindaian barcode, pemilihan multi-satuan, fitur **`Tawarkan Alternatif`** untuk barang kategori sejenis saat stok habis (`stok = 0`), validasi ketat harga tawar (`harga_modal < harga_nego <= harga_jual_awal`), metode bayar `Tunai` / `QRIS` / `Virtual Account` / `Kasbon`, serta opsi penugasan pengiriman langsung dari keranjang.
3. **Riwayat Transaksi** (`riwayat-transaksi`) -> Sub-halaman **Struk Transaksi** (`struk-transaksi`): Pencarian riwayat nota dan konfirmasi cetak ulang struk thermal.
4. **Penukaran Barang** (`penukaran-barang`) -> Sub-halaman **Detail Transaksi Asal** (`detail-transaksi-asal`): Pemeriksaan pengajuan penukaran baik dari pelanggan di toko maupun dari laporan pengirim di lapangan (`Pengajuan Penukaran`), verifikasi ketentuan penukaran (termasuk penolakan beralasan), penyesuaian stok otomatis (`Layak Jual` menambah stok kembali, `Rusak` tidak menambah stok jual), perhitungan selisih harga, dan cetak struk penukaran.
5. **Data Pelanggan** (`data-pelanggan`) -> Sub-halaman **Formulir Pelanggan** (`formulir-pelanggan`) & **Riwayat Pelanggan** (`riwayat-pelanggan`): Pengelolaan profil pelanggan proyek/perorangan, batas kasbon, dan riwayat nota per pelanggan.
6. **Pembayaran & Piutang** (`pembayaran-dan-piutang`) -> Sub-halaman **Piutang & Sisa Tagihan** (`piutang-sisa-tagihan`): Pencatatan pembayaran cicilan atau pelunasan piutang pelanggan via `Tunai` atau `Transfer Bank` (beserta unggah foto bukti transfer) dan cetak bukti pembayaran thermal.
7. **Pesanan Pembelian** (`pesanan-pembelian`) -> Sub-halaman **Formulir Pesanan** (`formulir-pesanan`), **Penerimaan Barang / Pengganti** (`penerimaan-pesanan`), & **Retur Barang ke Sales** (`retur-pesanan`):
   - Pembuatan `PO` ke sales pemasok dengan penguncian harga kesepakatan awal serta pembangkitan jadwal bayar otomatis (`Kontan` atau `Termin` 2-4 minggu).
   - Pemeriksaan fisik barang datang per baris (`Ada` / `Dicoret` dengan garis coret pada item yang belum dikirim, input jumlah datang & jumlah rusak, unggah foto surat jalan & barang rusak, kalkulasi otomatis harga jual dasar `+30%`, serta pembaruan status ke `Selesai` atau `Menunggu Pengganti`).
   - Pengajuan retur barang rusak ke sales pemasok untuk ditukar barang pengganti baru tanpa memotong nilai tagihan `PO` awal.
8. **Barang Keluar** (`barang-keluar`): Pencatatan pengeluaran stok non-penjualan (sampel proyek, pemakaian internal, barang rusak gudang) dengan dukungan pindai barcode multi-baris dan peringatan stok minimum otomatis.
9. **Barang & Stok** (`barang-dan-stok`) -> Sub-halaman **Formulir Barang** (`formulir-barang`), **Ubah Barang** (`ubah-barang`), **Formulir Batas Stok** (`formulir-batas-stok`), & **Cetak Barcode** (`cetak-barcode`): Pengelolaan katalog barang, konversi satuan beli ke satuan dasar, perhitungan otomatis harga jual awal `+30%` dari modal, pengaturan batas stok minimum, penonaktifan barang (`nonaktif`) tanpa menghapus histori transaksi, serta cetak barcode kemasan dan daftar barcode meja kasir.
10. **Penugasan Pengiriman** (`penugasan-pengiriman`) -> Sub-halaman **Formulir Penugasan Pengiriman** (`formulir-penugasan`): Penugasan kurir/armada untuk nota yang membutuhkan pengiriman ke lokasi pelanggan.

### C. Karyawan Lapangan / Pengirim (`pengirim` - 5 Menu Utama + 3 Sub-Halaman)
Fokus pada pelaksanaan pengiriman di lapangan, serah terima bukti foto, pencatatan pengajuan penukaran dari lokasi pelanggan, dan pelaporan kendala:
1. **Dashboard** (`dashboard`): Ringkasan penugasan hari ini (`Menunggu Dikirim`, `Dalam Perjalanan`, `Terkirim`, `Ada Kendala` / `Pengajuan Penukaran`) beserta pintasan aksi ke penugasan aktif.
2. **Daftar Penugasan Pengiriman** (`daftar-penugasan-pengiriman`) -> Sub-halaman **Detail Penugasan** (`detail-penugasan`): Daftar tugas pengiriman milik pengirim aktif dengan filter tanggal dan status serta rincian muatan nota.
3. **Proses Pengiriman Barang** (`proses-pengiriman-barang`): Alur bertahap pemeriksaan kelengkapan muatan di gudang (`Muat Barang & Mulai Kirim` atau `Lapor Muatan Tidak Lengkap`), konfirmasi serah terima barang di lokasi dengan unggah foto bukti penerimaan (`Terkirim`), serta formulir pencatatan `Pengajuan Penukaran` apabila pelanggan meminta tukar barang saat pengiriman berlangsung.
4. **Laporan Kendala Pengiriman** (`laporan-kendala-pengiriman`) -> Sub-halaman **Form Laporan Kendala** (`form-laporan-kendala`): Pelaporan kendala lapangan (akses jalan, armada, alamat, penerima tidak di tempat, cuaca) disertai foto bukti yang otomatis memberi tahu Kasir dan Pemilik.
5. **Riwayat Pengiriman** (`riwayat-pengiriman`) -> Sub-halaman **Detail & Bukti Penerimaan** (`detail-bukti-penerimaan`): Arsip pengiriman yang telah diselesaikan beserta pratinjau foto bukti tanda terima.

## 2. Pembaruan Skema Data Simulasi (20 Entitas ERD)

File [`../wireframe/data/mock-data.js`](../wireframe/data/mock-data.js) diperbarui mencakup seluruh 20 entitas ERD terbaru:
- Penambahan struktur pengadaan terintegrasi: `pesanan_pembelian` (`PesananPembelian`), `detail_pesanan` (`DetailPesanan`), dan `jadwal_bayar` (`PembayaranPemasok`) dengan status barang (`Menunggu Barang`, `Menunggu Pengganti`, `Selesai`) dan status bayar (`Belum Lunas`, `Lunas`, `Belum Bayar`).
- Penambahan skenario stok kosong (`brg-13` Semen Dynamix dengan `stok: 0`) untuk menguji fitur saran barang alternatif sejenis di POS, serta barang berstatus `nonaktif` (`brg-14`) dan akun pengguna berstatus `nonaktif` (`usr-06`) untuk menguji validasi akses.
- Penambahan atribut bukti foto Storage Bucket pada pratinjau wireframe (`.wf-upload-box`): `foto_surat_jalan`, `foto_retur`, `bukti_transfer_url`, `foto_bukti_url`, `foto_barang_url`, dan `foto_kendala_url`.

## 3. Peningkatan Aksesibilitas & Kepatuhan Anti-Slop

- **Kontras Teks WCAG AA (`R-25`)**: Token `--wf-text-secondary` (`#404040`) dan `--wf-text-muted` (`#595959` pada mode terang, `#b5b5b5` pada mode gelap) dipertegas sehingga rasio kontras di atas seluruh permukaan kartu maupun panel sekunder melampaui 6.0:1.
- **Landmark HTML & Gerak Tereduksi (`R-39`)**: Seluruh tampilan menyertakan landmark `<header>`, `<nav>`, `<main>`, dan `<footer>`, atribut `lang="id"`, dukungan penutupan dialog/dropdown dengan tombol `Escape`, serta aturan `@media (prefers-reduced-motion: reduce)`.
- **Kebersihan Kode & Teks (`R-02`, `antislop-code`, `stop-slop`)**: Seluruh komentar dekoratif bergaris dihapus dari CSS/JS, dan seluruh salinan antarmuka maupun dokumentasi bebas dari karakter em-dash.

## 4. Daftar File yang Diperbarui

1. [`wireframe/index.html`](../wireframe/index.html)
2. [`wireframe/css/wireframe.css`](../wireframe/css/wireframe.css)
3. [`wireframe/data/mock-data.js`](../wireframe/data/mock-data.js)
4. [`wireframe/js/state.js`](../wireframe/js/state.js)
5. [`wireframe/js/components.js`](../wireframe/js/components.js)
6. [`wireframe/js/pages-auth-dashboard.js`](../wireframe/js/pages-auth-dashboard.js)
7. [`wireframe/js/pages-master.js`](../wireframe/js/pages-master.js)
8. [`wireframe/js/pages-transaksi-kasbon.js`](../wireframe/js/pages-transaksi-kasbon.js)
9. [`wireframe/js/pages-stok-pemasok.js`](../wireframe/js/pages-stok-pemasok.js)
10. [`wireframe/js/pages-pengiriman-sistem.js`](../wireframe/js/pages-pengiriman-sistem.js)
11. [`wireframe/js/app.js`](../wireframe/js/app.js)
12. [`wireframe/panduan-gaya.html`](../wireframe/panduan-gaya.html)
13. [`wireframe/README.md`](../wireframe/README.md)
14. [`dokumentasi-wireframe/09-pembaruan-ulang-wireframe-sesuai-diagram-terbaru.md`](./09-pembaruan-ulang-wireframe-sesuai-diagram-terbaru.md)
15. [`dokumentasi-wireframe/README.md`](./README.md)
