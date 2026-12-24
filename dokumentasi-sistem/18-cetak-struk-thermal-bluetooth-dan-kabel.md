# 18 - Cetak Struk Thermal lewat Bluetooth dan Kabel USB

Dokumen ini mencatat perubahan tombol **Cetak Ulang Struk (Thermal)** di halaman Struk Transaksi (`/transaksi`) dan perbaikan popup Midtrans Snap.

## 1. Alur Cetak Struk Baru

1. Kasir menekan **Cetak Ulang Struk (Thermal)**.
2. Sistem terlebih dahulu membuka modal **Pilih Printer Struk** berisi 3 opsi:
   - **Cetak via Printer Bluetooth**: membuka jendela penyandingan Bluetooth browser (Web Bluetooth), lalu mengirim struk dalam format ESC/POS (lebar 32 karakter untuk kertas 58 mm) dan memotong kertas otomatis.
   - **Cetak via Printer Kabel (USB)**: membuka daftar perangkat USB yang tersambung (WebUSB) lalu mengirim struk ESC/POS ke printer.
   - **Cetak lewat Menu Print / Simpan PDF**: membuka menu Print standar browser (`window.print()`) untuk mencetak lewat printer yang drivernya sudah terpasang di Windows/komputer atau menyimpan struk sebagai PDF.
3. Jika pencarian Bluetooth atau USB dibatalkan maupun gagal, modal **Pilih Printer Struk** tetap terbuka beserta pesan panduan agar kasir bisa memilih jalur lain.
4. Jika printer USB sudah dipakai driver Windows (antarmuka tidak bisa diklaim), dialog menyarankan memakai pilihan **Cetak lewat Menu Print / Simpan PDF**.

## 2. Berkas yang Diubah

| Berkas | Perubahan |
| :--- | :--- |
| [`components/transaksi/cetak-thermal.ts`](../components/transaksi/cetak-thermal.ts) | Berkas baru. Penyusun perintah ESC/POS dari `TransaksiRow`, fungsi `cetakLewatBluetooth` dan `cetakLewatUsb`, serta deteksi pembatalan pemilihan perangkat. |
| [`components/transaksi/komponen/TombolCetakThermal.tsx`](../components/transaksi/komponen/TombolCetakThermal.tsx) | Berkas baru. Tombol cetak, pesan berhasil, dan dialog pilihan printer (Bluetooth, USB, dialog browser). |
| [`components/transaksi/TransaksiPage.tsx`](../components/transaksi/TransaksiPage.tsx) | Tombol `window.print()` lama diganti `TombolCetakThermal`. |
| [`components/transaksi/use-transaksi.ts`](../components/transaksi/use-transaksi.ts) | Menutup popup Midtrans Snap (`onClose`, `onPending`, `onError`) tidak lagi memunculkan modal cadangan **Pembayaran Non-Tunai Midtrans**. Modal cadangan hanya tampil bila skrip Snap gagal dimuat. |
| [`components/transaksi/layanan-transaksi.ts`](../components/transaksi/layanan-transaksi.ts) | `simpanTransaksiKeDatabase` kini mengambil relasi `pengguna:pengguna_id(nama)` dan `pelanggan:pelanggan_id(nama, alamat)` serta mengisi `pengguna` pada `fullStruk` agar nama kasir langsung muncul setelah checkout POS. |

## 3. Perapian Tampilan Struk 58 mm

- Isi struk di [`ModalStrukTransaksi.tsx`](../components/transaksi/komponen/ModalStrukTransaksi.tsx) dikunci selebar 32 karakter (`w-[32ch]`), sama dengan lebar cetak kertas 58 mm. Garis `=` dan `-` kini pas selebar isi, judul toko tetap di tengah.
- Baris info nota memakai kolom label tetap (`11ch`) sehingga titik dua sejajar. Baris ringkasan memakai kolom `14ch` dengan nominal rata kanan.
- Tiap barang tampil dua baris: nama barang, lalu `jumlah satuan x harga` di kiri dan subtotal rata kanan.
- Saat dicetak lewat dialog browser, ukuran huruf diatur `2.4mm` dan halaman memakai `@page { size: 58mm auto; margin: 0; }` agar isi tidak terpotong.
- Nama kasir dan pelanggan langsung memakai `strukTrx.pengguna?.nama` dan `strukTrx.pelanggan?.nama` dari database tanpa nama cadangan.
- Format cetak ESC/POS (Bluetooth dan USB) di [`cetak-thermal.ts`](../components/transaksi/cetak-thermal.ts) disamakan dengan pratinjau ini.

## 4. Batasan

- Web Bluetooth dan WebUSB hanya berjalan di **Chrome** atau **Edge** (desktop dan Android) pada alamat `https` atau `localhost`. Firefox dan Safari langsung diarahkan ke dialog pilihan printer.
- Printer Bluetooth klasik (SPP) yang tidak mendukung BLE tidak muncul di pencarian Web Bluetooth. Untuk printer jenis ini gunakan kabel USB atau dialog cetak browser.
- Logika transaksi, skema database, dan endpoint API tidak berubah.
