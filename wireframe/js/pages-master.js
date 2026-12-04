// Halaman pemantauan stok Pemilik serta pengelolaan Barang & Stok dan Data Pelanggan oleh Kasir.

(function () {
  const esc = window.WFUI.esc;
  const icon = window.WFUI.icon;
  const customSelect = window.WFUI.customSelect;

  // Halaman Stok Barang khusus Pemilik / Admin (Hanya Lihat + Ekspor Excel).
  function renderStokBarangAdminPage() {
    const db = window.WF.db;
    const f = window.WF.ui.filters;
    const q = (f.barangSearch || "").trim().toLowerCase();

    const kategoriSet = ["SEMUA"];
    db.barang.forEach(function (b) {
      if (kategoriSet.indexOf(b.kategori) === -1) kategoriSet.push(b.kategori);
    });

    const filtered = db.barang.filter(function (b) {
      const matchKat = f.barangKategori === "SEMUA" || b.kategori === f.barangKategori;
      const isLow = Number(b.stok) <= Number(b.stok_minimum);
      const matchSt =
        f.barangStatus === "SEMUA" ||
        (f.barangStatus === "menipis" && isLow) ||
        (f.barangStatus === "aman" && !isLow && b.status !== "nonaktif") ||
        (f.barangStatus === "nonaktif" && b.status === "nonaktif");
      const matchQ =
        !q ||
        b.nama.toLowerCase().indexOf(q) !== -1 ||
        b.kode_barang.toLowerCase().indexOf(q) !== -1 ||
        b.barcode.toLowerCase().indexOf(q) !== -1;
      return matchKat && matchSt && matchQ;
    });

    const hampirHabisCount = db.barang.filter(function (b) {
      return b.status !== "nonaktif" && Number(b.stok) <= Number(b.stok_minimum);
    }).length;
    const kosongCount = db.barang.filter(function (b) {
      return b.status !== "nonaktif" && Number(b.stok) <= 0;
    }).length;

    const pg = window.WFUI.paginate(filtered, "stokAdmin", 5, [5, 10, 25], "barang");

    const rowsHtml = pg.items
      .map(function (b) {
        const satDasarObj = (b.satuan_barang && b.satuan_barang[0]) || {
          harga_jual_awal: Math.round(b.harga_modal * 1.3),
        };
        const stokStatus =
          b.status === "nonaktif"
            ? "nonaktif"
            : Number(b.stok) <= 0
              ? "habis"
              : Number(b.stok) <= Number(b.stok_minimum)
                ? "menipis"
                : "aman";

        return (
          "<tr>" +
          '<td class="wf-font-mono"><strong>' +
          esc(b.kode_barang) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(b.barcode) +
          "</div></td>" +
          "<td><strong>" +
          esc(b.nama) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(b.kategori) +
          "</div></td>" +
          "<td>" +
          window.WF.formatRupiah(b.harga_beli) +
          " / " +
          esc(b.satuan_pembelian) +
          '<div style="font-size:0.75rem;color:var(--wf-text-muted);">Modal: ' +
          window.WF.formatRupiah(b.harga_modal) +
          " / " +
          esc(b.satuan_dasar) +
          "</div></td>" +
          "<td><strong>" +
          window.WF.formatRupiah(satDasarObj.harga_jual_awal) +
          "</strong> / " +
          esc(b.satuan_dasar) +
          "</td>" +
          "<td><strong>" +
          b.stok +
          " " +
          esc(b.satuan_dasar) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">Batas Min: ' +
          b.stok_minimum +
          " " +
          esc(b.satuan_dasar) +
          "</div></td>" +
          "<td>" +
          window.WFUI.statusBadge(stokStatus) +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Pemantauan Toko" }, { label: "Stok Barang" }],
        "Stok Barang",
        '<button type="button" class="wf-btn wf-btn-primary" data-action="ekspor-stok-excel">' +
          icon("download", "wf-icon-sm") +
          "<span>Ekspor Stok ke Excel</span></button>"
      ) +
      '<div class="wf-grid-stats" style="margin-bottom:20px;">' +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Total Katalog Barang</div><div class="wf-stat-value">' +
      db.barang.length +
      " Produk</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Barang Aktif Dijual</div><div class="wf-stat-value">' +
      db.barang.filter(function (x) {
        return x.status !== "nonaktif";
      }).length +
      " Produk</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Stok Hampir Habis</div><div class="wf-stat-value">' +
      hampirHabisCount +
      " Barang</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Stok Kosong (0)</div><div class="wf-stat-value">' +
      kosongCount +
      " Barang</div></div>" +
      "</div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<div class="wf-filter-bar">' +
      '<div class="wf-filter-search">' +
      '<label for="wf-adm-brg-q" class="wf-sr-only">Cari Barang</label>' +
      '<div class="wf-input-group">' +
      '<span class="wf-input-icon-left">' +
      icon("search", "wf-icon-sm") +
      "</span>" +
      '<input id="wf-adm-brg-q" type="text" class="wf-input wf-input-has-left" placeholder="Cari nama, kode barang, atau nomor barcode..." value="' +
      esc(f.barangSearch) +
      '" data-filter="barangSearch" />' +
      "</div></div>" +
      '<div class="wf-filter-select">' +
      customSelect({
        id: "wf-adm-brg-kat",
        value: f.barangKategori,
        filter: "barangKategori",
        ariaLabel: "Saring kategori barang",
        options: kategoriSet.map(function (k) {
          return { value: k, label: k === "SEMUA" ? "Semua Kategori" : k };
        }),
      }) +
      "</div>" +
      '<div class="wf-filter-select">' +
      customSelect({
        id: "wf-adm-brg-st",
        value: f.barangStatus,
        filter: "barangStatus",
        ariaLabel: "Saring kondisi stok",
        options: [
          { value: "SEMUA", label: "Semua Kondisi Stok" },
          { value: "menipis", label: "Hampir Habis / Kosong" },
          { value: "aman", label: "Stok Aman" },
          { value: "nonaktif", label: "Barang Nonaktif" },
        ],
      }) +
      "</div></div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>Kode &amp; Barcode</th><th>Nama Barang</th><th>Harga Beli &amp; Modal</th><th>Harga Jual Awal (+30%)</th><th>Jumlah Stok</th><th>Status</th></tr></thead>" +
      "<tbody>" +
      (rowsHtml ||
        '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Tidak ada barang yang cocok dengan saringan pencarian.</td></tr>') +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Barang & Stok khusus Pegawai Toko / Kasir.
  function renderBarangDanStokKasirPage() {
    const db = window.WF.db;
    const f = window.WF.ui.filters;
    const q = (f.barangSearch || "").trim().toLowerCase();

    const kategoriSet = ["SEMUA"];
    db.barang.forEach(function (b) {
      if (kategoriSet.indexOf(b.kategori) === -1) kategoriSet.push(b.kategori);
    });

    const filtered = db.barang.filter(function (b) {
      const matchKat = f.barangKategori === "SEMUA" || b.kategori === f.barangKategori;
      const isLow = Number(b.stok) <= Number(b.stok_minimum);
      const matchSt =
        f.barangStatus === "SEMUA" ||
        (f.barangStatus === "menipis" && isLow && b.status !== "nonaktif") ||
        (f.barangStatus === "aktif" && b.status !== "nonaktif") ||
        (f.barangStatus === "nonaktif" && b.status === "nonaktif");
      const matchQ =
        !q ||
        b.nama.toLowerCase().indexOf(q) !== -1 ||
        b.kode_barang.toLowerCase().indexOf(q) !== -1 ||
        b.barcode.toLowerCase().indexOf(q) !== -1;
      return matchKat && matchSt && matchQ;
    });

    const pg = window.WFUI.paginate(filtered, "barangKasir", 5, [5, 10, 25], "barang");

    const rowsHtml = pg.items
      .map(function (b) {
        const satuanList = (b.satuan_barang || [])
          .map(function (s) {
            return (
              "<div><strong>" +
              esc(s.nama_satuan) +
              "</strong>: " +
              window.WF.formatRupiah(s.harga_jual_awal) +
              " (+" +
              s.margin_persen +
              "%)</div>"
            );
          })
          .join("");

        const stokStatus =
          b.status === "nonaktif"
            ? "nonaktif"
            : Number(b.stok) <= 0
              ? "habis"
              : Number(b.stok) <= Number(b.stok_minimum)
                ? "menipis"
                : "aman";

        return (
          "<tr>" +
          '<td class="wf-font-mono"><strong>' +
          esc(b.kode_barang) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(b.barcode) +
          "</div></td>" +
          "<td><strong>" +
          esc(b.nama) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(b.kategori) +
          " &middot; " +
          (b.barcode_fisik ? "Label Kemasan" : "Katalog Meja Kasir") +
          "</div></td>" +
          "<td><div>Beli: " +
          window.WF.formatRupiah(b.harga_beli) +
          " / " +
          esc(b.satuan_pembelian) +
          '</div><div style="font-size:0.75rem;color:var(--wf-text-muted);">Modal: ' +
          window.WF.formatRupiah(b.harga_modal) +
          " / " +
          esc(b.satuan_dasar) +
          "</div></td>" +
          '<td style="font-size:0.8125rem;">' +
          satuanList +
          "</td>" +
          "<td><strong>" +
          b.stok +
          " " +
          esc(b.satuan_dasar) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">Min: ' +
          b.stok_minimum +
          " " +
          esc(b.satuan_dasar) +
          "</div></td>" +
          "<td>" +
          window.WFUI.statusBadge(stokStatus) +
          "</td>" +
          '<td class="wf-text-right" style="white-space:nowrap;">' +
          '<button type="button" class="wf-btn wf-btn-sm" data-action="open-ubah-barang" data-id="' +
          esc(b.id_barang) +
          '">' +
          icon("edit", "wf-icon-sm") +
          "<span>Ubah</span></button> " +
          '<button type="button" class="wf-btn wf-btn-sm" data-action="confirm-toggle-barang" data-id="' +
          esc(b.id_barang) +
          '">' +
          (b.status === "nonaktif" ? "Aktifkan" : "Nonaktifkan") +
          "</button>" +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Persediaan & Pembelian" }, { label: "Barang & Stok" }],
        "Barang & Stok",
        '<button type="button" class="wf-btn" data-nav="formulir-batas-stok">' +
          icon("alert", "wf-icon-sm") +
          "<span>Atur Batas Stok</span></button>" +
          '<button type="button" class="wf-btn" data-nav="cetak-barcode">' +
          icon("barcode", "wf-icon-sm") +
          "<span>Cetak Label Barcode</span></button>" +
          '<button type="button" class="wf-btn wf-btn-primary" data-nav="formulir-barang">' +
          icon("plus", "wf-icon-sm") +
          "<span>Tambah Barang</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<div class="wf-filter-bar">' +
      '<div class="wf-filter-search">' +
      '<label for="wf-ksr-brg-q" class="wf-sr-only">Cari Barang</label>' +
      '<div class="wf-input-group">' +
      '<span class="wf-input-icon-left">' +
      icon("search", "wf-icon-sm") +
      "</span>" +
      '<input id="wf-ksr-brg-q" type="text" class="wf-input wf-input-has-left" placeholder="Cari nama, kode barang, atau barcode..." value="' +
      esc(f.barangSearch) +
      '" data-filter="barangSearch" />' +
      "</div></div>" +
      '<div class="wf-filter-select">' +
      customSelect({
        id: "wf-ksr-brg-kat",
        value: f.barangKategori,
        filter: "barangKategori",
        ariaLabel: "Kategori barang",
        options: kategoriSet.map(function (k) {
          return { value: k, label: k === "SEMUA" ? "Semua Kategori" : k };
        }),
      }) +
      "</div>" +
      '<div class="wf-filter-select">' +
      customSelect({
        id: "wf-ksr-brg-st",
        value: f.barangStatus,
        filter: "barangStatus",
        ariaLabel: "Status barang",
        options: [
          { value: "SEMUA", label: "Semua Status Barang" },
          { value: "aktif", label: "Barang Aktif" },
          { value: "menipis", label: "Stok Hampir Habis" },
          { value: "nonaktif", label: "Barang Nonaktif" },
        ],
      }) +
      "</div></div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>Kode &amp; Barcode</th><th>Nama Barang</th><th>Harga Beli &amp; Modal</th><th>Satuan Jual (+30%)</th><th>Stok Terkini</th><th>Status</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      (rowsHtml ||
        '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Tidak ada barang yang cocok dengan saringan pencarian.</td></tr>') +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Formulir Barang (Tambah Barang Stok Awal) & Ubah Barang.
  function renderFormulirBarangPage(forceEditMode) {
    const params = window.WF.ui.pageParams || {};
    const editId = params.id_barang;
    const existing = editId
      ? window.WF.db.barang.find(function (b) {
          return b.id_barang === editId;
        })
      : forceEditMode
        ? window.WF.db.barang[0]
        : null;

    const isEdit = Boolean(existing);
    const nextNum = String(window.WF.db.barang.length + 1).padStart(3, "0");
    const b = existing || {
      id_barang: "",
      kode_barang: "A" + nextNum,
      nama: "",
      kategori: "Material Dasar",
      barcode: "899100200" + nextNum,
      barcode_fisik: true,
      satuan_dasar: "Sak",
      stok: 0,
      stok_minimum: 10,
      satuan_pembelian: "Palet (40 Sak)",
      isi_per_satuan_beli: 40,
      harga_beli: 2200000,
      harga_modal: 55000,
      status: "aktif",
      satuan_barang: [
        {
          nama_satuan: "Sak",
          jumlah_konversi: 1,
          margin_persen: 30,
          harga_jual_awal: 71500,
        },
        {
          nama_satuan: "DO (50 Sak)",
          jumlah_konversi: 50,
          margin_persen: 25,
          harga_jual_awal: 3437500,
        },
      ],
    };

    const sat2 = (b.satuan_barang && b.satuan_barang[1]) || {
      nama_satuan: "",
      jumlah_konversi: 10,
    };

    const pageTitle = isEdit ? "Ubah Barang" : "Formulir Barang";

    return (
      window.WFUI.pageHeader(
        [
          { label: "Persediaan & Pembelian" },
          { label: "Barang & Stok", page: "barang-dan-stok" },
          { label: pageTitle },
        ],
        pageTitle,
        '<button type="button" class="wf-btn" data-nav="barang-dan-stok">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">' +
      (isEdit
        ? "Perbarui Data Barang &amp; Hitung Ulang Harga Jual Awal (+30%)"
        : "Tambah Barang Baru, Stok Awal, &amp; Pembuatan Barcode Produk") +
      "</h2></div>" +
      '<div class="wf-card-body">' +
      '<form id="wf-form-barang" class="wf-stack" data-edit-id="' +
      esc(isEdit ? b.id_barang : "") +
      '">' +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label for="f-brg-kode" class="wf-label">Kode Barang</label>' +
      '<input id="f-brg-kode" name="kode_barang" type="text" class="wf-input" value="' +
      esc(b.kode_barang) +
      '" required />' +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="f-brg-kategori" class="wf-label">Kategori Material</label>' +
      '<input id="f-brg-kategori" name="kategori" type="text" class="wf-input" value="' +
      esc(b.kategori) +
      '" placeholder="Contoh: Semen, Material Dasar, Besi & Baja" required />' +
      "</div></div>" +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label for="f-brg-nama" class="wf-label">Nama Lengkap Barang</label>' +
      '<input id="f-brg-nama" name="nama" type="text" class="wf-input" value="' +
      esc(b.nama) +
      '" placeholder="Contoh: Semen Tiga Roda PCC 50 Kg" required />' +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="f-brg-barcode" class="wf-label">Nomor Barcode Produk (Dibuat Otomatis / Ubah)</label>' +
      '<input id="f-brg-barcode" name="barcode" type="text" class="wf-input" value="' +
      esc(b.barcode) +
      '" required />' +
      "</div></div>" +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label class="wf-label">Penempatan Label Barcode</label>' +
      customSelect({
        id: "f-brg-jenis-barcode",
        name: "barcode_fisik",
        value: b.barcode_fisik ? "true" : "false",
        options: [
          { value: "true", label: "Ditempel pada Kemasan Produk" },
          { value: "false", label: "Daftar Barcode Meja Kasir (Barang Curah)" },
        ],
      }) +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="f-brg-sat-dasar" class="wf-label">Satuan Jual Dasar</label>' +
      '<input id="f-brg-sat-dasar" name="satuan_dasar" type="text" class="wf-input" value="' +
      esc(b.satuan_dasar) +
      '" placeholder="Contoh: Sak, Kubik, Batang" required />' +
      "</div></div>" +
      '<div class="wf-section-divider">' +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label for="f-brg-sat-beli" class="wf-label">Satuan Pembelian Pemasok</label>' +
      '<input id="f-brg-sat-beli" name="satuan_pembelian" type="text" class="wf-input" value="' +
      esc(b.satuan_pembelian) +
      '" placeholder="Contoh: Palet (40 Sak) atau Truk (7 Kubik)" required />' +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="f-brg-isi-beli" class="wf-label">Isi Konversi per Satuan Beli</label>' +
      '<input id="f-brg-isi-beli" name="isi_per_satuan_beli" type="number" min="1" class="wf-input" value="' +
      esc(b.isi_per_satuan_beli) +
      '" required />' +
      "</div></div></div>" +
      '<div class="wf-grid-form-3">' +
      '<div class="wf-field">' +
      '<label for="f-brg-harga-beli" class="wf-label">Harga Beli per Satuan Pemasok (Rp)</label>' +
      '<input id="f-brg-harga-beli" name="harga_beli" type="number" min="100" class="wf-input" value="' +
      esc(b.harga_beli) +
      '" required />' +
      '<span class="wf-hint">Sistem menghitung Harga Jual Awal otomatis sebesar Harga Modal + 30%.</span>' +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="f-brg-stok" class="wf-label">' +
      (isEdit ? "Stok Terkini" : "Stok Awal") +
      "</label>" +
      '<input id="f-brg-stok" name="stok" type="number" min="0" class="wf-input" value="' +
      esc(b.stok) +
      '" required />' +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="f-brg-stok-min" class="wf-label">Batas Stok Minimum</label>' +
      '<input id="f-brg-stok-min" name="stok_minimum" type="number" min="1" class="wf-input" value="' +
      esc(b.stok_minimum) +
      '" required />' +
      "</div></div>" +
      '<div class="wf-section-divider">' +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label for="f-brg-sat2-nama" class="wf-label">Satuan Jual Grosir / Proyek (Opsional)</label>' +
      '<input id="f-brg-sat2-nama" name="sat2_nama" type="text" class="wf-input" value="' +
      esc(sat2.nama_satuan) +
      '" placeholder="Contoh: DO (50 Sak) atau Truk (10 Kubik)" />' +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="f-brg-sat2-konv" class="wf-label">Konversi Satuan Grosir ke Satuan Dasar</label>' +
      '<input id="f-brg-sat2-konv" name="sat2_konversi" type="number" min="1" class="wf-input" value="' +
      esc(sat2.jumlah_konversi || 10) +
      '" />' +
      "</div></div></div>" +
      '<div style="display:flex;justify-content:flex-end;gap:10px;padding-top:16px;border-top:1px solid var(--wf-border);">' +
      '<button type="button" class="wf-btn" data-nav="barang-dan-stok">Batal</button>' +
      '<button type="submit" class="wf-btn wf-btn-primary">' +
      icon("check", "wf-icon-sm") +
      "<span>" +
      (isEdit ? "Simpan Perubahan Barang" : "Simpan Barang & Buat Barcode") +
      "</span></button>" +
      "</div>" +
      "</form></div></div>"
    );
  }

  // Halaman Formulir Batas Stok khusus Kasir.
  function renderFormulirBatasStokPage() {
    const db = window.WF.db;
    const hampirHabis = db.barang.filter(function (b) {
      return b.status !== "nonaktif" && Number(b.stok) <= Number(b.stok_minimum);
    });
    const pg = window.WFUI.paginate(db.barang, "batasStok", 6, [6, 12, 24], "barang");

    const rowsHtml = pg.items
      .map(function (b) {
        const isLow = Number(b.stok) <= Number(b.stok_minimum);
        return (
          "<tr>" +
          '<td class="wf-font-mono"><strong>' +
          esc(b.kode_barang) +
          "</strong></td>" +
          "<td><strong>" +
          esc(b.nama) +
          "</strong></td>" +
          "<td>" +
          b.stok +
          " " +
          esc(b.satuan_dasar) +
          "</td>" +
          "<td>" +
          '<div style="display:flex;align-items:center;gap:8px;">' +
          '<label for="min-stok-' +
          esc(b.id_barang) +
          '" class="wf-sr-only">Batas minimum ' +
          esc(b.nama) +
          "</label>" +
          '<input id="min-stok-' +
          esc(b.id_barang) +
          '" type="number" min="1" class="wf-input wf-input-sm" style="width:100px;" value="' +
          esc(b.stok_minimum) +
          '" />' +
          '<span style="font-size:0.8125rem;color:var(--wf-text-muted);">' +
          esc(b.satuan_dasar) +
          "</span>" +
          "</div></td>" +
          "<td>" +
          window.WFUI.statusBadge(b.status === "nonaktif" ? "nonaktif" : isLow ? "menipis" : "aman") +
          "</td>" +
          '<td class="wf-text-right">' +
          '<button type="button" class="wf-btn wf-btn-sm wf-btn-primary" data-action="save-stok-minimum" data-id="' +
          esc(b.id_barang) +
          '">Simpan Batas</button>' +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [
          { label: "Persediaan & Pembelian" },
          { label: "Barang & Stok", page: "barang-dan-stok" },
          { label: "Formulir Batas Stok" },
        ],
        "Formulir Batas Stok",
        '<button type="button" class="wf-btn" data-nav="barang-dan-stok">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali ke Barang &amp; Stok</span></button>"
      ) +
      '<div class="wf-stack">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Tetapkan Batas Stok Minimum Barang</h2><span class="wf-badge wf-badge-dashed">' +
      hampirHabis.length +
      " Barang di Bawah Batas</span></div>" +
      '<div class="wf-card-body">' +
      '<form id="wf-form-batas-stok" class="wf-restok-form-grid">' +
      '<div class="wf-field">' +
      '<label class="wf-label">Pilih Barang</label>' +
      customSelect({
        id: "f-bst-barang",
        name: "barang_id",
        value: db.barang[0] ? db.barang[0].id_barang : "",
        options: db.barang.map(function (b) {
          return {
            value: b.id_barang,
            label:
              b.kode_barang +
              " - " +
              b.nama +
              " (Min saat ini: " +
              b.stok_minimum +
              " " +
              b.satuan_dasar +
              ")",
          };
        }),
      }) +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="f-bst-min" class="wf-label">Batas Stok Minimum Baru</label>' +
      '<input id="f-bst-min" name="stok_minimum" type="number" min="1" class="wf-input" value="20" required />' +
      "</div>" +
      '<div class="wf-field">' +
      '<span class="wf-label">Peringatan Otomatis</span>' +
      '<div class="wf-subtle-panel" style="padding:10px 12px;font-size:0.8125rem;">Notifikasi dikirim saat stok mencapai batas ini.</div>' +
      "</div>" +
      '<div class="wf-field">' +
      '<button type="submit" class="wf-btn wf-btn-primary" style="width:100%;">' +
      icon("check", "wf-icon-sm") +
      "<span>Simpan Batas Stok</span></button>" +
      "</div>" +
      "</form></div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Daftar Batas Stok Minimum Seluruh Barang</h2></div>' +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>Kode</th><th>Nama Barang</th><th>Stok Terkini</th><th>Batas Stok Minimum</th><th>Status</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      rowsHtml +
      "</tbody></table></div>" +
      pg.html +
      "</div></div>"
    );
  }

  // Halaman Cetak Label Barcode khusus Kasir.
  function renderCetakBarcodePage() {
    const db = window.WF.db;
    const aktifList = db.barang.filter(function (b) {
      return b.status !== "nonaktif";
    });
    const produkFisik = aktifList.filter(function (b) {
      return b.barcode_fisik;
    });
    const mejaKasir = aktifList.filter(function (b) {
      return !b.barcode_fisik;
    });

    function renderBarcodeCards(list, tipeLabel) {
      return list
        .map(function (b) {
          const hargaDasar =
            b.satuan_barang && b.satuan_barang[0]
              ? b.satuan_barang[0].harga_jual_awal
              : Math.round(b.harga_modal * 1.3);
          return (
            '<div class="wf-subtle-panel" style="background:var(--wf-surface);text-align:center;">' +
            '<div style="font-size:0.6875rem;font-weight:700;color:var(--wf-text-muted);text-transform:uppercase;letter-spacing:0.05em;">CV KURNIA MANDIRI &middot; ' +
            esc(tipeLabel) +
            "</div>" +
            '<div style="font-weight:700;font-size:0.9375rem;margin-top:4px;">' +
            esc(b.nama) +
            "</div>" +
            '<div class="wf-barcode-bars" aria-hidden="true">||| | |||| || ||| |||| | |||</div>' +
            '<div class="wf-font-mono" style="font-size:0.8125rem;color:var(--wf-text-secondary);">' +
            esc(b.barcode) +
            " (" +
            esc(b.kode_barang) +
            ")</div>" +
            '<div style="font-weight:700;font-size:0.875rem;margin-top:4px;">' +
            window.WF.formatRupiah(hargaDasar) +
            " / " +
            esc(b.satuan_dasar) +
            "</div>" +
            "</div>"
          );
        })
        .join("");
    }

    return (
      window.WFUI.pageHeader(
        [
          { label: "Persediaan & Pembelian" },
          { label: "Barang & Stok", page: "barang-dan-stok" },
          { label: "Cetak Label Barcode" },
        ],
        "Cetak Label Barcode",
        '<button type="button" class="wf-btn" data-nav="barang-dan-stok">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>" +
          '<button type="button" class="wf-btn wf-btn-primary" data-action="simulasi-cetak-barcode">' +
          icon("printer", "wf-icon-sm") +
          "<span>Cetak &amp; Tempel Label</span></button>"
      ) +
      '<div class="wf-stack">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Daftar Barcode Meja Kasir (Material Curah Tanpa Kemasan)</h2></div>' +
      '<div class="wf-card-body"><div class="wf-grid-2">' +
      renderBarcodeCards(mejaKasir, "KATALOG MEJA KASIR") +
      "</div></div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Stiker Label Barcode Kemasan Produk</h2></div>' +
      '<div class="wf-card-body"><div class="wf-grid-2">' +
      renderBarcodeCards(produkFisik, "LABEL PRODUK") +
      "</div></div></div></div>"
    );
  }

  // Halaman Data Pelanggan khusus Kasir (Lihat Daftar, Tambah/Ubah, dan Lihat Riwayat Pelanggan).
  function renderDataPelangganPage() {
    const db = window.WF.db;
    const f = window.WF.ui.filters;
    const q = (f.pelangganSearch || "").trim().toLowerCase();

    const filtered = db.pelanggan.filter(function (p) {
      const matchJ = f.pelangganJenis === "SEMUA" || p.jenis === f.pelangganJenis;
      const matchQ =
        !q ||
        p.nama.toLowerCase().indexOf(q) !== -1 ||
        p.alamat.toLowerCase().indexOf(q) !== -1 ||
        p.kontak.toLowerCase().indexOf(q) !== -1;
      return matchJ && matchQ;
    });

    const pg = window.WFUI.paginate(filtered, "pelanggan", 5, [5, 10, 25], "pelanggan");

    const rowsHtml = pg.items
      .map(function (p) {
        return (
          "<tr>" +
          "<td><strong>" +
          esc(p.nama) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">Terdaftar: ' +
          esc(p.created_at) +
          "</div></td>" +
          '<td style="text-transform:uppercase;font-weight:600;font-size:0.8125rem;">' +
          esc(p.jenis) +
          "</td>" +
          "<td>" +
          esc(p.kontak) +
          "</td>" +
          "<td>" +
          esc(p.alamat) +
          "</td>" +
          "<td>" +
          window.WF.formatRupiah(p.batas_kasbon) +
          "</td>" +
          "<td><strong>" +
          window.WF.formatRupiah(p.sisa_piutang) +
          "</strong></td>" +
          "<td>" +
          window.WFUI.statusBadge(p.status_kasbon) +
          "</td>" +
          '<td class="wf-text-right" style="white-space:nowrap;">' +
          '<button type="button" class="wf-btn wf-btn-sm" data-action="buka-riwayat-pelanggan" data-id="' +
          esc(p.id_pelanggan) +
          '">Riwayat Pelanggan</button> ' +
          '<button type="button" class="wf-btn wf-btn-sm" data-action="edit-pelanggan" data-id="' +
          esc(p.id_pelanggan) +
          '">' +
          icon("edit", "wf-icon-sm") +
          "<span>Ubah</span></button>" +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Penjualan & Kasir" }, { label: "Data Pelanggan" }],
        "Data Pelanggan",
        '<button type="button" class="wf-btn wf-btn-primary" data-action="open-add-pelanggan">' +
          icon("plus", "wf-icon-sm") +
          "<span>Tambah Pelanggan</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<div class="wf-filter-bar">' +
      '<div class="wf-filter-search">' +
      '<label for="wf-filter-pel-q" class="wf-sr-only">Cari Pelanggan</label>' +
      '<div class="wf-input-group">' +
      '<span class="wf-input-icon-left">' +
      icon("search", "wf-icon-sm") +
      "</span>" +
      '<input id="wf-filter-pel-q" type="text" class="wf-input wf-input-has-left" placeholder="Cari nama pelanggan, proyek, atau alamat..." value="' +
      esc(f.pelangganSearch) +
      '" data-filter="pelangganSearch" />' +
      "</div></div>" +
      '<div class="wf-filter-select">' +
      customSelect({
        id: "wf-filter-pel-j",
        value: f.pelangganJenis,
        filter: "pelangganJenis",
        ariaLabel: "Jenis pelanggan",
        options: [
          { value: "SEMUA", label: "Semua Jenis Pelanggan" },
          { value: "proyek", label: "Proyek / Kontraktor" },
          { value: "perorangan", label: "Perorangan" },
        ],
      }) +
      "</div></div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>Nama Pelanggan</th><th>Jenis</th><th>Kontak</th><th>Alamat</th><th>Batas Kasbon</th><th>Sisa Piutang</th><th>Status Kasbon</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      (rowsHtml ||
        '<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Tidak ada data pelanggan yang cocok dengan saringan.</td></tr>') +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Formulir Pelanggan (Tambah / Ubah Data Pelanggan).
  function renderFormulirPelangganPage() {
    const params = window.WF.ui.pageParams || {};
    const editId = params.id_pelanggan;
    const existing = editId
      ? window.WF.db.pelanggan.find(function (p) {
          return p.id_pelanggan === editId;
        })
      : null;
    const isEdit = Boolean(existing);
    const p = existing || {
      nama: "",
      jenis: "proyek",
      kontak: "",
      alamat: "",
      batas_kasbon: 15000000,
      status_kasbon: "aktif",
    };

    return (
      window.WFUI.pageHeader(
        [
          { label: "Penjualan & Kasir" },
          { label: "Data Pelanggan", page: "data-pelanggan" },
          { label: "Formulir Pelanggan" },
        ],
        "Formulir Pelanggan",
        '<button type="button" class="wf-btn" data-nav="data-pelanggan">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">' +
      (isEdit ? "Perbarui Data Pelanggan" : "Tambah Pelanggan Baru") +
      "</h2></div>" +
      '<div class="wf-card-body">' +
      '<form id="wf-form-pelanggan" class="wf-stack" data-edit-id="' +
      esc(editId || "") +
      '">' +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label for="f-pel-nama" class="wf-label">Nama Pelanggan / Perusahaan Proyek</label>' +
      '<input id="f-pel-nama" name="nama" type="text" class="wf-input" value="' +
      esc(p.nama) +
      '" placeholder="Contoh: CV Maju Bersama Konstruksi" required />' +
      "</div>" +
      '<div class="wf-field">' +
      '<label class="wf-label">Jenis Pelanggan</label>' +
      customSelect({
        id: "f-pel-jenis",
        name: "jenis",
        value: p.jenis,
        options: [
          { value: "proyek", label: "Proyek / Kontraktor" },
          { value: "perorangan", label: "Perorangan / Renovasi Rumah" },
        ],
      }) +
      "</div></div>" +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label for="f-pel-kontak" class="wf-label">Nomor Telepon / WhatsApp</label>' +
      '<input id="f-pel-kontak" name="kontak" type="text" class="wf-input" value="' +
      esc(p.kontak) +
      '" placeholder="Contoh: 0812-8877-6655" required />' +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="f-pel-batas" class="wf-label">Batas Maksimal Kasbon (Rp)</label>' +
      '<input id="f-pel-batas" name="batas_kasbon" type="number" min="0" class="wf-input" value="' +
      esc(p.batas_kasbon) +
      '" required />' +
      "</div></div>" +
      '<div class="wf-field">' +
      '<label for="f-pel-alamat" class="wf-label">Alamat Lengkap Lokasi Proyek / Rumah</label>' +
      '<textarea id="f-pel-alamat" name="alamat" class="wf-textarea" placeholder="Masukkan alamat lengkap pengiriman material..." required>' +
      esc(p.alamat) +
      "</textarea>" +
      "</div>" +
      '<div class="wf-field">' +
      '<label class="wf-label">Status Fasilitas Kasbon</label>' +
      customSelect({
        id: "f-pel-status",
        name: "status_kasbon",
        value: p.status_kasbon,
        options: [
          { value: "aktif", label: "Aktif (Dapat Mengajukan Kasbon)" },
          { value: "nonaktif", label: "Nonaktif (Khusus Pembelian Tunai / Non-Kasbon)" },
        ],
      }) +
      "</div>" +
      '<div style="display:flex;justify-content:flex-end;gap:10px;padding-top:16px;border-top:1px solid var(--wf-border);">' +
      '<button type="button" class="wf-btn" data-nav="data-pelanggan">Batal</button>' +
      '<button type="submit" class="wf-btn wf-btn-primary">' +
      icon("check", "wf-icon-sm") +
      "<span>Simpan Data Pelanggan</span></button>" +
      "</div>" +
      "</form></div></div>"
    );
  }

  // Halaman Riwayat Pelanggan (Riwayat Transaksi & Piutang Pelanggan).
  function renderRiwayatPelangganPage() {
    const params = window.WF.ui.pageParams || {};
    const p =
      window.WF.db.pelanggan.find(function (x) {
        return x.id_pelanggan === params.id_pelanggan;
      }) || window.WF.db.pelanggan[1];

    const trxList = window.WF.db.transaksi.filter(function (t) {
      return t.pelanggan_id === p.id_pelanggan;
    });
    const bayarList = window.WF.db.pembayaran.filter(function (py) {
      return py.pelanggan_id === p.id_pelanggan;
    });
    const sisaLimit = Math.max(0, Number(p.batas_kasbon) - Number(p.sisa_piutang));

    return (
      window.WFUI.pageHeader(
        [
          { label: "Penjualan & Kasir" },
          { label: "Data Pelanggan", page: "data-pelanggan" },
          { label: "Riwayat Pelanggan" },
        ],
        "Riwayat Pelanggan",
        '<button type="button" class="wf-btn" data-nav="data-pelanggan">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>" +
          (Number(p.sisa_piutang) > 0
            ? '<button type="button" class="wf-btn wf-btn-primary" data-action="buka-piutang-pelanggan" data-id="' +
              esc(p.id_pelanggan) +
              '">Terima Pembayaran Piutang</button>'
            : "")
      ) +
      '<div class="wf-grid-stats">' +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Pelanggan &amp; Kontak</div><div style="font-weight:700;font-size:1rem;">' +
      esc(p.nama) +
      '</div><div style="font-size:0.75rem;color:var(--wf-text-muted);text-transform:uppercase;">' +
      esc(p.jenis) +
      " &middot; " +
      esc(p.kontak) +
      "</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Batas Maksimal Kasbon</div><div class="wf-stat-value">' +
      window.WF.formatRupiah(p.batas_kasbon) +
      "</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Sisa Tagihan Piutang</div><div class="wf-stat-value">' +
      window.WF.formatRupiah(p.sisa_piutang) +
      "</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Kuota Kasbon Tersedia</div><div class="wf-stat-value">' +
      window.WF.formatRupiah(sisaLimit) +
      "</div></div>" +
      "</div>" +
      '<div class="wf-stack" style="margin-top:20px;">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Riwayat Transaksi Pembelian</h2></div>' +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>No. Nota</th><th>Tanggal</th><th>Metode Bayar</th><th>Total Belanja</th><th>Sisa Tagihan</th><th>Status</th></tr></thead>" +
      "<tbody>" +
      (trxList.length === 0
        ? '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Belum ada riwayat transaksi untuk pelanggan ini.</td></tr>'
        : trxList
            .map(function (t) {
              return (
                "<tr>" +
                '<td class="wf-font-mono"><strong>' +
                esc(t.no_nota) +
                "</strong></td>" +
                "<td>" +
                esc(t.tanggal) +
                "</td>" +
                '<td style="text-transform:uppercase;font-weight:600;font-size:0.8125rem;">' +
                esc(t.jenis_pembayaran) +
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
                "</tr>"
              );
            })
            .join("")) +
      "</tbody></table></div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Riwayat Pembayaran Piutang</h2></div>' +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>Waktu Bayar</th><th>No. Nota</th><th>Metode</th><th>Referensi / Bukti</th><th>Nominal Dibayar</th></tr></thead>" +
      "<tbody>" +
      (bayarList.length === 0
        ? '<tr><td colspan="5" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Belum ada riwayat cicilan pembayaran piutang tercatat.</td></tr>'
        : bayarList
            .map(function (py) {
              return (
                "<tr>" +
                "<td>" +
                esc(py.tanggal) +
                "</td>" +
                '<td class="wf-font-mono"><strong>' +
                esc(py.no_nota) +
                "</strong></td>" +
                "<td>" +
                esc(py.metode) +
                "</td>" +
                "<td>" +
                esc(py.bukti_transfer_url || py.referensi_gateway || "-") +
                "</td>" +
                "<td><strong>" +
                window.WF.formatRupiah(py.nominal) +
                "</strong></td>" +
                "</tr>"
              );
            })
            .join("")) +
      "</tbody></table></div></div></div>"
    );
  }

  window.WFPagesMaster = {
    renderStokBarangAdminPage: renderStokBarangAdminPage,
    renderBarangDanStokKasirPage: renderBarangDanStokKasirPage,
    renderFormulirBarangPage: renderFormulirBarangPage,
    renderFormulirBatasStokPage: renderFormulirBatasStokPage,
    renderCetakBarcodePage: renderCetakBarcodePage,
    renderDataPelangganPage: renderDataPelangganPage,
    renderFormulirPelangganPage: renderFormulirPelangganPage,
    renderRiwayatPelangganPage: renderRiwayatPelangganPage,
  };
})();
