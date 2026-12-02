// Halaman Transaksi Penjualan (POS), Riwayat Transaksi, Struk Transaksi, Penukaran Barang, dan Piutang.

(function () {
  const esc = window.WFUI.esc;
  const icon = window.WFUI.icon;
  const customSelect = window.WFUI.customSelect;
  const uploadBox = window.WFUI.uploadBox;

  // Halaman Transaksi Penjualan (POS) khusus Kasir.
  function renderTransaksiPenjualanPage() {
    const db = window.WF.db;
    const pos = window.WF.ui.pos;
    const q = (pos.search || "").trim().toLowerCase();

    const barangAktif = db.barang.filter(function (b) {
      return b.status !== "nonaktif";
    });

    const kategoriSet = ["SEMUA"];
    barangAktif.forEach(function (b) {
      if (kategoriSet.indexOf(b.kategori) === -1) kategoriSet.push(b.kategori);
    });

    const filteredBarang = barangAktif.filter(function (b) {
      const mKat = pos.kategori === "SEMUA" || b.kategori === pos.kategori;
      const mQ =
        !q ||
        b.nama.toLowerCase().indexOf(q) !== -1 ||
        b.kode_barang.toLowerCase().indexOf(q) !== -1 ||
        b.barcode.toLowerCase().indexOf(q) !== -1;
      return mKat && mQ;
    });

    const altTarget = pos.altBarangId
      ? barangAktif.find(function (x) {
          return x.id_barang === pos.altBarangId;
        })
      : null;
    const altItems = altTarget
      ? barangAktif.filter(function (x) {
          return (
            x.kategori === altTarget.kategori &&
            x.id_barang !== altTarget.id_barang &&
            Number(x.stok) > 0
          );
        })
      : [];

    const altBannerHtml = altTarget
      ? '<div class="wf-subtle-panel" role="region" aria-label="Rekomendasi produk alternatif">' +
        '<div class="wf-flex-between">' +
        '<strong style="font-size:0.875rem;">Stok ' +
        esc(altTarget.nama) +
        " sedang habis. Produk alternatif tersedia di kategori " +
        esc(altTarget.kategori) +
        ":</strong>" +
        '<button type="button" class="wf-btn wf-btn-sm" data-action="pos-tutup-alternatif">Tutup</button>' +
        "</div>" +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">' +
        (altItems.length === 0
          ? '<span style="font-size:0.8125rem;color:var(--wf-text-muted);">Belum ada stok pengganti pada kategori yang sama.</span>'
          : altItems
              .map(function (ab) {
                const satA = ab.satuan_barang[0];
                return (
                  '<button type="button" class="wf-btn wf-btn-sm wf-btn-primary" data-action="pos-add-item" data-id="' +
                  esc(ab.id_barang) +
                  '">' +
                  icon("plus", "wf-icon-sm") +
                  "<span>" +
                  esc(ab.nama) +
                  " (" +
                  window.WF.formatRupiah(satA.harga_jual_awal) +
                  " &middot; Stok " +
                  ab.stok +
                  ")</span></button>"
                );
              })
              .join("")) +
        "</div></div>"
      : "";

    const katalogHtml = filteredBarang
      .map(function (b) {
        const satUtama = (b.satuan_barang && b.satuan_barang[0]) || {
          id_satuan_barang: "def",
          nama_satuan: b.satuan_dasar,
          harga_jual_awal: Math.round(b.harga_modal * 1.3),
        };
        const stokHabis = Number(b.stok) <= 0;

        return (
          '<div class="wf-pos-item' +
          (stokHabis ? " is-empty" : "") +
          '">' +
          "<div>" +
          '<div class="wf-flex-between">' +
          '<span class="wf-font-mono" style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(b.kode_barang) +
          "</span>" +
          '<span style="font-size:0.75rem;font-weight:600;color:var(--wf-text-secondary);">Stok: ' +
          b.stok +
          " " +
          esc(b.satuan_dasar) +
          "</span>" +
          "</div>" +
          '<div style="font-weight:600;margin-top:4px;font-size:0.9375rem;">' +
          esc(b.nama) +
          "</div>" +
          '<div style="font-size:0.8125rem;color:var(--wf-text-secondary);margin-top:4px;">' +
          "<strong>" +
          window.WF.formatRupiah(satUtama.harga_jual_awal) +
          "</strong> / " +
          esc(satUtama.nama_satuan) +
          "</div>" +
          "</div>" +
          (stokHabis
            ? '<button type="button" class="wf-btn wf-btn-sm" style="width:100%;" data-action="pos-tawarkan-alternatif" data-id="' +
              esc(b.id_barang) +
              '">Tawarkan Alternatif</button>'
            : '<button type="button" class="wf-btn wf-btn-sm wf-btn-primary" style="width:100%;" data-action="pos-add-item" data-id="' +
              esc(b.id_barang) +
              '">' +
              icon("plus", "wf-icon-sm") +
              "<span>Tambah ke Keranjang</span></button>") +
          "</div>"
        );
      })
      .join("");

    let cartTotal = 0;
    let hasInvalidNego = false;

    const cartItemsHtml = pos.cart
      .map(function (c, idx) {
        const b = db.barang.find(function (x) {
          return x.id_barang === c.barang_id;
        });
        if (!b) return "";

        const satuanList = b.satuan_barang || [];
        const selectedSat =
          satuanList.find(function (s) {
            return s.id_satuan_barang === c.satuan_barang_id;
          }) || satuanList[0];

        const hargaAwal = Number(selectedSat.harga_jual_awal) || 0;
        const hargaModalSatuan =
          Number(selectedSat.harga_modal) || Number(b.harga_modal);
        const hasNego = String(c.harga_nego_input || "").trim() !== "";
        const hargaNego = hasNego ? Number(c.harga_nego_input) : hargaAwal;

        const isBelowModal = hasNego && hargaNego <= hargaModalSatuan;
        const isAboveAwal = hasNego && hargaNego > hargaAwal;
        if (isBelowModal || isAboveAwal) hasInvalidNego = true;

        const hargaDipakai = hasNego ? hargaNego : hargaAwal;
        const subtotal = hargaDipakai * Number(c.jumlah);
        cartTotal += subtotal;

        return (
          '<div class="wf-cart-item">' +
          '<div class="wf-flex-between">' +
          '<strong style="font-size:0.875rem;">' +
          esc(b.nama) +
          "</strong>" +
          '<button type="button" class="wf-icon-btn" style="width:32px;height:32px;" data-action="pos-remove-item" data-idx="' +
          idx +
          '" aria-label="Hapus ' +
          esc(b.nama) +
          ' dari keranjang">' +
          icon("trash", "wf-icon-sm") +
          "</button>" +
          "</div>" +
          '<div class="wf-grid-2" style="margin-top:8px;">' +
          '<div class="wf-field">' +
          '<label class="wf-label" style="font-size:0.75rem;">Satuan</label>' +
          customSelect({
            id: "pos-sat-" + idx,
            value: selectedSat.id_satuan_barang,
            action: "pos-change-satuan",
            idx: idx,
            size: "sm",
            ariaLabel: "Pilih satuan " + b.nama,
            options: satuanList.map(function (s) {
              return {
                value: s.id_satuan_barang,
                label:
                  s.nama_satuan +
                  " (" +
                  window.WF.formatRupiah(s.harga_jual_awal) +
                  ")",
              };
            }),
          }) +
          "</div>" +
          '<div class="wf-field">' +
          '<label class="wf-label" style="font-size:0.75rem;" for="pos-qty-' +
          idx +
          '">Jumlah</label>' +
          '<input id="pos-qty-' +
          idx +
          '" type="number" min="1" class="wf-input wf-input-sm" value="' +
          esc(c.jumlah) +
          '" data-action="pos-change-qty" data-idx="' +
          idx +
          '" />' +
          "</div></div>" +
          '<div class="wf-pos-nego-row">' +
          '<label for="pos-nego-' +
          idx +
          '" style="font-size:0.75rem;color:var(--wf-text-secondary);">Harga Penawaran / Nego (Modal ' +
          window.WF.formatRupiah(hargaModalSatuan) +
          "):</label>" +
          '<input id="pos-nego-' +
          idx +
          '" type="number" class="wf-input wf-input-sm wf-pos-nego-input" placeholder="' +
          esc(hargaAwal) +
          '" value="' +
          esc(c.harga_nego_input) +
          '" data-action="pos-change-nego" data-idx="' +
          idx +
          '" />' +
          "</div>" +
          (isBelowModal
            ? '<div style="margin-top:6px;padding:6px 10px;background:var(--wf-surface-alt);border:1px solid var(--wf-border-strong);font-size:0.75rem;font-weight:600;border-radius:4px;">Penawaran ditolak: harga penawaran wajib di atas Harga Modal (' +
              window.WF.formatRupiah(hargaModalSatuan) +
              "). Masukkan penawaran ulang.</div>"
            : isAboveAwal
              ? '<div style="margin-top:6px;padding:6px 10px;background:var(--wf-surface-alt);border:1px solid var(--wf-border-strong);font-size:0.75rem;font-weight:600;border-radius:4px;">Harga penawaran tidak boleh melebihi Harga Jual Awal (' +
                window.WF.formatRupiah(hargaAwal) +
                ").</div>"
              : "") +
          '<div style="text-align:right;font-weight:700;font-size:0.875rem;margin-top:6px;">' +
          window.WF.formatRupiah(subtotal) +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    const selectedPelanggan =
      db.pelanggan.find(function (p) {
        return p.id_pelanggan === pos.pelanggan_id;
      }) || db.pelanggan[0];

    const sisaLimitKasbon = Math.max(
      0,
      Number(selectedPelanggan.batas_kasbon) -
        Number(selectedPelanggan.sisa_piutang)
    );
    const isKasbonOverLimit =
      pos.jenis_pembayaran === "kasbon" &&
      (selectedPelanggan.status_kasbon !== "aktif" ||
        cartTotal > sisaLimitKasbon);

    const uangDiterimaNum = Number(pos.uang_diterima) || 0;
    const kembalianTunai =
      pos.jenis_pembayaran === "tunai" && uangDiterimaNum >= cartTotal
        ? uangDiterimaNum - cartTotal
        : 0;

    const defaultAlamatKirim =
      pos.alamat_kirim ||
      (selectedPelanggan.alamat !== "Pembelian Langsung di Toko"
        ? selectedPelanggan.alamat
        : "");

    return (
      window.WFUI.pageHeader(
        [{ label: "Penjualan & Kasir" }, { label: "Transaksi Penjualan" }],
        "Transaksi Penjualan",
        '<button type="button" class="wf-btn" data-action="pos-simulasi-scan">' +
          icon("barcode", "wf-icon-sm") +
          "<span>Pindai Barcode Produk</span></button>" +
          '<button type="button" class="wf-btn" data-nav="riwayat-transaksi">Riwayat Transaksi</button>'
      ) +
      '<div class="wf-grid-pos">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<h2 class="wf-card-title">Pilih Barang</h2>' +
      '<span style="font-size:0.8125rem;font-weight:600;color:var(--wf-text-muted);">' +
      filteredBarang.length +
      " Produk</span>" +
      "</div>" +
      '<div class="wf-card-body wf-stack">' +
      '<div class="wf-pos-filter-grid">' +
      '<div class="wf-field">' +
      '<label for="pos-search-input" class="wf-sr-only">Cari Barang</label>' +
      '<div class="wf-input-group">' +
      '<span class="wf-input-icon-left">' +
      icon("search", "wf-icon-sm") +
      "</span>" +
      '<input id="pos-search-input" type="text" class="wf-input wf-input-has-left" placeholder="Cari nama produk, kode (A001), atau barcode..." value="' +
      esc(pos.search) +
      '" data-pos-input="search" />' +
      "</div></div>" +
      '<div class="wf-field">' +
      customSelect({
        id: "pos-kat-select",
        value: pos.kategori,
        posInput: "kategori",
        ariaLabel: "Kategori produk POS",
        options: kategoriSet.map(function (k) {
          return { value: k, label: k === "SEMUA" ? "Semua Kategori" : k };
        }),
      }) +
      "</div></div>" +
      altBannerHtml +
      '<div class="wf-pos-catalog-wrap">' +
      '<div class="wf-pos-catalog-scroll">' +
      (katalogHtml
        ? '<div class="wf-pos-catalog-grid">' + katalogHtml + "</div>"
        : '<div style="padding:32px 16px;text-align:center;color:var(--wf-text-muted);">Produk tidak ditemukan. Ubah kata kunci pencarian atau pilih kategori lain.</div>') +
      "</div></div></div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<h2 class="wf-card-title">Keranjang Belanja</h2>' +
      '<span class="wf-badge wf-badge-dark">' +
      pos.cart.length +
      " Item</span>" +
      "</div>" +
      '<div class="wf-card-body" style="display:flex;flex-direction:column;justify-content:space-between;gap:16px;">' +
      '<div class="wf-stack">' +
      (pos.cart.length === 0
        ? '<div style="padding:24px 0;text-align:center;color:var(--wf-text-muted);font-size:0.875rem;">Keranjang masih kosong. Pindai barcode atau pilih produk di panel kiri.</div>'
        : '<div class="wf-cart-list">' + cartItemsHtml + "</div>") +
      '<div class="wf-field">' +
      '<label class="wf-label">Pelanggan (Proyek / Perorangan)</label>' +
      customSelect({
        id: "pos-pelanggan",
        value: pos.pelanggan_id,
        posInput: "pelanggan_id",
        options: db.pelanggan.map(function (p) {
          return {
            value: p.id_pelanggan,
            label:
              p.nama +
              " (Limit: " +
              window.WF.formatRupiah(
                Math.max(0, Number(p.batas_kasbon) - Number(p.sisa_piutang))
              ) +
              ")",
          };
        }),
      }) +
      "</div>" +
      '<div class="wf-field">' +
      '<span class="wf-label">Jenis Pembayaran</span>' +
      '<div class="wf-grid-2">' +
      ["tunai", "qris", "va", "kasbon"]
        .map(function (m) {
          const labels = {
            tunai: "Tunai",
            qris: "QRIS",
            va: "Virtual Account",
            kasbon: "Kasbon",
          };
          const active = pos.jenis_pembayaran === m;
          return (
            '<button type="button" class="wf-btn wf-btn-sm ' +
            (active ? "wf-btn-primary" : "") +
            '" data-action="pos-set-metode" data-metode="' +
            m +
            '">' +
            esc(labels[m]) +
            "</button>"
          );
        })
        .join("") +
      "</div></div>" +
      (pos.jenis_pembayaran === "tunai"
        ? '<div class="wf-field">' +
          '<label for="pos-uang-diterima" class="wf-label">Nominal Uang Tunai Diterima (Rp)</label>' +
          '<input id="pos-uang-diterima" type="number" class="wf-input" placeholder="' +
          cartTotal +
          '" value="' +
          esc(pos.uang_diterima) +
          '" data-pos-input="uang_diterima" />' +
          (uangDiterimaNum > 0
            ? '<span class="wf-hint">Kembalian: <strong>' +
              window.WF.formatRupiah(kembalianTunai) +
              "</strong></span>"
            : "") +
          "</div>"
        : "") +
      (pos.jenis_pembayaran === "qris" || pos.jenis_pembayaran === "va"
        ? '<div class="wf-subtle-panel" style="font-size:0.8125rem;">' +
          "<div><strong>Gerbang Pembayaran Midtrans (" +
          esc(pos.jenis_pembayaran.toUpperCase()) +
          ")</strong></div>" +
          '<div style="margin-top:4px;color:var(--wf-text-secondary);">Kode pembayaran: <span class="wf-font-mono">MDT-KM-' +
          (pos.jenis_pembayaran === "qris" ? "QRIS-9921" : "BCA-VA-880129") +
          "</span>. Sistem menerima konfirmasi webhook otomatis setelah pelanggan membayar.</div>" +
          "</div>"
        : "") +
      (pos.jenis_pembayaran === "kasbon"
        ? '<div class="wf-subtle-panel" style="font-size:0.8125rem;">' +
          "<div>Sisa Kuota Kasbon Pelanggan: <strong>" +
          window.WF.formatRupiah(sisaLimitKasbon) +
          "</strong></div>" +
          (isKasbonOverLimit
            ? '<div style="margin-top:4px;font-weight:600;">Pengajuan kasbon tidak dapat diproses: batas kasbon tidak mencukupi atau fasilitas kasbon nonaktif. Pilih metode pembayaran lain.</div>'
            : '<div style="margin-top:4px;color:var(--wf-text-secondary);">Mengirim permintaan persetujuan kasbon ke Pemilik via Email &amp; WhatsApp.</div>') +
          "</div>"
        : "") +
      '<div class="wf-section-divider">' +
      '<label style="display:flex;align-items:center;gap:8px;font-size:0.875rem;font-weight:600;">' +
      '<input type="checkbox" ' +
      (pos.perlu_dikirim ? "checked" : "") +
      ' data-action="pos-toggle-kirim" style="width:18px;height:18px;" />' +
      "<span>Barang Perlu Dikirim ke Alamat Pelanggan</span>" +
      "</label>" +
      (pos.perlu_dikirim
        ? '<div class="wf-stack" style="margin-top:12px;">' +
          '<div class="wf-field">' +
          '<label class="wf-label" style="font-size:0.8125rem;">Pilih Pengirim</label>' +
          customSelect({
            id: "pos-pengirim",
            value: pos.pengirim_id,
            posInput: "pengirim_id",
            options: db.pengguna
              .filter(function (u) {
                return u.role === "pengirim" && u.status === "aktif";
              })
              .map(function (u) {
                return { value: u.id_pengguna, label: u.nama };
              }),
          }) +
          "</div>" +
          '<div class="wf-field">' +
          '<label for="pos-alamat-kirim" class="wf-label" style="font-size:0.8125rem;">Alamat Tujuan Pengiriman</label>' +
          '<input id="pos-alamat-kirim" type="text" class="wf-input" placeholder="Masukkan alamat lengkap proyek / rumah..." value="' +
          esc(defaultAlamatKirim) +
          '" data-pos-input="alamat_kirim" />' +
          "</div></div>"
        : "") +
      "</div></div>" +
      '<div class="wf-stack" style="margin-top:auto;">' +
      '<div class="wf-flex-between" style="padding-top:12px;border-top:1px solid var(--wf-border);">' +
      '<span style="font-weight:600;color:var(--wf-text-secondary);">Total Tagihan</span>' +
      '<span style="font-size:1.375rem;font-weight:700;">' +
      window.WF.formatRupiah(cartTotal) +
      "</span>" +
      "</div>" +
      '<button type="button" class="wf-btn wf-btn-primary" style="width:100%;" data-action="pos-submit-checkout" ' +
      (pos.cart.length === 0 || hasInvalidNego || isKasbonOverLimit
        ? "disabled"
        : "") +
      ">" +
      icon("printer", "wf-icon-sm") +
      "<span>" +
      (pos.jenis_pembayaran === "kasbon"
        ? "Ajukan Kasbon & Simpan Transaksi"
        : "Simpan Transaksi & Cetak Struk") +
      "</span>" +
      "</button>" +
      "</div></div></div></div>"
    );
  }

  // Halaman Riwayat Transaksi (Pemilik: Hanya Lihat + Ekspor Rekap Excel; Kasir: Cetak Ulang Struk).
  function renderRiwayatTransaksiPage() {
    const db = window.WF.db;
    const f = window.WF.ui.filters;
    const role = window.WF.ui.currentUser ? window.WF.ui.currentUser.role : "admin";
    const q = (f.riwayatSearch || "").trim().toLowerCase();

    const filtered = db.transaksi.filter(function (t) {
      const mS = f.riwayatStatus === "SEMUA" || t.status_bayar === f.riwayatStatus;
      const mPel = f.riwayatPelanggan === "SEMUA" || t.pelanggan_id === f.riwayatPelanggan;
      const tgl = String(t.tanggal || "").slice(0, 10);
      const mPer =
        f.riwayatPeriode === "SEMUA" ||
        (f.riwayatPeriode === "pekan-4" && tgl >= "2026-01-22") ||
        (f.riwayatPeriode === "pekan-3" && tgl >= "2026-01-19" && tgl <= "2026-01-21");
      const mQ =
        !q ||
        t.no_nota.toLowerCase().indexOf(q) !== -1 ||
        t.nama_pelanggan.toLowerCase().indexOf(q) !== -1;
      return mS && mPel && mPer && mQ;
    });

    const totalOmzet = filtered.reduce(function (a, t) {
      return a + (Number(t.total) || 0);
    }, 0);
    const totalPiutangNota = filtered.reduce(function (a, t) {
      return a + (Number(t.sisa_tagihan) || 0);
    }, 0);
    const lunasCount = filtered.filter(function (t) {
      return t.status_bayar === "lunas";
    }).length;

    const pg = window.WFUI.paginate(filtered, "riwayat", 5, [5, 10, 25], "transaksi");

    const rowsHtml = pg.items
      .map(function (t) {
        const adaNego = (t.items || []).some(function (it) {
          return Number(it.harga_nego) < Number(it.harga_awal);
        });
        return (
          "<tr>" +
          '<td class="wf-font-mono"><strong>' +
          esc(t.no_nota) +
          "</strong></td>" +
          "<td>" +
          esc(t.tanggal) +
          "</td>" +
          "<td><strong>" +
          esc(t.nama_pelanggan) +
          "</strong></td>" +
          '<td style="text-transform:uppercase;font-size:0.8125rem;font-weight:600;">' +
          esc(t.jenis_pembayaran) +
          (adaNego ? ' <span class="wf-badge wf-badge-muted">Nego</span>' : "") +
          "</td>" +
          "<td><strong>" +
          window.WF.formatRupiah(t.total) +
          "</strong></td>" +
          "<td>" +
          window.WF.formatRupiah(t.sisa_tagihan) +
          "</td>" +
          "<td>" +
          window.WFUI.statusBadge(t.status_bayar) +
          "</td>" +
          (role === "kasir"
            ? '<td class="wf-text-right" style="white-space:nowrap;">' +
              '<button type="button" class="wf-btn wf-btn-sm" data-action="buka-struk-transaksi" data-id="' +
              esc(t.id_transaksi) +
              '">' +
              icon("printer", "wf-icon-sm") +
              "<span>Struk Transaksi</span></button></td>"
            : "") +
          "</tr>"
        );
      })
      .join("");

    const groupCrumb = role === "admin" ? "Pemantauan Toko" : "Penjualan & Kasir";
    const headerActions =
      role === "admin"
        ? '<button type="button" class="wf-btn wf-btn-primary" data-action="ekspor-rekap-excel">' +
          icon("download", "wf-icon-sm") +
          "<span>Ekspor Rekap ke Excel</span></button>"
        : '<button type="button" class="wf-btn wf-btn-primary" data-nav="transaksi-penjualan">' +
          icon("plus", "wf-icon-sm") +
          "<span>Transaksi Penjualan</span></button>";

    return (
      window.WFUI.pageHeader(
        [{ label: groupCrumb }, { label: "Riwayat Transaksi" }],
        "Riwayat Transaksi",
        headerActions
      ) +
      '<div class="wf-grid-stats" style="margin-bottom:20px;">' +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Total Rekap Penjualan</div><div class="wf-stat-value">' +
      window.WF.formatRupiah(totalOmzet) +
      "</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Sisa Piutang Nota</div><div class="wf-stat-value">' +
      window.WF.formatRupiah(totalPiutangNota) +
      "</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Transaksi Lunas</div><div class="wf-stat-value">' +
      lunasCount +
      " Nota</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Total Nota Tersaring</div><div class="wf-stat-value">' +
      filtered.length +
      " Nota</div></div>" +
      "</div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<div class="wf-filter-bar">' +
      '<div class="wf-filter-search">' +
      '<label for="wf-rw-q" class="wf-sr-only">Cari Nota</label>' +
      '<div class="wf-input-group">' +
      '<span class="wf-input-icon-left">' +
      icon("search", "wf-icon-sm") +
      "</span>" +
      '<input id="wf-rw-q" type="text" class="wf-input wf-input-has-left" placeholder="Cari nomor nota (INV-...)..." value="' +
      esc(f.riwayatSearch) +
      '" data-filter="riwayatSearch" />' +
      "</div></div>" +
      '<div class="wf-filter-select">' +
      customSelect({
        id: "wf-rw-per",
        value: f.riwayatPeriode,
        filter: "riwayatPeriode",
        ariaLabel: "Saring periode transaksi",
        options: [
          { value: "SEMUA", label: "Semua Periode (Jan 2026)" },
          { value: "pekan-4", label: "22 - 24 Januari 2026" },
          { value: "pekan-3", label: "19 - 21 Januari 2026" },
        ],
      }) +
      "</div>" +
      '<div class="wf-filter-select">' +
      customSelect({
        id: "wf-rw-pel",
        value: f.riwayatPelanggan,
        filter: "riwayatPelanggan",
        ariaLabel: "Saring pelanggan",
        options: [{ value: "SEMUA", label: "Semua Pelanggan" }].concat(
          db.pelanggan.map(function (p) {
            return { value: p.id_pelanggan, label: p.nama };
          })
        ),
      }) +
      "</div>" +
      '<div class="wf-filter-select">' +
      customSelect({
        id: "wf-rw-st",
        value: f.riwayatStatus,
        filter: "riwayatStatus",
        ariaLabel: "Saring status bayar",
        options: [
          { value: "SEMUA", label: "Semua Status Bayar" },
          { value: "lunas", label: "Lunas" },
          { value: "belum_lunas", label: "Belum Lunas (Kasbon)" },
          { value: "sebagian", label: "Bayar Sebagian" },
        ],
      }) +
      "</div></div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>No. Nota</th><th>Tanggal</th><th>Pelanggan</th><th>Pembayaran</th><th>Total</th><th>Sisa Tagihan</th><th>Status Bayar</th>" +
      (role === "kasir" ? '<th class="wf-text-right">Aksi</th>' : "") +
      "</tr></thead>" +
      "<tbody>" +
      (rowsHtml ||
        '<tr><td colspan="' +
          (role === "kasir" ? "8" : "7") +
          '" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Tidak ada riwayat transaksi pada saringan ini.</td></tr>') +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Struk Transaksi khusus Kasir (dari Riwayat Transaksi).
  function renderStrukTransaksiPage() {
    const params = window.WF.ui.pageParams || {};
    const t =
      window.WF.db.transaksi.find(function (x) {
        return x.id_transaksi === params.id_transaksi;
      }) || window.WF.db.transaksi[0];

    const lines = [
      "==========================================",
      "            CV KURNIA MANDIRI             ",
      "      TOKO BAHAN & MATERIAL BANGUNAN      ",
      "==========================================",
      "No. Nota   : " + t.no_nota,
      "Tanggal    : " + t.tanggal,
      "Kasir      : " + (t.nama_kasir || "Cynthia Bella"),
      "Pelanggan  : " + t.nama_pelanggan,
      "Pembayaran : " + t.jenis_pembayaran.toUpperCase(),
      "------------------------------------------",
    ];

    (t.items || []).forEach(function (it) {
      lines.push(it.nama_barang);
      lines.push(
        "  " +
          it.jumlah +
          " " +
          it.nama_satuan +
          " x " +
          window.WF.formatRupiah(it.harga_satuan) +
          " = " +
          window.WF.formatRupiah(it.subtotal)
      );
      if (Number(it.harga_nego) < Number(it.harga_awal)) {
        lines.push(
          "  (Harga Nego dari " + window.WF.formatRupiah(it.harga_awal) + ")"
        );
      }
    });

    lines.push("------------------------------------------");
    lines.push("TOTAL BELANJA : " + window.WF.formatRupiah(t.total));
    lines.push("DIBAYAR       : " + window.WF.formatRupiah(t.jumlah_dibayar));
    lines.push("SISA TAGIHAN  : " + window.WF.formatRupiah(t.sisa_tagihan));
    lines.push("STATUS BAYAR  : " + t.status_bayar.toUpperCase());
    lines.push("==========================================");

    return (
      window.WFUI.pageHeader(
        [
          { label: "Penjualan & Kasir" },
          { label: "Riwayat Transaksi", page: "riwayat-transaksi" },
          { label: "Struk Transaksi" },
        ],
        "Struk Transaksi",
        '<button type="button" class="wf-btn" data-nav="riwayat-transaksi">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>" +
          '<button type="button" class="wf-btn wf-btn-primary" data-action="konfirmasi-cetak-ulang-struk" data-id="' +
          esc(t.id_transaksi) +
          '">' +
          icon("printer", "wf-icon-sm") +
          "<span>Cetak Ulang Struk (Thermal)</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Pratinjau Struk Pembelian (' +
      esc(t.no_nota) +
      ")</h2>" +
      window.WFUI.statusBadge(t.status_bayar) +
      "</div>" +
      '<div class="wf-card-body">' +
      '<div style="max-width:480px;margin:0 auto;">' +
      '<div class="wf-receipt-box">' +
      lines
        .map(function (ln) {
          return "<div>" + esc(ln) + "</div>";
        })
        .join("") +
      "</div></div></div></div>"
    );
  }

  // Halaman Penukaran Barang khusus Kasir.
  function renderPenukaranBarangPage() {
    const db = window.WF.db;
    const f = window.WF.ui.filters;
    const filtered = db.penukaran.filter(function (p) {
      return f.penukaranStatus === "SEMUA" || p.status === f.penukaranStatus;
    });
    const menungguCount = db.penukaran.filter(function (p) {
      return p.status === "menunggu";
    }).length;

    const pg = window.WFUI.paginate(filtered, "penukaran", 5, [5, 10, 25], "penukaran");

    const rowsHtml = pg.items
      .map(function (p) {
        return (
          "<tr>" +
          '<td class="wf-font-mono"><strong>' +
          esc(p.no_nota) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(p.tanggal_pengajuan) +
          "</div></td>" +
          "<td><strong>" +
          esc(p.nama_pelanggan) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">Sumber: ' +
          esc(p.sumber_pengajuan || "Datang ke Toko") +
          "</div></td>" +
          "<td>" +
          esc(p.barang_asal) +
          '<div style="font-size:0.75rem;color:var(--wf-text-muted);">Kondisi: ' +
          esc(p.kondisi_barang) +
          "</div></td>" +
          "<td>" +
          esc(p.barang_pengganti) +
          "</td>" +
          "<td>" +
          esc(p.alasan_penukaran) +
          (p.alasan_penolakan
            ? '<div style="font-size:0.75rem;color:var(--wf-text-muted);margin-top:2px;">Ditolak: ' +
              esc(p.alasan_penolakan) +
              "</div>"
            : "") +
          "</td>" +
          "<td>" +
          window.WF.formatRupiah(p.selisih_harga) +
          "</td>" +
          "<td>" +
          window.WFUI.statusBadge(p.status) +
          "</td>" +
          '<td class="wf-text-right" style="white-space:nowrap;">' +
          (p.status === "menunggu"
            ? '<button type="button" class="wf-btn wf-btn-sm wf-btn-primary" data-action="buka-proses-penukaran" data-id="' +
              esc(p.id_penukaran) +
              '">Periksa Nota Asal</button>'
            : '<span style="font-size:0.8125rem;color:var(--wf-text-muted);">Selesai</span>') +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Penjualan & Kasir" }, { label: "Penukaran Barang" }],
        "Penukaran Barang",
        '<button type="button" class="wf-btn wf-btn-primary" data-action="buka-penukaran-baru">' +
          icon("plus", "wf-icon-sm") +
          "<span>Proses Penukaran Baru</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '<h2 class="wf-card-title">Daftar Pengajuan &amp; Riwayat Penukaran</h2>' +
      (menungguCount > 0
        ? '<span class="wf-badge wf-badge-dashed">' +
          menungguCount +
          " Pengajuan dari Pengirim</span>"
        : "") +
      "</div>" +
      '<div class="wf-header-filters">' +
      customSelect({
        id: "wf-filter-pnk-st",
        value: f.penukaranStatus,
        filter: "penukaranStatus",
        size: "sm",
        ariaLabel: "Status penukaran",
        options: [
          { value: "SEMUA", label: "Semua Status Penukaran" },
          { value: "menunggu", label: "Menunggu Pemeriksaan" },
          { value: "selesai", label: "Selesai Ditukar" },
          { value: "ditolak", label: "Ditolak" },
        ],
      }) +
      "</div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>No. Nota Asal</th><th>Pelanggan &amp; Sumber</th><th>Barang Dikembalikan</th><th>Barang Pengganti</th><th>Alasan Penukaran</th><th>Selisih Harga</th><th>Status</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      (rowsHtml ||
        '<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Belum ada data penukaran barang untuk status ini.</td></tr>') +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Detail Transaksi Asal (Pemeriksaan & Formulir Penukaran Barang).
  function renderDetailTransaksiAsalPage() {
    const db = window.WF.db;
    const draft = window.WF.ui.penukaranDraft;
    const trx =
      db.transaksi.find(function (t) {
        return t.id_transaksi === draft.transaksi_id;
      }) || db.transaksi[0];

    const pnkExisting = draft.penukaran_id
      ? db.penukaran.find(function (p) {
          return p.id_penukaran === draft.penukaran_id;
        })
      : null;

    const aktifBarang = db.barang.filter(function (b) {
      return b.status !== "nonaktif";
    });
    const brgGanti =
      aktifBarang.find(function (b) {
        return b.id_barang === draft.barang_pengganti_id;
      }) || aktifBarang[0];
    const satGanti = (brgGanti.satuan_barang && brgGanti.satuan_barang[0]) || {
      harga_jual_awal: Math.round(brgGanti.harga_modal * 1.3),
      nama_satuan: brgGanti.satuan_dasar,
    };

    const totalPengganti =
      Number(satGanti.harga_jual_awal) * Math.max(1, Number(draft.jumlah_pengganti) || 1);
    const nilaiAsal = Number(draft.nilai_barang_asal) || 0;
    const selisihHarga = Math.max(0, totalPengganti - nilaiAsal);

    const itemAsalRows = (trx.items || [])
      .map(function (it) {
        return (
          "<tr>" +
          "<td><strong>" +
          esc(it.nama_barang) +
          "</strong></td>" +
          "<td>" +
          it.jumlah +
          " " +
          esc(it.nama_satuan) +
          "</td>" +
          "<td>" +
          window.WF.formatRupiah(it.harga_satuan) +
          "</td>" +
          "<td><strong>" +
          window.WF.formatRupiah(it.subtotal) +
          "</strong></td>" +
          "</tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [
          { label: "Penjualan & Kasir" },
          { label: "Penukaran Barang", page: "penukaran-barang" },
          { label: "Detail Transaksi Asal" },
        ],
        "Detail Transaksi Asal",
        '<button type="button" class="wf-btn" data-nav="penukaran-barang">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>"
      ) +
      '<div class="wf-stack">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">1. Cari Nota Transaksi Asal &amp; Periksa Ketentuan Toko</h2></div>' +
      '<div class="wf-card-body wf-stack">' +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label class="wf-label">Pilih Nomor Nota Pembelian Asal</label>' +
      customSelect({
        id: "f-pnk-nota",
        value: trx.id_transaksi,
        action: "penukaran-pilih-nota",
        options: db.transaksi.map(function (t) {
          return {
            value: t.id_transaksi,
            label: t.no_nota + " - " + t.nama_pelanggan + " (" + t.tanggal + ")",
          };
        }),
      }) +
      "</div>" +
      '<div class="wf-subtle-panel" style="font-size:0.8125rem;">' +
      "<div><strong>Ketentuan Penukaran Toko:</strong></div>" +
      '<div style="margin-top:4px;color:var(--wf-text-secondary);">Maksimal 7 hari sejak tanggal nota pembelian dan barang belum dipotong atau dipakai sebagian oleh pelanggan.</div>' +
      "</div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>Barang pada Nota Asal</th><th>Jumlah Dibeli</th><th>Harga Satuan</th><th>Subtotal</th></tr></thead>" +
      "<tbody>" +
      itemAsalRows +
      "</tbody></table></div>" +
      (pnkExisting && pnkExisting.foto_barang_url
        ? '<div class="wf-field">' +
          '<span class="wf-label">Bukti Foto Kondisi Barang dari Pengirim Lapangan</span>' +
          uploadBox({
            id: "prev-pnk-lapangan",
            filename: pnkExisting.foto_barang_url,
            hint: "Diunggah oleh petugas pengirim saat serah terima di lokasi pelanggan",
            readOnly: true,
          }) +
          "</div>"
        : "") +
      "</div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">2. Keputusan Ketentuan, Kondisi Barang, &amp; Selisih Harga</h2></div>' +
      '<div class="wf-card-body">' +
      '<form id="wf-form-penukaran" class="wf-stack">' +
      '<div class="wf-field">' +
      '<label class="wf-label">Hasil Pemeriksaan Ketentuan Penukaran Toko</label>' +
      customSelect({
        id: "f-pnk-ketentuan",
        name: "memenuhi_ketentuan",
        value: draft.memenuhi_ketentuan,
        action: "penukaran-pilih-ketentuan",
        options: [
          { value: "ya", label: "Memenuhi Ketentuan Toko (Lanjut Proses Penukaran)" },
          { value: "tidak", label: "Tidak Memenuhi Ketentuan Toko (Tolak Pengajuan)" },
        ],
      }) +
      "</div>" +
      (draft.memenuhi_ketentuan === "tidak"
        ? '<div class="wf-field">' +
          '<label for="f-pnk-tolak" class="wf-label">Alasan Penolakan Penukaran untuk Pelanggan</label>' +
          '<textarea id="f-pnk-tolak" name="alasan_penolakan" class="wf-textarea" placeholder="Contoh: Masa penukaran melebihi 7 hari atau barang sudah dipotong tukang..." required>' +
          esc(draft.alasan_penolakan) +
          "</textarea></div>" +
          '<div style="display:flex;justify-content:flex-end;gap:10px;padding-top:16px;border-top:1px solid var(--wf-border);">' +
          '<button type="button" class="wf-btn" data-nav="penukaran-barang">Batal</button>' +
          '<button type="submit" class="wf-btn wf-btn-primary">' +
          icon("x", "wf-icon-sm") +
          "<span>Tolak Penukaran &amp; Simpan Penjelasan</span></button></div>"
        : '<div class="wf-grid-2">' +
          '<div class="wf-field">' +
          '<label for="f-pnk-asal" class="wf-label">Barang &amp; Jumlah yang Dikembalikan</label>' +
          '<input id="f-pnk-asal" name="barang_asal" type="text" class="wf-input" value="' +
          esc(draft.barang_asal) +
          '" data-pnk-input="barang_asal" required /></div>' +
          '<div class="wf-field">' +
          '<label for="f-pnk-nilai-asal" class="wf-label">Nilai Barang Dikembalikan (Rp)</label>' +
          '<input id="f-pnk-nilai-asal" name="nilai_barang_asal" type="number" min="0" class="wf-input" value="' +
          esc(draft.nilai_barang_asal) +
          '" data-pnk-input="nilai_barang_asal" required /></div></div>' +
          '<div class="wf-grid-2">' +
          '<div class="wf-field">' +
          '<label class="wf-label">Kondisi Barang yang Dikembalikan</label>' +
          customSelect({
            id: "f-pnk-kondisi",
            name: "kondisi_barang",
            value: draft.kondisi_barang,
            action: "penukaran-pilih-kondisi",
            options: [
              { value: "Layak Jual", label: "Layak Jual (Menambah Kembali Stok Gudang)" },
              { value: "Rusak", label: "Rusak / Cacat (Dicatat sebagai Barang Rusak)" },
            ],
          }) +
          "</div>" +
          '<div class="wf-field">' +
          '<label class="wf-label">Pilih Barang Pengganti</label>' +
          customSelect({
            id: "f-pnk-ganti",
            name: "barang_pengganti_id",
            value: brgGanti.id_barang,
            action: "penukaran-pilih-ganti",
            options: aktifBarang.map(function (b) {
              return {
                value: b.id_barang,
                label:
                  b.nama +
                  " (" +
                  window.WF.formatRupiah(b.satuan_barang[0].harga_jual_awal) +
                  " &middot; Stok: " +
                  b.stok +
                  " " +
                  b.satuan_dasar +
                  ")",
              };
            }),
          }) +
          "</div></div>" +
          '<div class="wf-grid-3">' +
          '<div class="wf-field">' +
          '<label for="f-pnk-qty" class="wf-label">Jumlah Pengganti (' +
          esc(satGanti.nama_satuan) +
          ")</label>" +
          '<input id="f-pnk-qty" name="jumlah_pengganti" type="number" min="1" max="' +
          Math.max(1, brgGanti.stok) +
          '" class="wf-input" value="' +
          esc(draft.jumlah_pengganti) +
          '" data-pnk-input="jumlah_pengganti" required /></div>' +
          '<div class="wf-field">' +
          '<span class="wf-label">Perhitungan Selisih Harga</span>' +
          '<div class="wf-subtle-panel" style="padding:10px 12px;font-weight:700;">' +
          window.WF.formatRupiah(selisihHarga) +
          "</div></div>" +
          '<div class="wf-field">' +
          '<label for="f-pnk-bayar" class="wf-label">Kekurangan Dibayar Pelanggan (Rp)</label>' +
          '<input id="f-pnk-bayar" name="nominal_dibayar" type="number" min="0" class="wf-input" value="' +
          esc(selisihHarga) +
          '" /></div></div>' +
          '<div class="wf-field">' +
          '<label for="f-pnk-alasan" class="wf-label">Catatan / Alasan Penukaran</label>' +
          '<textarea id="f-pnk-alasan" name="alasan_penukaran" class="wf-textarea" required>' +
          esc(draft.alasan_penukaran) +
          "</textarea></div>" +
          '<div style="display:flex;justify-content:flex-end;gap:10px;padding-top:16px;border-top:1px solid var(--wf-border);">' +
          '<button type="button" class="wf-btn" data-nav="penukaran-barang">Batal</button>' +
          '<button type="submit" class="wf-btn wf-btn-primary" ' +
          (brgGanti.stok < Number(draft.jumlah_pengganti) ? "disabled" : "") +
          ">" +
          icon("printer", "wf-icon-sm") +
          "<span>Simpan Penukaran &amp; Cetak Struk</span></button></div>") +
      "</form></div></div></div>"
    );
  }

  // Halaman Piutang Pelanggan khusus Pemilik / Admin (Pantau Piutang, Kirim Tagihan WA/Email, & Proses Kasbon).
  function renderPiutangPelangganAdminPage() {
    const db = window.WF.db;
    const piutangNotas = db.transaksi.filter(function (t) {
      return Number(t.sisa_tagihan) > 0;
    });
    const totalPiutang = piutangNotas.reduce(function (a, t) {
      return a + (Number(t.sisa_tagihan) || 0);
    }, 0);
    const menungguCount = db.kasbon.filter(function (k) {
      return k.status === "menunggu";
    }).length;

    const pgKasbon = window.WFUI.paginate(db.kasbon, "kasbonAdmin", 5, [5, 10], "pengajuan kasbon");
    const pgPiutang = window.WFUI.paginate(piutangNotas, "piutangAdmin", 5, [5, 10], "nota piutang");

    const rowsKasbon = pgKasbon.items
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
          window.WF.formatRupiah(k.batas_kasbon) +
          "</td>" +
          "<td>" +
          window.WFUI.statusBadge(k.status) +
          "</td>" +
          '<td class="wf-text-right">' +
          '<button type="button" class="wf-btn wf-btn-sm ' +
          (k.status === "menunggu" ? "wf-btn-primary" : "") +
          '" data-action="buka-rincian-kasbon" data-id="' +
          esc(k.id_kasbon) +
          '">Rincian Kasbon</button>' +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    const rowsPiutang = pgPiutang.items
      .map(function (t) {
        const pel = db.pelanggan.find(function (p) {
          return p.id_pelanggan === t.pelanggan_id;
        });
        return (
          "<tr>" +
          '<td class="wf-font-mono"><strong>' +
          esc(t.no_nota) +
          "</strong></td>" +
          "<td><strong>" +
          esc(t.nama_pelanggan) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(pel ? pel.kontak : "-") +
          "</div></td>" +
          "<td>" +
          esc(t.jatuh_tempo || "-") +
          "</td>" +
          "<td>" +
          window.WF.formatRupiah(t.total) +
          "</td>" +
          "<td><strong>" +
          window.WF.formatRupiah(t.sisa_tagihan) +
          "</strong></td>" +
          "<td>" +
          window.WFUI.statusBadge(t.status_bayar) +
          "</td>" +
          '<td class="wf-text-right" style="white-space:nowrap;">' +
          '<button type="button" class="wf-btn wf-btn-sm" data-action="kirim-tagihan-piutang" data-id="' +
          esc(t.id_transaksi) +
          '">' +
          icon("send", "wf-icon-sm") +
          "<span>Kirim Tagihan (WA / Email)</span></button>" +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Keuangan & Persetujuan" }, { label: "Piutang Pelanggan" }],
        "Piutang Pelanggan"
      ) +
      '<div class="wf-grid-stats" style="margin-bottom:20px;">' +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Total Sisa Piutang</div><div class="wf-stat-value">' +
      window.WF.formatRupiah(totalPiutang) +
      "</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Pengajuan Kasbon Menunggu</div><div class="wf-stat-value">' +
      menungguCount +
      " Pengajuan</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Nota Belum Lunas</div><div class="wf-stat-value">' +
      piutangNotas.length +
      " Nota</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Mitra Kasbon Aktif</div><div class="wf-stat-value">' +
      db.pelanggan.filter(function (p) {
        return p.status_kasbon === "aktif";
      }).length +
      " Pelanggan</div></div>" +
      "</div>" +
      '<div class="wf-stack">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Pengajuan Kasbon Pelanggan</h2></div>' +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>No. Nota</th><th>Pelanggan</th><th>Tanggal Pengajuan</th><th>Jumlah Kasbon</th><th>Batas Kasbon</th><th>Status</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      rowsKasbon +
      "</tbody></table></div>" +
      pgKasbon.html +
      "</div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Daftar Piutang Pelanggan &amp; Jatuh Tempo</h2></div>' +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>No. Nota</th><th>Pelanggan &amp; Kontak</th><th>Jatuh Tempo</th><th>Total Nota</th><th>Sisa Piutang</th><th>Status</th><th class="wf-text-right">Penagihan</th></tr></thead>' +
      "<tbody>" +
      (rowsPiutang ||
        '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Seluruh piutang pelanggan telah lunas.</td></tr>') +
      "</tbody></table></div>" +
      pgPiutang.html +
      "</div></div>"
    );
  }

  // Halaman Rincian Kasbon khusus Pemilik / Admin (Tinjau Riwayat Bayar, Setujui, atau Tolak Kasbon).
  function renderRincianKasbonAdminPage() {
    const db = window.WF.db;
    const params = window.WF.ui.pageParams || {};
    const k =
      db.kasbon.find(function (x) {
        return x.id_kasbon === params.id_kasbon;
      }) || db.kasbon[0];

    const pel =
      db.pelanggan.find(function (p) {
        return p.id_pelanggan === k.pelanggan_id;
      }) || db.pelanggan[1];

    const riwayatBayar = db.pembayaran.filter(function (py) {
      return py.pelanggan_id === pel.id_pelanggan;
    });

    return (
      window.WFUI.pageHeader(
        [
          { label: "Keuangan & Persetujuan" },
          { label: "Piutang Pelanggan", page: "piutang-pelanggan" },
          { label: "Rincian Kasbon" },
        ],
        "Rincian Kasbon",
        '<button type="button" class="wf-btn" data-nav="piutang-pelanggan">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>"
      ) +
      '<div class="wf-stack">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Informasi Pengajuan Kasbon (' +
      esc(k.no_nota) +
      ")</h2>" +
      window.WFUI.statusBadge(k.status) +
      "</div>" +
      '<div class="wf-card-body wf-grid-2" style="font-size:0.875rem;">' +
      '<div class="wf-stack" style="gap:8px;">' +
      "<div><span style=\"color:var(--wf-text-muted);\">Pelanggan:</span> <strong>" +
      esc(k.nama_pelanggan) +
      "</strong> (" +
      esc(pel.kontak) +
      ")</div>" +
      "<div><span style=\"color:var(--wf-text-muted);\">Waktu Pengajuan:</span> " +
      esc(k.tanggal_pengajuan) +
      "</div>" +
      "<div><span style=\"color:var(--wf-text-muted);\">Nominal Kasbon Diajukan:</span> <strong>" +
      window.WF.formatRupiah(k.jumlah_kasbon) +
      "</strong></div>" +
      "</div>" +
      '<div class="wf-stack" style="gap:8px;">' +
      "<div><span style=\"color:var(--wf-text-muted);\">Batas Maksimal Kasbon:</span> " +
      window.WF.formatRupiah(k.batas_kasbon) +
      "</div>" +
      "<div><span style=\"color:var(--wf-text-muted);\">Sisa Piutang Saat Ini:</span> <strong>" +
      window.WF.formatRupiah(pel.sisa_piutang) +
      "</strong></div>" +
      (k.alasan_penolakan
        ? "<div><span style=\"color:var(--wf-text-muted);\">Alasan Penolakan:</span> " +
          esc(k.alasan_penolakan) +
          "</div>"
        : "") +
      "</div></div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Riwayat Pembayaran Piutang Pelanggan</h2></div>' +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>Tanggal Bayar</th><th>No. Nota</th><th>Metode</th><th>Referensi / Bukti</th><th>Nominal</th></tr></thead>" +
      "<tbody>" +
      (riwayatBayar.length === 0
        ? '<tr><td colspan="5" style="text-align:center;padding:20px;color:var(--wf-text-muted);">Belum ada riwayat cicilan sebelumnya untuk pelanggan ini.</td></tr>'
        : riwayatBayar
            .map(function (py) {
              return (
                "<tr><td>" +
                esc(py.tanggal) +
                '</td><td class="wf-font-mono"><strong>' +
                esc(py.no_nota) +
                "</strong></td><td>" +
                esc(py.metode) +
                "</td><td>" +
                esc(py.bukti_transfer_url || py.referensi_gateway) +
                "</td><td><strong>" +
                window.WF.formatRupiah(py.nominal) +
                "</strong></td></tr>"
              );
            })
            .join("")) +
      "</tbody></table></div></div>" +
      (k.status === "menunggu"
        ? '<div class="wf-grid-2">' +
          '<div class="wf-card">' +
          '<div class="wf-card-header"><h2 class="wf-card-title">Setujui Pengajuan Kasbon</h2></div>' +
          '<div class="wf-card-body wf-stack">' +
          '<p style="margin:0;font-size:0.875rem;color:var(--wf-text-secondary);">Mengaktifkan kasbon pelanggan untuk nota ' +
          esc(k.no_nota) +
          " dan mengirim pemberitahuan persetujuan ke Kasir.</p>" +
          '<button type="button" class="wf-btn wf-btn-primary" data-action="approve-kasbon" data-id="' +
          esc(k.id_kasbon) +
          '">' +
          icon("check", "wf-icon-sm") +
          "<span>Setujui Kasbon &amp; Beri Tahu Kasir</span></button>" +
          "</div></div>" +
          '<div class="wf-card">' +
          '<div class="wf-card-header"><h2 class="wf-card-title">Tolak Pengajuan Kasbon</h2></div>' +
          '<div class="wf-card-body">' +
          '<form id="wf-form-tolak-kasbon" class="wf-stack" data-id="' +
          esc(k.id_kasbon) +
          '">' +
          '<div class="wf-field">' +
          '<label for="f-ksb-alasan" class="wf-label">Alasan Penolakan Kasbon</label>' +
          '<textarea id="f-ksb-alasan" name="alasan_penolakan" class="wf-textarea" placeholder="Contoh: Tagihan nota minggu lalu belum dilunasi..." required></textarea>' +
          "</div>" +
          '<button type="submit" class="wf-btn">' +
          icon("x", "wf-icon-sm") +
          "<span>Tolak Kasbon &amp; Kirim Alasan ke Kasir</span></button>" +
          "</form></div></div></div>"
        : "") +
      "</div>"
    );
  }

  // Halaman Pembayaran & Piutang khusus Kasir (Cari & Pilih Pelanggan).
  function renderPembayaranDanPiutangKasirPage() {
    const db = window.WF.db;
    const f = window.WF.ui.filters;
    const q = (f.piutangSearch || "").trim().toLowerCase();

    const pelangganList = db.pelanggan.filter(function (p) {
      if (p.id_pelanggan === "pel-01") return false;
      return (
        !q ||
        p.nama.toLowerCase().indexOf(q) !== -1 ||
        p.kontak.toLowerCase().indexOf(q) !== -1 ||
        p.alamat.toLowerCase().indexOf(q) !== -1
      );
    });

    const pg = window.WFUI.paginate(pelangganList, "piutangKasir", 5, [5, 10, 25], "pelanggan");

    const rowsHtml = pg.items
      .map(function (p) {
        const notaAktif = db.transaksi.filter(function (t) {
          return t.pelanggan_id === p.id_pelanggan && Number(t.sisa_tagihan) > 0;
        }).length;
        const st = Number(p.sisa_piutang) > 0 ? "Piutang" : "Lunas";
        return (
          "<tr>" +
          "<td><strong>" +
          esc(p.nama) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(p.kontak) +
          "</div></td>" +
          '<td style="text-transform:uppercase;font-size:0.8125rem;font-weight:600;">' +
          esc(p.jenis) +
          "</td>" +
          "<td>" +
          notaAktif +
          " Nota</td>" +
          "<td>" +
          window.WF.formatRupiah(p.batas_kasbon) +
          "</td>" +
          "<td><strong>" +
          window.WF.formatRupiah(p.sisa_piutang) +
          "</strong></td>" +
          "<td>" +
          window.WFUI.statusBadge(st) +
          "</td>" +
          '<td class="wf-text-right">' +
          '<button type="button" class="wf-btn wf-btn-sm ' +
          (Number(p.sisa_piutang) > 0 ? "wf-btn-primary" : "") +
          '" data-action="buka-piutang-pelanggan" data-id="' +
          esc(p.id_pelanggan) +
          '">Piutang &amp; Sisa Tagihan</button>' +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Penjualan & Kasir" }, { label: "Pembayaran & Piutang" }],
        "Pembayaran & Piutang"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<div class="wf-filter-bar">' +
      '<div class="wf-filter-search">' +
      '<label for="wf-ksr-piu-q" class="wf-sr-only">Cari Pelanggan</label>' +
      '<div class="wf-input-group">' +
      '<span class="wf-input-icon-left">' +
      icon("search", "wf-icon-sm") +
      "</span>" +
      '<input id="wf-ksr-piu-q" type="text" class="wf-input wf-input-has-left" placeholder="Cari dan pilih nama pelanggan untuk menerima pembayaran piutang..." value="' +
      esc(f.piutangSearch) +
      '" data-filter="piutangSearch" />' +
      "</div></div></div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>Nama Pelanggan</th><th>Jenis</th><th>Nota Belum Lunas</th><th>Batas Kasbon</th><th>Sisa Piutang</th><th>Status</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      rowsHtml +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Piutang & Sisa Tagihan khusus Kasir (Periksa Tagihan, Terima Tunai/Transfer, Cetak Bukti Thermal).
  function renderPiutangSisaTagihanPage() {
    const db = window.WF.db;
    const params = window.WF.ui.pageParams || {};
    const pf = window.WF.ui.piutangForm;

    const pel =
      db.pelanggan.find(function (p) {
        return p.id_pelanggan === params.id_pelanggan;
      }) ||
      db.pelanggan.find(function (p) {
        return Number(p.sisa_piutang) > 0;
      }) ||
      db.pelanggan[1];

    const notaPiutang = db.transaksi.filter(function (t) {
      return t.pelanggan_id === pel.id_pelanggan && Number(t.sisa_tagihan) > 0;
    });
    const riwayatBayar = db.pembayaran.filter(function (py) {
      return py.pelanggan_id === pel.id_pelanggan;
    });

    const selectedTrx = notaPiutang[0] || null;

    return (
      window.WFUI.pageHeader(
        [
          { label: "Penjualan & Kasir" },
          { label: "Pembayaran & Piutang", page: "pembayaran-dan-piutang" },
          { label: "Piutang & Sisa Tagihan" },
        ],
        "Piutang & Sisa Tagihan",
        '<button type="button" class="wf-btn" data-nav="pembayaran-dan-piutang">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Pilih Pelanggan Lain</span></button>"
      ) +
      '<div class="wf-grid-stats" style="margin-bottom:20px;">' +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Nama Pelanggan</div><div style="font-weight:700;font-size:1rem;">' +
      esc(pel.nama) +
      '</div><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
      esc(pel.kontak) +
      "</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Total Sisa Tagihan</div><div class="wf-stat-value">' +
      window.WF.formatRupiah(pel.sisa_piutang) +
      "</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Batas Kasbon</div><div class="wf-stat-value">' +
      window.WF.formatRupiah(pel.batas_kasbon) +
      "</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Status Piutang</div><div>' +
      window.WFUI.statusBadge(Number(pel.sisa_piutang) > 0 ? "Piutang" : "Lunas") +
      "</div></div>" +
      "</div>" +
      '<div class="wf-stack">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Daftar Nota Piutang Belum Lunas</h2></div>' +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>No. Nota</th><th>Tanggal</th><th>Jatuh Tempo</th><th>Total Nota</th><th>Sudah Dibayar</th><th>Sisa Tagihan</th><th>Status</th></tr></thead>" +
      "<tbody>" +
      (notaPiutang.length === 0
        ? '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Seluruh tagihan piutang pelanggan ini sudah lunas.</td></tr>'
        : notaPiutang
            .map(function (t) {
              return (
                "<tr>" +
                '<td class="wf-font-mono"><strong>' +
                esc(t.no_nota) +
                "</strong></td>" +
                "<td>" +
                esc(t.tanggal) +
                "</td>" +
                "<td>" +
                esc(t.jatuh_tempo || "-") +
                "</td>" +
                "<td>" +
                window.WF.formatRupiah(t.total) +
                "</td>" +
                "<td>" +
                window.WF.formatRupiah(t.jumlah_dibayar) +
                "</td>" +
                "<td><strong>" +
                window.WF.formatRupiah(t.sisa_tagihan) +
                "</strong></td>" +
                "<td>" +
                window.WFUI.statusBadge(t.status_bayar) +
                "</td></tr>"
              );
            })
            .join("")) +
      "</tbody></table></div></div>" +
      (selectedTrx
        ? '<div class="wf-card">' +
          '<div class="wf-card-header"><h2 class="wf-card-title">Formulir Penerimaan Pembayaran Piutang</h2></div>' +
          '<div class="wf-card-body">' +
          '<form id="wf-form-bayar-piutang" class="wf-stack" data-pelanggan-id="' +
          esc(pel.id_pelanggan) +
          '">' +
          '<div class="wf-grid-2">' +
          '<div class="wf-field">' +
          '<label class="wf-label">Pilih Nota Piutang</label>' +
          customSelect({
            id: "f-piu-nota",
            name: "transaksi_id",
            value: selectedTrx.id_transaksi,
            options: notaPiutang.map(function (t) {
              return {
                value: t.id_transaksi,
                label:
                  t.no_nota +
                  " (Sisa: " +
                  window.WF.formatRupiah(t.sisa_tagihan) +
                  ")",
              };
            }),
          }) +
          "</div>" +
          '<div class="wf-field">' +
          '<label class="wf-label">Metode Pembayaran Piutang</label>' +
          customSelect({
            id: "f-piu-metode",
            name: "metode",
            value: pf.metode,
            action: "piutang-pilih-metode",
            options: [
              { value: "Tunai", label: "Menerima Uang Tunai di Kasir" },
              {
                value: "Transfer Bank",
                label: "Transfer Bank (Periksa & Unggah Bukti Transfer)",
              },
            ],
          }) +
          "</div></div>" +
          (pf.metode === "Transfer Bank"
            ? '<div class="wf-field">' +
              '<span class="wf-label">Pemeriksaan Bukti Transfer Pelanggan</span>' +
              uploadBox({
                id: "f-piu-bukti",
                name: "bukti_transfer_url",
                filename: pf.bukti_transfer_url,
                hint: "JPG / PNG (Maks. 5 MB) - Bukti transfer pembayaran piutang pelanggan",
              }) +
              "</div>"
            : "") +
          '<div class="wf-grid-2">' +
          '<div class="wf-field">' +
          '<label for="f-piu-nominal" class="wf-label">Nominal Pembayaran Diterima (Rp)</label>' +
          '<input id="f-piu-nominal" name="nominal" type="number" min="1000" max="' +
          selectedTrx.sisa_tagihan +
          '" class="wf-input" value="' +
          esc(pf.nominal || selectedTrx.sisa_tagihan) +
          '" required />' +
          '<span class="wf-hint">Maksimal sebesar sisa tagihan nota terpilih (' +
          window.WF.formatRupiah(selectedTrx.sisa_tagihan) +
          ").</span>" +
          "</div>" +
          '<div class="wf-field">' +
          '<span class="wf-label">Cetak Bukti Pembayaran</span>' +
          '<label class="wf-subtle-panel" style="display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 14px;font-size:0.875rem;font-weight:600;">' +
          '<input type="checkbox" name="cetak_struk" ' +
          (pf.cetak_struk ? "checked" : "") +
          ' style="width:18px;height:18px;flex-shrink:0;" />' +
          "<span>Cetak Struk Pembayaran Piutang (Printer Thermal)</span>" +
          "</label></div></div>" +
          '<div style="display:flex;justify-content:flex-end;gap:10px;padding-top:16px;border-top:1px solid var(--wf-border);">' +
          '<button type="submit" class="wf-btn wf-btn-primary">' +
          icon("check", "wf-icon-sm") +
          "<span>Simpan Pembayaran &amp; Perbarui Piutang</span></button>" +
          "</div></form></div></div>"
        : "") +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Riwayat Pembayaran Piutang Pelanggan Ini</h2></div>' +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>Tanggal Bayar</th><th>No. Nota</th><th>Metode</th><th>Bukti / Referensi</th><th>Nominal</th></tr></thead>" +
      "<tbody>" +
      (riwayatBayar.length === 0
        ? '<tr><td colspan="5" style="text-align:center;padding:20px;color:var(--wf-text-muted);">Belum ada riwayat cicilan piutang untuk pelanggan ini.</td></tr>'
        : riwayatBayar
            .map(function (py) {
              return (
                "<tr><td>" +
                esc(py.tanggal) +
                '</td><td class="wf-font-mono"><strong>' +
                esc(py.no_nota) +
                "</strong></td><td>" +
                esc(py.metode) +
                "</td><td>" +
                esc(py.bukti_transfer_url || py.referensi_gateway) +
                "</td><td><strong>" +
                window.WF.formatRupiah(py.nominal) +
                "</strong></td></tr>"
              );
            })
            .join("")) +
      "</tbody></table></div></div></div>"
    );
  }

  window.WFPagesTransaksiKasbon = {
    renderTransaksiPenjualanPage: renderTransaksiPenjualanPage,
    renderRiwayatTransaksiPage: renderRiwayatTransaksiPage,
    renderStrukTransaksiPage: renderStrukTransaksiPage,
    renderPenukaranBarangPage: renderPenukaranBarangPage,
    renderDetailTransaksiAsalPage: renderDetailTransaksiAsalPage,
    renderPiutangPelangganAdminPage: renderPiutangPelangganAdminPage,
    renderRincianKasbonAdminPage: renderRincianKasbonAdminPage,
    renderPembayaranDanPiutangKasirPage: renderPembayaranDanPiutangKasirPage,
    renderPiutangSisaTagihanPage: renderPiutangSisaTagihanPage,
  };
})();
