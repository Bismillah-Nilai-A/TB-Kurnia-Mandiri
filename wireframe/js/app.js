// Pengendali utama rute, navigasi per peran, CustomSelect, dan pemrosesan form wireframe CV Kurnia Mandiri.

(function () {
  const esc = window.WFUI.esc;
  const icon = window.WFUI.icon;

  function renderPageContent() {
    const page = window.WF.ui.currentPage;
    const u = window.WF.ui.currentUser;

    if (!u || page === "login") {
      return window.WFPagesAuthDashboard.renderLoginPage();
    }

    if (!window.WF.canAccess(page, u.role)) {
      return (
        '<div class="wf-card"><div class="wf-card-body" style="text-align:center;padding:48px 20px;">' +
        '<h1 style="margin:0 0 8px;font-size:1.375rem;">Akses Dibatasi</h1>' +
        '<p style="color:var(--wf-text-secondary);max-width:460px;margin:0 auto 18px;">Akun dengan peran <strong>' +
        esc(window.WF.ROLE_LABELS[u.role]) +
        "</strong> tidak memiliki akses ke halaman ini.</p>" +
        '<button type="button" class="wf-btn wf-btn-primary" data-nav="dashboard">Kembali ke Dashboard</button>' +
        "</div></div>"
      );
    }

    switch (page) {
      case "dashboard":
        return window.WFPagesAuthDashboard.renderDashboardPage();

      // Rute Pemilik / Admin
      case "stok-barang":
        return window.WFPagesMaster.renderStokBarangAdminPage();
      case "laporan-pesanan":
        return window.WFPagesStokPemasok.renderLaporanPesananAdminPage();
      case "rincian-pesanan":
        return window.WFPagesStokPemasok.renderRincianPesananAdminPage();
      case "hutang-pemasok":
        return window.WFPagesStokPemasok.renderHutangPemasokAdminPage();
      case "pembayaran-tagihan-pemasok":
        return window.WFPagesStokPemasok.renderPembayaranTagihanPemasokPage();
      case "piutang-pelanggan":
        return window.WFPagesTransaksiKasbon.renderPiutangPelangganAdminPage();
      case "rincian-kasbon":
        return window.WFPagesTransaksiKasbon.renderRincianKasbonAdminPage();
      case "kendala-pengiriman":
        return window.WFPagesPengirimanSistem.renderKendalaPengirimanAdminPage();
      case "rincian-kendala":
        return window.WFPagesPengirimanSistem.renderRincianKendalaAdminPage();
      case "catatan-aktivitas":
        return window.WFPagesPengirimanSistem.renderCatatanAktivitasAdminPage();
      case "pengguna-dan-hak-akses":
        return window.WFPagesPengirimanSistem.renderPenggunaDanHakAksesPage();
      case "formulir-akun":
        return window.WFPagesPengirimanSistem.renderFormulirAkunPage();

      // Rute bersama Pemilik & Kasir (perilaku mengikuti peran aktif)
      case "riwayat-transaksi":
        return window.WFPagesTransaksiKasbon.renderRiwayatTransaksiPage();

      // Rute Pegawai Toko / Kasir
      case "transaksi-penjualan":
        return window.WFPagesTransaksiKasbon.renderTransaksiPenjualanPage();
      case "struk-transaksi":
        return window.WFPagesTransaksiKasbon.renderStrukTransaksiPage();
      case "penukaran-barang":
        return window.WFPagesTransaksiKasbon.renderPenukaranBarangPage();
      case "detail-transaksi-asal":
        return window.WFPagesTransaksiKasbon.renderDetailTransaksiAsalPage();
      case "data-pelanggan":
        return window.WFPagesMaster.renderDataPelangganPage();
      case "formulir-pelanggan":
        return window.WFPagesMaster.renderFormulirPelangganPage();
      case "riwayat-pelanggan":
        return window.WFPagesMaster.renderRiwayatPelangganPage();
      case "pembayaran-dan-piutang":
        return window.WFPagesTransaksiKasbon.renderPembayaranDanPiutangKasirPage();
      case "piutang-sisa-tagihan":
        return window.WFPagesTransaksiKasbon.renderPiutangSisaTagihanPage();
      case "pesanan-pembelian":
        return window.WFPagesStokPemasok.renderPesananPembelianKasirPage();
      case "formulir-pesanan":
        return window.WFPagesStokPemasok.renderFormulirPesananPage();
      case "penerimaan-pesanan":
        return window.WFPagesStokPemasok.renderPenerimaanPesananPage();
      case "retur-pesanan":
        return window.WFPagesStokPemasok.renderReturPesananPage();
      case "barang-keluar":
        return window.WFPagesStokPemasok.renderBarangKeluarKasirPage();
      case "barang-dan-stok":
        return window.WFPagesMaster.renderBarangDanStokKasirPage();
      case "formulir-barang":
        return window.WFPagesMaster.renderFormulirBarangPage(false);
      case "ubah-barang":
        return window.WFPagesMaster.renderFormulirBarangPage(true);
      case "formulir-batas-stok":
        return window.WFPagesMaster.renderFormulirBatasStokPage();
      case "cetak-barcode":
        return window.WFPagesMaster.renderCetakBarcodePage();
      case "penugasan-pengiriman":
        return window.WFPagesPengirimanSistem.renderPenugasanPengirimanKasirPage();
      case "formulir-penugasan":
        return window.WFPagesPengirimanSistem.renderFormulirPenugasanKasirPage();

      // Rute Karyawan Lapangan / Pengirim
      case "daftar-penugasan-pengiriman":
        return window.WFPagesPengirimanSistem.renderDaftarPenugasanPengirimPage();
      case "detail-penugasan":
        return window.WFPagesPengirimanSistem.renderDetailPenugasanPengirimPage();
      case "proses-pengiriman-barang":
        return window.WFPagesPengirimanSistem.renderProsesPengirimanBarangPage();
      case "laporan-kendala-pengiriman":
        return window.WFPagesPengirimanSistem.renderLaporanKendalaPengirimPage();
      case "form-laporan-kendala":
        return window.WFPagesPengirimanSistem.renderFormLaporanKendalaPage();
      case "riwayat-pengiriman":
        return window.WFPagesPengirimanSistem.renderRiwayatPengirimanPage();
      case "detail-bukti-penerimaan":
        return window.WFPagesPengirimanSistem.renderDetailBuktiPenerimaanPage();

      default:
        return window.WFPagesAuthDashboard.renderDashboardPage();
    }
  }

  window.WF.render = function () {
    const root = document.getElementById("wf-app");
    if (!root) return;

    const u = window.WF.ui.currentUser;
    const isLogin = !u || window.WF.ui.currentPage === "login";
    const flash = window.WF.ui.flashMessage;

    const flashHtml = flash
      ? '<div class="wf-alert" role="status">' +
        '<span style="display:inline-flex;align-items:center;gap:8px;">' +
        icon("check-circle", "wf-icon-sm") +
        "<span>" +
        esc(flash) +
        "</span></span>" +
        '<button type="button" class="wf-icon-btn" style="width:28px;height:28px;" data-action="clear-flash" aria-label="Tutup pesan">' +
        icon("x", "wf-icon-sm") +
        "</button>" +
        "</div>"
      : "";

    if (isLogin) {
      root.innerHTML = renderPageContent() + window.WFUI.renderModals();
      return;
    }

    root.innerHTML =
      '<div class="wf-shell">' +
      window.WFUI.renderSidebar() +
      '<div class="wf-main-wrap ' +
      (window.WF.ui.sidebarCollapsed ? "is-expanded" : "") +
      '">' +
      window.WFUI.renderHeader() +
      '<main class="wf-content">' +
      flashHtml +
      renderPageContent() +
      "</main>" +
      '<footer class="wf-sr-only">CV Kurnia Mandiri</footer>' +
      "</div>" +
      "</div>" +
      window.WFUI.renderModals();
  };

  function closeAllCustomSelects() {
    window.WF.ui.openSelectId = null;
    const openWraps = document.querySelectorAll(".wf-custom-select.is-open");
    openWraps.forEach(function (el) {
      el.classList.remove("is-open");
      const trig = el.querySelector(".wf-custom-select-trigger");
      if (trig) trig.setAttribute("aria-expanded", "false");
    });
  }

  function closeAllDatePickers() {
    window.WF.ui.openDatePickerId = null;
    const openDps = document.querySelectorAll(".wf-datepicker.is-open");
    openDps.forEach(function (el) {
      el.classList.remove("is-open");
      const trig = el.querySelector(".wf-datepicker-trigger");
      if (trig) trig.setAttribute("aria-expanded", "false");
    });
  }

  const BULAN_PENDEK_APP = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];

  function formatLabelDp(ymd, placeholder) {
    if (!ymd) return placeholder || "Semua Tanggal";
    const p = ymd.split("-").map(Number);
    if (p.length === 3 && !p.some(isNaN)) {
      return String(p[2]).padStart(2, "0") + " " + (BULAN_PENDEK_APP[p[1] - 1] || "") + " " + p[0];
    }
    return ymd;
  }

  function applyDatePickerValue(wrap, dpId, nextYMD) {
    if (!wrap) return;
    const hidden = document.getElementById(dpId);
    if (hidden) hidden.value = nextYMD;
    if (nextYMD) {
      const parts = nextYMD.split("-").map(Number);
      if (parts.length === 3 && !parts.some(isNaN)) {
        if (!window.WF.ui.datePickerView) window.WF.ui.datePickerView = {};
        window.WF.ui.datePickerView[dpId] = {
          year: parts[0],
          month: parts[1] - 1,
        };
      }
    }
    const stateKey = wrap.getAttribute("data-state-key");
    if (stateKey) {
      window.WF.ui[stateKey] = nextYMD;
    }
    const filterKey = wrap.getAttribute("data-filter");
    if (filterKey) {
      window.WF.ui.openDatePickerId = null;
      window.WF.ui.filters[filterKey] = nextYMD;
      window.WF.render();
      return;
    }
    const lblEl = wrap.querySelector(".wf-datepicker-label");
    if (lblEl) {
      lblEl.textContent = formatLabelDp(nextYMD, "Pilih tanggal");
    }
    wrap.querySelectorAll(".wf-dp-day").forEach(function (btn) {
      btn.classList.toggle("is-selected", btn.getAttribute("data-ymd") === nextYMD);
    });
    closeAllDatePickers();
  }

  function buildReceiptLines(trx) {
    const lines = [
      "--------------------------------------",
      "          CV KURNIA MANDIRI           ",
      "   Material & Bahan Bangunan Depok    ",
      "--------------------------------------",
      "No. Nota   : " + trx.no_nota,
      "Tanggal    : " + trx.tanggal,
      "Kasir      : " + trx.nama_kasir,
      "Pelanggan  : " + trx.nama_pelanggan,
      "Pembayaran : " + String(trx.jenis_pembayaran || "").toUpperCase(),
      "--------------------------------------",
    ];
    (trx.items || []).forEach(function (it) {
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
    });
    lines.push("--------------------------------------");
    lines.push("TOTAL TAGIHAN : " + window.WF.formatRupiah(trx.total));
    lines.push("DIBAYAR       : " + window.WF.formatRupiah(trx.jumlah_dibayar));
    lines.push("SISA PIUTANG  : " + window.WF.formatRupiah(trx.sisa_tagihan));
    lines.push("STATUS        : " + String(trx.status_bayar || "").toUpperCase());
    if (trx.jatuh_tempo && trx.jatuh_tempo !== "-") {
      lines.push("JATUH TEMPO   : " + trx.jatuh_tempo);
    }
    lines.push("--------------------------------------");
    lines.push("Barang yang ditukar wajib disertai nota");
    return lines;
  }

  function addDaysDate(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const pad = function (v) {
      return String(v).padStart(2, "0");
    };
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  // Delegasi klik terpusat untuk CustomSelect, CustomDatePicker, navigasi, paginasi, dan tombol aksi.
  document.addEventListener("click", function (e) {
    const toggleDpBtn = e.target.closest("[data-toggle-dp]");
    if (toggleDpBtn) {
      e.preventDefault();
      const dpId = toggleDpBtn.getAttribute("data-toggle-dp");
      const wrap = toggleDpBtn.closest(".wf-datepicker");
      const wasOpen = wrap && wrap.classList.contains("is-open");
      closeAllCustomSelects();
      closeAllDatePickers();
      if (wrap && !wasOpen) {
        wrap.classList.add("is-open");
        toggleDpBtn.setAttribute("aria-expanded", "true");
        window.WF.ui.openDatePickerId = dpId;
      }
      return;
    }

    const dpNavBtn = e.target.closest("[data-dp-nav]");
    if (dpNavBtn) {
      e.preventDefault();
      const dpId = dpNavBtn.getAttribute("data-dp-id");
      const dir = dpNavBtn.getAttribute("data-dp-nav");
      if (!window.WF.ui.datePickerView) window.WF.ui.datePickerView = {};
      const cur = window.WF.ui.datePickerView[dpId] || { year: 2026, month: 0 };
      if (dir === "prev") {
        if (cur.month === 0) {
          cur.month = 11;
          cur.year -= 1;
        } else {
          cur.month -= 1;
        }
      } else {
        if (cur.month === 11) {
          cur.month = 0;
          cur.year += 1;
        } else {
          cur.month += 1;
        }
      }
      window.WF.ui.datePickerView[dpId] = cur;
      window.WF.ui.openDatePickerId = dpId;
      const savedFields = {};
      document
        .querySelectorAll("form input[id]:not([type=hidden]):not([type=file]), form textarea[id]")
        .forEach(function (inp) {
          savedFields[inp.id] = inp.type === "checkbox" ? inp.checked : inp.value;
        });
      window.WF.render();
      Object.keys(savedFields).forEach(function (fid) {
        const el = document.getElementById(fid);
        if (el) {
          if (el.type === "checkbox") el.checked = Boolean(savedFields[fid]);
          else el.value = savedFields[fid];
        }
      });
      return;
    }

    const dpPickBtn = e.target.closest("[data-dp-pick]");
    if (dpPickBtn) {
      e.preventDefault();
      const dpId = dpPickBtn.getAttribute("data-dp-pick");
      const ymd = dpPickBtn.getAttribute("data-ymd") || "";
      const wrap = dpPickBtn.closest(".wf-datepicker");
      applyDatePickerValue(wrap, dpId, ymd);
      return;
    }

    const dpQuickBtn = e.target.closest("[data-dp-quick]");
    if (dpQuickBtn) {
      e.preventDefault();
      const dpId = dpQuickBtn.getAttribute("data-dp-id");
      const kind = dpQuickBtn.getAttribute("data-dp-quick");
      const wrap = dpQuickBtn.closest(".wf-datepicker");
      const cur =
        (window.WF.ui.datePickerView && window.WF.ui.datePickerView[dpId]) || {
          year: 2026,
          month: 0,
        };
      const pad = function (n) {
        return String(n).padStart(2, "0");
      };
      let nextYMD = window.WF.todayDate();
      if (kind === "awal-tahun") {
        nextYMD = String(cur.year).padStart(4, "0") + "-01-01";
      } else if (kind === "awal-bulan") {
        nextYMD = String(cur.year).padStart(4, "0") + "-" + pad(cur.month + 1) + "-01";
      }
      applyDatePickerValue(wrap, dpId, nextYMD);
      return;
    }

    const toggleSelBtn = e.target.closest("[data-toggle-select]");
    if (toggleSelBtn) {
      e.preventDefault();
      const selId = toggleSelBtn.getAttribute("data-toggle-select");
      const wrap = toggleSelBtn.closest(".wf-custom-select");
      const wasOpen = wrap && wrap.classList.contains("is-open");
      closeAllCustomSelects();
      closeAllDatePickers();
      if (wrap && !wasOpen) {
        wrap.classList.add("is-open");
        toggleSelBtn.setAttribute("aria-expanded", "true");
        window.WF.ui.openSelectId = selId;
      }
      return;
    }

    const optBtn = e.target.closest("[data-select-option]");
    if (optBtn) {
      e.preventDefault();
      const selId = optBtn.getAttribute("data-select-option");
      const val = optBtn.getAttribute("data-value");
      const lbl = optBtn.getAttribute("data-label");
      const wrap = optBtn.closest(".wf-custom-select");

      if (wrap) {
        const hiddenInput = document.getElementById(selId);
        if (hiddenInput) hiddenInput.value = val;
        const labelEl = wrap.querySelector(".wf-custom-select-label");
        if (labelEl) labelEl.textContent = lbl;
        wrap.querySelectorAll(".wf-custom-select-option").forEach(function (btn) {
          const match = btn.getAttribute("data-value") === val;
          btn.classList.toggle("is-selected", match);
          btn.setAttribute("aria-selected", match ? "true" : "false");
        });
        closeAllCustomSelects();

        const filterKey = wrap.getAttribute("data-filter");
        if (filterKey) {
          window.WF.ui.filters[filterKey] = val;
          window.WF.render();
          return;
        }
        const setFilterKey = wrap.getAttribute("data-set-filter");
        if (setFilterKey) {
          window.WF.ui.filters[setFilterKey] = val;
          window.WF.render();
          return;
        }
        const posKey = wrap.getAttribute("data-pos-input");
        if (posKey) {
          window.WF.ui.pos[posKey] = val;
          window.WF.render();
          return;
        }
        const pageSizeKey = wrap.getAttribute("data-page-size-key");
        if (pageSizeKey) {
          if (!window.WF.ui.pagination) window.WF.ui.pagination = {};
          window.WF.ui.pagination[pageSizeKey] = {
            page: 1,
            pageSize: Number(val) || 5,
          };
          window.WF.render();
          return;
        }

        const act = wrap.getAttribute("data-action");
        const idx = Number(wrap.getAttribute("data-idx"));
        const db = window.WF.db;

        if (act === "pos-change-satuan") {
          if (window.WF.ui.pos.cart[idx]) {
            window.WF.ui.pos.cart[idx].satuan_barang_id = val;
            window.WF.render();
          }
          return;
        }
        if (act === "penukaran-pilih-nota") {
          const trx = db.transaksi.find(function (t) {
            return t.id_transaksi === val;
          });
          window.WF.ui.penukaranDraft.transaksi_id = val;
          if (trx && trx.items && trx.items[0]) {
            const first = trx.items[0];
            window.WF.ui.penukaranDraft.barang_asal =
              first.nama_barang + " (" + first.jumlah + " " + first.nama_satuan + ")";
            window.WF.ui.penukaranDraft.nilai_barang_asal = Number(first.subtotal) || 0;
            window.WF.ui.penukaranDraft.barang_pengganti_id = first.barang_id;
            window.WF.ui.penukaranDraft.jumlah_pengganti = Number(first.jumlah) || 1;
          }
          window.WF.render();
          return;
        }
        if (act === "penukaran-pilih-ketentuan") {
          window.WF.ui.penukaranDraft.memenuhi_ketentuan = val;
          window.WF.render();
          return;
        }
        if (act === "penukaran-pilih-kondisi") {
          window.WF.ui.penukaranDraft.kondisi_barang = val;
          window.WF.render();
          return;
        }
        if (act === "penukaran-pilih-ganti") {
          window.WF.ui.penukaranDraft.barang_pengganti_id = val;
          window.WF.render();
          return;
        }
        if (act === "piutang-pilih-metode") {
          window.WF.ui.piutangForm.metode = val;
          window.WF.render();
          return;
        }
        if (act === "po-change-pemasok") {
          window.WF.ui.poDraft.pemasok_id = val;
          window.WF.render();
          return;
        }
        if (act === "po-change-skema") {
          window.WF.ui.poDraft.jenis_bayar = val;
          window.WF.render();
          return;
        }
        if (act === "po-change-termin") {
          window.WF.ui.poDraft.jumlah_termin = val;
          window.WF.render();
          return;
        }
        if (act === "po-change-barang") {
          const b = db.barang.find(function (x) {
            return x.id_barang === val;
          });
          if (window.WF.ui.poDraft.items[idx] && b) {
            window.WF.ui.poDraft.items[idx].barang_id = val;
            window.WF.ui.poDraft.items[idx].harga_beli = Number(b.harga_beli) || 0;
            window.WF.render();
          }
          return;
        }
        if (act === "receive-select-po") {
          window.WF.ui.receiveDraft.pesanan_id = val;
          window.WF.ui.receiveDraft.items = [];
          window.WF.render();
          return;
        }
        if (act === "retur-select-po") {
          const po = db.pesanan_pembelian.find(function (p) {
            return p.id_pesanan === val;
          });
          window.WF.ui.returDraft.pesanan_id = val;
          window.WF.ui.returDraft.detail_id =
            po && po.detail_pesanan[0] ? po.detail_pesanan[0].id_detail_pesanan : "";
          window.WF.render();
          return;
        }
        if (act === "retur-select-item") {
          window.WF.ui.returDraft.detail_id = val;
          window.WF.render();
          return;
        }
        if (act === "keluar-change-barang") {
          if (window.WF.ui.barangKeluarDraft.items[idx]) {
            window.WF.ui.barangKeluarDraft.items[idx].barang_id = val;
            window.WF.render();
          }
          return;
        }
        if (act === "kirim-pilih-penugasan") {
          window.WF.ui.prosesKirim.pengiriman_id = val;
          window.WF.render();
          return;
        }
      }
      return;
    }

    if (!e.target.closest(".wf-custom-select")) {
      closeAllCustomSelects();
    }
    if (!e.target.closest(".wf-datepicker")) {
      closeAllDatePickers();
    }

    if (
      !e.target.closest(".wf-header-right") &&
      !e.target.closest(".wf-header-search")
    ) {
      if (
        window.WF.ui.skinDropdownOpen ||
        window.WF.ui.notifDropdownOpen ||
        window.WF.ui.profileDropdownOpen ||
        window.WF.ui.headerSearchOpen
      ) {
        window.WF.ui.skinDropdownOpen = false;
        window.WF.ui.notifDropdownOpen = false;
        window.WF.ui.profileDropdownOpen = false;
        window.WF.ui.headerSearchOpen = false;
        if (
          !e.target.closest(
            "[data-nav],[data-action],[data-toggle-group],[data-toggle-submenu],[data-set-filter],[data-mark-notif]"
          )
        ) {
          window.WF.render();
        }
      }
    }

    const target = e.target.closest(
      "[data-nav],[data-action],[data-select-login-role],[data-toggle-group],[data-toggle-submenu],[data-set-filter],[data-mark-notif],[data-page-key],[data-page-jump]"
    );
    if (!target) return;

    const pageKey = target.getAttribute("data-page-key");
    if (pageKey) {
      e.preventDefault();
      const nextP = Number(target.getAttribute("data-page-val")) || 1;
      if (!window.WF.ui.pagination) window.WF.ui.pagination = {};
      if (!window.WF.ui.pagination[pageKey]) {
        window.WF.ui.pagination[pageKey] = { page: nextP, pageSize: 5 };
      } else {
        window.WF.ui.pagination[pageKey].page = nextP;
      }
      window.WF.render();
      return;
    }

    const jumpKey = target.getAttribute("data-page-jump");
    if (jumpKey) {
      e.preventDefault();
      const maxPage = Number(target.getAttribute("data-max-page")) || 1;
      const jumpInput = document.querySelector(
        '[data-jump-input="' + jumpKey + '"]'
      );
      const rawVal = jumpInput ? Number(jumpInput.value) : 1;
      const targetPage = Math.min(Math.max(1, Math.floor(rawVal || 1)), maxPage);
      if (!window.WF.ui.pagination) window.WF.ui.pagination = {};
      if (!window.WF.ui.pagination[jumpKey]) {
        window.WF.ui.pagination[jumpKey] = { page: targetPage, pageSize: 5 };
      } else {
        window.WF.ui.pagination[jumpKey].page = targetPage;
      }
      window.WF.render();
      return;
    }

    const loginRole = target.getAttribute("data-select-login-role");
    if (loginRole) {
      e.preventDefault();
      window.WF.ui.loginSelectedRole = loginRole;
      window.WF.ui.loginError = "";
      window.WF.render();
      const unameEl = document.getElementById("wf-login-username");
      const passEl = document.getElementById("wf-login-password");
      if (unameEl) unameEl.value = "";
      if (passEl) passEl.value = "";
      return;
    }

    const navPage = target.getAttribute("data-nav");
    if (navPage) {
      e.preventDefault();
      window.WF.ui.flashMessage = "";
      window.WF.navigate(navPage);
      return;
    }

    const grp = target.getAttribute("data-toggle-group");
    if (grp) {
      window.WF.ui.openGroups[grp] = window.WF.ui.openGroups[grp] === false;
      window.WF.render();
      return;
    }
    const sub = target.getAttribute("data-toggle-submenu");
    if (sub) {
      window.WF.ui.openSubMenus[sub] = window.WF.ui.openSubMenus[sub] === false;
      window.WF.render();
      return;
    }

    const filterKey = target.getAttribute("data-set-filter");
    if (filterKey && target.hasAttribute("data-val")) {
      window.WF.ui.filters[filterKey] = target.getAttribute("data-val");
      window.WF.render();
      return;
    }

    const notifId = target.getAttribute("data-mark-notif");
    if (notifId) {
      const n = window.WF.db.notifikasi.find(function (x) {
        return x.id_notifikasi === notifId;
      });
      if (n) n.dibaca = true;
      window.WF.save();
      window.WF.render();
      return;
    }

    const action = target.getAttribute("data-action");
    const id = target.getAttribute("data-id");
    const db = window.WF.db;

    switch (action) {
      case "toggle-login-password": {
        const passInput = document.getElementById("wf-login-password");
        if (passInput) {
          const isPass = passInput.type === "password";
          passInput.type = isPass ? "text" : "password";
          target.innerHTML = icon(isPass ? "eye-off" : "eye", "wf-icon-sm");
        }
        break;
      }

      case "reset-prototype-data":
        window.WF.resetAllData();
        break;

      case "clear-flash":
        window.WF.ui.flashMessage = "";
        window.WF.render();
        break;

      case "logout":
        window.WF.recordLog("Autentikasi", "Keluar dari sistem", "-", "-");
        window.WF.ui.currentUser = null;
        window.WF.ui.currentPage = "login";
        window.WF.ui.loginError = "";
        window.WF.ui.flashMessage = "";
        window.WF.render();
        break;

      case "toggle-sidebar":
        if (window.innerWidth >= 1024) {
          window.WF.ui.sidebarCollapsed = !window.WF.ui.sidebarCollapsed;
        } else {
          window.WF.ui.sidebarMobileOpen = !window.WF.ui.sidebarMobileOpen;
        }
        window.WF.render();
        break;

      case "close-mobile-sidebar":
        window.WF.ui.sidebarMobileOpen = false;
        window.WF.render();
        break;

      case "toggle-notif-dropdown":
        window.WF.ui.notifDropdownOpen = !window.WF.ui.notifDropdownOpen;
        window.WF.ui.skinDropdownOpen = false;
        window.WF.ui.profileDropdownOpen = false;
        window.WF.ui.headerSearchOpen = false;
        window.WF.render();
        break;

      case "toggle-skin-dropdown":
        window.WF.ui.skinDropdownOpen = !window.WF.ui.skinDropdownOpen;
        window.WF.ui.notifDropdownOpen = false;
        window.WF.ui.profileDropdownOpen = false;
        window.WF.ui.headerSearchOpen = false;
        window.WF.render();
        break;

      case "toggle-profile-dropdown":
        window.WF.ui.profileDropdownOpen = !window.WF.ui.profileDropdownOpen;
        window.WF.ui.skinDropdownOpen = false;
        window.WF.ui.notifDropdownOpen = false;
        window.WF.ui.headerSearchOpen = false;
        window.WF.render();
        break;

      case "toggle-skin-mode": {
        const nextMode = window.WF.ui.skinMode === "dark" ? "light" : "dark";
        window.WF.ui.skinMode = nextMode;
        if (document.documentElement) {
          document.documentElement.setAttribute("data-skin", nextMode);
        }
        window.WF.render();
        break;
      }

      case "set-skin-mode": {
        const modeVal = target.getAttribute("data-val") || "light";
        window.WF.ui.skinMode = modeVal;
        if (document.documentElement) {
          document.documentElement.setAttribute("data-skin", modeVal);
        }
        window.WF.render();
        break;
      }

      case "set-sidebar-skin":
        window.WF.ui.sidebarSkin = target.getAttribute("data-val") || "default";
        window.WF.render();
        break;

      case "set-text-size": {
        const szVal = target.getAttribute("data-val") || "sedang";
        window.WF.ui.textSize = szVal;
        if (document.documentElement) {
          document.documentElement.setAttribute("data-size", szVal);
        }
        window.WF.render();
        break;
      }

      case "mark-all-notifs-read":
        db.notifikasi.forEach(function (n) {
          n.dibaca = true;
        });
        window.WF.save();
        window.WF.render();
        break;

      case "close-modal":
        window.WF.closeModal();
        break;

      case "close-receipt":
        window.WF.closeReceipt();
        break;

      case "print-receipt":
        window.WF.closeReceipt();
        window.WF.setFlash(
          "Perintah cetak struk berhasil dikirim ke Printer Thermal."
        );
        window.WF.render();
        break;

      // Aksi ekspor & navigasi sub-halaman Pemilik / Admin
      case "ekspor-stok-excel":
        window.WF.recordLog(
          "Stok Barang",
          "Mengekspor data stok dan nilai persediaan ke Excel",
          "-",
          db.barang.length + " item barang"
        );
        window.WF.setFlash("Berkas laporan Stok Barang (.xlsx) berhasil diunduh.");
        window.WF.render();
        break;

      case "ekspor-rekap-excel":
        window.WF.recordLog(
          "Riwayat Transaksi",
          "Mengekspor rekap penjualan dan estimasi laba kotor ke Excel",
          "-",
          db.transaksi.length + " transaksi"
        );
        window.WF.setFlash("Berkas Rekap Penjualan (.xlsx) berhasil diunduh.");
        window.WF.render();
        break;

      case "ekspor-catatan-excel":
        window.WF.recordLog(
          "Catatan Aktivitas",
          "Mengekspor catatan audit sistem ke Excel",
          "-",
          db.log_aktivitas.length + " baris log"
        );
        window.WF.setFlash("Berkas Catatan Aktivitas (.xlsx) berhasil diunduh.");
        window.WF.render();
        break;

      case "buka-rincian-pesanan": {
        const po = db.pesanan_pembelian.find(function (p) {
          return p.id_pesanan === id;
        });
        if (po) {
          window.WF.recordLog(
            "Laporan Pesanan",
            "Memeriksa rincian pesanan pembelian " + po.no_pesanan,
            "-",
            po.nama_pemasok
          );
        }
        window.WF.navigate("rincian-pesanan", { id_pesanan: id });
        break;
      }

      case "buka-bayar-pemasok":
        window.WF.navigate("pembayaran-tagihan-pemasok", { id_pesanan: id });
        break;

      case "buka-rincian-kasbon":
        window.WF.navigate("rincian-kasbon", { id_kasbon: id });
        break;

      case "approve-kasbon": {
        const k = db.kasbon.find(function (x) {
          return x.id_kasbon === id;
        });
        if (k) {
          k.status = "disetujui";
          k.tanggal_keputusan = window.WF.nowString();
          window.WF.pushNotif(
            "Persetujuan Kasbon",
            "Kasir",
            "Email & WhatsApp",
            "Pemilik menyetujui pengajuan kasbon nota " +
              k.no_nota +
              " (" +
              k.nama_pelanggan +
              ")."
          );
          window.WF.recordLog(
            "Piutang Pelanggan",
            "Menyetujui pengajuan kasbon " + k.no_nota,
            "Status: Menunggu",
            "Status: Disetujui"
          );
          window.WF.setFlash(
            "Pengajuan kasbon " +
              k.no_nota +
              " disetujui dan notifikasi dikirim ke Kasir."
          );
          window.WF.navigate("piutang-pelanggan");
        }
        break;
      }

      case "kirim-tagihan-piutang": {
        const t = db.transaksi.find(function (x) {
          return x.id_transaksi === id;
        });
        if (t) {
          window.WF.pushNotif(
            "Penagihan Piutang",
            t.nama_pelanggan,
            "WhatsApp & Email",
            "Pengingat tagihan piutang " +
              t.no_nota +
              " sebesar " +
              window.WF.formatRupiah(t.sisa_tagihan) +
              " telah dikirim ke pelanggan."
          );
          window.WF.recordLog(
            "Piutang Pelanggan",
            "Mengirim pengingat penagihan piutang " +
              t.no_nota +
              " ke " +
              t.nama_pelanggan,
            "-",
            "Sisa Piutang: " + window.WF.formatRupiah(t.sisa_tagihan)
          );
          window.WF.setFlash(
            "Pengingat tagihan " +
              t.no_nota +
              " berhasil dikirim ke WhatsApp/Email " +
              t.nama_pelanggan +
              "."
          );
          window.WF.render();
        }
        break;
      }

      case "buka-rincian-kendala": {
        const knd = db.laporan_kendala.find(function (x) {
          return x.id_laporan === id;
        });
        if (knd) {
          window.WF.recordLog(
            "Kendala Pengiriman",
            "Memeriksa rincian kendala pengiriman " + knd.no_nota,
            "-",
            knd.jenis_kendala
          );
        }
        window.WF.navigate("rincian-kendala", { id_laporan: id });
        break;
      }

      case "detail-log-modal": {
        const l = db.log_aktivitas.find(function (x) {
          return x.id_log === id;
        });
        if (!l) break;
        window.WF.openModal({
          title: "Detail Catatan Aktivitas (" + l.modul + ")",
          bodyHtml:
            '<div class="wf-stack" style="font-size:0.875rem;">' +
            "<div><strong>Waktu:</strong> " +
            esc(l.waktu) +
            "</div>" +
            "<div><strong>Pengguna:</strong> " +
            esc(l.nama_pengguna) +
            " (" +
            esc(l.peran) +
            ")</div>" +
            "<div><strong>Aktivitas:</strong> " +
            esc(l.aktivitas) +
            "</div>" +
            '<div class="wf-subtle-panel"><strong>Data Sebelum:</strong><div style="margin-top:4px;">' +
            esc(l.data_sebelum) +
            "</div></div>" +
            '<div class="wf-subtle-panel"><strong>Data Sesudah:</strong><div style="margin-top:4px;">' +
            esc(l.data_sesudah) +
            "</div></div>" +
            "</div>",
        });
        break;
      }

      case "open-add-pengguna":
        window.WF.navigate("formulir-akun", {});
        break;

      case "edit-pengguna":
        window.WF.navigate("formulir-akun", { id_pengguna: id });
        break;

      case "reset-password-pengguna": {
        const usr = db.pengguna.find(function (u) {
          return u.id_pengguna === id;
        });
        if (usr) {
          const tempPass = "KM-" + Math.floor(1000 + Math.random() * 9000);
          usr.password = tempPass;
          window.WF.recordLog(
            "Pengguna & Hak Akses",
            "Mereset kata sandi akun @" + usr.username,
            "-",
            "Kata sandi sementara dibuat"
          );
          window.WF.setFlash(
            "Kata sandi sementara untuk " +
              usr.nama +
              " berhasil dibuat: " +
              tempPass +
              "."
          );
          window.WF.render();
        }
        break;
      }

      case "confirm-toggle-pengguna": {
        const usr = db.pengguna.find(function (u) {
          return u.id_pengguna === id;
        });
        if (!usr) break;
        const nextStatus = usr.status === "aktif" ? "nonaktif" : "aktif";
        window.WF.openModal({
          title:
            (nextStatus === "nonaktif" ? "Nonaktifkan" : "Aktifkan") +
            " Akun Pengguna",
          bodyHtml:
            '<p style="margin:0;">Apakah Anda yakin ingin mengubah status akun <strong>' +
            esc(usr.nama) +
            " (@" +
            esc(usr.username) +
            ")</strong> menjadi <strong>" +
            esc(nextStatus.toUpperCase()) +
            "</strong>?</p>",
          confirmAction: "execute-toggle-pengguna",
          confirmId: id,
          confirmLabel:
            nextStatus === "nonaktif" ? "Ya, Nonaktifkan" : "Ya, Aktifkan",
        });
        break;
      }

      case "execute-toggle-pengguna": {
        const usr = db.pengguna.find(function (u) {
          return u.id_pengguna === id;
        });
        if (usr) {
          const prev = usr.status;
          usr.status = usr.status === "aktif" ? "nonaktif" : "aktif";
          window.WF.recordLog(
            "Pengguna & Hak Akses",
            "Mengubah status akun @" + usr.username + " menjadi " + usr.status,
            "Status: " + prev,
            "Status: " + usr.status
          );
          window.WF.setFlash(
            "Status akun " + usr.nama + " berhasil diubah menjadi " + usr.status + "."
          );
        }
        window.WF.closeModal();
        break;
      }

      // Aksi Barang, Barcode, Pelanggan, POS, dan Pembelian (Kasir)
      case "open-ubah-barang":
        window.WF.navigate("ubah-barang", { id_barang: id });
        break;

      case "confirm-toggle-barang": {
        const b = db.barang.find(function (x) {
          return x.id_barang === id;
        });
        if (!b) break;
        const nextSt = b.status === "aktif" ? "nonaktif" : "aktif";
        window.WF.openModal({
          title:
            (nextSt === "nonaktif" ? "Nonaktifkan" : "Aktifkan Kembali") +
            " Barang",
          bodyHtml:
            '<p style="margin:0;">Ubah status barang <strong>' +
            esc(b.kode_barang + " - " + b.nama) +
            "</strong> menjadi <strong>" +
            esc(nextSt.toUpperCase()) +
            "</strong>? Riwayat transaksi lama tetap tersimpan.</p>",
          confirmAction: "execute-toggle-barang",
          confirmId: id,
          confirmLabel:
            nextSt === "nonaktif" ? "Nonaktifkan Barang" : "Aktifkan Barang",
        });
        break;
      }

      case "execute-toggle-barang": {
        const b = db.barang.find(function (x) {
          return x.id_barang === id;
        });
        if (b) {
          const oldSt = b.status;
          b.status = b.status === "aktif" ? "nonaktif" : "aktif";
          window.WF.recordLog(
            "Barang & Stok",
            "Mengubah status barang " + b.kode_barang + " menjadi " + b.status,
            "Status: " + oldSt,
            "Status: " + b.status
          );
          window.WF.setFlash(
            "Status barang " + b.nama + " berhasil diubah menjadi " + b.status + "."
          );
        }
        window.WF.closeModal();
        break;
      }

      case "save-stok-minimum": {
        const b = db.barang.find(function (x) {
          return x.id_barang === id;
        });
        const inputEl = document.getElementById("min-stok-" + id);
        if (b && inputEl) {
          const oldMin = b.stok_minimum;
          b.stok_minimum = Math.max(1, Number(inputEl.value) || 1);
          window.WF.recordLog(
            "Barang & Stok",
            "Mengubah batas stok minimum " + b.nama,
            "Min Lama: " + oldMin,
            "Min Baru: " + b.stok_minimum
          );
          window.WF.setFlash(
            "Batas stok minimum " +
              b.nama +
              " diperbarui menjadi " +
              b.stok_minimum +
              " " +
              b.satuan_dasar +
              "."
          );
          window.WF.render();
        }
        break;
      }

      case "simulasi-cetak-barcode":
        window.WF.recordLog(
          "Barang & Stok",
          "Mencetak label barcode kemasan dan daftar barcode meja kasir",
          "-",
          db.barang.filter(function (b) {
            return b.status === "aktif";
          }).length + " item aktif"
        );
        window.WF.setFlash(
          "Perintah cetak label barcode kemasan dan daftar meja kasir berhasil dijalankan."
        );
        window.WF.render();
        break;

      case "open-add-pelanggan":
        window.WF.navigate("formulir-pelanggan", {});
        break;

      case "edit-pelanggan":
        window.WF.navigate("formulir-pelanggan", { id_pelanggan: id });
        break;

      case "buka-riwayat-pelanggan": {
        const pel = db.pelanggan.find(function (p) {
          return p.id_pelanggan === id;
        });
        if (pel) {
          window.WF.recordLog(
            "Data Pelanggan",
            "Memeriksa riwayat transaksi dan piutang " + pel.nama,
            "-",
            "Sisa Piutang: " + window.WF.formatRupiah(pel.sisa_piutang)
          );
        }
        window.WF.navigate("riwayat-pelanggan", { id_pelanggan: id });
        break;
      }

      case "buka-piutang-pelanggan":
        window.WF.ui.piutangForm.nominal = "";
        window.WF.navigate("piutang-sisa-tagihan", { id_pelanggan: id });
        break;

      case "pos-simulasi-scan": {
        const candidates = db.barang.filter(function (b) {
          return b.status === "aktif" && b.stok > 0;
        });
        const picked =
          candidates[Math.floor(Math.random() * candidates.length)] ||
          candidates[0];
        if (picked) {
          const existing = window.WF.ui.pos.cart.find(function (c) {
            return c.barang_id === picked.id_barang;
          });
          if (existing) {
            existing.jumlah += 1;
          } else {
            window.WF.ui.pos.cart.push({
              barang_id: picked.id_barang,
              satuan_barang_id: picked.satuan_barang[0].id_satuan_barang,
              jumlah: 1,
              harga_nego_input: "",
            });
          }
          window.WF.setFlash(
            "Hasil pindai barcode " +
              picked.barcode +
              ": " +
              picked.nama +
              " ditambahkan ke keranjang."
          );
          window.WF.render();
        }
        break;
      }

      case "pos-add-item": {
        const b = db.barang.find(function (x) {
          return x.id_barang === id;
        });
        if (!b || b.stok <= 0) break;
        const existing = window.WF.ui.pos.cart.find(function (c) {
          return c.barang_id === b.id_barang;
        });
        if (existing) {
          existing.jumlah += 1;
        } else {
          window.WF.ui.pos.cart.push({
            barang_id: b.id_barang,
            satuan_barang_id: b.satuan_barang[0].id_satuan_barang,
            jumlah: 1,
            harga_nego_input: "",
          });
        }
        window.WF.ui.pos.altBarangId = "";
        window.WF.render();
        break;
      }

      case "pos-tawarkan-alternatif":
        window.WF.ui.pos.altBarangId = id;
        window.WF.render();
        break;

      case "pos-tutup-alternatif":
        window.WF.ui.pos.altBarangId = "";
        window.WF.render();
        break;

      case "pos-remove-item": {
        const idx = Number(target.getAttribute("data-idx"));
        if (window.WF.ui.pos.cart[idx]) {
          window.WF.ui.pos.cart.splice(idx, 1);
          window.WF.render();
        }
        break;
      }

      case "pos-set-metode":
        window.WF.ui.pos.jenis_pembayaran =
          target.getAttribute("data-metode") || "tunai";
        window.WF.render();
        break;

      case "pos-toggle-kirim":
        window.WF.ui.pos.perlu_dikirim = !window.WF.ui.pos.perlu_dikirim;
        if (window.WF.ui.pos.perlu_dikirim && !window.WF.ui.pos.alamat_kirim) {
          const pel = db.pelanggan.find(function (p) {
            return p.id_pelanggan === window.WF.ui.pos.pelanggan_id;
          });
          if (pel && pel.id_pelanggan !== "pel-01") {
            window.WF.ui.pos.alamat_kirim = pel.alamat;
          }
        }
        window.WF.render();
        break;

      case "pos-submit-checkout": {
        const pos = window.WF.ui.pos;
        if (!pos.cart.length) break;
        const pel =
          db.pelanggan.find(function (p) {
            return p.id_pelanggan === pos.pelanggan_id;
          }) || db.pelanggan[0];

        let total = 0;
        let invalidError = "";
        const itemsBuilt = [];

        pos.cart.forEach(function (c, i) {
          const b = db.barang.find(function (x) {
            return x.id_barang === c.barang_id;
          });
          if (!b) return;
          const sat =
            b.satuan_barang.find(function (s) {
              return s.id_satuan_barang === c.satuan_barang_id;
            }) || b.satuan_barang[0];
          const qty = Math.max(1, Number(c.jumlah) || 1);
          const neededBase = qty * Number(sat.jumlah_konversi || 1);
          if (neededBase > b.stok) {
            invalidError =
              "Stok " + b.nama + " tidak mencukupi untuk jumlah yang dipilih.";
          }
          const rawNego = String(c.harga_nego_input || "").trim();
          const hasNego = rawNego !== "";
          const negoNum = hasNego ? Number(rawNego) : sat.harga_jual_awal;
          if (
            hasNego &&
            (isNaN(negoNum) ||
              negoNum <= sat.harga_modal ||
              negoNum > sat.harga_jual_awal)
          ) {
            invalidError =
              "Harga tawar " +
              b.nama +
              " harus di atas modal dan tidak melebihi harga jual awal.";
          }
          const unitPrice = negoNum;
          const sub = unitPrice * qty;
          total += sub;
          itemsBuilt.push({
            id_detail_transaksi: "dt-new-" + Date.now() + "-" + i,
            barang_id: b.id_barang,
            nama_barang: b.nama,
            satuan_barang_id: sat.id_satuan_barang,
            nama_satuan: sat.nama_satuan,
            jumlah: qty,
            konversi: Number(sat.jumlah_konversi || 1),
            harga_modal: sat.harga_modal,
            harga_awal: sat.harga_jual_awal,
            harga_nego: unitPrice,
            harga_satuan: unitPrice,
            subtotal: sub,
          });
        });

        if (invalidError) {
          window.WF.setFlash(invalidError);
          window.WF.render();
          break;
        }

        if (pos.jenis_pembayaran === "kasbon") {
          const sisaLimit = Math.max(
            0,
            Number(pel.batas_kasbon) - Number(pel.sisa_piutang)
          );
          if (pel.status_kasbon !== "aktif" || total > sisaLimit) {
            window.WF.setFlash(
              "Pelanggan tidak memenuhi syarat kasbon atau total melebihi sisa batas kasbon."
            );
            window.WF.render();
            break;
          }
        }

        if (pos.jenis_pembayaran === "tunai") {
          const cashIn = Number(pos.uang_diterima || 0);
          if (cashIn < total) {
            window.WF.setFlash(
              "Nominal uang diterima pada pembayaran tunai belum mencukupi total belanja."
            );
            window.WF.render();
            break;
          }
        }

        if (pos.perlu_dikirim && !String(pos.alamat_kirim || "").trim()) {
          window.WF.setFlash(
            "Alamat pengiriman wajib diisi apabila pesanan dikirim ke lokasi pelanggan."
          );
          window.WF.render();
          break;
        }

        // Kurangi stok gudang dan periksa batas minimum
        itemsBuilt.forEach(function (it) {
          const b = db.barang.find(function (x) {
            return x.id_barang === it.barang_id;
          });
          if (b) {
            b.stok = Math.max(0, Number(b.stok) - it.jumlah * it.konversi);
            if (b.stok <= b.stok_minimum) {
              window.WF.pushNotif(
                "Peringatan Stok Menipis",
                "Kasir & Pemilik",
                "Sistem",
                "Stok " +
                  b.nama +
                  " tersisa " +
                  b.stok +
                  " " +
                  b.satuan_dasar +
                  " (batas minimum " +
                  b.stok_minimum +
                  ")."
              );
            }
          }
        });

        const seq = String(db.transaksi.length + 1).padStart(3, "0");
        const noNota =
          "INV-" + window.WF.todayDate().replace(/-/g, "") + "-" + seq;
        const isKasbon = pos.jenis_pembayaran === "kasbon";
        const dibayar = isKasbon
          ? 0
          : pos.jenis_pembayaran === "tunai"
            ? Number(pos.uang_diterima || total)
            : total;
        const u = window.WF.ui.currentUser;

        const newTrx = {
          id_transaksi: "trx-" + Date.now(),
          no_nota: noNota,
          pengguna_id: u ? u.id_pengguna : "usr-02",
          nama_kasir: u ? u.nama.replace(/\s*\(.*?\)\s*/g, "") : "Kasir",
          pelanggan_id: pel.id_pelanggan,
          nama_pelanggan: pel.nama,
          jenis_pembayaran: pos.jenis_pembayaran,
          total: total,
          jumlah_dibayar: dibayar,
          sisa_tagihan: isKasbon ? total : 0,
          status_bayar: isKasbon ? "belum_lunas" : "lunas",
          jatuh_tempo: isKasbon ? addDaysDate(14) : "-",
          perlu_dikirim: Boolean(pos.perlu_dikirim),
          tanggal: window.WF.nowString(),
          items: itemsBuilt,
        };
        db.transaksi.unshift(newTrx);

        if (isKasbon) {
          const prevPiutang = Number(pel.sisa_piutang) || 0;
          pel.sisa_piutang = prevPiutang + total;
          db.kasbon.unshift({
            id_kasbon: "ksb-" + Date.now(),
            pelanggan_id: pel.id_pelanggan,
            nama_pelanggan: pel.nama,
            transaksi_id: newTrx.id_transaksi,
            no_nota: noNota,
            jumlah_kasbon: total,
            batas_kasbon: pel.batas_kasbon,
            sisa_piutang_sebelum: prevPiutang,
            status: "menunggu",
            alasan_penolakan: "",
            tanggal_pengajuan: window.WF.nowString(),
            tanggal_keputusan: "-",
          });
          window.WF.pushNotif(
            "Pengajuan Kasbon",
            "Pemilik",
            "Email & WhatsApp",
            "Permintaan persetujuan kasbon " +
              noNota +
              " (" +
              pel.nama +
              ") sebesar " +
              window.WF.formatRupiah(total) +
              "."
          );
        }

        if (pos.perlu_dikirim) {
          const kurir =
            db.pengguna.find(function (x) {
              return x.id_pengguna === pos.pengirim_id;
            }) ||
            db.pengguna.find(function (x) {
              return x.role === "pengirim";
            });
          const ringkasan = itemsBuilt
            .map(function (it) {
              return it.jumlah + " " + it.nama_satuan + " " + it.nama_barang;
            })
            .join(", ");
          db.pengiriman.unshift({
            id_pengiriman: "krm-" + Date.now(),
            transaksi_id: newTrx.id_transaksi,
            no_nota: noNota,
            nama_pelanggan: pel.nama,
            kontak_pelanggan: pel.kontak || "-",
            pengirim_id: kurir ? kurir.id_pengguna : "usr-03",
            nama_pengirim: kurir
              ? kurir.nama.replace(/\s*\(.*?\)\s*/g, "")
              : "Pengirim",
            alamat_tujuan: String(pos.alamat_kirim || pel.alamat || "").trim(),
            ringkasan_barang: ringkasan,
            status: "Menunggu Dikirim",
            foto_bukti_url: "",
            alasan_penukaran: "",
            foto_barang_url: "",
            tanggal_penugasan: window.WF.nowString(),
            tanggal_terima: "-",
          });
          window.WF.pushNotif(
            "Penugasan Pengiriman Baru",
            "Pengirim",
            "Email & WhatsApp",
            "Penugasan pengiriman baru untuk nota " +
              noNota +
              " ke alamat " +
              pos.alamat_kirim +
              "."
          );
        }

        window.WF.recordLog(
          "Transaksi Penjualan",
          "Memproses transaksi " +
            noNota +
            " (" +
            pos.jenis_pembayaran.toUpperCase() +
            ") untuk " +
            pel.nama,
          "-",
          "Total " + window.WF.formatRupiah(total)
        );

        pos.cart = [];
        pos.uang_diterima = "";
        pos.perlu_dikirim = false;
        pos.alamat_kirim = "";
        window.WF.save();
        window.WF.setFlash(
          "Transaksi " + noNota + " berhasil disimpan dan struk siap dicetak."
        );
        window.WF.openReceipt(
          "Struk Transaksi (" + noNota + ")",
          buildReceiptLines(newTrx)
        );
        break;
      }

      case "buka-struk-transaksi":
        window.WF.navigate("struk-transaksi", { id_transaksi: id });
        break;

      case "konfirmasi-cetak-ulang-struk": {
        const trx = db.transaksi.find(function (t) {
          return t.id_transaksi === id;
        });
        if (trx) {
          window.WF.recordLog(
            "Riwayat Transaksi",
            "Mencetak ulang struk transaksi " + trx.no_nota,
            "-",
            trx.nama_pelanggan
          );
          window.WF.openReceipt(
            "Salinan Struk Transaksi (" + trx.no_nota + ")",
            buildReceiptLines(trx)
          );
        }
        break;
      }

      case "buka-penukaran-baru": {
        const trx0 = db.transaksi[0];
        const firstIt = trx0 && trx0.items && trx0.items[0];
        window.WF.ui.penukaranDraft = {
          penukaran_id: "",
          transaksi_id: trx0 ? trx0.id_transaksi : "trx-01",
          memenuhi_ketentuan: "ya",
          alasan_penolakan: "",
          kondisi_barang: "Layak Jual",
          barang_asal: firstIt
            ? firstIt.nama_barang +
              " (" +
              firstIt.jumlah +
              " " +
              firstIt.nama_satuan +
              ")"
            : "",
          nilai_barang_asal: firstIt ? Number(firstIt.subtotal) : 0,
          barang_pengganti_id: firstIt ? firstIt.barang_id : "brg-01",
          jumlah_pengganti: firstIt ? Number(firstIt.jumlah) : 1,
          nominal_dibayar: 0,
          alasan_penukaran: "",
        };
        window.WF.navigate("detail-transaksi-asal");
        break;
      }

      case "buka-proses-penukaran": {
        const pnk = db.penukaran.find(function (p) {
          return p.id_penukaran === id;
        });
        if (pnk) {
          const trx = db.transaksi.find(function (t) {
            return t.id_transaksi === pnk.transaksi_id;
          });
          const firstIt = trx && trx.items && trx.items[0];
          window.WF.ui.penukaranDraft = {
            penukaran_id: pnk.id_penukaran,
            transaksi_id: pnk.transaksi_id,
            memenuhi_ketentuan: "ya",
            alasan_penolakan: "",
            kondisi_barang: pnk.kondisi_barang || "Rusak",
            barang_asal: pnk.barang_asal,
            nilai_barang_asal: firstIt ? Number(firstIt.harga_satuan) * 3 : 216000,
            barang_pengganti_id: firstIt ? firstIt.barang_id : "brg-09",
            jumlah_pengganti: 3,
            nominal_dibayar: 0,
            alasan_penukaran: pnk.alasan_penukaran || "",
          };
        }
        window.WF.navigate("detail-transaksi-asal");
        break;
      }

      case "buka-penerimaan-pesanan":
        window.WF.ui.receiveDraft.pesanan_id = id;
        window.WF.ui.receiveDraft.items = [];
        window.WF.navigate("penerimaan-pesanan");
        break;

      case "buka-retur-pesanan": {
        const po = db.pesanan_pembelian.find(function (p) {
          return p.id_pesanan === id;
        });
        window.WF.ui.returDraft.pesanan_id = id;
        window.WF.ui.returDraft.detail_id =
          po && po.detail_pesanan[0]
            ? po.detail_pesanan[0].id_detail_pesanan
            : "";
        window.WF.navigate("retur-pesanan");
        break;
      }

      case "po-add-row": {
        const activeBrg = db.barang.filter(function (b) {
          return b.status === "aktif";
        });
        const first = activeBrg[0];
        if (first) {
          window.WF.ui.poDraft.items.push({
            barang_id: first.id_barang,
            jumlah_pesan: 1,
            harga_beli: Number(first.harga_beli) || 100000,
          });
          window.WF.render();
        }
        break;
      }

      case "po-remove-row": {
        const idx = Number(target.getAttribute("data-idx"));
        if (window.WF.ui.poDraft.items.length > 1) {
          window.WF.ui.poDraft.items.splice(idx, 1);
          window.WF.render();
        }
        break;
      }

      case "receive-toggle-ada": {
        const idx = Number(target.getAttribute("data-idx"));
        if (window.WF.ui.receiveDraft.items[idx]) {
          window.WF.ui.receiveDraft.items[idx].ada =
            !window.WF.ui.receiveDraft.items[idx].ada;
          window.WF.render();
        }
        break;
      }

      case "keluar-simulasi-scan": {
        const candidates = db.barang.filter(function (b) {
          return b.status === "aktif" && b.stok > 0;
        });
        const picked =
          candidates[Math.floor(Math.random() * candidates.length)] ||
          candidates[0];
        if (picked) {
          window.WF.ui.barangKeluarDraft.items.push({
            barang_id: picked.id_barang,
            jumlah: 1,
          });
          window.WF.setFlash(
            "Barcode " +
              picked.barcode +
              " (" +
              picked.nama +
              ") ditambahkan ke daftar barang keluar."
          );
          window.WF.render();
        }
        break;
      }

      case "keluar-add-row": {
        const first = db.barang.find(function (b) {
          return b.status === "aktif" && b.stok > 0;
        });
        if (first) {
          window.WF.ui.barangKeluarDraft.items.push({
            barang_id: first.id_barang,
            jumlah: 1,
          });
          window.WF.render();
        }
        break;
      }

      case "keluar-remove-row": {
        const idx = Number(target.getAttribute("data-idx"));
        if (window.WF.ui.barangKeluarDraft.items.length > 1) {
          window.WF.ui.barangKeluarDraft.items.splice(idx, 1);
          window.WF.render();
        }
        break;
      }

      // Aksi Karyawan Lapangan / Pengirim
      case "buka-detail-penugasan": {
        const k = db.pengiriman.find(function (x) {
          return x.id_pengiriman === id;
        });
        if (k) {
          window.WF.recordLog(
            "Daftar Penugasan Pengiriman",
            "Memeriksa detail penugasan pengiriman " + k.no_nota,
            "-",
            k.alamat_tujuan
          );
        }
        window.WF.navigate("detail-penugasan", { id_pengiriman: id });
        break;
      }

      case "buka-proses-pengiriman":
        window.WF.ui.prosesKirim.pengiriman_id = id;
        window.WF.navigate("proses-pengiriman-barang");
        break;

      case "kirim-muat-kendaraan": {
        const k = db.pengiriman.find(function (x) {
          return x.id_pengiriman === id;
        });
        if (k) {
          k.status = "Dalam Perjalanan";
          window.WF.recordLog(
            "Proses Pengiriman Barang",
            "Memuat barang lengkap dan memulai perjalanan pengiriman " + k.no_nota,
            "Status: Menunggu Dikirim",
            "Status: Dalam Perjalanan"
          );
          window.WF.setFlash(
            "Muatan " +
              k.no_nota +
              " telah diverifikasi lengkap. Status diperbarui menjadi Dalam Perjalanan."
          );
          window.WF.render();
        }
        break;
      }

      case "kirim-lapor-tidak-lengkap": {
        const k = db.pengiriman.find(function (x) {
          return x.id_pengiriman === id;
        });
        if (k) {
          k.status = "Ada Kendala";
          window.WF.pushNotif(
            "Muatan Tidak Lengkap",
            "Kasir",
            "Email & WhatsApp",
            "Pengirim melaporkan muatan barang nota " +
              k.no_nota +
              " di gudang belum lengkap."
          );
          window.WF.recordLog(
            "Proses Pengiriman Barang",
            "Melaporkan muatan tidak lengkap pada pengiriman " + k.no_nota,
            "Status: Menunggu Dikirim",
            "Status: Ada Kendala (Notifikasi ke Kasir)"
          );
          window.WF.setFlash(
            "Laporan ketidaklengkapan muatan " +
              k.no_nota +
              " telah dikirim ke Kasir."
          );
          window.WF.render();
        }
        break;
      }

      case "buka-detail-bukti-penerimaan": {
        const k = db.pengiriman.find(function (x) {
          return x.id_pengiriman === id;
        });
        if (k) {
          window.WF.recordLog(
            "Riwayat Pengiriman",
            "Memeriksa bukti penerimaan pengiriman " + k.no_nota,
            "-",
            k.foto_bukti_url || k.foto_barang_url || "-"
          );
        }
        window.WF.navigate("detail-bukti-penerimaan", { id_pengiriman: id });
        break;
      }
    }
  });

  // Dukungan tombol Escape untuk menutup dropdown, kalender, modal, dan struk.
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeAllCustomSelects();
      closeAllDatePickers();
      if (window.WF.ui.modal) {
        window.WF.closeModal();
        return;
      }
      if (window.WF.ui.receiptModal) {
        window.WF.closeReceipt();
        return;
      }
      if (
        window.WF.ui.skinDropdownOpen ||
        window.WF.ui.notifDropdownOpen ||
        window.WF.ui.profileDropdownOpen ||
        window.WF.ui.headerSearchOpen ||
        window.WF.ui.sidebarMobileOpen
      ) {
        window.WF.ui.skinDropdownOpen = false;
        window.WF.ui.notifDropdownOpen = false;
        window.WF.ui.profileDropdownOpen = false;
        window.WF.ui.headerSearchOpen = false;
        window.WF.ui.sidebarMobileOpen = false;
        window.WF.render();
      }
    }
  });

  // Pembaruan state input pencarian dan draft form secara langsung.
  document.addEventListener("input", function (e) {
    const t = e.target;

    if (t.getAttribute("data-input") === "header-search") {
      window.WF.ui.headerSearch = t.value;
      window.WF.ui.headerSearchOpen = true;
      window.WF.render();
      const inputEl = document.getElementById("wf-global-search");
      if (inputEl) {
        inputEl.focus();
        inputEl.setSelectionRange(t.value.length, t.value.length);
      }
      return;
    }

    const filterKey = t.getAttribute("data-filter");
    if (filterKey && t.tagName === "INPUT") {
      window.WF.ui.filters[filterKey] = t.value;
      const idAttr = t.id;
      window.WF.render();
      if (idAttr) {
        const el = document.getElementById(idAttr);
        if (el) {
          el.focus();
          if (el.type === "text" && el.setSelectionRange) {
            el.setSelectionRange(t.value.length, t.value.length);
          }
        }
      }
      return;
    }

    const posInput = t.getAttribute("data-pos-input");
    if (posInput) {
      window.WF.ui.pos[posInput] = t.value;
      if (posInput === "alamat_kirim") {
        return;
      }
      const idAttr = t.id;
      window.WF.render();
      if (idAttr) {
        const el = document.getElementById(idAttr);
        if (el) {
          el.focus();
          if (el.type === "text" && el.setSelectionRange) {
            el.setSelectionRange(t.value.length, t.value.length);
          }
        }
      }
      return;
    }

    const poInput = t.getAttribute("data-po-input");
    if (poInput) {
      window.WF.ui.poDraft[poInput] = t.value;
      return;
    }

    const keluarInput = t.getAttribute("data-keluar-input");
    if (keluarInput) {
      window.WF.ui.barangKeluarDraft[keluarInput] = t.value;
      return;
    }

    const pnkInput = t.getAttribute("data-pnk-input");
    if (pnkInput) {
      if (pnkInput === "barang_asal") {
        window.WF.ui.penukaranDraft.barang_asal = t.value;
      } else {
        window.WF.ui.penukaranDraft[pnkInput] = Number(t.value) || 0;
      }
    }
  });

  // Pembaruan nilai numerik tabel draft dan pemilihan berkas foto bukti.
  document.addEventListener("change", function (e) {
    const t = e.target;
    const action = t.getAttribute("data-action");
    const idx = Number(t.getAttribute("data-idx"));

    if (action === "pos-change-qty" && window.WF.ui.pos.cart[idx]) {
      window.WF.ui.pos.cart[idx].jumlah = Math.max(1, Number(t.value) || 1);
      window.WF.render();
      return;
    }
    if (action === "pos-change-nego" && window.WF.ui.pos.cart[idx]) {
      window.WF.ui.pos.cart[idx].harga_nego_input = t.value;
      window.WF.render();
      return;
    }
    if (action === "po-change-qty" && window.WF.ui.poDraft.items[idx]) {
      window.WF.ui.poDraft.items[idx].jumlah_pesan = Math.max(
        1,
        Number(t.value) || 1
      );
      window.WF.render();
      return;
    }
    if (action === "po-change-price" && window.WF.ui.poDraft.items[idx]) {
      window.WF.ui.poDraft.items[idx].harga_beli = Math.max(
        100,
        Number(t.value) || 0
      );
      window.WF.render();
      return;
    }
    if (action === "receive-change-datang" && window.WF.ui.receiveDraft.items[idx]) {
      const val = Math.max(0, Number(t.value) || 0);
      window.WF.ui.receiveDraft.items[idx].jumlah_datang = val;
      if (window.WF.ui.receiveDraft.items[idx].jumlah_rusak > val) {
        window.WF.ui.receiveDraft.items[idx].jumlah_rusak = val;
      }
      window.WF.render();
      return;
    }
    if (action === "receive-change-rusak" && window.WF.ui.receiveDraft.items[idx]) {
      const maxDtg = Number(window.WF.ui.receiveDraft.items[idx].jumlah_datang) || 0;
      window.WF.ui.receiveDraft.items[idx].jumlah_rusak = Math.min(
        maxDtg,
        Math.max(0, Number(t.value) || 0)
      );
      window.WF.render();
      return;
    }
    if (action === "keluar-change-qty" && window.WF.ui.barangKeluarDraft.items[idx]) {
      window.WF.ui.barangKeluarDraft.items[idx].jumlah = Math.max(
        1,
        Number(t.value) || 1
      );
      window.WF.render();
      return;
    }
    if (action === "pick-wireframe-file" && t.files && t.files[0]) {
      const baseId = t.getAttribute("data-target-base");
      const fname = t.files[0].name;
      const hiddenEl = document.getElementById(baseId);
      const nameEl = document.getElementById(baseId + "-filename");
      const prevEl = document.getElementById(baseId + "-preview-text");
      if (hiddenEl) hiddenEl.value = fname;
      if (nameEl) nameEl.textContent = fname;
      if (prevEl) prevEl.textContent = fname;
      return;
    }

    const pnkInput = t.getAttribute("data-pnk-input");
    if (pnkInput === "nilai_barang_asal" || pnkInput === "jumlah_pengganti") {
      window.WF.ui.penukaranDraft[pnkInput] = Number(t.value) || 0;
      window.WF.render();
    }
  });

  // Pemrosesan submit seluruh formulir sesuai Activity Diagram 3 peran.
  document.addEventListener("submit", function (e) {
    const form = e.target;
    if (!form || !form.id) return;
    e.preventDefault();

    const fd = new FormData(form);
    const db = window.WF.db;

    // 1. Login 3 peran dengan validasi status aktif dan kesesuaian tab peran
    if (form.id === "wf-login-form") {
      const uname = String(fd.get("username") || "").trim().toLowerCase();
      const pass = String(fd.get("password") || "").trim();
      const selectedRole = window.WF.ui.loginSelectedRole;

      if (!uname || !pass) {
        window.WF.ui.loginError = "Nama pengguna dan kata sandi wajib diisi.";
        window.WF.render();
        return;
      }

      const found = db.pengguna.find(function (u) {
        return u.username.toLowerCase() === uname && u.password === pass;
      });

      if (!found) {
        window.WF.ui.loginError =
          "Nama pengguna atau kata sandi tidak ditemukan.";
        window.WF.render();
        return;
      }

      if (found.status !== "aktif") {
        window.WF.ui.loginError =
          "Akun @" +
          found.username +
          " sedang berstatus Nonaktif. Hubungi Pemilik / Admin.";
        window.WF.render();
        return;
      }

      if (found.role !== selectedRole) {
        window.WF.ui.loginError =
          "Akun @" +
          found.username +
          " terdaftar sebagai " +
          window.WF.ROLE_LABELS[found.role] +
          ". Pilih tab peran yang sesuai.";
        window.WF.render();
        return;
      }

      window.WF.ui.currentUser = found;
      window.WF.ui.loginError = "";
      window.WF.recordLog(
        "Autentikasi",
        "Masuk ke sistem sebagai " + window.WF.ROLE_LABELS[found.role],
        "-",
        "@" + found.username
      );
      window.WF.navigate("dashboard");
      return;
    }

    // 2. Formulir Tambah / Ubah Barang (Kasir)
    if (form.id === "wf-form-barang") {
      const editId = form.getAttribute("data-edit-id");
      const kode = String(fd.get("kode_barang") || "").trim();
      const nama = String(fd.get("nama") || "").trim();
      const kategori = String(fd.get("kategori") || "Material Dasar").trim();
      const barcode = String(fd.get("barcode") || "").trim();
      const barcodeFisik = fd.get("barcode_fisik") === "ya";
      const satuanDasar = String(fd.get("satuan_dasar") || "Pcs").trim();
      const satuanBeli = String(fd.get("satuan_pembelian") || satuanDasar).trim();
      const isiBeli = Math.max(1, Number(fd.get("isi_per_satuan_beli")) || 1);
      const hargaBeli = Math.max(100, Number(fd.get("harga_beli")) || 1000);
      const stok = Math.max(0, Number(fd.get("stok")) || 0);
      const stokMin = Math.max(1, Number(fd.get("stok_minimum")) || 5);
      const sat2Nama = String(fd.get("sat2_nama") || "").trim();
      const sat2Konv = Math.max(1, Number(fd.get("sat2_konversi")) || 1);

      const modalDasar = Math.round(hargaBeli / isiBeli);
      const jualDasar = Math.round(modalDasar * 1.3);

      const satuanList = [
        {
          id_satuan_barang: "sat-" + Date.now() + "-a",
          barang_id: editId || "brg-temp",
          nama_satuan: satuanDasar,
          jumlah_konversi: 1,
          harga_modal: modalDasar,
          margin_persen: 30,
          harga_jual_awal: jualDasar,
        },
      ];
      if (sat2Nama) {
        const modal2 = modalDasar * sat2Konv;
        satuanList.push({
          id_satuan_barang: "sat-" + Date.now() + "-b",
          barang_id: editId || "brg-temp",
          nama_satuan: sat2Nama,
          jumlah_konversi: sat2Konv,
          harga_modal: modal2,
          margin_persen: 30,
          harga_jual_awal: Math.round(modal2 * 1.3),
        });
      }

      if (editId) {
        const b = db.barang.find(function (x) {
          return x.id_barang === editId;
        });
        if (b) {
          const prevHarga = b.satuan_barang[0]
            ? b.satuan_barang[0].harga_jual_awal
            : 0;
          b.kode_barang = kode;
          b.nama = nama;
          b.kategori = kategori;
          b.barcode = barcode;
          b.barcode_fisik = barcodeFisik;
          b.satuan_dasar = satuanDasar;
          b.satuan_pembelian = satuanBeli;
          b.isi_per_satuan_beli = isiBeli;
          b.harga_beli = hargaBeli;
          b.harga_modal = modalDasar;
          b.stok = stok;
          b.stok_minimum = stokMin;
          satuanList.forEach(function (s) {
            s.barang_id = b.id_barang;
          });
          b.satuan_barang = satuanList;
          window.WF.recordLog(
            "Barang & Stok",
            "Memperbarui data barang " + kode + " - " + nama,
            "Harga Jual Lama: " + window.WF.formatRupiah(prevHarga),
            "Harga Jual Baru (+30%): " + window.WF.formatRupiah(jualDasar)
          );
          window.WF.setFlash("Data barang " + nama + " berhasil diperbarui.");
        }
      } else {
        const newId = "brg-" + Date.now();
        satuanList.forEach(function (s) {
          s.barang_id = newId;
        });
        db.barang.unshift({
          id_barang: newId,
          kode_barang: kode,
          nama: nama,
          kategori: kategori,
          barcode: barcode,
          barcode_fisik: barcodeFisik,
          satuan_dasar: satuanDasar,
          stok: stok,
          stok_minimum: stokMin,
          satuan_pembelian: satuanBeli,
          isi_per_satuan_beli: isiBeli,
          harga_beli: hargaBeli,
          harga_modal: modalDasar,
          status: "aktif",
          created_at: window.WF.todayDate(),
          satuan_barang: satuanList,
        });
        window.WF.recordLog(
          "Barang & Stok",
          "Menambah barang baru " + kode + " - " + nama,
          "-",
          "Harga Jual (+30%): " + window.WF.formatRupiah(jualDasar)
        );
        window.WF.setFlash(
          "Barang baru " +
            nama +
            " berhasil ditambahkan dengan harga jual awal " +
            window.WF.formatRupiah(jualDasar) +
            "."
        );
      }
      window.WF.navigate("barang-dan-stok");
      return;
    }

    // 3. Formulir Batas Stok Minimum (Kasir)
    if (form.id === "wf-form-batas-stok") {
      const brgId = String(fd.get("barang_id") || "");
      const minVal = Math.max(1, Number(fd.get("stok_minimum")) || 1);
      const b = db.barang.find(function (x) {
        return x.id_barang === brgId;
      });
      if (b) {
        const prev = b.stok_minimum;
        b.stok_minimum = minVal;
        window.WF.recordLog(
          "Barang & Stok",
          "Menetapkan batas stok minimum " + b.nama,
          "Min Lama: " + prev,
          "Min Baru: " + minVal
        );
        window.WF.setFlash(
          "Batas stok minimum " +
            b.nama +
            " berhasil disimpan menjadi " +
            minVal +
            " " +
            b.satuan_dasar +
            "."
        );
      }
      window.WF.render();
      return;
    }

    // 4. Formulir Pelanggan (Kasir)
    if (form.id === "wf-form-pelanggan") {
      const editId = form.getAttribute("data-edit-id");
      const nama = String(fd.get("nama") || "").trim();
      const jenis = String(fd.get("jenis") || "proyek");
      const kontak = String(fd.get("kontak") || "").trim();
      const alamat = String(fd.get("alamat") || "").trim();
      const batas = Math.max(0, Number(fd.get("batas_kasbon")) || 0);
      const statusKsb = String(fd.get("status_kasbon") || "aktif");

      if (editId) {
        const pel = db.pelanggan.find(function (p) {
          return p.id_pelanggan === editId;
        });
        if (pel) {
          pel.nama = nama;
          pel.jenis = jenis;
          pel.kontak = kontak;
          pel.alamat = alamat;
          pel.batas_kasbon = batas;
          pel.status_kasbon = statusKsb;
          window.WF.recordLog(
            "Data Pelanggan",
            "Memperbarui profil pelanggan " + nama,
            "-",
            "Batas Kasbon: " + window.WF.formatRupiah(batas)
          );
          window.WF.setFlash("Data pelanggan " + nama + " berhasil diperbarui.");
        }
      } else {
        db.pelanggan.unshift({
          id_pelanggan: "pel-" + Date.now(),
          nama: nama,
          jenis: jenis,
          kontak: kontak,
          alamat: alamat,
          batas_kasbon: batas,
          status_kasbon: statusKsb,
          sisa_piutang: 0,
          created_at: window.WF.todayDate(),
        });
        window.WF.recordLog(
          "Data Pelanggan",
          "Menambah pelanggan baru " + nama,
          "-",
          "Batas Kasbon: " + window.WF.formatRupiah(batas)
        );
        window.WF.setFlash("Pelanggan baru " + nama + " berhasil ditambahkan.");
      }
      window.WF.navigate("data-pelanggan");
      return;
    }

    // 5. Formulir Penukaran Barang & Detail Transaksi Asal (Kasir)
    if (form.id === "wf-form-penukaran") {
      const draft = window.WF.ui.penukaranDraft;
      const trx =
        db.transaksi.find(function (t) {
          return t.id_transaksi === draft.transaksi_id;
        }) || db.transaksi[0];
      const memenuhi = String(
        fd.get("memenuhi_ketentuan") || draft.memenuhi_ketentuan || "ya"
      );

      const existingPnk = draft.penukaran_id
        ? db.penukaran.find(function (p) {
            return p.id_penukaran === draft.penukaran_id;
          })
        : null;

      if (memenuhi === "tidak") {
        const alasanTolak = String(fd.get("alasan_penolakan") || "").trim();
        if (!alasanTolak) {
          window.WF.setFlash("Alasan penolakan penukaran wajib diisi.");
          window.WF.render();
          return;
        }
        if (existingPnk) {
          existingPnk.status = "ditolak";
          existingPnk.alasan_penolakan = alasanTolak;
          existingPnk.tanggal_selesai = window.WF.nowString();
        } else {
          db.penukaran.unshift({
            id_penukaran: "pnk-" + Date.now(),
            transaksi_id: trx.id_transaksi,
            no_nota: trx.no_nota,
            nama_pelanggan: trx.nama_pelanggan,
            sumber_pengajuan: "Datang ke Toko",
            status: "ditolak",
            alasan_penukaran: "Pengajuan ditolak saat verifikasi kasir",
            alasan_penolakan: alasanTolak,
            barang_asal: draft.barang_asal || "-",
            kondisi_barang: "Rusak",
            barang_pengganti: "-",
            selisih_harga: 0,
            foto_barang_url: "",
            tanggal_pengajuan: window.WF.nowString(),
            tanggal_selesai: window.WF.nowString(),
          });
        }
        window.WF.recordLog(
          "Penukaran Barang",
          "Menolak pengajuan penukaran nota " + trx.no_nota,
          "-",
          "Alasan: " + alasanTolak
        );
        window.WF.setFlash(
          "Penukaran barang pada nota " + trx.no_nota + " telah ditolak."
        );
        window.WF.navigate("penukaran-barang");
        return;
      }

      const brgAsal = String(fd.get("barang_asal") || draft.barang_asal || "").trim();
      const nilaiAsal = Number(fd.get("nilai_barang_asal") || draft.nilai_barang_asal || 0);
      const kondisi = String(fd.get("kondisi_barang") || draft.kondisi_barang || "Layak Jual");
      const gantiId = String(fd.get("barang_pengganti_id") || draft.barang_pengganti_id || "");
      const qtyGanti = Math.max(1, Number(fd.get("jumlah_pengganti") || draft.jumlah_pengganti || 1));
      const alasanTukar = String(fd.get("alasan_penukaran") || "").trim();

      const brgGanti = db.barang.find(function (b) {
        return b.id_barang === gantiId;
      });
      if (!brgGanti || qtyGanti > brgGanti.stok) {
        window.WF.setFlash("Stok barang pengganti tidak mencukupi.");
        window.WF.render();
        return;
      }

      if (kondisi === "Layak Jual" && trx.items && trx.items[0]) {
        const asalItem = db.barang.find(function (b) {
          return b.id_barang === trx.items[0].barang_id;
        });
        if (asalItem) {
          asalItem.stok = Number(asalItem.stok) + 1;
        }
      }
      brgGanti.stok = Math.max(0, Number(brgGanti.stok) - qtyGanti);

      const hargaGanti = brgGanti.satuan_barang[0]
        ? brgGanti.satuan_barang[0].harga_jual_awal
        : 0;
      const selisih = Math.max(0, hargaGanti * qtyGanti - nilaiAsal);
      const labelGanti =
        brgGanti.nama + " (" + qtyGanti + " " + brgGanti.satuan_dasar + ")";

      if (existingPnk) {
        existingPnk.status = "selesai";
        existingPnk.barang_asal = brgAsal;
        existingPnk.kondisi_barang = kondisi;
        existingPnk.barang_pengganti = labelGanti;
        existingPnk.selisih_harga = selisih;
        existingPnk.alasan_penukaran = alasanTukar;
        existingPnk.tanggal_selesai = window.WF.nowString();
      } else {
        db.penukaran.unshift({
          id_penukaran: "pnk-" + Date.now(),
          transaksi_id: trx.id_transaksi,
          no_nota: trx.no_nota,
          nama_pelanggan: trx.nama_pelanggan,
          sumber_pengajuan: "Datang ke Toko",
          status: "selesai",
          alasan_penukaran: alasanTukar,
          alasan_penolakan: "",
          barang_asal: brgAsal,
          kondisi_barang: kondisi,
          barang_pengganti: labelGanti,
          selisih_harga: selisih,
          foto_barang_url: "",
          tanggal_pengajuan: window.WF.nowString(),
          tanggal_selesai: window.WF.nowString(),
        });
      }

      window.WF.recordLog(
        "Penukaran Barang",
        "Menyelesaikan penukaran barang nota " + trx.no_nota,
        brgAsal + " [" + kondisi + "]",
        "Pengganti: " + labelGanti
      );
      window.WF.setFlash(
        "Penukaran barang nota " +
          trx.no_nota +
          " berhasil diproses dan stok gudang diperbarui."
      );
      window.WF.navigate("penukaran-barang");
      window.WF.openReceipt("Struk Penukaran Barang (" + trx.no_nota + ")", [
        "--------------------------------------",
        "        STRUK PENUKARAN BARANG        ",
        "          CV KURNIA MANDIRI           ",
        "--------------------------------------",
        "Nota Asal     : " + trx.no_nota,
        "Pelanggan     : " + trx.nama_pelanggan,
        "Barang Asal   : " + brgAsal,
        "Kondisi Fisik : " + kondisi,
        "Pengganti     : " + labelGanti,
        "Selisih Bayar : " + window.WF.formatRupiah(selisih),
        "--------------------------------------",
      ]);
      return;
    }

    // 6. Formulir Penolakan Kasbon oleh Pemilik / Admin
    if (form.id === "wf-form-tolak-kasbon") {
      const ksbId = form.getAttribute("data-id");
      const alasan = String(fd.get("alasan_penolakan") || "").trim();
      const k = db.kasbon.find(function (x) {
        return x.id_kasbon === ksbId;
      });
      if (k && alasan) {
        k.status = "ditolak";
        k.alasan_penolakan = alasan;
        k.tanggal_keputusan = window.WF.nowString();
        window.WF.pushNotif(
          "Penolakan Kasbon",
          "Kasir",
          "Email & WhatsApp",
          "Pengajuan kasbon " + k.no_nota + " ditolak Pemilik: " + alasan
        );
        window.WF.recordLog(
          "Piutang Pelanggan",
          "Menolak pengajuan kasbon " + k.no_nota,
          "Status: Menunggu",
          "Ditolak (" + alasan + ")"
        );
        window.WF.setFlash(
          "Pengajuan kasbon " +
            k.no_nota +
            " telah ditolak dan notifikasi dikirim ke Kasir."
        );
      }
      window.WF.navigate("piutang-pelanggan");
      return;
    }

    // 7. Formulir Pembayaran Cicilan / Pelunasan Piutang (Kasir)
    if (form.id === "wf-form-bayar-piutang") {
      const trxId = String(fd.get("transaksi_id") || "");
      const metode = String(fd.get("metode") || "Tunai");
      const nominal = Number(fd.get("nominal") || 0);
      const buktiUrl = String(fd.get("bukti_transfer_url") || "");
      const cetakStruk = fd.get("cetak_struk") !== null;

      const t = db.transaksi.find(function (x) {
        return x.id_transaksi === trxId;
      });
      if (!t || nominal <= 0 || nominal > t.sisa_tagihan) {
        window.WF.setFlash(
          "Nominal pembayaran harus lebih dari Rp 0 dan tidak melebihi sisa tagihan nota."
        );
        window.WF.render();
        return;
      }

      const prevSisa = Number(t.sisa_tagihan);
      t.jumlah_dibayar = Number(t.jumlah_dibayar) + nominal;
      t.sisa_tagihan = Math.max(0, prevSisa - nominal);
      t.status_bayar = t.sisa_tagihan === 0 ? "lunas" : "sebagian";

      const pel = db.pelanggan.find(function (p) {
        return p.id_pelanggan === t.pelanggan_id;
      });
      if (pel) {
        pel.sisa_piutang = Math.max(0, Number(pel.sisa_piutang) - nominal);
      }

      db.pembayaran.unshift({
        id_pembayaran: "pay-" + Date.now(),
        transaksi_id: t.id_transaksi,
        pelanggan_id: t.pelanggan_id,
        no_nota: t.no_nota,
        nama_pelanggan: t.nama_pelanggan,
        metode: metode,
        nominal: nominal,
        bukti_transfer_url: metode === "Transfer Bank" ? buktiUrl : "",
        referensi_gateway:
          (metode === "Transfer Bank" ? "TRF-" : "TUNAI-") +
          String(Date.now()).slice(-5),
        status: "berhasil",
        tanggal: window.WF.nowString(),
      });

      window.WF.recordLog(
        "Pembayaran & Piutang",
        "Mencatat pembayaran piutang " +
          t.no_nota +
          " (" +
          metode +
          ") sebesar " +
          window.WF.formatRupiah(nominal),
        "Sisa Sebelumnya: " + window.WF.formatRupiah(prevSisa),
        "Sisa Sekarang: " + window.WF.formatRupiah(t.sisa_tagihan)
      );
      window.WF.setFlash(
        "Pembayaran piutang " +
          t.no_nota +
          " sebesar " +
          window.WF.formatRupiah(nominal) +
          " berhasil dicatat."
      );
      window.WF.render();
      if (cetakStruk) {
        window.WF.openReceipt("Bukti Pembayaran Piutang (" + t.no_nota + ")", [
          "--------------------------------------",
          "       BUKTI PEMBAYARAN PIUTANG       ",
          "          CV KURNIA MANDIRI           ",
          "--------------------------------------",
          "No. Nota       : " + t.no_nota,
          "Pelanggan      : " + t.nama_pelanggan,
          "Metode Bayar   : " + metode,
          "Nominal Bayar  : " + window.WF.formatRupiah(nominal),
          "Sisa Tagihan   : " + window.WF.formatRupiah(t.sisa_tagihan),
          "Status Nota    : " + t.status_bayar.toUpperCase(),
          "--------------------------------------",
        ]);
      }
      return;
    }

    // 8. Formulir Pesanan Pembelian ke Sales / Pemasok (Kasir)
    if (form.id === "wf-form-pesanan") {
      const draft = window.WF.ui.poDraft;
      const pemasok =
        db.pemasok.find(function (s) {
          return s.id_pemasok === (fd.get("pemasok_id") || draft.pemasok_id);
        }) || db.pemasok[0];
      const sales = String(fd.get("nama_sales") || draft.nama_sales || "").trim();
      const jenisBayar = String(fd.get("jenis_bayar") || draft.jenis_bayar || "Termin");
      const jmlTermin =
        jenisBayar === "Termin"
          ? Math.min(4, Math.max(2, Number(fd.get("jumlah_termin") || draft.jumlah_termin || 4)))
          : 1;

      if (!sales || !draft.items.length) {
        window.WF.setFlash("Nama sales dan daftar barang pesanan wajib diisi.");
        window.WF.render();
        return;
      }

      const seq = String(db.pesanan_pembelian.length + 1).padStart(3, "0");
      const poId = "po-" + Date.now();
      const noPo = "PO-" + window.WF.todayDate().replace(/-/g, "") + "-" + seq;
      let totalPo = 0;

      const detailItems = draft.items.map(function (it, i) {
        const b =
          db.barang.find(function (x) {
            return x.id_barang === it.barang_id;
          }) || db.barang[0];
        const qty = Math.max(1, Number(it.jumlah_pesan) || 1);
        const harga = Math.max(100, Number(it.harga_beli) || Number(b.harga_beli));
        const sub = qty * harga;
        totalPo += sub;
        return {
          id_detail_pesanan: "dp-" + Date.now() + "-" + i,
          pesanan_id: poId,
          barang_id: b.id_barang,
          kode_barang: b.kode_barang,
          nama_barang: b.nama,
          satuan_barang_id: b.satuan_barang[0].id_satuan_barang,
          nama_satuan: b.satuan_pembelian || b.satuan_dasar,
          isi_konversi: Number(b.isi_per_satuan_beli) || 1,
          jumlah_pesan: qty,
          harga_beli: harga,
          jumlah_diterima: 0,
          subtotal: sub,
          jumlah_retur: 0,
          alasan_retur: "",
          foto_retur: "",
          status_retur: "-",
        };
      });

      const jadwal = [];
      if (jenisBayar === "Kontan") {
        jadwal.push({
          id_pembayaran_pemasok: "pp-" + Date.now() + "-1",
          pesanan_id: poId,
          termin_ke: "Pembayaran Kontan",
          nominal: totalPo,
          sisa_termin: totalPo,
          tanggal_jatuh_tempo: addDaysDate(3),
          tanggal_bayar: "-",
          status: "Belum Bayar",
          keterangan: "-",
        });
      } else {
        const baseNom = Math.floor(totalPo / jmlTermin);
        for (let tIdx = 1; tIdx <= jmlTermin; tIdx++) {
          const nom =
            tIdx === jmlTermin ? totalPo - baseNom * (jmlTermin - 1) : baseNom;
          jadwal.push({
            id_pembayaran_pemasok: "pp-" + Date.now() + "-" + tIdx,
            pesanan_id: poId,
            termin_ke: "Termin " + tIdx + " (Minggu " + tIdx + ")",
            nominal: nom,
            sisa_termin: nom,
            tanggal_jatuh_tempo: addDaysDate(tIdx * 7),
            tanggal_bayar: "-",
            status: "Belum Bayar",
            keterangan: "-",
          });
        }
      }

      const u = window.WF.ui.currentUser;
      db.pesanan_pembelian.unshift({
        id_pesanan: poId,
        no_pesanan: noPo,
        pengguna_id: u ? u.id_pengguna : "usr-02",
        nama_pembuat: u ? u.nama : "Kasir",
        pemasok_id: pemasok.id_pemasok,
        nama_pemasok: pemasok.nama,
        nama_sales: sales,
        tanggal_pesan: window.WF.nowString(),
        jenis_bayar: jenisBayar,
        total: totalPo,
        sisa_tagihan: totalPo,
        status_barang: "Menunggu Barang",
        status_bayar: "Belum Lunas",
        no_surat_jalan: "",
        nama_pengantar: "",
        foto_surat_jalan: "",
        keterangan_surat_jalan: "",
        detail_pesanan: detailItems,
        jadwal_bayar: jadwal,
      });

      window.WF.pushNotif(
        "Pesanan Pembelian Baru",
        "Pemilik",
        "Sistem & WhatsApp",
        "Pesanan " +
          noPo +
          " ke " +
          pemasok.nama +
          " sebesar " +
          window.WF.formatRupiah(totalPo) +
          " (" +
          jenisBayar +
          ") siap dipantau."
      );
      window.WF.recordLog(
        "Pesanan Pembelian",
        "Membuat pesanan pembelian " + noPo + " ke " + pemasok.nama,
        "-",
        "Total " +
          window.WF.formatRupiah(totalPo) +
          " (" +
          jenisBayar +
          ", Harga Terkunci)"
      );
      draft.nama_sales = "";
      window.WF.setFlash(
        "Pesanan pembelian " +
          noPo +
          " berhasil disimpan dengan harga terkunci dan jadwal pembayaran otomatis."
      );
      window.WF.navigate("pesanan-pembelian");
      return;
    }

    // 9. Formulir Penerimaan Barang / Pengganti dari Pemasok (Kasir)
    if (form.id === "wf-form-penerimaan-po") {
      const rd = window.WF.ui.receiveDraft;
      const poId = String(fd.get("pesanan_id") || rd.pesanan_id || "");
      const po = db.pesanan_pembelian.find(function (p) {
        return p.id_pesanan === poId;
      });
      if (!po) return;

      const noSj = String(fd.get("no_surat_jalan") || "").trim();
      const supir = String(fd.get("nama_pengantar") || "").trim();
      const ket = String(fd.get("keterangan") || "").trim();
      const fotoSj = String(fd.get("foto_surat_jalan") || "surat-jalan.jpg");
      const fotoRusak = String(fd.get("foto_rusak") || "");

      po.no_surat_jalan = noSj;
      po.nama_pengantar = supir;
      po.foto_surat_jalan = fotoSj;
      po.keterangan_surat_jalan = ket || "Pemeriksaan fisik penerimaan gudang";

      let allComplete = true;
      let anyDamaged = false;
      const u = window.WF.ui.currentUser;

      po.detail_pesanan.forEach(function (d, idx) {
        const st = rd.items[idx] || {
          ada: true,
          jumlah_datang: d.jumlah_pesan,
          jumlah_rusak: 0,
        };
        const datang = st.ada ? Math.max(0, Number(st.jumlah_datang) || 0) : 0;
        const rusak = st.ada
          ? Math.min(datang, Math.max(0, Number(st.jumlah_rusak) || 0))
          : 0;
        const baik = Math.max(0, datang - rusak);

        d.jumlah_diterima = Math.min(
          d.jumlah_pesan,
          Number(d.jumlah_diterima) + baik
        );
        if (rusak > 0) {
          anyDamaged = true;
          d.jumlah_retur = Number(d.jumlah_retur) + rusak;
          d.alasan_retur = ket || "Ditemukan rusak saat pemeriksaan barang datang";
          d.foto_retur = fotoRusak;
          d.status_retur = "Menunggu Pengganti";
        }
        if (d.jumlah_diterima < d.jumlah_pesan) {
          allComplete = false;
        }

        const b = db.barang.find(function (x) {
          return x.id_barang === d.barang_id;
        });
        if (b && baik > 0) {
          const konv = Number(d.isi_konversi) || 1;
          const tambahDasar = baik * konv;
          const prevStok = Number(b.stok);
          b.stok = prevStok + tambahDasar;
          b.harga_beli = d.harga_beli;
          b.harga_modal = Math.round(d.harga_beli / konv);
          if (b.satuan_barang && b.satuan_barang[0]) {
            b.satuan_barang[0].harga_modal = b.harga_modal;
            b.satuan_barang[0].harga_jual_awal = Math.round(b.harga_modal * 1.3);
          }

          db.mutasi_barang.unshift({
            id_mutasi: "mut-" + Date.now() + "-" + idx,
            pengguna_id: u ? u.id_pengguna : "usr-02",
            nama_pengguna: u ? u.nama : "Kasir",
            pesanan_id: po.id_pesanan,
            jenis: "masuk",
            no_surat_jalan: noSj,
            foto_surat_jalan: fotoSj,
            nama_pengantar: supir,
            tujuan: "Gudang Utama",
            alasan: "Penerimaan " + po.no_pesanan,
            tanggal: window.WF.nowString(),
            barang_nama: b.nama,
            satuan: b.satuan_dasar,
            jumlah: tambahDasar,
            jumlah_rusak: rusak * konv,
            stok_sebelum: prevStok,
            stok_sesudah: b.stok,
          });
        }
      });

      po.status_barang =
        allComplete && !anyDamaged ? "Selesai" : "Menunggu Pengganti";

      window.WF.pushNotif(
        "Penerimaan Barang Pesanan",
        "Pemilik",
        "Sistem",
        "Penerimaan " +
          po.no_pesanan +
          " dicatat Kasir dengan status barang: " +
          po.status_barang +
          "."
      );
      window.WF.recordLog(
        "Pesanan Pembelian",
        "Mencatat penerimaan barang " + po.no_pesanan + " (SJ: " + noSj + ")",
        "-",
        "Status Barang: " + po.status_barang
      );
      rd.items = [];
      window.WF.setFlash(
        "Penerimaan pesanan " +
          po.no_pesanan +
          " berhasil disimpan. Status barang kini: " +
          po.status_barang +
          "."
      );
      window.WF.navigate("pesanan-pembelian");
      return;
    }

    // 10. Formulir Retur Barang ke Sales / Pemasok (Kasir)
    if (form.id === "wf-form-retur-po") {
      const poId = String(fd.get("pesanan_id") || "");
      const detId = String(fd.get("detail_id") || "");
      const qtyRetur = Math.max(1, Number(fd.get("jumlah_retur")) || 1);
      const alasan = String(fd.get("alasan_retur") || "").trim();
      const fotoRetur = String(fd.get("foto_retur") || "foto-retur.jpg");

      const po = db.pesanan_pembelian.find(function (p) {
        return p.id_pesanan === poId;
      });
      const det =
        po &&
        po.detail_pesanan.find(function (d) {
          return d.id_detail_pesanan === detId;
        });

      if (po && det) {
        det.jumlah_retur = Number(det.jumlah_retur) + qtyRetur;
        det.jumlah_diterima = Math.max(0, Number(det.jumlah_diterima) - qtyRetur);
        det.alasan_retur = alasan;
        det.foto_retur = fotoRetur;
        det.status_retur = "Menunggu Pengganti";
        po.status_barang = "Menunggu Pengganti";

        const b = db.barang.find(function (x) {
          return x.id_barang === det.barang_id;
        });
        if (b) {
          const kurangi = qtyRetur * (Number(det.isi_konversi) || 1);
          b.stok = Math.max(0, Number(b.stok) - kurangi);
        }

        window.WF.pushNotif(
          "Retur Barang ke Pemasok",
          "Pemilik",
          "Sistem & WhatsApp",
          "Retur " +
            qtyRetur +
            " " +
            det.nama_satuan +
            " " +
            det.nama_barang +
            " (" +
            po.no_pesanan +
            ") diajukan ke sales untuk diganti barang baru."
        );
        window.WF.recordLog(
          "Pesanan Pembelian",
          "Mencatat retur barang " + det.nama_barang + " pada " + po.no_pesanan,
          "Status: Selesai",
          "Status: Menunggu Pengganti (Tagihan tetap penuh)"
        );
        window.WF.setFlash(
          "Retur " +
            det.nama_barang +
            " pada " +
            po.no_pesanan +
            " tercatat. Status pesanan diubah menjadi Menunggu Pengganti."
        );
      }
      window.WF.navigate("pesanan-pembelian");
      return;
    }

    // 11. Formulir Pencatatan Barang Keluar Non-Penjualan (Kasir)
    if (form.id === "wf-form-barang-keluar") {
      const draft = window.WF.ui.barangKeluarDraft;
      const tujuan = String(fd.get("tujuan") || draft.tujuan || "").trim();
      const alasan = String(fd.get("alasan") || draft.alasan || "").trim();
      const u = window.WF.ui.currentUser;

      if (!tujuan || !alasan) {
        window.WF.setFlash("Tujuan dan alasan pengeluaran barang wajib diisi.");
        window.WF.render();
        return;
      }

      for (let i = 0; i < draft.items.length; i++) {
        const it = draft.items[i];
        const b = db.barang.find(function (x) {
          return x.id_barang === it.barang_id;
        });
        if (!b || Number(it.jumlah) > Number(b.stok)) {
          window.WF.setFlash(
            "Jumlah keluar melebihi sisa stok gudang untuk " +
              (b ? b.nama : "barang") +
              "."
          );
          window.WF.render();
          return;
        }
      }

      const refNo =
        "OUT-" +
        window.WF.todayDate().replace(/-/g, "") +
        "-" +
        String(db.mutasi_barang.length + 1).padStart(2, "0");

      draft.items.forEach(function (it, idx) {
        const b = db.barang.find(function (x) {
          return x.id_barang === it.barang_id;
        });
        if (!b) return;
        const qty = Math.max(1, Number(it.jumlah) || 1);
        const prev = Number(b.stok);
        b.stok = Math.max(0, prev - qty);

        db.mutasi_barang.unshift({
          id_mutasi: "mut-out-" + Date.now() + "-" + idx,
          pengguna_id: u ? u.id_pengguna : "usr-02",
          nama_pengguna: u ? u.nama : "Kasir",
          pesanan_id: null,
          jenis: "keluar",
          no_surat_jalan: refNo,
          foto_surat_jalan: "",
          nama_pengantar: "-",
          tujuan: tujuan,
          alasan: alasan,
          tanggal: window.WF.nowString(),
          barang_nama: b.nama,
          satuan: b.satuan_dasar,
          jumlah: qty,
          jumlah_rusak: 0,
          stok_sebelum: prev,
          stok_sesudah: b.stok,
        });

        if (b.stok <= b.stok_minimum) {
          window.WF.pushNotif(
            "Peringatan Stok Hampir Habis",
            "Kasir & Pemilik",
            "Sistem",
            "Stok " +
              b.nama +
              " mencapai batas minimum (" +
              b.stok +
              " " +
              b.satuan_dasar +
              ")."
          );
        }
      });

      window.WF.recordLog(
        "Barang Keluar",
        "Mencatat pengeluaran barang non-penjualan " + refNo + " (" + tujuan + ")",
        "-",
        draft.items.length + " baris barang dikurangi dari stok"
      );
      draft.tujuan = "";
      draft.alasan = "";
      draft.items = [
        {
          barang_id: db.barang[0].id_barang,
          jumlah: 1,
        },
      ];
      window.WF.setFlash(
        "Pengeluaran barang " + refNo + " berhasil disimpan dan stok diperbarui."
      );
      window.WF.render();
      return;
    }

    // 12. Formulir Pembayaran Tagihan / Termin Pemasok oleh Pemilik / Admin
    if (form.id === "wf-form-bayar-pemasok") {
      const poId = form.getAttribute("data-pesanan-id");
      const ppId = String(fd.get("id_pembayaran_pemasok") || "");
      const tglBayar = String(fd.get("tanggal_bayar") || window.WF.todayDate());
      const nominal = Number(fd.get("nominal") || 0);
      const ket = String(fd.get("keterangan") || "").trim();

      const po = db.pesanan_pembelian.find(function (p) {
        return p.id_pesanan === poId;
      });
      const term =
        po &&
        po.jadwal_bayar.find(function (j) {
          return j.id_pembayaran_pemasok === ppId;
        });

      if (!po || !term || nominal <= 0 || nominal > term.sisa_termin) {
        window.WF.setFlash(
          "Nominal pembayaran harus lebih dari Rp 0 dan tidak melebihi sisa tagihan termin."
        );
        window.WF.render();
        return;
      }

      const prevHutang = Number(po.sisa_tagihan);
      term.sisa_termin = Math.max(0, Number(term.sisa_termin) - nominal);
      term.tanggal_bayar = tglBayar;
      term.keterangan = ket;
      term.status = term.sisa_termin === 0 ? "Lunas" : "Belum Bayar";

      po.sisa_tagihan = po.jadwal_bayar.reduce(function (acc, j) {
        return acc + Number(j.sisa_termin || 0);
      }, 0);
      po.status_bayar = po.sisa_tagihan === 0 ? "Lunas" : "Belum Lunas";

      window.WF.recordLog(
        "Hutang Pemasok",
        "Membayar " +
          term.termin_ke +
          " pesanan " +
          po.no_pesanan +
          " ke " +
          po.nama_pemasok,
        "Sisa Hutang: " + window.WF.formatRupiah(prevHutang),
        "Sisa Hutang: " + window.WF.formatRupiah(po.sisa_tagihan)
      );
      window.WF.setFlash(
        "Pembayaran " +
          term.termin_ke +
          " pada " +
          po.no_pesanan +
          " sebesar " +
          window.WF.formatRupiah(nominal) +
          " berhasil disimpan."
      );
      window.WF.navigate("hutang-pemasok");
      return;
    }

    // 13. Formulir Penugasan Pengiriman Baru (Kasir)
    if (form.id === "wf-form-penugasan-kirim") {
      const trxId = String(fd.get("transaksi_id") || "");
      const kurirId = String(fd.get("pengirim_id") || "");
      const alamat = String(fd.get("alamat_tujuan") || "").trim();

      const trx = db.transaksi.find(function (t) {
        return t.id_transaksi === trxId;
      });
      const kurir = db.pengguna.find(function (u) {
        return u.id_pengguna === kurirId;
      });
      if (!trx || !kurir || !alamat) return;

      const pel = db.pelanggan.find(function (p) {
        return p.id_pelanggan === trx.pelanggan_id;
      });
      const ringkasan = (trx.items || [])
        .map(function (it) {
          return it.jumlah + " " + it.nama_satuan + " " + it.nama_barang;
        })
        .join(", ");

      db.pengiriman.unshift({
        id_pengiriman: "krm-" + Date.now(),
        transaksi_id: trx.id_transaksi,
        no_nota: trx.no_nota,
        nama_pelanggan: trx.nama_pelanggan,
        kontak_pelanggan: pel ? pel.kontak : "-",
        pengirim_id: kurir.id_pengguna,
        nama_pengirim: kurir.nama.replace(/\s*\(.*?\)\s*/g, ""),
        alamat_tujuan: alamat,
        ringkasan_barang: ringkasan || "Sesuai nota transaksi",
        status: "Menunggu Dikirim",
        foto_bukti_url: "",
        alasan_penukaran: "",
        foto_barang_url: "",
        tanggal_penugasan: window.WF.nowString(),
        tanggal_terima: "-",
      });

      window.WF.pushNotif(
        "Penugasan Pengiriman",
        kurir.nama,
        "Email & WhatsApp",
        "Tugas pengiriman baru untuk nota " +
          trx.no_nota +
          " menuju " +
          alamat +
          "."
      );
      window.WF.recordLog(
        "Penugasan Pengiriman",
        "Menugaskan pengiriman nota " + trx.no_nota + " kepada " + kurir.nama,
        "-",
        "Status: Menunggu Dikirim"
      );
      window.WF.setFlash(
        "Penugasan pengiriman nota " +
          trx.no_nota +
          " berhasil dibuat dan notifikasi dikirim ke Pengirim."
      );
      window.WF.navigate("penugasan-pengiriman");
      return;
    }

    // 14. Formulir Konfirmasi Bukti Penerimaan Pengiriman (Pengirim)
    if (form.id === "wf-form-bukti-kirim") {
      const krmId = form.getAttribute("data-id");
      const fotoBukti = String(
        fd.get("foto_bukti_url") || "foto-serah-terima.jpg"
      );
      const k = db.pengiriman.find(function (x) {
        return x.id_pengiriman === krmId;
      });
      if (k) {
        k.status = "Terkirim";
        k.foto_bukti_url = fotoBukti;
        k.tanggal_terima = window.WF.nowString();
        window.WF.pushNotif(
          "Pengiriman Terkirim",
          "Kasir & Pemilik",
          "WhatsApp & Sistem",
          "Pengiriman nota " +
            k.no_nota +
            " ke " +
            k.nama_pelanggan +
            " selesai diterima beserta bukti foto."
        );
        window.WF.recordLog(
          "Proses Pengiriman Barang",
          "Menyelesaikan pengiriman " + k.no_nota + " dengan unggah bukti terima",
          "Status: Dalam Perjalanan",
          "Status: Terkirim (" + fotoBukti + ")"
        );
        window.WF.setFlash(
          "Pengiriman " +
            k.no_nota +
            " berhasil ditandai Terkirim dan bukti penerimaan tersimpan."
        );
      }
      window.WF.navigate("riwayat-pengiriman");
      return;
    }

    // 15. Formulir Pengajuan Penukaran dari Lokasi Pelanggan (Pengirim)
    if (form.id === "wf-form-tukar-kirim") {
      const krmId = form.getAttribute("data-id");
      const alasan = String(fd.get("alasan_penukaran") || "").trim();
      const fotoBarang = String(
        fd.get("foto_barang_url") || "foto-barang-tukar.jpg"
      );
      const k = db.pengiriman.find(function (x) {
        return x.id_pengiriman === krmId;
      });
      if (k && alasan) {
        k.status = "Pengajuan Penukaran";
        k.alasan_penukaran = alasan;
        k.foto_barang_url = fotoBarang;

        db.penukaran.unshift({
          id_penukaran: "pnk-" + Date.now(),
          transaksi_id: k.transaksi_id,
          no_nota: k.no_nota,
          nama_pelanggan: k.nama_pelanggan,
          sumber_pengajuan: "Pengirim Lapangan",
          status: "menunggu",
          alasan_penukaran: alasan,
          alasan_penolakan: "",
          barang_asal: k.ringkasan_barang,
          kondisi_barang: "Rusak",
          barang_pengganti: "Menunggu pemeriksaan Kasir",
          selisih_harga: 0,
          foto_barang_url: fotoBarang,
          tanggal_pengajuan: window.WF.nowString(),
          tanggal_selesai: "-",
        });

        window.WF.pushNotif(
          "Pengajuan Penukaran Lapangan",
          "Kasir",
          "WhatsApp & Sistem",
          "Pengirim melaporkan pengajuan penukaran dari " +
            k.nama_pelanggan +
            " (" +
            k.no_nota +
            "): " +
            alasan
        );
        window.WF.recordLog(
          "Proses Pengiriman Barang",
          "Mencatat pengajuan penukaran pelanggan di lokasi pada " + k.no_nota,
          "Status: Dalam Perjalanan",
          "Status: Pengajuan Penukaran (" + fotoBarang + ")"
        );
        window.WF.setFlash(
          "Pengajuan penukaran " +
            k.no_nota +
            " berhasil dikirim ke Kasir untuk ditindaklanjuti."
        );
      }
      window.WF.navigate("daftar-penugasan-pengiriman");
      return;
    }

    // 16. Formulir Laporan Kendala Pengiriman (Pengirim)
    if (form.id === "wf-form-kendala") {
      const krmId = String(fd.get("pengiriman_id") || "");
      const jenis = String(fd.get("jenis_kendala") || "");
      const desc = String(fd.get("deskripsi") || "").trim();
      const fotoKnd = String(
        fd.get("foto_kendala_url") || "foto-kendala-lapangan.jpg"
      );

      const k = db.pengiriman.find(function (x) {
        return x.id_pengiriman === krmId;
      });
      if (k && desc) {
        k.status = "Ada Kendala";
        db.laporan_kendala.unshift({
          id_laporan: "knd-" + Date.now(),
          pengiriman_id: k.id_pengiriman,
          no_nota: k.no_nota,
          nama_pelanggan: k.nama_pelanggan,
          alamat_tujuan: k.alamat_tujuan,
          nama_pengirim: k.nama_pengirim,
          jenis_kendala: jenis,
          deskripsi: desc,
          foto_kendala_url: fotoKnd,
          created_at: window.WF.nowString(),
        });

        window.WF.pushNotif(
          "Kendala Pengiriman",
          "Kasir & Pemilik",
          "WhatsApp & Email",
          k.nama_pengirim +
            " melaporkan kendala pada " +
            k.no_nota +
            ": " +
            jenis +
            "."
        );
        window.WF.recordLog(
          "Laporan Kendala Pengiriman",
          "Melaporkan kendala pengiriman " + k.no_nota + " (" + jenis + ")",
          "-",
          "Status: Ada Kendala (" + fotoKnd + ")"
        );
        window.WF.setFlash(
          "Laporan kendala pengiriman " +
            k.no_nota +
            " berhasil disimpan dan diteruskan ke Kasir serta Pemilik."
        );
      }
      window.WF.navigate("laporan-kendala-pengiriman");
      return;
    }

    // 17. Formulir Tambah / Ubah Akun Pengguna (Pemilik / Admin)
    if (form.id === "wf-form-pengguna") {
      const editId = form.getAttribute("data-edit-id");
      const nama = String(fd.get("nama") || "").trim();
      const uname = String(fd.get("username") || "").trim().toLowerCase();
      const pass = String(fd.get("password") || "").trim();
      const role = String(fd.get("role") || "kasir");
      const status = String(fd.get("status") || "aktif");

      const duplicate = db.pengguna.find(function (u) {
        return u.username.toLowerCase() === uname && u.id_pengguna !== editId;
      });
      if (duplicate) {
        window.WF.setFlash(
          "Nama pengguna @" + uname + " sudah dipakai oleh akun lain."
        );
        window.WF.render();
        return;
      }

      if (editId) {
        const usr = db.pengguna.find(function (u) {
          return u.id_pengguna === editId;
        });
        if (usr) {
          const prevRole = usr.role;
          usr.nama = nama;
          usr.username = uname;
          if (pass) usr.password = pass;
          usr.role = role;
          usr.status = status;
          window.WF.recordLog(
            "Pengguna & Hak Akses",
            "Memperbarui akun pengguna @" + uname,
            "Peran Lama: " + prevRole,
            "Peran Baru: " + role + " (" + status + ")"
          );
          window.WF.setFlash("Akun @" + uname + " berhasil diperbarui.");
        }
      } else {
        db.pengguna.push({
          id_pengguna: "usr-" + Date.now(),
          nama: nama,
          username: uname,
          password: pass || "123",
          role: role,
          status: status,
          created_at: window.WF.nowString(),
        });
        window.WF.recordLog(
          "Pengguna & Hak Akses",
          "Menambahkan akun pengguna baru @" + uname,
          "-",
          window.WF.ROLE_LABELS[role] + " (" + status + ")"
        );
        window.WF.setFlash("Akun baru @" + uname + " berhasil ditambahkan.");
      }
      window.WF.navigate("pengguna-dan-hak-akses");
    }
  });

  // Render awal saat halaman selesai dimuat.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      window.WF.render();
    });
  } else {
    window.WF.render();
  }
})();
