# 11 - Perbaikan Susunan Satu Baris Filter Desktop & Arah Buka Atas `CustomDatePicker`

Dokumen ini mencatat perbaikan lanjutan pada **Low-Fidelity Grayscale Wireframe & Interactive Prototype** di folder [`../wireframe/`](../wireframe/README.md) untuk memastikan deretan filter tidak menumpuk atas-bawah pada layar desktop serta panel kalender `CustomDatePicker` tidak keluar melewati batas bawah kartu `Formulir Pembayaran Tagihan Pemasok`.

## 1. Rincian Perbaikan

### A. Susunan Filter Satu Baris pada Desktop & Tumpuk Atas-Bawah Khusus Layar Kecil (`< 1024px`)
- **Penyebab sebelumnya**: Pada `wireframe/css/wireframe.css`, selektor `.wf-header-filters > *` berada di atas aturan `.wf-custom-select { width: 100%; }` dan `.wf-datepicker { width: 100%; }` dengan spesifisitas setara `(0, 1, 0)`. Akibatnya nilai `width: 100%` menimpa lebar filter dan membuat dua dropdown (`Semua Status Barang` + `Semua Status Bayar`, `Semua Tanggal` + `Semua Status`, `Semua Periode` + `Semua Status Pengiriman`) terlipat menjadi dua baris atas-bawah di layar desktop.
- **Perbaikan**:
  - **Layar Kecil (`< 1024px`: ponsel 4-7 inci, tablet, dan iPad)**: `.wf-filter-bar` dan `.wf-header-filters` menggunakan `flex-direction: column; width: 100%;` sehingga input pencarian, dropdown, dan pemilih tanggal tersusun rapi atas-bawah memenuhi lebar kartu.
  - **Layar Desktop (`>= 1024px`)**: `.wf-filter-bar` dan `.wf-header-filters` menggunakan `flex-direction: row; flex-wrap: nowrap; align-items: center;`, disertai selektor `.wf-header-filters > .wf-custom-select, .wf-header-filters > .wf-datepicker { width: 205px; flex: 0 0 205px; }` di bagian akhir stylesheet agar seluruh filter selalu sejajar satu baris horizontal di sebelah kanan judul kartu.

### B. Arah Buka Kalender ke Atas (`placement="top"`) pada `Formulir Pembayaran Tagihan Pemasok`
- **Penyebab sebelumnya**: Kartu `Formulir Pembayaran Tagihan Pemasok` berada di bagian paling bawah halaman `pembayaran-tagihan-pemasok`. Ketika `Tanggal Pembayaran` membuka panel kalender ke arah bawah (`top: calc(100% + 6px)`), kotak kalender menembus keluar melewati batas bawah kartu, menutupi tombol `Simpan Pembayaran & Perbarui Sisa Hutang`, dan mentok di tepi bawah jendela peramban.
- **Perbaikan**:
  - Menambahkan opsi `placement: "top"` (`.wf-datepicker-top`) pada `window.WFUI.customDatePicker` di [`../wireframe/js/components.js`](../wireframe/js/components.js) dan [`../wireframe/css/wireframe.css`](../wireframe/css/wireframe.css) (`top: auto; bottom: calc(100% + 6px);`), sejalan dengan pola `placement="top"` pada `TablePagination`.
  - Memadatkan tinggi sel tanggal kalender (`.wf-dp-day { height: 30px; }`, `padding: 12px`, `width: 292px`) sesuai proporsi `.sg-calendar` pada panduan gaya, lalu memasang `placement: "top"` dan `alignRight: true` pada `#f-byr-tanggal` di [`../wireframe/js/pages-stok-pemasok.js`](../wireframe/js/pages-stok-pemasok.js). Kini kalender terbuka ke arah atas di sisi dalam kanan kartu tanpa melewati batas bawah kartu dan tanpa menutupi tombol simpan.

## 2. Daftar File yang Diperbarui

1. [`wireframe/css/wireframe.css`](../wireframe/css/wireframe.css)
2. [`wireframe/js/components.js`](../wireframe/js/components.js)
3. [`wireframe/js/pages-stok-pemasok.js`](../wireframe/js/pages-stok-pemasok.js)
4. [`dokumentasi-wireframe/11-perbaikan-baris-filter-desktop-dan-arah-buka-datepicker.md`](./11-perbaikan-baris-filter-desktop-dan-arah-buka-datepicker.md)
5. [`dokumentasi-wireframe/README.md`](./README.md)
