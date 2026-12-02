# Dokumentasi Wireframe, Interactive Prototype & Panduan Gaya Figma TB Kurnia Mandiri

Folder ini (`dokumentasi-wireframe/`) berisi catatan pembuatan dan riwayat revisi khusus untuk **Low-Fidelity Grayscale Wireframe, Interactive Prototype, dan Halaman Panduan Gaya Figma** yang berada di folder [`../wireframe/`](../wireframe/README.md).

Folder ini dipisahkan dari [`../dokumentasi-sistem/`](../dokumentasi-sistem/README.md) agar dokumentasi proyek aplikasi utama tidak tercampur dengan dokumentasi tahap perancangan wireframe.

## Daftar Dokumen Wireframe

1. [**01 - Pembuatan Awal Wireframe & Interactive Prototype**](./01-wireframe-dan-interactive-prototype.md)
   - Analisis Use Case, Activity Diagram To-Be, Class Diagram, dan ERD menjadi 21 tampilan wireframe interaktif untuk 3 peran (`Pemilik`, `Kasir`, `Pengirim`) menggunakan data dummy lokal di frontend.
2. [**02 - Revisi Desain Low-Fidelity Wireframe Mengikuti Aplikasi Utama**](./02-revisi-desain-wireframe-low-fidelity.md)
   - Penyederhanaan tampilan grayscale agar bersih dari elemen dekoratif berlebih, penggantian simbol teks dengan ikon SVG, serta penerapan `CustomSelect` dan `ResponsiveTabs`.
3. [**03 - Perbaikan Sidebar, Header Setting, Wireframe Login & Responsivitas Form**](./03-perbaikan-header-login-dan-responsif-wireframe.md)
   - Penghapusan tombol `X` dan info akun di sidebar, penambahan tombol pengaturan tampilan & dropdown profil di header, penyesuaian halaman login split-screen dengan kotak gambar garis silang, serta perbaikan grid form 2 kolom.
4. [**04 - Penyelarasan Katalog & Keranjang POS, TablePagination, dan Responsif Desktop**](./04-penyelarasan-pos-pagination-dan-responsif-desktop.md)
   - Penyelarasan tinggi kartu katalog dan keranjang di halaman POS, penambahan `TablePagination` interaktif, serta perapian tata letak desktop.
5. [**05 - Perbaikan Tata Letak Tabel Lebar Penuh & Konsistensi Paginasi**](./05-perbaikan-layout-tabel-dan-konsistensi-paginasi.md)
   - Penghapusan paginasi pada katalog kasir POS, pelebaran tabel di halaman Dashboard dan Stok Minimum & Restok menjadi 100% lebar penuh, penyeragaman paginasi di halaman Penukaran Barang, serta penghapusan item `Pengaturan Akun` pada dropdown profil header.
6. [**06 - Pembuatan Halaman Panduan Gaya (`panduan-gaya.html`) & Katalog Dropdown Terbuka untuk Figma**](./06-panduan-gaya-komponen-dan-aset-figma.md)
   - Pembuatan halaman mandiri `wireframe/panduan-gaya.html` yang menampilkan palet warna, ukuran teks `Plus Jakarta Sans`, lencana status, tombol, dan seluruh komponen dropdown dalam kondisi terbuka statis agar terbaca penuh oleh ekstensi browser-ke-Figma.
7. [**07 - Penyederhanaan Teks Halaman Panduan Gaya Sesuai Aturan Anti-Slop**](./07-penyederhanaan-teks-panduan-gaya-anti-slop.md)
   - Pemangkasan paragraf penjelasan berlebih, nomor teknis, dan lencana kategori pada `wireframe/panduan-gaya.html` agar bersih seperti contoh panduan gaya referensi.
8. [**08 - Penyesuaian Wireframe dengan Dokumen SRS v1.0 & SDD v1.0**](./08-penyesuaian-wireframe-dengan-srs-dan-sdd.md)
   - Pembatasan tab `Persetujuan Kasbon` khusus untuk Pemilik/Admin (`UC-05` vs `UC-19`), penyeragaman status pengiriman menjadi `Menunggu Dikirim`, `Dalam Perjalanan`, `Selesai`, dan `Ada Kendala` sesuai SRS Bab 7.1, penyeragaman seluruh nama menu sidebar dengan judul `<h1>` dan breadcrumb halaman konten, serta perbaikan tinggi katalog POS saat opsi kirim barang dicentang.
9. [**09 - Pembaruan Ulang Wireframe Sesuai Diagram Terbaru (3 Peran & 20 Entitas ERD)**](./09-pembaruan-ulang-wireframe-sesuai-diagram-terbaru.md)
   - Pemisahan penuh menu, sub-halaman, dan hak akses antara Pemilik/Admin (pemantauan, persetujuan kasbon, pembayaran termin pemasok, audit log, dan akun), Kasir (POS dengan saran alternatif stok kosong, penukaran barang, pesanan pembelian ke sales pemasok, penerimaan/retur barang, barang keluar, master barang & pelanggan, piutang, dan penugasan kirim), serta Pengirim (daftar tugas, proses kirim & pengajuan penukaran lapangan, kendala, dan riwayat bukti terima) sesuai `Diagram CV Kurnia Mandiri.drawio`.
10. [**10 - Perbaikan Placeholder Login, Kesejajaran Responsif Form & Dropdown Tabel, serta Komponen `CustomDatePicker`**](./10-perbaikan-placeholder-login-responsif-form-dan-datepicker.md)
    - Pemendekan placeholder nama pengguna pada halaman Login, perbaikan kesejajaran vertikal baris form 2/3 kolom yang memiliki teks bantu (`.wf-hint`), perbaikan menu `CustomSelect` agar tidak terpotong di dalam daftar item `Formulir Pesanan` dan `Barang Keluar`, serta penggantian `<input type="date">` bawaan peramban menjadi kalender kustom `CustomDatePicker` bergaya wireframe.
11. [**11 - Perbaikan Susunan Satu Baris Filter Desktop & Arah Buka Atas `CustomDatePicker`**](./11-perbaikan-baris-filter-desktop-dan-arah-buka-datepicker.md)
    - Perbaikan spesifisitas CSS `.wf-header-filters` dan `.wf-filter-bar` agar deretan filter selalu sejajar satu baris di desktop (`>= 1024px`) dan hanya tersusun atas-bawah di layar kecil (`< 1024px`: ponsel 4-7 inci, tablet, dan iPad), serta penambahan `placement="top"` pada kalender `Tanggal Pembayaran` agar tidak keluar melewati batas bawah kartu `Formulir Pembayaran Tagihan Pemasok`.
