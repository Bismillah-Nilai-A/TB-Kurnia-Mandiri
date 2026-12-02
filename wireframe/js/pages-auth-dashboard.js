// Halaman Masuk (Login) dan tiga tampilan Dashboard terpisah untuk Pemilik, Kasir, dan Pengirim.

(function () {
  const esc = window.WFUI.esc;
  const icon = window.WFUI.icon;

  function renderLoginPage() {
    const selectedRole = window.WF.ui.loginSelectedRole || "admin";
    const err = window.WF.ui.loginError || "";
    const isDark = window.WF.ui.skinMode === "dark";

    const roleTabs = [
      { id: "admin", label: "Pemilik", iconName: "shield" },
      { id: "kasir", label: "Kasir", iconName: "user-check" },
      { id: "pengirim", label: "Pengirim", iconName: "truck" },
    ];

    const tabsHtml = roleTabs
      .map(function (r) {
        const active = selectedRole === r.id;
        return (
          '<button type="button" class="wf-role-tab" data-select-login-role="' +
          esc(r.id) +
          '" aria-pressed="' +
          (active ? "true" : "false") +
          '">' +
          icon(r.iconName, "wf-icon-sm") +
          "<span>" +
          esc(r.label) +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    return (
      '<main class="wf-login-stage">' +
      '<div class="wf-login-card">' +
      '<section class="wf-login-form-panel" aria-labelledby="wf-login-heading">' +
      "<div>" +
      '<header class="wf-brand-header">' +
      '<div class="wf-brand-wordmark">' +
      "<span>Kurnia Mandiri</span>" +
      '<span class="wf-brand-dot" aria-hidden="true"></span>' +
      "</div>" +
      "</header>" +
      '<h1 id="wf-login-heading" style="margin:20px 0 18px;font-size:1.625rem;font-weight:700;letter-spacing:-0.02em;">Masuk Akun</h1>' +
      '<form id="wf-login-form" class="wf-stack" novalidate>' +
      "<div>" +
      '<span id="wf-role-ctx-label" class="wf-sr-only">Pilih peran pengguna</span>' +
      '<div class="wf-role-tabs" role="group" aria-labelledby="wf-role-ctx-label">' +
      tabsHtml +
      "</div>" +
      "</div>" +
      (err
        ? '<div class="wf-alert" role="alert"><span style="display:inline-flex;align-items:center;gap:8px;">' +
          icon("alert", "wf-icon-sm") +
          "<span>" +
          esc(err) +
          "</span></span></div>"
        : "") +
      '<div class="wf-field">' +
      '<label for="wf-login-username" class="wf-label">Nama Pengguna</label>' +
      '<div class="wf-input-group">' +
      '<span class="wf-input-icon-left">' +
      icon("user", "wf-icon-sm") +
      "</span>" +
      '<input id="wf-login-username" name="username" type="text" class="wf-input wf-input-has-left" placeholder="Masukkan nama pengguna" value="" autocomplete="off" required />' +
      "</div>" +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="wf-login-password" class="wf-label">Kata Sandi</label>' +
      '<div class="wf-input-group">' +
      '<span class="wf-input-icon-left">' +
      icon("lock", "wf-icon-sm") +
      "</span>" +
      '<input id="wf-login-password" name="password" type="password" class="wf-input wf-input-has-left wf-input-has-right" placeholder="Masukkan kata sandi" value="" autocomplete="off" required />' +
      '<button type="button" class="wf-input-btn-right" data-action="toggle-login-password" aria-label="Tampilkan atau sembunyikan kata sandi">' +
      icon("eye", "wf-icon-sm") +
      "</button>" +
      "</div>" +
      "</div>" +
      '<button type="submit" class="wf-btn wf-btn-primary" style="width:100%;margin-top:4px;">' +
      icon("log-in", "wf-icon-sm") +
      "<span>Masuk ke Sistem</span>" +
      "</button>" +
      "</form>" +
      "</div>" +
      '<footer style="margin-top:28px;padding-top:16px;border-top:1px solid var(--wf-border);display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:0.875rem;color:var(--wf-text-muted);">' +
      "<span>&copy; 2026 CV Kurnia Mandiri</span>" +
      '<button type="button" class="wf-icon-btn" style="border:1px solid var(--wf-border-input);background:var(--wf-surface-subtle);" data-action="toggle-skin-mode" aria-label="Ganti mode tampilan" title="' +
      (isDark ? "Mode Terang" : "Mode Gelap") +
      '">' +
      icon(isDark ? "sun" : "moon", "wf-icon-sm") +
      "</button>" +
      "</footer>" +
      "</section>" +
      '<aside class="wf-login-visual-panel" aria-label="Identitas Toko CV Kurnia Mandiri">' +
      '<div class="wf-login-image-wireframe">' +
      '<svg class="wf-wireframe-cross" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<line x1="0" y1="0" x2="100" y2="100" vector-effect="non-scaling-stroke"></line>' +
      '<line x1="100" y1="0" x2="0" y2="100" vector-effect="non-scaling-stroke"></line>' +
      "</svg>" +
      '<div class="wf-wireframe-image-badge" aria-hidden="true">' +
      icon("image", "wf-icon-lg") +
      "</div>" +
      "</div>" +
      '<div class="wf-login-caption">' +
      '<h2 style="margin:0;font-size:1rem;font-weight:600;color:var(--wf-text);">CV Kurnia Mandiri</h2>' +
      '<p style="margin:2px 0 0;font-size:0.875rem;color:var(--wf-text-muted);">Toko Bahan Bangunan</p>' +
      "</div>" +
      "</aside>" +
      "</div>" +
      "</main>"
    );
  }

  function renderDashboardPage() {
    const u = window.WF.ui.currentUser;
    const role = u ? u.role : "admin";
    const db = window.WF.db;

    const totalPenjualan = db.transaksi.reduce(function (acc, t) {
      return acc + (Number(t.total) || 0);
    }, 0);
    const barangAktif = db.barang.filter(function (b) {
      return b.status !== "nonaktif";
    });
    const stokMenipis = barangAktif.filter(function (b) {
      return Number(b.stok) <= Number(b.stok_minimum);
    });
    const totalPiutang = db.pelanggan.reduce(function (acc, p) {
      return acc + (Number(p.sisa_piutang) || 0);
    }, 0);
    const kasbonMenunggu = db.kasbon.filter(function (k) {
      return k.status === "menunggu";
    });
    const pesananMenunggu = db.pesanan_pembelian.filter(function (p) {
      return p.status_barang !== "Selesai";
    });
    const totalHutangPemasok = db.pesanan_pembelian.reduce(function (acc, p) {
      return acc + (Number(p.sisa_tagihan) || 0);
    }, 0);

    // Dashboard Karyawan Lapangan / Pengirim
    if (role === "pengirim") {
      const daftarKirim = db.pengiriman;
      const menungguMuat = daftarKirim.filter(function (k) {
        return k.status === "Menunggu Dikirim";
      }).length;
      const dalamPerjalanan = daftarKirim.filter(function (k) {
        return k.status === "Dalam Perjalanan";
      }).length;
      const terkirimCount = daftarKirim.filter(function (k) {
        return k.status === "Terkirim";
      }).length;

      return (
        window.WFUI.pageHeader(
          [{ label: "Utama" }, { label: "Dashboard" }],
          "Dashboard Pengirim",
          '<button type="button" class="wf-btn" data-nav="dashboard">' +
            icon("refresh", "wf-icon-sm") +
            "<span>Muat Ulang</span></button>" +
            '<button type="button" class="wf-btn wf-btn-primary" data-nav="daftar-penugasan-pengiriman">' +
            icon("truck", "wf-icon-sm") +
            "<span>Daftar Penugasan Pengiriman</span></button>"
        ) +
        '<div class="wf-grid-stats">' +
        '<div class="wf-card wf-stat-card">' +
        '<div class="wf-stat-top"><span class="wf-stat-label">Penugasan Hari Ini</span><span class="wf-stat-icon">' +
        icon("truck") +
        "</span></div>" +
        '<div class="wf-stat-value">' +
        daftarKirim.length +
        " Tugas</div>" +
        '<div class="wf-stat-sub">Seluruh penugasan armada</div>' +
        "</div>" +
        '<div class="wf-card wf-stat-card">' +
        '<div class="wf-stat-top"><span class="wf-stat-label">Menunggu Dikirim</span><span class="wf-stat-icon">' +
        icon("package") +
        "</span></div>" +
        '<div class="wf-stat-value">' +
        menungguMuat +
        " Nota</div>" +
        '<div class="wf-stat-sub">Periksa kelengkapan muatan di gudang</div>' +
        "</div>" +
        '<div class="wf-card wf-stat-card">' +
        '<div class="wf-stat-top"><span class="wf-stat-label">Dalam Perjalanan</span><span class="wf-stat-icon">' +
        icon("clock") +
        "</span></div>" +
        '<div class="wf-stat-value">' +
        dalamPerjalanan +
        " Armada</div>" +
        '<div class="wf-stat-sub">Sedang diantar ke alamat pelanggan</div>' +
        "</div>" +
        '<div class="wf-card wf-stat-card">' +
        '<div class="wf-stat-top"><span class="wf-stat-label">Terkirim</span><span class="wf-stat-icon">' +
        icon("check-circle") +
        "</span></div>" +
        '<div class="wf-stat-value">' +
        terkirimCount +
        " Lokasi</div>" +
        '<div class="wf-stat-sub">Tanda terima dan foto tersimpan</div>' +
        "</div>" +
        "</div>" +
        '<div class="wf-card" style="margin-top:20px;">' +
        '<div class="wf-card-header">' +
        '<h2 class="wf-card-title">Penugasan Pengiriman Hari Ini</h2>' +
        '<button type="button" class="wf-btn wf-btn-sm" data-nav="daftar-penugasan-pengiriman"><span>Lihat Daftar Penugasan</span>' +
        icon("chevron-right", "wf-icon-sm") +
        "</button>" +
        "</div>" +
        '<div class="wf-table-wrap">' +
        '<table class="wf-table">' +
        '<thead><tr><th>No. Nota</th><th>Pemesan</th><th>Alamat Tujuan</th><th>Daftar Barang</th><th>Status</th><th class="wf-text-right">Aksi</th></tr></thead>' +
        "<tbody>" +
        daftarKirim
          .map(function (k) {
            const bisaProses =
              k.status === "Menunggu Dikirim" || k.status === "Dalam Perjalanan";
            return (
              "<tr>" +
              '<td class="wf-font-mono"><strong>' +
              esc(k.no_nota) +
              "</strong></td>" +
              "<td>" +
              esc(k.nama_pelanggan) +
              "</td>" +
              "<td>" +
              esc(k.alamat_tujuan) +
              "</td>" +
              "<td>" +
              esc(k.ringkasan_barang) +
              "</td>" +
              "<td>" +
              window.WFUI.statusBadge(k.status) +
              "</td>" +
              '<td class="wf-text-right" style="white-space:nowrap;">' +
              '<button type="button" class="wf-btn wf-btn-sm" data-action="buka-detail-penugasan" data-id="' +
              esc(k.id_pengiriman) +
              '">Detail</button> ' +
              (bisaProses
                ? '<button type="button" class="wf-btn wf-btn-sm wf-btn-primary" data-action="buka-proses-pengiriman" data-id="' +
                  esc(k.id_pengiriman) +
                  '">Proses</button>'
                : "") +
              "</td>" +
              "</tr>"
            );
          })
          .join("") +
        "</tbody></table></div></div>"
      );
    }

    // Dashboard Pemilik / Admin (Pantau Stok, Penjualan, Laporan Pesanan, Hutang & Piutang)
    if (role === "admin") {
      const rowsPesanan = db.pesanan_pembelian
        .slice(0, 4)
        .map(function (p) {
          return (
            "<tr>" +
            '<td class="wf-font-mono"><strong>' +
            esc(p.no_pesanan) +
            "</strong></td>" +
            "<td><strong>" +
            esc(p.nama_pemasok) +
            '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">Sales: ' +
            esc(p.nama_sales) +
            "</div></td>" +
            "<td>" +
            window.WFUI.statusBadge(p.jenis_bayar) +
            "</td>" +
            "<td>" +
            window.WFUI.statusBadge(p.status_barang) +
            "</td>" +
            "<td>" +
            window.WFUI.statusBadge(p.status_bayar) +
            "</td>" +
            "<td><strong>" +
            window.WF.formatRupiah(p.total) +
            "</strong></td>" +
            '<td class="wf-text-right">' +
            '<button type="button" class="wf-btn wf-btn-sm" data-action="buka-rincian-pesanan" data-id="' +
            esc(p.id_pesanan) +
            '">Rincian Pesanan</button>' +
            "</td>" +
            "</tr>"
          );
        })
        .join("");

      const rowsKasbon = kasbonMenunggu
        .map(function (k) {
          return (
            "<tr>" +
            '<td class="wf-font-mono"><strong>' +
            esc(k.no_nota) +
            "</strong></td>" +
            "<td><strong>" +
            esc(k.nama_pelanggan) +
            "</strong></td>" +
            "<td>" +
            esc(k.tanggal_pengajuan) +
            "</td>" +
            "<td><strong>" +
            window.WF.formatRupiah(k.jumlah_kasbon) +
            "</strong></td>" +
            "<td>" +
            window.WFUI.statusBadge(k.status) +
            "</td>" +
            '<td class="wf-text-right">' +
            '<button type="button" class="wf-btn wf-btn-sm wf-btn-primary" data-action="buka-rincian-kasbon" data-id="' +
            esc(k.id_kasbon) +
            '">Rincian Kasbon</button>' +
            "</td>" +
            "</tr>"
          );
        })
        .join("");

      return (
        window.WFUI.pageHeader(
          [{ label: "Utama" }, { label: "Dashboard" }],
          "Dashboard Pemilik",
          '<button type="button" class="wf-btn" data-nav="dashboard">' +
            icon("refresh", "wf-icon-sm") +
            "<span>Muat Ulang</span></button>" +
            '<button type="button" class="wf-btn wf-btn-primary" data-nav="hutang-pemasok">' +
            icon("banknote", "wf-icon-sm") +
            "<span>Bayar Hutang Pemasok</span></button>"
        ) +
        '<div class="wf-grid-stats">' +
        '<div class="wf-card wf-stat-card">' +
        '<div class="wf-stat-top"><span class="wf-stat-label">Stok Hampir Habis (' +
        barangAktif.length +
        ' Aktif)</span><span class="wf-stat-icon">' +
        icon("package") +
        "</span></div>" +
        '<div class="wf-stat-value">' +
        stokMenipis.length +
        " Barang</div>" +
        '<button type="button" class="wf-breadcrumb-link" data-nav="stok-barang"><span>Pantau Stok Barang</span>' +
        icon("chevron-right", "wf-icon-sm") +
        "</button>" +
        "</div>" +
        '<div class="wf-card wf-stat-card">' +
        '<div class="wf-stat-top"><span class="wf-stat-label">Rekap Penjualan (' +
        db.transaksi.length +
        ' Nota)</span><span class="wf-stat-icon">' +
        icon("receipt") +
        "</span></div>" +
        '<div class="wf-stat-value">' +
        window.WF.formatRupiah(totalPenjualan) +
        "</div>" +
        '<button type="button" class="wf-breadcrumb-link" data-nav="riwayat-transaksi"><span>Tinjau Riwayat Transaksi</span>' +
        icon("chevron-right", "wf-icon-sm") +
        "</button>" +
        "</div>" +
        '<div class="wf-card wf-stat-card">' +
        '<div class="wf-stat-top"><span class="wf-stat-label">Laporan Pesanan Toko</span><span class="wf-stat-icon">' +
        icon("truck") +
        "</span></div>" +
        '<div class="wf-stat-value">' +
        db.pesanan_pembelian.length +
        " Pesanan</div>" +
        '<button type="button" class="wf-breadcrumb-link" data-nav="laporan-pesanan"><span>Lihat Laporan Pesanan</span>' +
        icon("chevron-right", "wf-icon-sm") +
        "</button>" +
        "</div>" +
        '<div class="wf-card wf-stat-card">' +
        '<div class="wf-stat-top"><span class="wf-stat-label">Hutang Pemasok &amp; Piutang</span><span class="wf-stat-icon">' +
        icon("banknote") +
        "</span></div>" +
        '<div class="wf-stat-value">' +
        window.WF.formatRupiah(totalHutangPemasok) +
        "</div>" +
        '<button type="button" class="wf-breadcrumb-link" data-nav="piutang-pelanggan"><span>Piutang: ' +
        window.WF.formatRupiah(totalPiutang) +
        " (" +
        kasbonMenunggu.length +
        " Kasbon)</span>" +
        icon("chevron-right", "wf-icon-sm") +
        "</button>" +
        "</div>" +
        "</div>" +
        '<div class="wf-stack" style="margin-top:20px;">' +
        '<div class="wf-card">' +
        '<div class="wf-card-header">' +
        '<h2 class="wf-card-title">Pengajuan Kasbon Menunggu Persetujuan Pemilik</h2>' +
        '<button type="button" class="wf-btn wf-btn-sm" data-nav="piutang-pelanggan"><span>Buka Piutang Pelanggan</span>' +
        icon("chevron-right", "wf-icon-sm") +
        "</button>" +
        "</div>" +
        '<div class="wf-table-wrap">' +
        '<table class="wf-table">' +
        '<thead><tr><th>No. Nota</th><th>Pelanggan</th><th>Waktu Pengajuan</th><th>Nominal Kasbon</th><th>Status</th><th class="wf-text-right">Aksi</th></tr></thead>' +
        "<tbody>" +
        (rowsKasbon ||
          '<tr><td colspan="6" style="text-align:center;padding:20px;color:var(--wf-text-muted);">Tidak ada pengajuan kasbon yang menunggu keputusan saat ini.</td></tr>') +
        "</tbody></table></div></div>" +
        '<div class="wf-card">' +
        '<div class="wf-card-header">' +
        '<h2 class="wf-card-title">Laporan Pesanan Pembelian dari Toko</h2>' +
        '<button type="button" class="wf-btn wf-btn-sm" data-nav="laporan-pesanan"><span>Semua Pesanan</span>' +
        icon("chevron-right", "wf-icon-sm") +
        "</button>" +
        "</div>" +
        '<div class="wf-table-wrap">' +
        '<table class="wf-table">' +
        '<thead><tr><th>No. Pesanan</th><th>Pemasok &amp; Sales</th><th>Skema</th><th>Status Barang</th><th>Status Bayar</th><th>Total</th><th class="wf-text-right">Aksi</th></tr></thead>' +
        "<tbody>" +
        rowsPesanan +
        "</tbody></table></div></div>" +
        "</div>"
      );
    }

    // Dashboard Pegawai Toko / Kasir (Transaksi Hari Ini, Stok Hampir Habis & Pesanan Menunggu Barang)
    const penukaranMenunggu = db.penukaran.filter(function (p) {
      return p.status === "menunggu";
    }).length;

    const rowsMenungguBarang = pesananMenunggu
      .map(function (p) {
        return (
          "<tr>" +
          '<td class="wf-font-mono"><strong>' +
          esc(p.no_pesanan) +
          "</strong></td>" +
          "<td><strong>" +
          esc(p.nama_pemasok) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">Sales: ' +
          esc(p.nama_sales) +
          "</div></td>" +
          "<td>" +
          esc(p.tanggal_pesan) +
          "</td>" +
          "<td>" +
          window.WFUI.statusBadge(p.status_barang) +
          "</td>" +
          "<td><strong>" +
          window.WF.formatRupiah(p.total) +
          "</strong></td>" +
          '<td class="wf-text-right">' +
          '<button type="button" class="wf-btn wf-btn-sm wf-btn-primary" data-action="buka-penerimaan-pesanan" data-id="' +
          esc(p.id_pesanan) +
          '">Terima Barang</button>' +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    const rowsStokMenipis = stokMenipis
      .map(function (b) {
        const st = Number(b.stok) <= 0 ? "habis" : "menipis";
        return (
          "<tr>" +
          '<td class="wf-font-mono">' +
          esc(b.kode_barang) +
          "</td>" +
          "<td><strong>" +
          esc(b.nama) +
          "</strong></td>" +
          "<td>" +
          b.stok +
          " " +
          esc(b.satuan_dasar) +
          ' <span style="color:var(--wf-text-muted);">(Min: ' +
          b.stok_minimum +
          ")</span></td>" +
          "<td>" +
          window.WFUI.statusBadge(st) +
          "</td>" +
          '<td class="wf-text-right">' +
          '<button type="button" class="wf-btn wf-btn-sm" data-nav="formulir-pesanan">Pesan ke Sales</button>' +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Utama" }, { label: "Dashboard" }],
        "Dashboard Kasir",
        '<button type="button" class="wf-btn" data-nav="formulir-pesanan">' +
          icon("package", "wf-icon-sm") +
          "<span>Buat Pesanan Pemasok</span></button>" +
          '<button type="button" class="wf-btn wf-btn-primary" data-nav="transaksi-penjualan">' +
          icon("plus", "wf-icon-sm") +
          "<span>Transaksi Penjualan</span></button>"
      ) +
      '<div class="wf-grid-stats">' +
      '<div class="wf-card wf-stat-card">' +
      '<div class="wf-stat-top"><span class="wf-stat-label">Transaksi Penjualan (' +
      db.transaksi.length +
      ' Nota)</span><span class="wf-stat-icon">' +
      icon("receipt") +
      "</span></div>" +
      '<div class="wf-stat-value">' +
      window.WF.formatRupiah(totalPenjualan) +
      "</div>" +
      '<button type="button" class="wf-breadcrumb-link" data-nav="transaksi-penjualan"><span>Buka Kasir POS</span>' +
      icon("chevron-right", "wf-icon-sm") +
      "</button>" +
      "</div>" +
      '<div class="wf-card wf-stat-card">' +
      '<div class="wf-stat-top"><span class="wf-stat-label">Stok Hampir Habis</span><span class="wf-stat-icon">' +
      icon("alert") +
      "</span></div>" +
      '<div class="wf-stat-value">' +
      stokMenipis.length +
      " Barang</div>" +
      '<button type="button" class="wf-breadcrumb-link" data-nav="barang-dan-stok"><span>Kelola Barang &amp; Stok</span>' +
      icon("chevron-right", "wf-icon-sm") +
      "</button>" +
      "</div>" +
      '<div class="wf-card wf-stat-card">' +
      '<div class="wf-stat-top"><span class="wf-stat-label">Pesanan Menunggu Barang</span><span class="wf-stat-icon">' +
      icon("package") +
      "</span></div>" +
      '<div class="wf-stat-value">' +
      pesananMenunggu.length +
      " Pesanan</div>" +
      '<button type="button" class="wf-breadcrumb-link" data-nav="pesanan-pembelian"><span>Kelola Pesanan Pembelian</span>' +
      icon("chevron-right", "wf-icon-sm") +
      "</button>" +
      "</div>" +
      '<div class="wf-card wf-stat-card">' +
      '<div class="wf-stat-top"><span class="wf-stat-label">Piutang &amp; Penukaran (' +
      penukaranMenunggu +
      ' Baru)</span><span class="wf-stat-icon">' +
      icon("banknote") +
      "</span></div>" +
      '<div class="wf-stat-value">' +
      window.WF.formatRupiah(totalPiutang) +
      "</div>" +
      '<button type="button" class="wf-breadcrumb-link" data-nav="pembayaran-dan-piutang"><span>Terima Pembayaran Piutang</span>' +
      icon("chevron-right", "wf-icon-sm") +
      "</button>" +
      "</div>" +
      "</div>" +
      '<div class="wf-stack" style="margin-top:20px;">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<h2 class="wf-card-title">Pesanan Pembelian Menunggu Barang / Pengganti</h2>' +
      '<button type="button" class="wf-btn wf-btn-sm" data-nav="pesanan-pembelian"><span>Lihat Semua Pesanan</span>' +
      icon("chevron-right", "wf-icon-sm") +
      "</button>" +
      "</div>" +
      '<div class="wf-table-wrap">' +
      '<table class="wf-table">' +
      '<thead><tr><th>No. Pesanan</th><th>Pemasok &amp; Sales</th><th>Tanggal Pesan</th><th>Status Barang</th><th>Total Terkunci</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      (rowsMenungguBarang ||
        '<tr><td colspan="6" style="text-align:center;padding:20px;color:var(--wf-text-muted);">Seluruh pesanan pembelian dari pemasok sudah diterima lengkap.</td></tr>') +
      "</tbody></table></div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<h2 class="wf-card-title">Barang Hampir Habis &amp; Kosong</h2>' +
      '<button type="button" class="wf-btn wf-btn-sm" data-nav="barang-dan-stok"><span>Buka Barang &amp; Stok</span>' +
      icon("chevron-right", "wf-icon-sm") +
      "</button>" +
      "</div>" +
      '<div class="wf-table-wrap">' +
      '<table class="wf-table">' +
      '<thead><tr><th>Kode</th><th>Nama Barang</th><th>Sisa Stok</th><th>Status</th><th class="wf-text-right">Tindak Lanjut</th></tr></thead>' +
      "<tbody>" +
      (rowsStokMenipis ||
        '<tr><td colspan="5" style="text-align:center;padding:20px;color:var(--wf-text-muted);">Seluruh stok barang berada di atas batas minimum.</td></tr>') +
      "</tbody></table></div></div>" +
      "</div>"
    );
  }

  window.WFPagesAuthDashboard = {
    renderLoginPage: renderLoginPage,
    renderDashboardPage: renderDashboardPage,
  };
})();
