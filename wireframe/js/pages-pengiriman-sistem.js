// Halaman Penugasan Pengiriman (Kasir), 4 Menu Pengirim Lapangan, serta Kendala Pengiriman, Catatan Aktivitas, & Pengguna (Pemilik).

(function () {
  const esc = window.WFUI.esc;
  const icon = window.WFUI.icon;
  const customSelect = window.WFUI.customSelect;
  const uploadBox = window.WFUI.uploadBox;

  // Halaman Penugasan Pengiriman khusus Kasir.
  function renderPenugasanPengirimanKasirPage() {
    const db = window.WF.db;
    const f = window.WF.ui.filters;
    const filtered = db.pengiriman.filter(function (p) {
      return f.pengirimanStatus === "SEMUA" || p.status === f.pengirimanStatus;
    });

    const pg = window.WFUI.paginate(
      filtered,
      "penugasanKasir",
      5,
      [5, 10, 25],
      "penugasan pengiriman"
    );

    const rowsHtml = pg.items
      .map(function (p) {
        return (
          "<tr>" +
          '<td class="wf-font-mono"><strong>' +
          esc(p.no_nota) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(p.tanggal_penugasan) +
          "</div></td>" +
          "<td><strong>" +
          esc(p.nama_pelanggan) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(p.kontak_pelanggan) +
          "</div></td>" +
          "<td>" +
          esc(p.alamat_tujuan) +
          "</td>" +
          "<td>" +
          esc(p.ringkasan_barang) +
          "</td>" +
          "<td><strong>" +
          esc(p.nama_pengirim) +
          "</strong></td>" +
          "<td>" +
          window.WFUI.statusBadge(p.status) +
          "</td></tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Koordinasi Kirim" }, { label: "Penugasan Pengiriman" }],
        "Penugasan Pengiriman",
        '<button type="button" class="wf-btn wf-btn-primary" data-nav="formulir-penugasan">' +
          icon("plus", "wf-icon-sm") +
          "<span>Buat Penugasan</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<h2 class="wf-card-title">Daftar Penugasan Armada Pengiriman</h2>' +
      '<div class="wf-header-filters">' +
      customSelect({
        id: "wf-ksr-krm-st",
        value: f.pengirimanStatus,
        filter: "pengirimanStatus",
        size: "sm",
        ariaLabel: "Status pengiriman",
        options: [
          { value: "SEMUA", label: "Semua Status Pengiriman" },
          { value: "Menunggu Dikirim", label: "Menunggu Dikirim" },
          { value: "Dalam Perjalanan", label: "Dalam Perjalanan" },
          { value: "Terkirim", label: "Terkirim" },
          { value: "Pengajuan Penukaran", label: "Pengajuan Penukaran" },
          { value: "Ada Kendala", label: "Ada Kendala" },
        ],
      }) +
      "</div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>No. Nota &amp; Waktu</th><th>Pelanggan</th><th>Alamat Tujuan</th><th>Daftar Barang</th><th>Pengirim</th><th>Status</th></tr></thead>" +
      "<tbody>" +
      (rowsHtml ||
        '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Tidak ada penugasan pengiriman untuk saringan ini.</td></tr>') +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Formulir Penugasan khusus Kasir.
  function renderFormulirPenugasanKasirPage() {
    const db = window.WF.db;
    const kandidatTrx = db.transaksi.filter(function (t) {
      return t.perlu_dikirim;
    });
    const listTrx = kandidatTrx.length > 0 ? kandidatTrx : db.transaksi;
    const defaultTrx = listTrx[0];
    const defaultPel =
      db.pelanggan.find(function (p) {
        return p.id_pelanggan === defaultTrx.pelanggan_id;
      }) || db.pelanggan[1];
    const kurirList = db.pengguna.filter(function (u) {
      return u.role === "pengirim" && u.status === "aktif";
    });

    return (
      window.WFUI.pageHeader(
        [
          { label: "Koordinasi Kirim" },
          { label: "Penugasan Pengiriman", page: "penugasan-pengiriman" },
          { label: "Formulir Penugasan" },
        ],
        "Formulir Penugasan",
        '<button type="button" class="wf-btn" data-nav="penugasan-pengiriman">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Pilih Transaksi yang Perlu Dikirim &amp; Tetapkan Pengirim</h2></div>' +
      '<div class="wf-card-body">' +
      '<form id="wf-form-penugasan-kirim" class="wf-stack">' +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label class="wf-label">Pilih Transaksi yang Perlu Dikirim</label>' +
      customSelect({
        id: "f-tgs-trx",
        name: "transaksi_id",
        value: defaultTrx.id_transaksi,
        options: listTrx.map(function (t) {
          return {
            value: t.id_transaksi,
            label: t.no_nota + " - " + t.nama_pelanggan + " (" + window.WF.formatRupiah(t.total) + ")",
          };
        }),
      }) +
      "</div>" +
      '<div class="wf-field">' +
      '<label class="wf-label">Pilih Petugas Pengirim Tersedia</label>' +
      customSelect({
        id: "f-tgs-pengirim",
        name: "pengirim_id",
        value: kurirList[0] ? kurirList[0].id_pengguna : "",
        options: kurirList.map(function (u) {
          return { value: u.id_pengguna, label: u.nama };
        }),
      }) +
      "</div></div>" +
      '<div class="wf-field">' +
      '<label for="f-tgs-alamat" class="wf-label">Alamat Tujuan Pengiriman</label>' +
      '<textarea id="f-tgs-alamat" name="alamat_tujuan" class="wf-textarea" placeholder="Masukkan alamat lengkap proyek / rumah pelanggan..." required>' +
      esc(defaultPel.alamat) +
      "</textarea></div>" +
      '<div class="wf-subtle-panel" style="font-size:0.8125rem;color:var(--wf-text-secondary);">Menyimpan tugas pengiriman akan mengirim pemberitahuan otomatis ke petugas pengirim melalui Email dan WhatsApp serta mencatat aktivitas.</div>' +
      '<div style="display:flex;justify-content:flex-end;gap:10px;padding-top:16px;border-top:1px solid var(--wf-border);">' +
      '<button type="button" class="wf-btn" data-nav="penugasan-pengiriman">Batal</button>' +
      '<button type="submit" class="wf-btn wf-btn-primary">' +
      icon("send", "wf-icon-sm") +
      "<span>Simpan Penugasan &amp; Kirim Notifikasi</span></button>" +
      "</div></form></div></div>"
    );
  }

  // Halaman Daftar Penugasan Pengiriman khusus Pengirim.
  function renderDaftarPenugasanPengirimPage() {
    const db = window.WF.db;
    const f = window.WF.ui.filters;

    const filtered = db.pengiriman.filter(function (p) {
      const mS = f.pengirimanStatus === "SEMUA" || p.status === f.pengirimanStatus;
      const tgl = String(p.tanggal_penugasan || "").slice(0, 10);
      const mT = !f.pengirimanTanggal || f.pengirimanTanggal === "SEMUA" || tgl === f.pengirimanTanggal;
      return mS && mT;
    });

    const pg = window.WFUI.paginate(
      filtered,
      "penugasanPengirim",
      5,
      [5, 10],
      "penugasan"
    );

    const rowsHtml = pg.items
      .map(function (p) {
        const bisaProses =
          p.status === "Menunggu Dikirim" || p.status === "Dalam Perjalanan";
        return (
          "<tr>" +
          '<td class="wf-font-mono"><strong>' +
          esc(p.no_nota) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(p.tanggal_penugasan) +
          "</div></td>" +
          "<td><strong>" +
          esc(p.nama_pelanggan) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(p.kontak_pelanggan) +
          "</div></td>" +
          "<td>" +
          esc(p.alamat_tujuan) +
          "</td>" +
          "<td>" +
          esc(p.ringkasan_barang) +
          "</td>" +
          "<td>" +
          window.WFUI.statusBadge(p.status) +
          "</td>" +
          '<td class="wf-text-right" style="white-space:nowrap;">' +
          '<button type="button" class="wf-btn wf-btn-sm" data-action="buka-detail-penugasan" data-id="' +
          esc(p.id_pengiriman) +
          '">Detail Penugasan</button> ' +
          (bisaProses
            ? '<button type="button" class="wf-btn wf-btn-sm wf-btn-primary" data-action="buka-proses-pengiriman" data-id="' +
              esc(p.id_pengiriman) +
              '">Proses</button>'
            : "") +
          "</td></tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Operasional Lapangan" }, { label: "Daftar Penugasan Pengiriman" }],
        "Daftar Penugasan Pengiriman"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<h2 class="wf-card-title">Saring Penugasan Berdasarkan Tanggal &amp; Status</h2>' +
      '<div class="wf-header-filters">' +
      window.WFUI.customDatePicker({
        id: "wf-kur-tgl",
        value: f.pengirimanTanggal && f.pengirimanTanggal !== "SEMUA" ? f.pengirimanTanggal : "",
        placeholder: "Semua Tanggal",
        filter: "pengirimanTanggal",
        allowClear: true,
        alignRight: true,
        size: "sm",
        ariaLabel: "Saring tanggal penugasan",
      }) +
      customSelect({
        id: "wf-kur-st",
        value: f.pengirimanStatus,
        filter: "pengirimanStatus",
        size: "sm",
        ariaLabel: "Saring status penugasan",
        options: [
          { value: "SEMUA", label: "Semua Status" },
          { value: "Menunggu Dikirim", label: "Menunggu Dikirim" },
          { value: "Dalam Perjalanan", label: "Dalam Perjalanan" },
          { value: "Terkirim", label: "Terkirim" },
          { value: "Pengajuan Penukaran", label: "Pengajuan Penukaran" },
          { value: "Ada Kendala", label: "Ada Kendala" },
        ],
      }) +
      "</div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>No. Nota &amp; Waktu</th><th>Pemesan</th><th>Alamat Tujuan</th><th>Daftar Barang</th><th>Status</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      (rowsHtml ||
        '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Tidak ada data penugasan pada saringan tanggal/status tersebut.</td></tr>') +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Detail Penugasan khusus Pengirim.
  function renderDetailPenugasanPengirimPage() {
    const db = window.WF.db;
    const params = window.WF.ui.pageParams || {};
    const k =
      db.pengiriman.find(function (x) {
        return x.id_pengiriman === params.id_pengiriman;
      }) || db.pengiriman[0];

    const trx = db.transaksi.find(function (t) {
      return t.id_transaksi === k.transaksi_id;
    });

    return (
      window.WFUI.pageHeader(
        [
          { label: "Operasional Lapangan" },
          {
            label: "Daftar Penugasan Pengiriman",
            page: "daftar-penugasan-pengiriman",
          },
          { label: "Detail Penugasan" },
        ],
        "Detail Penugasan",
        '<button type="button" class="wf-btn" data-nav="daftar-penugasan-pengiriman">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>" +
          '<button type="button" class="wf-btn wf-btn-primary" data-action="buka-proses-pengiriman" data-id="' +
          esc(k.id_pengiriman) +
          '">' +
          icon("truck", "wf-icon-sm") +
          "<span>Buka Proses Pengiriman</span></button>"
      ) +
      '<div class="wf-stack">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Rincian Nota, Pemesan, &amp; Alamat Tujuan</h2>' +
      window.WFUI.statusBadge(k.status) +
      "</div>" +
      '<div class="wf-card-body wf-grid-2" style="font-size:0.875rem;">' +
      '<div class="wf-stack" style="gap:8px;">' +
      "<div><span style=\"color:var(--wf-text-muted);\">Nomor Nota:</span> <strong class=\"wf-font-mono\">" +
      esc(k.no_nota) +
      "</strong></div>" +
      "<div><span style=\"color:var(--wf-text-muted);\">Nama Pemesan:</span> <strong>" +
      esc(k.nama_pelanggan) +
      "</strong></div>" +
      "<div><span style=\"color:var(--wf-text-muted);\">Kontak Penerima:</span> " +
      esc(k.kontak_pelanggan) +
      "</div></div>" +
      '<div class="wf-stack" style="gap:8px;">' +
      "<div><span style=\"color:var(--wf-text-muted);\">Alamat Tujuan:</span> <strong>" +
      esc(k.alamat_tujuan) +
      "</strong></div>" +
      "<div><span style=\"color:var(--wf-text-muted);\">Waktu Penugasan:</span> " +
      esc(k.tanggal_penugasan) +
      "</div>" +
      "<div><span style=\"color:var(--wf-text-muted);\">Petugas Pengirim:</span> " +
      esc(k.nama_pengirim) +
      "</div></div></div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Daftar Barang yang Harus Diantar</h2></div>' +
      '<div class="wf-card-body">' +
      (trx && trx.items && trx.items.length > 0
        ? '<div class="wf-table-wrap"><table class="wf-table">' +
          "<thead><tr><th>Nama Barang</th><th>Jumlah</th><th>Satuan</th></tr></thead><tbody>" +
          trx.items
            .map(function (it) {
              return (
                "<tr><td><strong>" +
                esc(it.nama_barang) +
                "</strong></td><td>" +
                it.jumlah +
                "</td><td>" +
                esc(it.nama_satuan) +
                "</td></tr>"
              );
            })
            .join("") +
          "</tbody></table></div>"
        : '<div class="wf-subtle-panel">' + esc(k.ringkasan_barang) + "</div>") +
      "</div></div></div>"
    );
  }

  // Halaman Proses Pengiriman Barang khusus Pengirim.
  function renderProsesPengirimanBarangPage() {
    const db = window.WF.db;
    const pk = window.WF.ui.prosesKirim;
    const aktifList = db.pengiriman.filter(function (x) {
      return x.status !== "Terkirim";
    });
    const pilihan = aktifList.length > 0 ? aktifList : db.pengiriman;
    const k =
      db.pengiriman.find(function (x) {
        return x.id_pengiriman === pk.pengiriman_id;
      }) || pilihan[0];

    return (
      window.WFUI.pageHeader(
        [{ label: "Operasional Lapangan" }, { label: "Proses Pengiriman Barang" }],
        "Proses Pengiriman Barang"
      ) +
      '<div class="wf-stack">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Pilih Penugasan Pengiriman Aktif</h2>' +
      window.WFUI.statusBadge(k.status) +
      "</div>" +
      '<div class="wf-card-body wf-stack">' +
      '<div class="wf-field">' +
      '<label class="wf-label">Penugasan Pengiriman</label>' +
      customSelect({
        id: "f-pk-select",
        value: k.id_pengiriman,
        action: "kirim-pilih-penugasan",
        options: pilihan.map(function (p) {
          return {
            value: p.id_pengiriman,
            label:
              p.no_nota + " - " + p.nama_pelanggan + " [" + p.status + "]",
          };
        }),
      }) +
      "</div>" +
      '<div class="wf-subtle-panel wf-grid-2" style="font-size:0.875rem;">' +
      "<div><strong>Pemesan:</strong> " +
      esc(k.nama_pelanggan) +
      " (" +
      esc(k.kontak_pelanggan) +
      ")<div style=\"margin-top:4px;\"><strong>Alamat:</strong> " +
      esc(k.alamat_tujuan) +
      "</div></div>" +
      "<div><strong>Daftar Muatan:</strong> " +
      esc(k.ringkasan_barang) +
      '<div style="margin-top:4px;"><strong>Petugas:</strong> ' +
      esc(k.nama_pengirim) +
      "</div></div>" +
      "</div></div></div>" +
      '<div class="wf-grid-2">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">1. Pemeriksaan Kelengkapan &amp; Muat Kendaraan</h2></div>' +
      '<div class="wf-card-body wf-stack">' +
      '<p style="margin:0;font-size:0.875rem;color:var(--wf-text-secondary);">Periksa kelengkapan barang di gudang sebelum dimuat ke kendaraan dan berangkat menuju lokasi pelanggan.</p>' +
      '<button type="button" class="wf-btn wf-btn-primary" data-action="kirim-muat-kendaraan" data-id="' +
      esc(k.id_pengiriman) +
      '">' +
      icon("truck", "wf-icon-sm") +
      "<span>Barang Lengkap, Muat ke Kendaraan (Dalam Perjalanan)</span></button>" +
      '<button type="button" class="wf-btn" data-action="kirim-lapor-tidak-lengkap" data-id="' +
      esc(k.id_pengiriman) +
      '">' +
      icon("alert", "wf-icon-sm") +
      "<span>Laporkan Barang Tidak Lengkap ke Kasir</span></button>" +
      "</div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">2. Serah Terima &amp; Pemeriksaan Pelanggan di Lokasi</h2></div>' +
      '<div class="wf-card-body wf-stack">' +
      '<form id="wf-form-bukti-kirim" class="wf-stack" data-id="' +
      esc(k.id_pengiriman) +
      '">' +
      '<div class="wf-field">' +
      '<span class="wf-label">Jika Barang Sesuai: Tanda Terima &amp; Foto Bukti Penerimaan</span>' +
      uploadBox({
        id: "f-krm-bukti",
        name: "foto_bukti_url",
        filename:
          k.foto_bukti_url ||
          "bukti-terima-" + k.no_nota.toLowerCase() + ".jpg",
        hint: "JPG / PNG (Maks. 5 MB) - Disimpan ke Storage Bucket & mengubah status menjadi Terkirim",
      }) +
      "</div>" +
      '<button type="submit" class="wf-btn wf-btn-primary">' +
      icon("check", "wf-icon-sm") +
      "<span>Selesaikan Pengiriman (Status Terkirim)</span></button>" +
      "</form>" +
      '<div class="wf-section-divider">' +
      '<form id="wf-form-tukar-kirim" class="wf-stack" data-id="' +
      esc(k.id_pengiriman) +
      '">' +
      '<div class="wf-field">' +
      '<label for="f-krm-tukar" class="wf-label">Jika Barang Tidak Sesuai: Pengajuan Penukaran Pelanggan</label>' +
      '<input id="f-krm-tukar" name="alasan_penukaran" type="text" class="wf-input" placeholder="Catat alasan penukaran & kondisi fisik barang..." required />' +
      "</div>" +
      '<div class="wf-field">' +
      '<span class="wf-label">Foto Kondisi Barang yang Diajukan Tukar</span>' +
      uploadBox({
        id: "f-krm-foto-barang",
        name: "foto_barang_url",
        filename: "foto-barang-tukar-" + k.no_nota.toLowerCase() + ".jpg",
        hint: "Dikirim otomatis ke menu Penukaran Barang Kasir",
      }) +
      "</div>" +
      '<button type="submit" class="wf-btn">Catat Pengajuan Penukaran &amp; Beri Tahu Kasir</button>' +
      "</form></div></div></div></div></div>"
    );
  }

  // Halaman Laporan Kendala Pengiriman khusus Pengirim.
  function renderLaporanKendalaPengirimPage() {
    const db = window.WF.db;
    const pg = window.WFUI.paginate(
      db.laporan_kendala,
      "kendalaPengirim",
      5,
      [5, 10],
      "laporan kendala"
    );

    const rowsHtml = pg.items
      .map(function (k) {
        return (
          "<tr>" +
          "<td>" +
          esc(k.created_at) +
          "</td>" +
          '<td class="wf-font-mono"><strong>' +
          esc(k.no_nota) +
          "</strong></td>" +
          "<td><strong>" +
          esc(k.nama_pelanggan || "-") +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(k.alamat_tujuan || "-") +
          "</div></td>" +
          "<td><strong>" +
          esc(k.jenis_kendala) +
          "</strong></td>" +
          "<td>" +
          esc(k.deskripsi) +
          "</td></tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Operasional Lapangan" }, { label: "Laporan Kendala Pengiriman" }],
        "Laporan Kendala Pengiriman",
        '<button type="button" class="wf-btn wf-btn-primary" data-nav="form-laporan-kendala">' +
          icon("plus", "wf-icon-sm") +
          "<span>Form Laporan Kendala</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Daftar Kendala Lapangan yang Dilaporkan</h2></div>' +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      "<thead><tr><th>Waktu Lapor</th><th>No. Nota</th><th>Pelanggan &amp; Lokasi</th><th>Jenis Kendala</th><th>Deskripsi Kendala</th></tr></thead>" +
      "<tbody>" +
      (rowsHtml ||
        '<tr><td colspan="5" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Belum ada laporan kendala pengiriman tercatat.</td></tr>') +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Form Laporan Kendala khusus Pengirim.
  function renderFormLaporanKendalaPage() {
    const db = window.WF.db;

    return (
      window.WFUI.pageHeader(
        [
          { label: "Operasional Lapangan" },
          {
            label: "Laporan Kendala Pengiriman",
            page: "laporan-kendala-pengiriman",
          },
          { label: "Form Laporan Kendala" },
        ],
        "Form Laporan Kendala",
        '<button type="button" class="wf-btn" data-nav="laporan-kendala-pengiriman">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Laporkan Kendala Pengiriman di Lapangan</h2></div>' +
      '<div class="wf-card-body">' +
      '<form id="wf-form-kendala" class="wf-stack">' +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label class="wf-label">Pilih Penugasan yang Mengalami Kendala</label>' +
      customSelect({
        id: "f-knd-krm",
        name: "pengiriman_id",
        value: db.pengiriman[0] ? db.pengiriman[0].id_pengiriman : "",
        options: db.pengiriman.map(function (p) {
          return {
            value: p.id_pengiriman,
            label: p.no_nota + " - " + p.nama_pelanggan + " (" + p.status + ")",
          };
        }),
      }) +
      "</div>" +
      '<div class="wf-field">' +
      '<label class="wf-label">Jenis Kendala Lapangan</label>' +
      customSelect({
        id: "f-knd-jenis",
        name: "jenis_kendala",
        value: "Akses Jalan Sempit / Ditutup",
        options: [
          {
            value: "Akses Jalan Sempit / Ditutup",
            label: "Akses Jalan Sempit / Ditutup",
          },
          {
            value: "Kendaraan Armada Mengalami Gangguan",
            label: "Kendaraan Armada Mengalami Gangguan",
          },
          {
            value: "Alamat Tujuan Tidak Ditemukan",
            label: "Alamat Tujuan Tidak Ditemukan",
          },
          {
            value: "Penerima Tidak Berada di Lokasi",
            label: "Penerima Tidak Berada di Lokasi",
          },
          {
            value: "Cuaca Buruk / Hujan Deras",
            label: "Cuaca Buruk / Hujan Deras",
          },
        ],
      }) +
      "</div></div>" +
      '<div class="wf-field">' +
      '<label for="f-knd-desc" class="wf-label">Deskripsi Detail Kendala</label>' +
      '<textarea id="f-knd-desc" name="deskripsi" class="wf-textarea" placeholder="Jelaskan kondisi di lapangan agar Kasir dan Pemilik dapat menindaklanjuti..." required></textarea>' +
      "</div>" +
      '<div class="wf-field">' +
      '<span class="wf-label">Foto Situasi Kendala (Opsional)</span>' +
      uploadBox({
        id: "f-knd-foto",
        name: "foto_kendala_url",
        filename: "foto-kendala-lapangan.jpg",
        hint: "JPG / PNG - Ditampilkan pada halaman Rincian Kendala Pemilik",
      }) +
      "</div>" +
      '<div style="display:flex;justify-content:flex-end;gap:10px;padding-top:16px;border-top:1px solid var(--wf-border);">' +
      '<button type="button" class="wf-btn" data-nav="laporan-kendala-pengiriman">Batal</button>' +
      '<button type="submit" class="wf-btn wf-btn-primary">' +
      icon("send", "wf-icon-sm") +
      "<span>Simpan Laporan &amp; Beri Tahu Kasir serta Pemilik</span></button>" +
      "</div></form></div></div>"
    );
  }

  // Halaman Riwayat Pengiriman khusus Pengirim.
  function renderRiwayatPengirimanPage() {
    const db = window.WF.db;
    const f = window.WF.ui.filters;

    const riwayatList = db.pengiriman.filter(function (p) {
      const mS =
        f.riwayatKirimStatus === "SEMUA" || p.status === f.riwayatKirimStatus;
      const tgl = String(p.tanggal_penugasan || "").slice(0, 10);
      const mP =
        f.riwayatKirimPeriode === "SEMUA" ||
        (f.riwayatKirimPeriode === "2026-01-23" && tgl === "2026-01-23") ||
        (f.riwayatKirimPeriode === "sebelumnya" && tgl <= "2026-01-22");
      return mS && mP;
    });

    const pg = window.WFUI.paginate(
      riwayatList,
      "riwayatKirim",
      5,
      [5, 10],
      "riwayat pengiriman"
    );

    const rowsHtml = pg.items
      .map(function (p) {
        return (
          "<tr>" +
          '<td class="wf-font-mono"><strong>' +
          esc(p.no_nota) +
          "</strong></td>" +
          "<td><strong>" +
          esc(p.nama_pelanggan) +
          '</strong><div style="font-size:0.75rem;color:var(--wf-text-muted);">' +
          esc(p.alamat_tujuan) +
          "</div></td>" +
          "<td>" +
          esc(p.tanggal_terima !== "-" ? p.tanggal_terima : p.tanggal_penugasan) +
          "</td>" +
          "<td>" +
          esc(p.foto_bukti_url || p.foto_barang_url || "Belum ada berkas") +
          "</td>" +
          "<td>" +
          window.WFUI.statusBadge(p.status) +
          "</td>" +
          '<td class="wf-text-right">' +
          '<button type="button" class="wf-btn wf-btn-sm wf-btn-primary" data-action="buka-detail-bukti-penerimaan" data-id="' +
          esc(p.id_pengiriman) +
          '">Detail &amp; Bukti Penerimaan</button>' +
          "</td></tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Operasional Lapangan" }, { label: "Riwayat Pengiriman" }],
        "Riwayat Pengiriman"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<h2 class="wf-card-title">Daftar Riwayat &amp; Bukti Penerimaan Pengiriman</h2>' +
      '<div class="wf-header-filters">' +
      customSelect({
        id: "wf-rk-per",
        value: f.riwayatKirimPeriode,
        filter: "riwayatKirimPeriode",
        size: "sm",
        ariaLabel: "Saring periode pengiriman",
        options: [
          { value: "SEMUA", label: "Semua Periode" },
          { value: "2026-01-23", label: "23 Januari 2026" },
          { value: "sebelumnya", label: "21 - 22 Januari 2026" },
        ],
      }) +
      customSelect({
        id: "wf-rk-st",
        value: f.riwayatKirimStatus,
        filter: "riwayatKirimStatus",
        size: "sm",
        ariaLabel: "Saring status pengiriman",
        options: [
          { value: "SEMUA", label: "Semua Status Pengiriman" },
          { value: "Terkirim", label: "Terkirim" },
          { value: "Pengajuan Penukaran", label: "Pengajuan Penukaran" },
          { value: "Ada Kendala", label: "Ada Kendala" },
          { value: "Dalam Perjalanan", label: "Dalam Perjalanan" },
        ],
      }) +
      "</div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>No. Nota</th><th>Pelanggan &amp; Alamat</th><th>Waktu</th><th>Berkas Bukti</th><th>Status</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      (rowsHtml ||
        '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Tidak ada riwayat pengiriman pada saringan ini.</td></tr>') +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Detail & Bukti Penerimaan khusus Pengirim.
  function renderDetailBuktiPenerimaanPage() {
    const db = window.WF.db;
    const params = window.WF.ui.pageParams || {};
    const p =
      db.pengiriman.find(function (x) {
        return x.id_pengiriman === params.id_pengiriman;
      }) || db.pengiriman[2];

    const buktiFile =
      p.foto_bukti_url || p.foto_barang_url || "Belum ada foto bukti diunggah";

    return (
      window.WFUI.pageHeader(
        [
          { label: "Operasional Lapangan" },
          { label: "Riwayat Pengiriman", page: "riwayat-pengiriman" },
          { label: "Detail & Bukti Penerimaan" },
        ],
        "Detail & Bukti Penerimaan",
        '<button type="button" class="wf-btn" data-nav="riwayat-pengiriman">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>"
      ) +
      '<div class="wf-grid-2">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Informasi Pengiriman (' +
      esc(p.no_nota) +
      ")</h2>" +
      window.WFUI.statusBadge(p.status) +
      "</div>" +
      '<div class="wf-card-body wf-stack" style="font-size:0.875rem;">' +
      "<div><strong>Pemesan:</strong> " +
      esc(p.nama_pelanggan) +
      " (" +
      esc(p.kontak_pelanggan) +
      ")</div>" +
      "<div><strong>Alamat Tujuan:</strong> " +
      esc(p.alamat_tujuan) +
      "</div>" +
      "<div><strong>Daftar Barang:</strong> " +
      esc(p.ringkasan_barang) +
      "</div>" +
      "<div><strong>Waktu Penugasan:</strong> " +
      esc(p.tanggal_penugasan) +
      "</div>" +
      "<div><strong>Waktu Diterima:</strong> " +
      esc(p.tanggal_terima) +
      "</div>" +
      (p.alasan_penukaran
        ? '<div class="wf-subtle-panel"><strong>Catatan Pengajuan Penukaran:</strong> ' +
          esc(p.alasan_penukaran) +
          "</div>"
        : "") +
      "</div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Pratinjau Bukti Foto Serah Terima</h2></div>' +
      '<div class="wf-card-body">' +
      uploadBox({
        id: "prev-bukti-kurir",
        filename: buktiFile,
        hint: "Tersimpan pada Storage Bucket oleh " + p.nama_pengirim,
        readOnly: true,
      }) +
      "</div></div></div>"
    );
  }

  // Halaman Kendala Pengiriman khusus Pemilik / Admin.
  function renderKendalaPengirimanAdminPage() {
    const db = window.WF.db;
    const pg = window.WFUI.paginate(
      db.laporan_kendala,
      "kendalaAdmin",
      5,
      [5, 10],
      "laporan kendala"
    );

    const rowsHtml = pg.items
      .map(function (k) {
        const krm = db.pengiriman.find(function (x) {
          return x.id_pengiriman === k.pengiriman_id;
        });
        return (
          "<tr>" +
          "<td>" +
          esc(k.created_at) +
          "</td>" +
          '<td class="wf-font-mono"><strong>' +
          esc(k.no_nota) +
          "</strong></td>" +
          "<td><strong>" +
          esc(k.nama_pengirim) +
          "</strong></td>" +
          "<td><strong>" +
          esc(k.jenis_kendala) +
          "</strong></td>" +
          "<td>" +
          window.WFUI.statusBadge(krm ? krm.status : "Ada Kendala") +
          "</td>" +
          '<td class="wf-text-right">' +
          '<button type="button" class="wf-btn wf-btn-sm wf-btn-primary" data-action="buka-rincian-kendala" data-id="' +
          esc(k.id_laporan) +
          '">Rincian Kendala</button>' +
          "</td></tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Pengawasan & Sistem" }, { label: "Kendala Pengiriman" }],
        "Kendala Pengiriman"
      ) +
      '<div class="wf-grid-stats" style="margin-bottom:20px;">' +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Total Pengiriman</div><div class="wf-stat-value">' +
      db.pengiriman.length +
      " Nota</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Pengiriman Terkirim</div><div class="wf-stat-value">' +
      db.pengiriman.filter(function (p) {
        return p.status === "Terkirim";
      }).length +
      " Lokasi</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Laporan Kendala Lapangan</div><div class="wf-stat-value">' +
      db.laporan_kendala.length +
      " Laporan</div></div>" +
      '<div class="wf-card wf-stat-card"><div class="wf-stat-label">Pengajuan Penukaran Lokasi</div><div class="wf-stat-value">' +
      db.pengiriman.filter(function (p) {
        return p.status === "Pengajuan Penukaran";
      }).length +
      " Nota</div></div>" +
      "</div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Pemantauan Status &amp; Laporan Kendala Pengiriman</h2></div>' +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>Waktu Lapor</th><th>No. Nota</th><th>Petugas Pengirim</th><th>Jenis Kendala</th><th>Status Pengiriman</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      rowsHtml +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Rincian Kendala khusus Pemilik / Admin.
  function renderRincianKendalaAdminPage() {
    const db = window.WF.db;
    const params = window.WF.ui.pageParams || {};
    const k =
      db.laporan_kendala.find(function (x) {
        return x.id_laporan === params.id_laporan;
      }) || db.laporan_kendala[0];
    const krm =
      db.pengiriman.find(function (x) {
        return x.id_pengiriman === k.pengiriman_id;
      }) || db.pengiriman[0];

    return (
      window.WFUI.pageHeader(
        [
          { label: "Pengawasan & Sistem" },
          { label: "Kendala Pengiriman", page: "kendala-pengiriman" },
          { label: "Rincian Kendala" },
        ],
        "Rincian Kendala",
        '<button type="button" class="wf-btn" data-nav="kendala-pengiriman">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>"
      ) +
      '<div class="wf-grid-2">' +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Rincian Kendala Pengiriman (' +
      esc(k.no_nota) +
      ")</h2>" +
      window.WFUI.statusBadge(krm.status) +
      "</div>" +
      '<div class="wf-card-body wf-stack" style="font-size:0.875rem;">' +
      "<div><strong>Waktu Dilaporkan:</strong> " +
      esc(k.created_at) +
      "</div>" +
      "<div><strong>Petugas Pengirim:</strong> " +
      esc(k.nama_pengirim) +
      "</div>" +
      "<div><strong>Pelanggan &amp; Tujuan:</strong> " +
      esc(krm.nama_pelanggan) +
      " - " +
      esc(krm.alamat_tujuan) +
      "</div>" +
      "<div><strong>Muatan Barang:</strong> " +
      esc(krm.ringkasan_barang) +
      "</div>" +
      '<div class="wf-subtle-panel"><div><strong>Jenis Kendala:</strong> ' +
      esc(k.jenis_kendala) +
      '</div><div style="margin-top:6px;">' +
      esc(k.deskripsi) +
      "</div></div></div></div>" +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Bukti Foto Kendala Lapangan</h2></div>' +
      '<div class="wf-card-body">' +
      uploadBox({
        id: "adm-prev-kendala",
        filename: k.foto_kendala_url || "foto-kendala-lapangan.jpg",
        hint: "Dokumentasi lapangan dari petugas " + k.nama_pengirim,
        readOnly: true,
      }) +
      "</div></div></div>"
    );
  }

  // Halaman Catatan Aktivitas khusus Pemilik / Admin.
  function renderCatatanAktivitasAdminPage() {
    const db = window.WF.db;
    const f = window.WF.ui.filters;
    const q = (f.logSearch || "").trim().toLowerCase();

    const modulSet = ["SEMUA"];
    db.log_aktivitas.forEach(function (l) {
      if (modulSet.indexOf(l.modul) === -1) modulSet.push(l.modul);
    });

    const filtered = db.log_aktivitas.filter(function (l) {
      const mR = f.logRole === "SEMUA" || l.peran === f.logRole;
      const mM = f.logModul === "SEMUA" || l.modul === f.logModul;
      const mQ =
        !q ||
        l.nama_pengguna.toLowerCase().indexOf(q) !== -1 ||
        l.modul.toLowerCase().indexOf(q) !== -1 ||
        l.aktivitas.toLowerCase().indexOf(q) !== -1;
      return mR && mM && mQ;
    });

    const pg = window.WFUI.paginate(
      filtered,
      "catatanAktivitas",
      5,
      [5, 10, 25],
      "catatan aktivitas"
    );

    const rowsHtml = pg.items
      .map(function (l) {
        return (
          "<tr>" +
          "<td>" +
          esc(l.waktu) +
          "</td>" +
          "<td><strong>" +
          esc(l.nama_pengguna) +
          "</strong></td>" +
          '<td><span class="wf-badge wf-badge-muted">' +
          esc(l.peran) +
          "</span></td>" +
          "<td>" +
          esc(l.modul) +
          "</td>" +
          "<td>" +
          esc(l.aktivitas) +
          "</td>" +
          '<td class="wf-text-right">' +
          '<button type="button" class="wf-btn wf-btn-sm" data-action="detail-log-modal" data-id="' +
          esc(l.id_log) +
          '">Rincian Perubahan</button>' +
          "</td></tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Pengawasan & Sistem" }, { label: "Catatan Aktivitas" }],
        "Catatan Aktivitas",
        '<button type="button" class="wf-btn wf-btn-primary" data-action="ekspor-catatan-excel">' +
          icon("download", "wf-icon-sm") +
          "<span>Ekspor Catatan ke Excel</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header">' +
      '<div class="wf-filter-bar">' +
      '<div class="wf-filter-search">' +
      '<label for="wf-log-q" class="wf-sr-only">Cari Catatan Aktivitas</label>' +
      '<div class="wf-input-group">' +
      '<span class="wf-input-icon-left">' +
      icon("search", "wf-icon-sm") +
      "</span>" +
      '<input id="wf-log-q" type="text" class="wf-input wf-input-has-left" placeholder="Cari pengguna, modul, atau aktivitas..." value="' +
      esc(f.logSearch) +
      '" data-filter="logSearch" />' +
      "</div></div>" +
      '<div class="wf-filter-select">' +
      customSelect({
        id: "wf-log-role",
        value: f.logRole,
        filter: "logRole",
        ariaLabel: "Saring peran pengguna",
        options: [
          { value: "SEMUA", label: "Semua Peran" },
          { value: "Pemilik", label: "Pemilik / Admin" },
          { value: "Kasir", label: "Pegawai Toko (Kasir)" },
          { value: "Pengirim", label: "Pengirim Lapangan" },
        ],
      }) +
      "</div>" +
      '<div class="wf-filter-select">' +
      customSelect({
        id: "wf-log-modul",
        value: f.logModul,
        filter: "logModul",
        ariaLabel: "Saring modul aktivitas",
        options: modulSet.map(function (m) {
          return { value: m, label: m === "SEMUA" ? "Semua Modul" : m };
        }),
      }) +
      "</div></div></div>" +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>Waktu</th><th>Pengguna</th><th>Peran</th><th>Modul</th><th>Aktivitas</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      (rowsHtml ||
        '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--wf-text-muted);">Tidak ada catatan aktivitas pada saringan ini.</td></tr>') +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Pengguna & Hak Akses khusus Pemilik / Admin.
  function renderPenggunaDanHakAksesPage() {
    const db = window.WF.db;
    const pg = window.WFUI.paginate(db.pengguna, "pengguna", 5, [5, 10, 25], "akun");

    const rowsHtml = pg.items
      .map(function (u) {
        return (
          "<tr>" +
          "<td><strong>" +
          esc(u.nama) +
          "</strong></td>" +
          '<td class="wf-font-mono">' +
          esc(u.username) +
          "</td>" +
          "<td>" +
          esc(window.WF.ROLE_LABELS[u.role]) +
          "</td>" +
          "<td>" +
          window.WFUI.statusBadge(u.status) +
          "</td>" +
          "<td>" +
          esc(u.created_at) +
          "</td>" +
          '<td class="wf-text-right" style="white-space:nowrap;">' +
          '<button type="button" class="wf-btn wf-btn-sm" data-action="edit-pengguna" data-id="' +
          esc(u.id_pengguna) +
          '">' +
          icon("edit", "wf-icon-sm") +
          "<span>Ubah Hak Akses</span></button> " +
          '<button type="button" class="wf-btn wf-btn-sm" data-action="reset-password-pengguna" data-id="' +
          esc(u.id_pengguna) +
          '">Atur Ulang Sandi</button> ' +
          (u.username !== "admin"
            ? '<button type="button" class="wf-btn wf-btn-sm" data-action="confirm-toggle-pengguna" data-id="' +
              esc(u.id_pengguna) +
              '">' +
              (u.status === "aktif" ? "Nonaktifkan" : "Aktifkan") +
              "</button>"
            : "") +
          "</td></tr>"
        );
      })
      .join("");

    return (
      window.WFUI.pageHeader(
        [{ label: "Pengawasan & Sistem" }, { label: "Pengguna & Hak Akses" }],
        "Pengguna & Hak Akses",
        '<button type="button" class="wf-btn wf-btn-primary" data-action="open-add-pengguna">' +
          icon("plus", "wf-icon-sm") +
          "<span>Tambah Akun</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">Daftar Akun Pengguna Sistem</h2></div>' +
      '<div class="wf-table-wrap"><table class="wf-table">' +
      '<thead><tr><th>Nama Lengkap</th><th>Nama Pengguna</th><th>Peran &amp; Hak Akses</th><th>Status</th><th>Terdaftar</th><th class="wf-text-right">Aksi</th></tr></thead>' +
      "<tbody>" +
      rowsHtml +
      "</tbody></table></div>" +
      pg.html +
      "</div>"
    );
  }

  // Halaman Formulir Akun khusus Pemilik / Admin.
  function renderFormulirAkunPage() {
    const params = window.WF.ui.pageParams || {};
    const editId = params.id_pengguna;
    const existing = editId
      ? window.WF.db.pengguna.find(function (u) {
          return u.id_pengguna === editId;
        })
      : null;
    const isEdit = Boolean(existing);
    const u = existing || {
      nama: "",
      username: "",
      role: "kasir",
      status: "aktif",
    };

    return (
      window.WFUI.pageHeader(
        [
          { label: "Pengawasan & Sistem" },
          { label: "Pengguna & Hak Akses", page: "pengguna-dan-hak-akses" },
          { label: "Formulir Akun" },
        ],
        "Formulir Akun",
        '<button type="button" class="wf-btn" data-nav="pengguna-dan-hak-akses">' +
          icon("arrow-left", "wf-icon-sm") +
          "<span>Kembali</span></button>"
      ) +
      '<div class="wf-card">' +
      '<div class="wf-card-header"><h2 class="wf-card-title">' +
      (isEdit ? "Ubah Data Akun &amp; Peran Pengguna" : "Tambah Akun Pengguna Baru") +
      "</h2></div>" +
      '<div class="wf-card-body">' +
      '<form id="wf-form-pengguna" class="wf-stack" data-edit-id="' +
      esc(editId || "") +
      '">' +
      '<div class="wf-field">' +
      '<label for="f-usr-nama" class="wf-label">Nama Lengkap Pengguna</label>' +
      '<input id="f-usr-nama" name="nama" type="text" class="wf-input" value="' +
      esc(u.nama) +
      '" placeholder="Contoh: Rina Amelia (Kasir 2)" required />' +
      "</div>" +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label for="f-usr-uname" class="wf-label">Nama Pengguna (Username)</label>' +
      '<input id="f-usr-uname" name="username" type="text" class="wf-input" value="' +
      esc(u.username) +
      '" required />' +
      "</div>" +
      '<div class="wf-field">' +
      '<label for="f-usr-pass" class="wf-label">Kata Sandi ' +
      (isEdit ? "(Kosongkan jika tetap)" : "Awal") +
      "</label>" +
      '<input id="f-usr-pass" name="password" type="password" class="wf-input" placeholder="Masukkan kata sandi..." ' +
      (isEdit ? "" : "required") +
      " /></div></div>" +
      '<div class="wf-grid-2">' +
      '<div class="wf-field">' +
      '<label class="wf-label">Peran &amp; Hak Akses</label>' +
      customSelect({
        id: "f-usr-role",
        name: "role",
        value: u.role,
        options: [
          {
            value: "admin",
            label: "Pemilik / Admin (Pemantauan, Hutang, Kasbon, Audit, & Akun)",
          },
          {
            value: "kasir",
            label: "Pegawai Toko / Kasir (POS, Pesanan, Gudang, Pelanggan, & Kirim)",
          },
          {
            value: "pengirim",
            label: "Karyawan Lapangan / Pengirim (Tugas, Proses Kirim, & Kendala)",
          },
        ],
      }) +
      "</div>" +
      '<div class="wf-field">' +
      '<label class="wf-label">Status Akun</label>' +
      customSelect({
        id: "f-usr-status",
        name: "status",
        value: u.status,
        options: [
          { value: "aktif", label: "Aktif" },
          { value: "nonaktif", label: "Nonaktif" },
        ],
      }) +
      "</div></div>" +
      '<div style="display:flex;justify-content:flex-end;gap:10px;padding-top:16px;border-top:1px solid var(--wf-border);">' +
      '<button type="button" class="wf-btn" data-nav="pengguna-dan-hak-akses">Batal</button>' +
      '<button type="submit" class="wf-btn wf-btn-primary">' +
      icon("check", "wf-icon-sm") +
      "<span>Simpan Data Akun</span></button>" +
      "</div></form></div></div>"
    );
  }

  window.WFPagesPengirimanSistem = {
    renderPenugasanPengirimanKasirPage: renderPenugasanPengirimanKasirPage,
    renderFormulirPenugasanKasirPage: renderFormulirPenugasanKasirPage,
    renderDaftarPenugasanPengirimPage: renderDaftarPenugasanPengirimPage,
    renderDetailPenugasanPengirimPage: renderDetailPenugasanPengirimPage,
    renderProsesPengirimanBarangPage: renderProsesPengirimanBarangPage,
    renderLaporanKendalaPengirimPage: renderLaporanKendalaPengirimPage,
    renderFormLaporanKendalaPage: renderFormLaporanKendalaPage,
    renderRiwayatPengirimanPage: renderRiwayatPengirimanPage,
    renderDetailBuktiPenerimaanPage: renderDetailBuktiPenerimaanPage,
    renderKendalaPengirimanAdminPage: renderKendalaPengirimanAdminPage,
    renderRincianKendalaAdminPage: renderRincianKendalaAdminPage,
    renderCatatanAktivitasAdminPage: renderCatatanAktivitasAdminPage,
    renderPenggunaDanHakAksesPage: renderPenggunaDanHakAksesPage,
    renderFormulirAkunPage: renderFormulirAkunPage,
  };
})();
