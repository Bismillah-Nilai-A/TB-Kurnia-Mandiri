// Pengelolaan state memori sesi dan pemisahan hak akses 3 peran sesuai diagram terbaru.

(function () {
  const STORAGE_KEY = "tbkm_wireframe_prototype_state_v5";

  function cloneInitialData() {
    return JSON.parse(JSON.stringify(window.WF_INITIAL_DATA));
  }

  function loadStore() {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      // Abaikan jika sessionStorage dibatasi peramban.
    }
    return cloneInitialData();
  }

  function saveStore() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(window.WF.db));
    } catch (e) {
      // Abaikan jika sessionStorage penuh atau diblokir.
    }
  }

  // Struktur menu terpisah per peran sesuai Struktur Navigasi Pemilik, Kasir, dan Pengirim.
  const MENU_GROUPS = [
    {
      label: "Utama",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          page: "dashboard",
          roles: ["admin", "kasir", "pengirim"],
        },
      ],
    },
    {
      label: "Pemantauan Toko",
      items: [
        {
          id: "grup-admin-pantau",
          label: "Stok, Penjualan & Pesanan",
          roles: ["admin"],
          children: [
            { page: "stok-barang", label: "Stok Barang", roles: ["admin"] },
            { page: "riwayat-transaksi", label: "Riwayat Transaksi", roles: ["admin"] },
            { page: "laporan-pesanan", label: "Laporan Pesanan", roles: ["admin"] },
          ],
        },
      ],
    },
    {
      label: "Keuangan & Persetujuan",
      items: [
        {
          id: "grup-admin-keuangan",
          label: "Hutang & Piutang",
          roles: ["admin"],
          children: [
            { page: "hutang-pemasok", label: "Hutang Pemasok", roles: ["admin"] },
            { page: "piutang-pelanggan", label: "Piutang Pelanggan", roles: ["admin"] },
          ],
        },
      ],
    },
    {
      label: "Pengawasan & Sistem",
      items: [
        {
          id: "grup-admin-sistem",
          label: "Kendala, Audit & Akun",
          roles: ["admin"],
          children: [
            { page: "kendala-pengiriman", label: "Kendala Pengiriman", roles: ["admin"] },
            { page: "catatan-aktivitas", label: "Catatan Aktivitas", roles: ["admin"] },
            { page: "pengguna-dan-hak-akses", label: "Pengguna & Hak Akses", roles: ["admin"] },
          ],
        },
      ],
    },
    {
      label: "Penjualan & Kasir",
      items: [
        {
          id: "grup-kasir-penjualan",
          label: "Kasir & Transaksi",
          roles: ["kasir"],
          children: [
            { page: "transaksi-penjualan", label: "Transaksi Penjualan", roles: ["kasir"] },
            { page: "riwayat-transaksi", label: "Riwayat Transaksi", roles: ["kasir"] },
            { page: "penukaran-barang", label: "Penukaran Barang", roles: ["kasir"] },
          ],
        },
        {
          id: "grup-kasir-pelanggan",
          label: "Pelanggan & Piutang",
          roles: ["kasir"],
          children: [
            { page: "data-pelanggan", label: "Data Pelanggan", roles: ["kasir"] },
            { page: "pembayaran-dan-piutang", label: "Pembayaran & Piutang", roles: ["kasir"] },
          ],
        },
      ],
    },
    {
      label: "Persediaan & Pembelian",
      items: [
        {
          id: "grup-kasir-gudang",
          label: "Pesanan & Gudang",
          roles: ["kasir"],
          children: [
            { page: "pesanan-pembelian", label: "Pesanan Pembelian", roles: ["kasir"] },
            { page: "barang-keluar", label: "Barang Keluar", roles: ["kasir"] },
            { page: "barang-dan-stok", label: "Barang & Stok", roles: ["kasir"] },
          ],
        },
      ],
    },
    {
      label: "Koordinasi Kirim",
      items: [
        {
          id: "grup-kasir-kirim",
          label: "Penugasan Armada",
          roles: ["kasir"],
          children: [
            { page: "penugasan-pengiriman", label: "Penugasan Pengiriman", roles: ["kasir"] },
          ],
        },
      ],
    },
    {
      label: "Operasional Lapangan",
      items: [
        {
          id: "grup-pengirim-tugas",
          label: "Pengiriman Barang",
          roles: ["pengirim"],
          children: [
            {
              page: "daftar-penugasan-pengiriman",
              label: "Daftar Penugasan Pengiriman",
              roles: ["pengirim"],
            },
            {
              page: "proses-pengiriman-barang",
              label: "Proses Pengiriman Barang",
              roles: ["pengirim"],
            },
            {
              page: "laporan-kendala-pengiriman",
              label: "Laporan Kendala Pengiriman",
              roles: ["pengirim"],
            },
            {
              page: "riwayat-pengiriman",
              label: "Riwayat Pengiriman",
              roles: ["pengirim"],
            },
          ],
        },
      ],
    },
  ];

  // Hak akses per rute halaman utama maupun sub-halaman sesuai pemisahan aktor.
  const PAGE_ACCESS = {
    login: ["admin", "kasir", "pengirim"],
    dashboard: ["admin", "kasir", "pengirim"],

    // Halaman Pemilik / Admin
    "stok-barang": ["admin"],
    "laporan-pesanan": ["admin"],
    "rincian-pesanan": ["admin"],
    "hutang-pemasok": ["admin"],
    "pembayaran-tagihan-pemasok": ["admin"],
    "piutang-pelanggan": ["admin"],
    "rincian-kasbon": ["admin"],
    "kendala-pengiriman": ["admin"],
    "rincian-kendala": ["admin"],
    "catatan-aktivitas": ["admin"],
    "pengguna-dan-hak-akses": ["admin"],
    "formulir-akun": ["admin"],

    // Halaman bersama dengan perilaku sesuai peran (Admin hanya lihat + ekspor, Kasir cetak ulang struk)
    "riwayat-transaksi": ["admin", "kasir"],

    // Halaman Pegawai Toko / Kasir
    "transaksi-penjualan": ["kasir"],
    "struk-transaksi": ["kasir"],
    "pesanan-pembelian": ["kasir"],
    "formulir-pesanan": ["kasir"],
    "penerimaan-pesanan": ["kasir"],
    "retur-pesanan": ["kasir"],
    "barang-keluar": ["kasir"],
    "barang-dan-stok": ["kasir"],
    "formulir-barang": ["kasir"],
    "ubah-barang": ["kasir"],
    "formulir-batas-stok": ["kasir"],
    "cetak-barcode": ["kasir"],
    "data-pelanggan": ["kasir"],
    "formulir-pelanggan": ["kasir"],
    "riwayat-pelanggan": ["kasir"],
    "pembayaran-dan-piutang": ["kasir"],
    "piutang-sisa-tagihan": ["kasir"],
    "penugasan-pengiriman": ["kasir"],
    "formulir-penugasan": ["kasir"],
    "penukaran-barang": ["kasir"],
    "detail-transaksi-asal": ["kasir"],

    // Halaman Karyawan Lapangan / Pengirim
    "daftar-penugasan-pengiriman": ["pengirim"],
    "detail-penugasan": ["pengirim"],
    "proses-pengiriman-barang": ["pengirim"],
    "laporan-kendala-pengiriman": ["pengirim"],
    "form-laporan-kendala": ["pengirim"],
    "riwayat-pengiriman": ["pengirim"],
    "detail-bukti-penerimaan": ["pengirim"],
  };

  const ROLE_LABELS = {
    admin: "Pemilik / Admin",
    kasir: "Pegawai Toko (Kasir)",
    pengirim: "Karyawan Lapangan (Pengirim)",
  };

  window.WF = {
    db: loadStore(),
    MENU_GROUPS: MENU_GROUPS,
    PAGE_ACCESS: PAGE_ACCESS,
    ROLE_LABELS: ROLE_LABELS,

    ui: {
      currentUser: null,
      currentPage: "login",
      pageParams: {},
      loginSelectedRole: "admin",
      loginError: "",
      sidebarCollapsed: false,
      sidebarMobileOpen: false,
      openGroups: {
        Utama: true,
        "Pemantauan Toko": true,
        "Keuangan & Persetujuan": true,
        "Pengawasan & Sistem": true,
        "Penjualan & Kasir": true,
        "Persediaan & Pembelian": true,
        "Koordinasi Kirim": true,
        "Operasional Lapangan": true,
      },
      openSubMenus: {
        "grup-admin-pantau": true,
        "grup-admin-keuangan": true,
        "grup-admin-sistem": true,
        "grup-kasir-penjualan": true,
        "grup-kasir-pelanggan": true,
        "grup-kasir-gudang": true,
        "grup-kasir-kirim": true,
        "grup-pengirim-tugas": true,
      },
      headerSearch: "",
      headerSearchOpen: false,
      notifDropdownOpen: false,
      skinDropdownOpen: false,
      profileDropdownOpen: false,
      skinMode: "light",
      sidebarSkin: "default",
      textSize: "sedang",
      openSelectId: null,
      openDatePickerId: null,
      datePickerView: {},
      bayarPemasokTanggal: "2026-01-24",
      flashMessage: "",
      modal: null,
      receiptModal: null,

      pos: {
        search: "",
        kategori: "SEMUA",
        altBarangId: "",
        cart: [
          {
            barang_id: "brg-01",
            satuan_barang_id: "sat-01a",
            jumlah: 2,
            harga_nego_input: "",
          },
        ],
        pelanggan_id: "pel-01",
        jenis_pembayaran: "tunai",
        uang_diterima: "",
        perlu_dikirim: false,
        alamat_kirim: "",
        pengirim_id: "usr-03",
      },

      poDraft: {
        nama_sales: "",
        pemasok_id: "sup-01",
        jenis_bayar: "Termin",
        jumlah_termin: "4",
        items: [
          {
            barang_id: "brg-02",
            jumlah_pesan: 2,
            harga_beli: 2200000,
          },
        ],
      },

      receiveDraft: {
        pesanan_id: "po-01",
        no_surat_jalan: "SJ-3RODA-20260124",
        nama_pengantar: "Maman Abdurrahman",
        keterangan: "",
        foto_surat_jalan: "foto-surat-jalan-po01.jpg",
        foto_rusak: "foto-barang-rusak-po01.jpg",
        items: [],
      },

      returDraft: {
        pesanan_id: "po-03",
        detail_id: "dp-03a",
        jumlah_retur: 2,
        alasan_retur: "",
        komplain_sales: "",
        foto_retur: "foto-retur-pipa-po03.jpg",
      },

      barangKeluarDraft: {
        tujuan: "",
        alasan: "",
        items: [
          {
            barang_id: "brg-02",
            jumlah: 1,
          },
        ],
      },

      penukaranDraft: {
        penukaran_id: "",
        transaksi_id: "trx-09",
        memenuhi_ketentuan: "ya",
        alasan_penolakan: "",
        kondisi_barang: "Rusak",
        barang_asal: "Keramik Lantai Roman 40x40 Putih Polos (3 Dus)",
        nilai_barang_asal: 216000,
        barang_pengganti_id: "brg-09",
        jumlah_pengganti: 3,
        nominal_dibayar: 0,
        alasan_penukaran: "3 dus keramik pecah sudut saat diperiksa mandor di lokasi proyek",
      },

      piutangForm: {
        metode: "Tunai",
        nominal: "",
        bukti_transfer_url: "bukti-transfer-piutang.jpg",
        cetak_struk: true,
      },

      prosesKirim: {
        pengiriman_id: "krm-01",
        foto_bukti_url: "foto-serah-terima-lapangan.jpg",
        alasan_penukaran: "",
        foto_barang_url: "foto-barang-tukar-lapangan.jpg",
      },

      pagination: {
        stokAdmin: { page: 1, pageSize: 5 },
        barangKasir: { page: 1, pageSize: 5 },
        batasStok: { page: 1, pageSize: 6 },
        pelanggan: { page: 1, pageSize: 5 },
        riwayat: { page: 1, pageSize: 5 },
        penukaran: { page: 1, pageSize: 5 },
        piutangAdmin: { page: 1, pageSize: 5 },
        kasbonAdmin: { page: 1, pageSize: 5 },
        piutangKasir: { page: 1, pageSize: 5 },
        pesananKasir: { page: 1, pageSize: 5 },
        laporanPesanan: { page: 1, pageSize: 5 },
        hutangPemasok: { page: 1, pageSize: 5 },
        barangKeluar: { page: 1, pageSize: 5 },
        penugasanKasir: { page: 1, pageSize: 5 },
        penugasanPengirim: { page: 1, pageSize: 5 },
        kendalaAdmin: { page: 1, pageSize: 5 },
        kendalaPengirim: { page: 1, pageSize: 5 },
        riwayatKirim: { page: 1, pageSize: 5 },
        pengguna: { page: 1, pageSize: 5 },
        catatanAktivitas: { page: 1, pageSize: 5 },
      },

      filters: {
        barangSearch: "",
        barangKategori: "SEMUA",
        barangStatus: "SEMUA",
        pelangganSearch: "",
        pelangganJenis: "SEMUA",
        piutangSearch: "",
        piutangTab: "kasbon",
        pesananStatusBarang: "SEMUA",
        pesananStatusBayar: "SEMUA",
        hutangStatus: "SEMUA",
        riwayatSearch: "",
        riwayatPelanggan: "SEMUA",
        riwayatStatus: "SEMUA",
        riwayatPeriode: "SEMUA",
        penukaranStatus: "SEMUA",
        pengirimanStatus: "SEMUA",
        pengirimanTanggal: "",
        riwayatKirimPeriode: "SEMUA",
        riwayatKirimStatus: "SEMUA",
        logRole: "SEMUA",
        logModul: "SEMUA",
        logSearch: "",
      },
    },

    save: saveStore,

    resetAllData: function () {
      window.WF.db = cloneInitialData();
      saveStore();
      window.WF.setFlash("Seluruh data simulasi berhasil dikembalikan ke kondisi awal.");
      window.WF.render();
    },

    formatRupiah: function (num) {
      const n = Number(num) || 0;
      return "Rp " + n.toLocaleString("id-ID");
    },

    nowString: function () {
      const d = new Date();
      const pad = function (v) {
        return String(v).padStart(2, "0");
      };
      return (
        d.getFullYear() +
        "-" +
        pad(d.getMonth() + 1) +
        "-" +
        pad(d.getDate()) +
        " " +
        pad(d.getHours()) +
        ":" +
        pad(d.getMinutes())
      );
    },

    todayDate: function () {
      return window.WF.nowString().slice(0, 10);
    },

    canAccess: function (page, role) {
      const r = role || (window.WF.ui.currentUser && window.WF.ui.currentUser.role);
      if (!r) return page === "login";
      const allowed = PAGE_ACCESS[page] || [];
      return allowed.indexOf(r) !== -1;
    },

    setFlash: function (msg) {
      window.WF.ui.flashMessage = msg;
    },

    recordLog: function (modul, aktivitas, dataSebelum, dataSesudah) {
      const u = window.WF.ui.currentUser;
      const roleName = u
        ? u.role === "admin"
          ? "Pemilik"
          : u.role === "kasir"
            ? "Kasir"
            : "Pengirim"
        : "Sistem";
      window.WF.db.log_aktivitas.unshift({
        id_log: "log-" + Date.now() + "-" + Math.floor(Math.random() * 100),
        pengguna_id: u ? u.id_pengguna : "sys",
        nama_pengguna: u ? u.nama : "Sistem",
        peran: roleName,
        modul: modul,
        aktivitas: aktivitas,
        data_sebelum: dataSebelum || "-",
        data_sesudah: dataSesudah || "-",
        waktu: window.WF.nowString(),
      });
      saveStore();
    },

    pushNotif: function (jenis, penerima, saluran, pesan) {
      window.WF.db.notifikasi.unshift({
        id_notifikasi: "ntf-" + Date.now() + "-" + Math.floor(Math.random() * 100),
        jenis: jenis,
        penerima: penerima,
        saluran: saluran,
        pesan: pesan,
        status_kirim: "terkirim",
        waktu: window.WF.nowString(),
        dibaca: false,
      });
      saveStore();
    },

    navigate: function (page, params) {
      if (page !== "login" && !window.WF.ui.currentUser) {
        window.WF.ui.currentPage = "login";
        window.WF.render();
        return;
      }
      window.WF.ui.currentPage = page;
      window.WF.ui.pageParams = params || {};
      window.WF.ui.sidebarMobileOpen = false;
      window.WF.ui.headerSearchOpen = false;
      window.WF.ui.notifDropdownOpen = false;
      window.WF.ui.skinDropdownOpen = false;
      window.WF.ui.profileDropdownOpen = false;
      window.WF.ui.openSelectId = null;
      window.WF.ui.openDatePickerId = null;
      window.scrollTo(0, 0);
      window.WF.render();
    },

    openModal: function (config) {
      window.WF.ui.modal = config;
      window.WF.render();
    },

    closeModal: function () {
      window.WF.ui.modal = null;
      window.WF.render();
    },

    openReceipt: function (title, lines) {
      window.WF.ui.receiptModal = { title: title, lines: lines };
      window.WF.render();
    },

    closeReceipt: function () {
      window.WF.ui.receiptModal = null;
      window.WF.render();
    },
  };
})();
