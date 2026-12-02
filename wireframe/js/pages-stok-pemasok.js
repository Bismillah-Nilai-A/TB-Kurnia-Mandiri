// Halaman Pesanan Pembelian, Penerimaan, Retur, dan Barang Keluar (Kasir) serta Laporan Pesanan & Hutang Pemasok (Pemilik).

(function () {
  const esc = window.WFUI.esc;
  const icon = window.WFUI.icon;
  const customSelect = window.WFUI.customSelect;
  const uploadBox = window.WFUI.uploadBox;

  // Halaman Pesanan Pembelian khusus Kasir.
  function renderPesananPembelianKasirPage() {
    const db = window.WF.db;
    const f = window.WF.ui.filters;

    const filtered = db.pesanan_pembelian.filter(function (p) {
      const mB =
        f.pesananStatusBarang === "SEMUA" || p.status_barang === f.pesananStatusBarang;
      const mPay =
        f.pesananStatusBayar === "SEMUA" || p.status_bayar === f.pesananStatusBayar;
      return mB && mPay;
    });

    const pg = window.WFUI.paginate(
      filtered,
      "pesananKasir",
      5,
      [5, 10, 25],
      "pesanan pembelian"
    );

    const rowsHtml = pg.items
      .map(function (p) {
        const ringkasanItem = (p.detail_pesanan || [])
          .map(function (d) {
            return d.jumlah_pesan + " " + d.nama_satuan + " " + d.nama_barang;
          })
          .join(", ");

        return (
          "<tr>" +
          '<td class="wf-font-mono"><strong>' +
          esc(p.no_pesanan) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(p.tanggal_pesan) +
          "</div></td>" +
          "<td><strong>" +
          esc(p.nama_pemasok) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">Sales: ' +
          esc(p.nama_sales) +
          "</div></td>" +
          '<td style="max-width:260px;">' +
          esc(ringkasanItem) +
          "</td>" +
          "<td>" +
          window.WFUI.statusBadge(p.jenis_bayar) +
          "</td>" +
          "<td><strong>" +
          window.WF.formatRupiah(p.total) +
          "</strong></td>" +
          "<td>" +
          window.WFUI.statusBadge(p.status_barang) +
          "</td>" +
          "<td>" +
          window.WFUI.statusBadge(p.status_bayar) +
          "</td>" +
          '<td class="wf-text-right" style="white-space:nowrap;">' +
          (p.status_barang !== "Selesai"
            ? '<button type="button" class="wf-btn wf-btn-sm wf-btn-primary" data-action="buka-penerimaan-pesanan" data-id="' +
              esc(p.id_pesanan) +
              '">Terima Barang</button>'
            : '<button type="button" class="wf-btn wf-btn-sm" data-action="buka-retur-pesanan" data-id="' +
              esc(p.id_pesanan) +
              '">Retur ke Sales</button>') +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Persediaan & Pembelian" }, { label: "Pesanan Pembelian" }],
        "Pesanan Pembelian",
        '<button type="button" class="wf-btn" data-nav="retur-pesanan">' +
          icon("alert", "wf-icon-sm") +
          "<span>Retur Barang</span></button>" +
          '<button type="button" class="wf-btn" data-nav="penerimaan-pesanan">' +
          icon("truck", "wf-icon-sm") +
          "<span>Penerimaan Barang / Pengganti</span></button>" +
          '<button type="button" class="wf-btn wf-btn-primary" data-nav="formulir-pesanan">' +
          icon("plus", "wf-icon-sm") +
          "<span>Buat Pesanan Baru</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<h2 class="wf-card-title">Daftar Pesanan Pembelian ke Pemasok</h2>' +
      '<div class="wf-header-filters">' +
      customSelect({
        id: "wf-po-filter-brg",
        value: f.pesananStatusBarang,
        filter: "pesananStatusBarang",
        size: "sm",
        ariaLabel: "Saring status barang pesanan",
        options: [
          { value: "SEMUA", label: "Semua Status Barang" },
          { value: "Menunggu Barang", label: "Menunggu Barang" },
          { value: "Menunggu Pengganti", label: "Menunggu Pengganti" },
          { value: "Selesai", label: "Barang Selesai" },
        ],
      }) +
      customSelect({
        id: "wf-po-filter-byr",
        value: f.pesananStatusBayar,
        filter: "pesananStatusBayar",
        size: "sm",
        ariaLabel: "Saring status bayar pesanan",
        options: [
          { value: "SEMUA", label: "Semua Status Bayar" },
          { value: "Belum Lunas", label: "Belum Lunas" },
          { value: "Lunas", label: "Lunas" },
        ],
      }) +
      "</div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>No. Pesanan</th><th>Pemasok &amp; Sales</th><th>Daftar Barang</th><th>Skema</th><th>Total Terkunci</th><th>Status Barang</th><th>Status Bayar</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      (rowsHtml ||
        '<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Tidak ada pesanan pembelian yang cocok dengan saringan.</td></tr>') +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Formulir Pesanan (Buat Pesanan Pembelian Baru ke Sales / Pemasok).
  function renderFormulirPesananPage() {
    const db = window.WF.db;
    const draft = window.WF.ui.poDraft;
    const aktifBarang = db.barang.filter(function (b) {
      return b.status !== "nonaktif";
    });

    let grandTotal = 0;
    const itemRows = draft.items
      .map(function (it, idx) {
        const b =
          aktifBarang.find(function (x) {
            return x.id_barang === it.barang_id;
          }) || aktifBarang[0];
        const sub = Number(it.jumlah_pesan || 1) * Number(it.harga_beli || b.harga_beli);
        grandTotal += sub;

        return (
          '<div class="wf-po-line-row">' +
          '<div class="wf-line-col-full">' +
          '<span class="wf-mobile-line-label">Barang</span>' +
          customSelect({
            id: "po-item-brg-" + idx,
            value: b.id_barang,
            action: "po-change-barang",
            idx: idx,
            size: "sm",
            ariaLabel: "Pilih barang baris " + (idx + 1),
            options: aktifBarang.map(function (x) {
              return {
                value: x.id_barang,
                label: x.kode_barang + " - " + x.nama + " (" + x.satuan_pembelian + ")",
              };
            }),
          }) +
          "</div>" +
          "<div>" +
          '<span class="wf-mobile-line-label">Satuan Beli</span>' +
          '<span style="font-size:0.875rem;">' +
          esc(b.satuan_pembelian) +
          "</span></div>" +
          "<div>" +
          '<label for="po-qty-' +
          idx +
          '" class="wf-mobile-line-label">Jumlah</label>' +
          '<input id="po-qty-' +
          idx +
          '" type="number" min="1" class="wf-input wf-input-sm" aria-label="Jumlah pesan baris ' +
          (idx + 1) +
          '" value="' +
          esc(it.jumlah_pesan) +
          '" data-action="po-change-qty" data-idx="' +
          idx +
          '" /></div>' +
          "<div>" +
          '<label for="po-price-' +
          idx +
          '" class="wf-mobile-line-label">Harga Beli Terkunci (Rp)</label>' +
          '<input id="po-price-' +
          idx +
          '" type="number" min="100" class="wf-input wf-input-sm" aria-label="Harga beli terkunci baris ' +
          (idx + 1) +
          '" value="' +
          esc(it.harga_beli) +
          '" data-action="po-change-price" data-idx="' +
          idx +
          '" /></div>' +
          "<div>" +
          '<span class="wf-mobile-line-label">Subtotal</span>' +
          '<strong style="font-size:0.875rem;">' +
          window.WF.formatRupiah(sub) +
          "</strong></div>" +
          '<div class="wf-text-right">' +
          (draft.items.length > 1
            ? '<button type="button" class="wf-icon-btn" style="width:36px;height:36px;" data-action="po-remove-row" data-idx="' +
              idx +
              '" aria-label="Hapus baris barang">' +
              icon("trash", "wf-icon-sm") +
              "</button>"
            : "") +
          "</div></div>"
        );
      })
      .join("");

    const jmlTermin = draft.jenis_bayar === "Termin" ? Number(draft.jumlah_termin || 4) : 1;
    const perTermin = Math.round(grandTotal / jmlTermin);

    return (
      window.WFUI.pageHeader(
        [
          { label: "Persediaan & Pembelian" },
          { label: "Pesanan Pembelian", page: "pesanan-pembelian" },
          { label: "Formulir Pesanan" },
        ],
        "Formulir Pesanan",
        '<button type="button" class="wf-btn" data-nav="pesanan-pembelian">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Data Sales, Pemasok, Barang Dipesan (Harga Terkunci), &amp; Skema Pembayaran</h2></div>' +
      '<div class="wf-card-body">' +
      '<form id="wf-form-pesanan" class="wf-stack">' +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label class="wf-label">Pilih Mitra Pemasok</label>' +
      customSelect({
        id: "f-po-pemasok",
        name: "pemasok_id",
        value: draft.pemasok_id,
        action: "po-change-pemasok",
        options: db.pemasok.map(function (s) {
          return { value: s.id_pemasok, label: s.nama + " (" + s.kontak + ")" };
        }),
      }) +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="f-po-sales" class="wf-label">Nama Sales Pemasok</label>' +
      '<input id="f-po-sales" name="nama_sales" type="text" class="wf-input" value="' +
      esc(draft.nama_sales) +
      '" placeholder="Contoh: Hendra Wijaya (Sales Tiga Roda)" data-po-input="nama_sales" required />' +
      "</div></div>" +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label class="wf-label">Skema Pembayaran ke Pemasok</label>' +
      customSelect({
        id: "f-po-skema",
        name: "jenis_bayar",
        value: draft.jenis_bayar,
        action: "po-change-skema",
        options: [
          { value: "Kontan", label: "Pembayaran Kontan (1x Tagihan Penuh)" },
          {
            value: "Termin",
            label: "Termin Mingguan (Maksimal 1 Bulan / 4 Minggu)",
          },
        ],
      }) +
      "</div>" +
      (draft.jenis_bayar === "Termin"
        ? '<div class="wf-field">' +
          '<label class="wf-label">Jumlah Termin Mingguan</label>' +
          customSelect({
            id: "f-po-jml-termin",
            name: "jumlah_termin",
            value: draft.jumlah_termin,
            action: "po-change-termin",
            options: [
              { value: "2", label: "2 Termin Mingguan (2 Minggu)" },
              { value: "3", label: "3 Termin Mingguan (3 Minggu)" },
              { value: "4", label: "4 Termin Mingguan (Maks. 1 Bulan)" },
            ],
          }) +
          "</div>"
        : '<div class="wf-field">' +
          '<span class="wf-label">Jadwal Tagihan Otomatis</span>' +
          '<div class="wf-subtle-panel" style="padding:10px 12px;font-size:0.8125rem;">1 jadwal pembayaran kontan dibuat otomatis untuk Pemilik.</div>' +
          "</div>") +
      "</div>" +
      '<div class="wf-section-divider">' +
      '<div class="wf-flex-between" style="margin-bottom:10px;">' +
      '<span class="wf-label" style="margin:0;">Daftar Barang Dipesan (Harga Beli Dikunci Saat Pesan)</span>' +
      '<button type="button" class="wf-btn wf-btn-sm" data-action="po-add-row">' +
      icon("plus", "wf-icon-sm") +
      "<span>Tambah Baris Barang</span></button>" +
      "</div>" +
      '<div class="wf-line-list">' +
      '<div class="wf-po-line-head"><span>Barang</span><span>Satuan Beli</span><span>Jumlah</span><span>Harga Beli Terkunci (Rp)</span><span>Subtotal</span><span class="wf-text-right">Hapus</span></div>' +
      itemRows +
      "</div></div>" +
      '<div class="wf-subtle-panel wf-flex-between">' +
      '<div style="font-size:0.8125rem;color:var(--wf-text-secondary);">' +
      "Status awal: <strong>MENUNGGU BARANG</strong> &amp; <strong>BELUM LUNAS</strong>. Estimasi jadwal bayar: <strong>" +
      jmlTermin +
      "x " +
      window.WF.formatRupiah(perTermin) +
      "</strong>." +
      "</div>" +
      '<div style="font-size:1.125rem;font-weight:700;">Total Pesanan: ' +
      window.WF.formatRupiah(grandTotal) +
      "</div></div>" +
      '<div style="display:flex;justify-content:flex-end;gap:10px;padding-top:16px;border-top:1px solid var(--wf-border);">' +
      '<button type="button" class="wf-btn" data-nav="pesanan-pembelian">Batal</button>' +
      '<button type="submit" class="wf-btn wf-btn-primary">' +
      icon("check", "wf-icon-sm") +
      "<span>Simpan Pesanan &amp; Kirim Laporan ke Pemilik</span></button>" +
      "</div></form></div></div>"
    );
  }

  // Halaman Penerimaan Barang / Pengganti dari Pemasok khusus Kasir.
  function renderPenerimaanPesananPage() {
    const db = window.WF.db;
    const rd = window.WF.ui.receiveDraft;
    const kandidat = db.pesanan_pembelian.filter(function (p) {
      return p.status_barang !== "Selesai";
    });
    const poList = kandidat.length > 0 ? kandidat : db.pesanan_pembelian;
    const po =
      poList.find(function (p) {
        return p.id_pesanan === rd.pesanan_id;
      }) || poList[0];

    // Sinkronkan baris checklist penerimaan dengan pesanan terpilih.
    if (
      !rd.items ||
      rd.items.length !== po.detail_pesanan.length ||
      rd.pesanan_id !== po.id_pesanan
    ) {
      rd.pesanan_id = po.id_pesanan;
      rd.items = po.detail_pesanan.map(function (d) {
        const sisaBelum = Math.max(1, Number(d.jumlah_pesan) - Number(d.jumlah_diterima));
        return {
          detail_id: d.id_detail_pesanan,
          ada: true,
          jumlah_datang: sisaBelum,
          jumlah_rusak: 0,
        };
      });
    }

    const rowsChecklist = po.detail_pesanan
      .map(function (d, idx) {
        const rowState = rd.items[idx] || {
          ada: true,
          jumlah_datang: d.jumlah_pesan,
          jumlah_rusak: 0,
        };
        const isStruck = !rowState.ada;
        return (
          '<tr class="' +
          (isStruck ? "wf-strike-row" : "") +
          '">' +
          "<td>" +
          '<label style="display:inline-flex;align-items:center;gap:8px;font-weight:600;">' +
          '<input type="checkbox" ' +
          (rowState.ada ? "checked" : "") +
          ' data-action="receive-toggle-ada" data-idx="' +
          idx +
          '" style="width:18px;height:18px;" />' +
          "<span>" +
          (rowState.ada ? "Ada" : "Dicoret") +
          "</span></label></td>" +
          '<td><strong class="' +
          (isStruck ? "wf-strike-text" : "") +
          '">' +
          esc(d.nama_barang) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">Satuan: ' +
          esc(d.nama_satuan) +
          " &middot; Harga Terkunci: " +
          window.WF.formatRupiah(d.harga_beli) +
          "</div></td>" +
          "<td>" +
          d.jumlah_pesan +
          " (Sudah diterima: " +
          d.jumlah_diterima +
          ")</td>" +
          '<td style="width:130px;">' +
          '<label for="rcv-dtg-' +
          idx +
          '" class="wf-sr-only">Jumlah datang ' +
          esc(d.nama_barang) +
          "</label>" +
          '<input id="rcv-dtg-' +
          idx +
          '" type="number" min="0" max="' +
          d.jumlah_pesan +
          '" class="wf-input wf-input-sm" value="' +
          (rowState.ada ? esc(rowState.jumlah_datang) : "0") +
          '" data-action="receive-change-datang" data-idx="' +
          idx +
          '" ' +
          (isStruck ? "disabled" : "") +
          " /></td>" +
          '<td style="width:130px;">' +
          '<label for="rcv-rsk-' +
          idx +
          '" class="wf-sr-only">Jumlah rusak ' +
          esc(d.nama_barang) +
          "</label>" +
          '<input id="rcv-rsk-' +
          idx +
          '" type="number" min="0" max="' +
          (rowState.ada ? rowState.jumlah_datang : 0) +
          '" class="wf-input wf-input-sm" value="' +
          (rowState.ada ? esc(rowState.jumlah_rusak) : "0") +
          '" data-action="receive-change-rusak" data-idx="' +
          idx +
          '" ' +
          (isStruck ? "disabled" : "") +
          " /></td>" +
          "</tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [
          { label: "Persediaan & Pembelian" },
          { label: "Pesanan Pembelian", page: "pesanan-pembelian" },
          { label: "Penerimaan Barang / Pengganti" },
        ],
        "Penerimaan Barang / Pengganti",
        '<button type="button" class="wf-btn" data-nav="pesanan-pembelian">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Pemeriksaan Fisik Barang Datang, Surat Jalan, &amp; Bukti Foto</h2></div>' +
      '<div class="wf-card-body">' +
      '<form id="wf-form-penerimaan-po" class="wf-stack">' +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label class="wf-label">Pilih Pesanan Pembelian</label>' +
      customSelect({
        id: "f-rcv-po",
        name: "pesanan_id",
        value: po.id_pesanan,
        action: "receive-select-po",
        options: poList.map(function (p) {
          return {
            value: p.id_pesanan,
            label:
              p.no_pesanan +
              " - " +
              p.nama_pemasok +
              " [" +
              p.status_barang +
              "]",
          };
        }),
      }) +
      "</div>" +
      '<div class="wf-subtle-panel" style="font-size:0.8125rem;">' +
      "<div><strong>Panduan Pemerimaan:</strong> Centang barang yang ada, kosongkan centang untuk mencoret barang yang tidak terbawa armada, dan isi jumlah rusak untuk diretur langsung ke pengantar.</div>" +
      "</div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>Cek Fisik</th><th>Barang Dipesan</th><th>Jumlah Pesan</th><th>Jumlah Datang</th><th>Jumlah Rusak (Retur)</th></tr></thead>" +
      "<tbody>" +
      rowsChecklist +
      "</tbody></table></div>" +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label for="f-rcv-sj" class="wf-label">Nomor Surat Jalan Pemasok</label>' +
      '<input id="f-rcv-sj" name="no_surat_jalan" type="text" class="wf-input" value="' +
      esc(rd.no_surat_jalan) +
      '" required /></div>' +
      '<div class="wf-field">' +
      '<label for="f-rcv-supir" class="wf-label">Nama Pengantar &amp; Tanda Tangan Surat Jalan</label>' +
      '<input id="f-rcv-supir" name="nama_pengantar" type="text" class="wf-input" value="' +
      esc(rd.nama_pengantar) +
      '" placeholder="Nama sopir / pengantar pemasok..." required /></div></div>' +
      '<div class="wf-field">' +
      '<label for="f-rcv-ket" class="wf-label">Keterangan pada Surat Jalan</label>' +
      '<input id="f-rcv-ket" name="keterangan" type="text" class="wf-input" value="' +
      esc(rd.keterangan) +
      '" placeholder="Contoh: Barang diterima baik, atau 1 ikat rusak diretur lewat sopir..." /></div>' +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<span class="wf-label">Foto Surat Jalan Bertanda Tangan</span>' +
      uploadBox({
        id: "f-rcv-foto-sj",
        name: "foto_surat_jalan",
        filename: rd.foto_surat_jalan || "foto-surat-jalan.jpg",
        hint: "Wajib diunggah sebagai bukti penerimaan pesanan",
      }) +
      "</div>" +
      '<div class="wf-field">' +
      '<span class="wf-label">Foto Barang Rusak (Jika Ada yang Diretur)</span>' +
      uploadBox({
        id: "f-rcv-foto-rusak",
        name: "foto_rusak",
        filename: rd.foto_rusak || "foto-barang-rusak.jpg",
        hint: "Bukti kondisi barang cacat saat tiba di gudang",
      }) +
      "</div></div>" +
      '<div style="display:flex;justify-content:flex-end;gap:10px;padding-top:16px;border-top:1px solid var(--wf-border);">' +
      '<button type="button" class="wf-btn" data-nav="pesanan-pembelian">Batal</button>' +
      '<button type="submit" class="wf-btn wf-btn-primary">' +
      icon("check", "wf-icon-sm") +
      "<span>Simpan Penerimaan, Tambah Stok Baik &amp; Beri Tahu Pemilik</span></button>" +
      "</div></form></div></div>"
    );
  }

  // Halaman Retur Barang yang Sudah Diterima ke Sales Pemasok khusus Kasir.
  function renderReturPesananPage() {
    const db = window.WF.db;
    const rt = window.WF.ui.returDraft;
    const diterimaList = db.pesanan_pembelian.filter(function (p) {
      return (p.detail_pesanan || []).some(function (d) {
        return Number(d.jumlah_diterima) > 0;
      });
    });
    const poList = diterimaList.length > 0 ? diterimaList : db.pesanan_pembelian;
    const po =
      poList.find(function (p) {
        return p.id_pesanan === rt.pesanan_id;
      }) || poList[0];
    const det =
      po.detail_pesanan.find(function (d) {
        return d.id_detail_pesanan === rt.detail_id;
      }) || po.detail_pesanan[0];

    return (
      window.WFUI.pageHeader(
        [
          { label: "Persediaan & Pembelian" },
          { label: "Pesanan Pembelian", page: "pesanan-pembelian" },
          { label: "Retur Barang" },
        ],
        "Retur Barang",
        '<button type="button" class="wf-btn" data-nav="pesanan-pembelian">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Retur Barang yang Sudah Diterima &amp; Komplain ke Sales (' +
      esc(po.nama_sales) +
      ")</h2></div>" +
      '<div class="wf-card-body">' +
      '<form id="wf-form-retur-po" class="wf-stack">' +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label class="wf-label">Pilih Nomor Pesanan yang Sudah Diterima</label>' +
      customSelect({
        id: "f-ret-po",
        name: "pesanan_id",
        value: po.id_pesanan,
        action: "retur-select-po",
        options: poList.map(function (p) {
          return {
            value: p.id_pesanan,
            label: p.no_pesanan + " - " + p.nama_pemasok + " (Sales: " + p.nama_sales + ")",
          };
        }),
      }) +
      "</div>" +
      '<div class="wf-field">' +
      '<label class="wf-label">Pilih Barang pada Pesanan</label>' +
      customSelect({
        id: "f-ret-item",
        name: "detail_id",
        value: det.id_detail_pesanan,
        action: "retur-select-item",
        options: po.detail_pesanan.map(function (d) {
          return {
            value: d.id_detail_pesanan,
            label:
              d.nama_barang +
              " (Diterima: " +
              d.jumlah_diterima +
              " " +
              d.nama_satuan +
              ")",
          };
        }),
      }) +
      "</div></div>" +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label for="f-ret-qty" class="wf-label">Jumlah Retur (' +
      esc(det.nama_satuan) +
      ")</label>" +
      '<input id="f-ret-qty" name="jumlah_retur" type="number" min="1" max="' +
      Math.max(1, det.jumlah_diterima) +
      '" class="wf-input" value="' +
      esc(rt.jumlah_retur) +
      '" required />' +
      '<span class="wf-hint">Mengurangi stok gudang dan mengubah status pesanan menjadi MENUNGGU PENGGANTI (tagihan pemasok tetap penuh).</span>' +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="f-ret-alasan" class="wf-label">Alasan Retur &amp; Komplain ke Sales</label>' +
      '<textarea id="f-ret-alasan" name="alasan_retur" class="wf-textarea" placeholder="Contoh: Soket pipa retak halus saat dibuka dari ikatan, minta unit pengganti..." required>' +
      esc(rt.alasan_retur) +
      "</textarea></div></div>" +
      '<div class="wf-field">' +
      '<span class="wf-label">Foto Bukti Barang Diretur</span>' +
      uploadBox({
        id: "f-ret-foto",
        name: "foto_retur",
        filename: rt.foto_retur || "foto-retur-pemasok.jpg",
        hint: "JPG / PNG (Maks. 5 MB) - Dikirim bersama komplain ke sales & laporan Pemilik",
      }) +
      "</div>" +
      '<div style="display:flex;justify-content:flex-end;gap:10px;padding-top:16px;border-top:1px solid var(--wf-border);">' +
      '<button type="button" class="wf-btn" data-nav="pesanan-pembelian">Batal</button>' +
      '<button type="submit" class="wf-btn wf-btn-primary">' +
      icon("check", "wf-icon-sm") +
      "<span>Simpan Retur, Kurangi Stok &amp; Beri Tahu Pemilik</span></button>" +
      "</div></form></div></div>"
    );
  }

  // Halaman Barang Keluar Non-Penjualan khusus Kasir.
  function renderBarangKeluarKasirPage() {
    const db = window.WF.db;
    const draft = window.WF.ui.barangKeluarDraft;
    const aktifBarang = db.barang.filter(function (b) {
      return b.status !== "nonaktif";
    });
    const keluarHistory = db.mutasi_barang.filter(function (m) {
      return m.jenis === "keluar";
    });

    const pg = window.WFUI.paginate(
      keluarHistory,
      "barangKeluar",
      5,
      [5, 10, 25],
      "riwayat barang keluar"
    );

    const draftRows = draft.items
      .map(function (it, idx) {
        const b =
          aktifBarang.find(function (x) {
            return x.id_barang === it.barang_id;
          }) || aktifBarang[0];
        return (
          '<div class="wf-keluar-line-row">' +
          '<div class="wf-line-col-full">' +
          '<span class="wf-mobile-line-label">Pilih / Pindai Barang</span>' +
          customSelect({
            id: "klr-brg-" + idx,
            value: b.id_barang,
            action: "keluar-change-barang",
            idx: idx,
            size: "sm",
            ariaLabel: "Pilih barang keluar baris " + (idx + 1),
            options: aktifBarang.map(function (x) {
              return {
                value: x.id_barang,
                label:
                  x.kode_barang +
                  " - " +
                  x.nama +
                  " (Stok: " +
                  x.stok +
                  " " +
                  x.satuan_dasar +
                  ")",
              };
            }),
          }) +
          "</div>" +
          "<div>" +
          '<span class="wf-mobile-line-label">Stok Saat Ini</span>' +
          '<span style="font-size:0.875rem;">' +
          b.stok +
          " " +
          esc(b.satuan_dasar) +
          "</span></div>" +
          "<div>" +
          '<label for="klr-qty-' +
          idx +
          '" class="wf-mobile-line-label">Jumlah Keluar</label>' +
          '<input id="klr-qty-' +
          idx +
          '" type="number" min="1" max="' +
          Math.max(1, b.stok) +
          '" class="wf-input wf-input-sm" aria-label="Jumlah keluar baris ' +
          (idx + 1) +
          '" value="' +
          esc(it.jumlah) +
          '" data-action="keluar-change-qty" data-idx="' +
          idx +
          '" /></div>' +
          '<div class="wf-text-right">' +
          (draft.items.length > 1
            ? '<button type="button" class="wf-icon-btn" style="width:36px;height:36px;" data-action="keluar-remove-row" data-idx="' +
              idx +
              '" aria-label="Hapus baris">' +
              icon("trash", "wf-icon-sm") +
              "</button>"
            : "") +
          "</div></div>"
        );
      })
      .join("");

    const historyRows = pg.items
      .map(function (m) {
        return (
          "<tr>" +
          "<td>" +
          esc(m.tanggal) +
          "</td>" +
          '<td class="wf-font-mono"><strong>' +
          esc(m.no_surat_jalan) +
          "</strong></td>" +
          "<td><strong>" +
          esc(m.barang_nama) +
          "</strong> (" +
          m.jumlah +
          " " +
          esc(m.satuan) +
          ")</td>" +
          "<td>" +
          esc(m.tujuan) +
          '<div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(m.alasan) +
          "</div></td>" +
          "<td>" +
          m.stok_sebelum +
          " &rarr; <strong>" +
          m.stok_sesudah +
          "</strong></td>" +
          "<td>" +
          esc(m.nama_pengguna) +
          "</td></tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Persediaan & Pembelian" }, { label: "Barang Keluar" }],
        "Barang Keluar",
        '<button type="button" class="wf-btn" data-action="keluar-simulasi-scan">' +
          icon("barcode", "wf-icon-sm") +
          "<span>Pindai Barcode Barang</span></button>"
      ) +
      '<div class="wf-stack">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Catat Pengeluaran Barang Non-Penjualan</h2></div>' +
      '<div class="wf-card-body">' +
      '<form id="wf-form-barang-keluar" class="wf-stack">' +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label for="f-klr-tujuan" class="wf-label">Tujuan Barang Keluar</label>' +
      '<input id="f-klr-tujuan" name="tujuan" type="text" class="wf-input" value="' +
      esc(draft.tujuan) +
      '" placeholder="Contoh: Pemakaian Internal Toko / Sampel Kontraktor / Gudang Rusak" data-keluar-input="tujuan" required />' +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="f-klr-alasan" class="wf-label">Alasan Pengeluaran Barang</label>' +
      '<input id="f-klr-alasan" name="alasan" type="text" class="wf-input" value="' +
      esc(draft.alasan) +
      '" placeholder="Contoh: Perbaikan rak gudang atau kemasan pecah..." data-keluar-input="alasan" required />' +
      "</div></div>" +
      "<div>" +
      '<div class="wf-flex-between" style="margin-bottom:8px;">' +
      '<span class="wf-label" style="margin:0;">Daftar Barang &amp; Jumlah Keluar</span>' +
      '<button type="button" class="wf-btn wf-btn-sm" data-action="keluar-add-row">' +
      icon("plus", "wf-icon-sm") +
      "<span>Tambah Barang Lain</span></button>" +
      "</div>" +
      '<div class="wf-line-list">' +
      '<div class="wf-keluar-line-head"><span>Pilih / Pindai Barang</span><span>Stok Saat Ini</span><span>Jumlah Keluar</span><span class="wf-text-right">Hapus</span></div>' +
      draftRows +
      "</div></div>" +
      '<div style="display:flex;justify-content:flex-end;padding-top:12px;border-top:1px solid var(--wf-border);">' +
      '<button type="submit" class="wf-btn wf-btn-primary">' +
      icon("check", "wf-icon-sm") +
      "<span>Simpan &amp; Kurangi Stok Gudang</span></button>" +
      "</div></form></div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Riwayat Barang Keluar</h2></div>' +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>Waktu</th><th>No. Referensi</th><th>Barang &amp; Jumlah</th><th>Tujuan &amp; Alasan</th><th>Perubahan Stok</th><th>Petugas</th></tr></thead>" +
      "<tbody>" +
      historyRows +
      "</tbody></table></div>" +
      pg.html +
      "</div></div>"
    );
  }

  // Halaman Laporan Pesanan khusus Pemilik / Admin.
  function renderLaporanPesananAdminPage() {
    const db = window.WF.db;
    const f = window.WF.ui.filters;

    const filtered = db.pesanan_pembelian.filter(function (p) {
      const mB =
        f.pesananStatusBarang === "SEMUA" || p.status_barang === f.pesananStatusBarang;
      const mPay =
        f.pesananStatusBayar === "SEMUA" || p.status_bayar === f.pesananStatusBayar;
      return mB && mPay;
    });

    const pg = window.WFUI.paginate(
      filtered,
      "laporanPesanan",
      5,
      [5, 10, 25],
      "pesanan"
    );

    const rowsHtml = pg.items
      .map(function (p) {
        return (
          "<tr>" +
          '<td class="wf-font-mono"><strong>' +
          esc(p.no_pesanan) +
          "</strong></td>" +
          "<td>" +
          esc(p.tanggal_pesan) +
          "</td>" +
          "<td><strong>" +
          esc(p.nama_pemasok) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">Sales: ' +
          esc(p.nama_sales) +
          "</div></td>" +
          "<td>" +
          window.WFUI.statusBadge(p.jenis_bayar) +
          "</td>" +
          "<td><strong>" +
          window.WF.formatRupiah(p.total) +
          "</strong></td>" +
          "<td>" +
          window.WFUI.statusBadge(p.status_barang) +
          "</td>" +
          "<td>" +
          window.WFUI.statusBadge(p.status_bayar) +
          "</td>" +
          '<td class="wf-text-right">' +
          '<button type="button" class="wf-btn wf-btn-sm wf-btn-primary" data-action="buka-rincian-pesanan" data-id="' +
          esc(p.id_pesanan) +
          '">Rincian Pesanan</button>' +
          "</td></tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Pemantauan Toko" }, { label: "Laporan Pesanan" }],
        "Laporan Pesanan"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<h2 class="wf-card-title">Daftar Pesanan Pembelian dari Toko</h2>' +
      '<div class="wf-header-filters">' +
      customSelect({
        id: "wf-adm-po-brg",
        value: f.pesananStatusBarang,
        filter: "pesananStatusBarang",
        size: "sm",
        ariaLabel: "Status barang pesanan",
        options: [
          { value: "SEMUA", label: "Semua Status Barang" },
          { value: "Menunggu Barang", label: "Menunggu Barang" },
          { value: "Menunggu Pengganti", label: "Menunggu Pengganti" },
          { value: "Selesai", label: "Selesai" },
        ],
      }) +
      customSelect({
        id: "wf-adm-po-byr",
        value: f.pesananStatusBayar,
        filter: "pesananStatusBayar",
        size: "sm",
        ariaLabel: "Status bayar pesanan",
        options: [
          { value: "SEMUA", label: "Semua Status Bayar" },
          { value: "Belum Lunas", label: "Belum Lunas" },
          { value: "Lunas", label: "Lunas" },
        ],
      }) +
      "</div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>No. Pesanan</th><th>Tanggal</th><th>Pemasok &amp; Sales</th><th>Skema</th><th>Total</th><th>Status Barang</th><th>Status Bayar</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      rowsHtml +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Rincian Pesanan khusus Pemilik / Admin (Barang, Bukti Terima, Retur, & Jadwal Bayar).
  function renderRincianPesananAdminPage() {
    const db = window.WF.db;
    const params = window.WF.ui.pageParams || {};
    const p =
      db.pesanan_pembelian.find(function (x) {
        return x.id_pesanan === params.id_pesanan;
      }) || db.pesanan_pembelian[0];

    const detailRows = (p.detail_pesanan || [])
      .map(function (d) {
        return (
          "<tr>" +
          '<td class="wf-font-mono">' +
          esc(d.kode_barang) +
          "</td>" +
          "<td><strong>" +
          esc(d.nama_barang) +
          "</strong></td>" +
          "<td>" +
          d.jumlah_pesan +
          " " +
          esc(d.nama_satuan) +
          "</td>" +
          "<td>" +
          d.jumlah_diterima +
          " " +
          esc(d.nama_satuan) +
          "</td>" +
          "<td>" +
          window.WF.formatRupiah(d.harga_beli) +
          "</td>" +
          "<td><strong>" +
          window.WF.formatRupiah(d.subtotal) +
          "</strong></td>" +
          "<td>" +
          (Number(d.jumlah_retur) > 0
            ? window.WFUI.statusBadge("Rusak") +
              '<div style="font-size:0.75rem;margin-top:4px;">' +
              d.jumlah_retur +
              " unit: " +
              esc(d.alasan_retur) +
              "</div>"
            : '<span style="color:var(--wf-text-muted);">-</span>') +
          "</td></tr>"
        );
      })
      .join("");

    const itemRetur = (p.detail_pesanan || []).find(function (d) {
      return Boolean(d.foto_retur);
    });

    const jadwalRows = (p.jadwal_bayar || [])
      .map(function (j) {
        return (
          "<tr>" +
          "<td><strong>" +
          esc(j.termin_ke) +
          "</strong></td>" +
          "<td>" +
          esc(j.tanggal_jatuh_tempo) +
          "</td>" +
          "<td>" +
          window.WF.formatRupiah(j.nominal) +
          "</td>" +
          "<td>" +
          esc(j.tanggal_bayar) +
          "</td>" +
          "<td>" +
          esc(j.keterangan) +
          "</td>" +
          "<td>" +
          window.WFUI.statusBadge(j.status) +
          "</td></tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [
          { label: "Pemantauan Toko" },
          { label: "Laporan Pesanan", page: "laporan-pesanan" },
          { label: "Rincian Pesanan" },
        ],
        "Rincian Pesanan",
        '<button type="button" class="wf-btn" data-nav="laporan-pesanan">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>" +
          (Number(p.sisa_tagihan) > 0
            ? '<button type="button" class="wf-btn wf-btn-primary" data-action="buka-bayar-pemasok" data-id="' +
              esc(p.id_pesanan) +
              '">Bayar Tagihan Pemasok</button>'
            : "")
      ) +
      '<div class="wf-stack">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Ringkasan Pesanan ' +
      esc(p.no_pesanan) +
      "</h2><div style=\"display:flex;gap:8px;\">" +
      window.WFUI.statusBadge(p.status_barang) +
      window.WFUI.statusBadge(p.status_bayar) +
      "</div></div>" +
      '<div class="wf-card-body wf-grid-2" style="font-size:0.875rem;">' +
      '<div class="wf-stack" style="gap:8px;">' +
      "<div><span style=\"color:var(--wf-text-muted);\">Pemasok:</span> <strong>" +
      esc(p.nama_pemasok) +
      "</strong></div>" +
      "<div><span style=\"color:var(--wf-text-muted);\">Nama Sales:</span> " +
      esc(p.nama_sales) +
      "</div>" +
      "<div><span style=\"color:var(--wf-text-muted);\">Dibuat oleh:</span> " +
      esc(p.nama_pembuat) +
      " pada " +
      esc(p.tanggal_pesan) +
      "</div></div>" +
      '<div class="wf-stack" style="gap:8px;">' +
      "<div><span style=\"color:var(--wf-text-muted);\">Skema Pembayaran:</span> <strong>" +
      esc(p.jenis_bayar) +
      "</strong></div>" +
      "<div><span style=\"color:var(--wf-text-muted);\">Total Tagihan Terkunci:</span> <strong>" +
      window.WF.formatRupiah(p.total) +
      "</strong></div>" +
      "<div><span style=\"color:var(--wf-text-muted);\">Sisa Hutang Pemasok:</span> <strong>" +
      window.WF.formatRupiah(p.sisa_tagihan) +
      "</strong></div></div></div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Daftar Barang, Harga Terkunci, &amp; Status Retur</h2></div>' +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>Kode</th><th>Nama Barang</th><th>Dipesan</th><th>Diterima</th><th>Harga Beli</th><th>Subtotal</th><th>Catatan Retur</th></tr></thead>" +
      "<tbody>" +
      detailRows +
      "</tbody></table></div></div>" +
      '<div class="wf-grid-2">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Bukti Terima Surat Jalan</h2></div>' +
      '<div class="wf-card-body wf-stack">' +
      '<div style="font-size:0.875rem;">No. Surat Jalan: <strong>' +
      esc(p.no_surat_jalan || "Belum diterima") +
      "</strong> &middot; Pengantar: <strong>" +
      esc(p.nama_pengantar || "-") +
      "</strong></div>" +
      (p.keterangan_surat_jalan
        ? '<div class="wf-subtle-panel" style="font-size:0.8125rem;">' +
          esc(p.keterangan_surat_jalan) +
          "</div>"
        : "") +
      uploadBox({
        id: "adm-prev-sj",
        filename: p.foto_surat_jalan || "Menunggu penerimaan barang di gudang",
        hint: "Foto surat jalan yang diunggah Kasir saat penerimaan",
        readOnly: true,
      }) +
      "</div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Bukti Foto Retur Barang</h2></div>' +
      '<div class="wf-card-body wf-stack">' +
      '<div style="font-size:0.875rem;">Status Retur: <strong>' +
      esc(itemRetur ? itemRetur.status_retur : "Tidak ada retur") +
      "</strong></div>" +
      uploadBox({
        id: "adm-prev-ret",
        filename: itemRetur ? itemRetur.foto_retur : "Tidak ada foto retur barang",
        hint: itemRetur ? itemRetur.alasan_retur : "Seluruh barang pesanan dalam kondisi baik",
        readOnly: true,
      }) +
      "</div></div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Jadwal Pembayaran Pemasok (' +
      esc(p.jenis_bayar) +
      ")</h2></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>Termin / Tahap</th><th>Jatuh Tempo</th><th>Nominal</th><th>Tanggal Bayar</th><th>Keterangan</th><th>Status</th></tr></thead>" +
      "<tbody>" +
      jadwalRows +
      "</tbody></table></div></div></div>"
    );
  }

  // Halaman Hutang Pemasok khusus Pemilik / Admin.
  function renderHutangPemasokAdminPage() {
    const db = window.WF.db;
    const f = window.WF.ui.filters;

    const filtered = db.pesanan_pembelian.filter(function (p) {
      return f.hutangStatus === "SEMUA" || p.status_bayar === f.hutangStatus;
    });

    const totalTagihan = db.pesanan_pembelian.reduce(function (a, p) {
      return a + (Number(p.total) || 0);
    }, 0);
    const totalSisa = db.pesanan_pembelian.reduce(function (a, p) {
      return a + (Number(p.sisa_tagihan) || 0);
    }, 0);

    const pg = window.WFUI.paginate(
      filtered,
      "hutangPemasok",
      5,
      [5, 10, 25],
      "tagihan pesanan"
    );

    const rowsHtml = pg.items
      .map(function (p) {
        const nextTermin = (p.jadwal_bayar || []).find(function (j) {
          return j.status !== "Lunas";
        });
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
          (nextTermin
            ? esc(nextTermin.termin_ke) + " (" + esc(nextTermin.tanggal_jatuh_tempo) + ")"
            : "Seluruh termin lunas") +
          "</td>" +
          "<td>" +
          window.WF.formatRupiah(p.total) +
          "</td>" +
          "<td><strong>" +
          window.WF.formatRupiah(p.sisa_tagihan) +
          "</strong></td>" +
          "<td>" +
          window.WFUI.statusBadge(p.status_bayar) +
          "</td>" +
          '<td class="wf-text-right">' +
          (Number(p.sisa_tagihan) > 0
            ? '<button type="button" class="wf-btn wf-btn-sm wf-btn-primary" data-action="buka-bayar-pemasok" data-id="' +
              esc(p.id_pesanan) +
              '">Bayar Tagihan</button>'
            : '<button type="button" class="wf-btn wf-btn-sm" data-action="buka-bayar-pemasok" data-id="' +
              esc(p.id_pesanan) +
              '">Lihat Termin</button>') +
          "</td></tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Keuangan & Persetujuan" }, { label: "Hutang Pemasok" }],
        "Hutang Pemasok"
      ) +
      '<div class="wf-grid-stats" style="margin-bottom:20px;">' +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Total Nilai Pesanan</div><div class="wf-stat-value">' +
      window.WF.formatRupiah(totalTagihan) +
      "</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Sisa Hutang Pemasok</div><div class="wf-stat-value">' +
      window.WF.formatRupiah(totalSisa) +
      "</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Pesanan Belum Lunas</div><div class="wf-stat-value">' +
      db.pesanan_pembelian.filter(function (p) {
        return Number(p.sisa_tagihan) > 0;
      }).length +
      " Pesanan</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Mitra Pemasok</div><div class="wf-stat-value">' +
      db.pemasok.length +
      " Pemasok</div></div>" +
      "</div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<h2 class="wf-card-title">Daftar Tagihan per Pesanan (Kontan / Termin)</h2>' +
      '<div class="wf-header-filters">' +
      customSelect({
        id: "wf-adm-htg-st",
        value: f.hutangStatus,
        filter: "hutangStatus",
        size: "sm",
        ariaLabel: "Status bayar hutang pemasok",
        options: [
          { value: "SEMUA", label: "Semua Status Bayar" },
          { value: "Belum Lunas", label: "Belum Lunas" },
          { value: "Lunas", label: "Lunas" },
        ],
      }) +
      "</div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>No. Pesanan</th><th>Pemasok &amp; Sales</th><th>Skema</th><th>Jatuh Tempo Berikutnya</th><th>Total Tagihan</th><th>Sisa Hutang</th><th>Status</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      rowsHtml +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Pembayaran Tagihan Pemasok khusus Pemilik / Admin.
  function renderPembayaranTagihanPemasokPage() {
    const db = window.WF.db;
    const params = window.WF.ui.pageParams || {};
    const p =
      db.pesanan_pembelian.find(function (x) {
        return x.id_pesanan === params.id_pesanan;
      }) || db.pesanan_pembelian[0];

    const belumBayarTermin = (p.jadwal_bayar || []).filter(function (j) {
      return j.status !== "Lunas";
    });
    const defaultTermin = belumBayarTermin[0] || null;

    const rowsTermin = (p.jadwal_bayar || [])
      .map(function (j) {
        return (
          "<tr>" +
          "<td><strong>" +
          esc(j.termin_ke) +
          "</strong></td>" +
          "<td>" +
          esc(j.tanggal_jatuh_tempo) +
          "</td>" +
          "<td>" +
          window.WF.formatRupiah(j.nominal) +
          "</td>" +
          "<td><strong>" +
          window.WF.formatRupiah(j.sisa_termin !== undefined ? j.sisa_termin : j.status === "Lunas" ? 0 : j.nominal) +
          "</strong></td>" +
          "<td>" +
          esc(j.tanggal_bayar) +
          "</td>" +
          "<td>" +
          esc(j.keterangan) +
          "</td>" +
          "<td>" +
          window.WFUI.statusBadge(j.status) +
          "</td></tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [
          { label: "Keuangan & Persetujuan" },
          { label: "Hutang Pemasok", page: "hutang-pemasok" },
          { label: "Pembayaran Tagihan Pemasok" },
        ],
        "Pembayaran Tagihan Pemasok",
        '<button type="button" class="wf-btn" data-nav="hutang-pemasok">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>"
      ) +
      '<div class="wf-stack">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Rincian Termin Pesanan ' +
      esc(p.no_pesanan) +
      " (" +
      esc(p.nama_pemasok) +
      ")</h2>" +
      window.WFUI.statusBadge(p.status_bayar) +
      "</div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>Termin / Tahap</th><th>Jatuh Tempo</th><th>Nominal Termin</th><th>Sisa Termin</th><th>Tanggal Bayar</th><th>Keterangan</th><th>Status</th></tr></thead>" +
      "<tbody>" +
      rowsTermin +
      "</tbody></table></div></div>" +
      (defaultTermin
        ? '<div class="wf-card">' +
          '<div class="wf-card-header"><h2 class="wf-card-title">Formulir Pembayaran Tagihan Pemasok</h2><span style="font-size:0.875rem;font-weight:700;">Sisa Hutang: ' +
          window.WF.formatRupiah(p.sisa_tagihan) +
          "</span></div>" +
          '<div class="wf-card-body">' +
          '<form id="wf-form-bayar-pemasok" class="wf-stack" data-pesanan-id="' +
          esc(p.id_pesanan) +
          '">' +
          '<div class="wf-grid-2">' +
          '<div class="wf-field">' +
          '<label class="wf-label">Pilih Termin yang Akan Dibayar</label>' +
          customSelect({
            id: "f-byr-termin",
            name: "id_pembayaran_pemasok",
            value: defaultTermin.id_pembayaran_pemasok,
            options: belumBayarTermin.map(function (j) {
              const sisa = j.sisa_termin !== undefined ? j.sisa_termin : j.nominal;
              return {
                value: j.id_pembayaran_pemasok,
                label:
                  j.termin_ke +
                  " - Jatuh Tempo " +
                  j.tanggal_jatuh_tempo +
                  " (" +
                  window.WF.formatRupiah(sisa) +
                  ")",
              };
            }),
          }) +
          "</div>" +
          '<div class="wf-field">' +
          '<label class="wf-label">Tanggal Pembayaran</label>' +
          window.WFUI.customDatePicker({
            id: "f-byr-tanggal",
            name: "tanggal_bayar",
            value: window.WF.ui.bayarPemasokTanggal || "2026-01-24",
            stateKey: "bayarPemasokTanggal",
            alignRight: true,
            placement: "top",
            ariaLabel: "Pilih tanggal pembayaran pemasok",
          }) +
          "</div></div>" +
          '<div class="wf-grid-2">' +
          '<div class="wf-field">' +
          '<label for="f-byr-nominal" class="wf-label">Nominal Pembayaran (Rp)</label>' +
          '<input id="f-byr-nominal" name="nominal" type="number" min="1000" max="' +
          p.sisa_tagihan +
          '" class="wf-input" value="' +
          esc(defaultTermin.sisa_termin !== undefined ? defaultTermin.sisa_termin : defaultTermin.nominal) +
          '" required />' +
          '<span class="wf-hint">Nominal divalidasi agar tidak melebihi sisa tagihan. Jika semua termin lunas, status pesanan otomatis menjadi LUNAS.</span>' +
          "</div>" +
          '<div class="wf-field">' +
          '<label for="f-byr-ket" class="wf-label">Keterangan / Referensi Pembayaran</label>' +
          '<input id="f-byr-ket" name="keterangan" type="text" class="wf-input" placeholder="Contoh: Transfer Bank BCA ke rekening pemasok" required />' +
          "</div></div>" +
          '<div style="display:flex;justify-content:flex-end;gap:10px;padding-top:16px;border-top:1px solid var(--wf-border);">' +
          '<button type="button" class="wf-btn" data-nav="hutang-pemasok">Batal</button>' +
          '<button type="submit" class="wf-btn wf-btn-primary">' +
          icon("check", "wf-icon-sm") +
          "<span>Simpan Pembayaran &amp; Perbarui Sisa Hutang</span></button>" +
          "</div></form></div></div>"
        : '<div class="wf-alert"><span>Seluruh termin pembayaran untuk pesanan ini telah lunas terbayar.</span></div>') +
      "</div>"
    );
  }

  window.WFPagesStokPemasok = {
    renderPesananPembelianKasirPage: renderPesananPembelianKasirPage,
    renderFormulirPesananPage: renderFormulirPesananPage,
    renderPenerimaanPesananPage: renderPenerimaanPesananPage,
    renderReturPesananPage: renderReturPesananPage,
    renderBarangKeluarKasirPage: renderBarangKeluarKasirPage,
    renderLaporanPesananAdminPage: renderLaporanPesananAdminPage,
    renderRincianPesananAdminPage: renderRincianPesananAdminPage,
    renderHutangPemasokAdminPage: renderHutangPemasokAdminPage,
    renderPembayaranTagihanPemasokPage: renderPembayaranTagihanPemasokPage,
  };
})();
