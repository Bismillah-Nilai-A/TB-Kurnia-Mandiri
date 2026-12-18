"use client";

import { useState, useEffect, useCallback } from "react";
import {
  DEFAULT_REPORT_SUMMARY,
  downloadExcelCSV,
  formatIsoDateCell,
  muatDataLaporanSupabase,
  type PreviewTabLaporan,
  type ReportSummary,
} from "./layanan-laporan";

export function useLaporan() {
  const [dariTanggal, setDariTanggal] = useState("2026-01-01");
  const [sampaiTanggal, setSampaiTanggal] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<ReportSummary>(DEFAULT_REPORT_SUMMARY);
  const [previewTab, setPreviewTab] = useState<PreviewTabLaporan>("penjualan");
  const [trxRows, setTrxRows] = useState<Array<Record<string, unknown>>>([]);
  const [barangRows, setBarangRows] = useState<Array<Record<string, unknown>>>(
    []
  );
  const [mutasiRows, setMutasiRows] = useState<Array<Record<string, unknown>>>(
    []
  );
  const [kasbonRows, setKasbonRows] = useState<Array<Record<string, unknown>>>(
    []
  );

  const fetchReportData = useCallback(async () => {
    setLoading(true);
    try {
      const { trxs, brgs, muts, ksbs, summary: nextSummary } =
        await muatDataLaporanSupabase(dariTanggal, sampaiTanggal);
      setTrxRows(trxs);
      setBarangRows(brgs);
      setMutasiRows(muts);
      setKasbonRows(ksbs);
      setSummary(nextSummary);
    } finally {
      setLoading(false);
    }
  }, [dariTanggal, sampaiTanggal]);

  useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  const periodeLabel = `Periode: ${dariTanggal} s/d ${sampaiTanggal} | Diunduh: ${new Date().toLocaleDateString("id-ID")}`;

  const handleExportStokExcel = () => {
    const headers = [
      "Kode Barang",
      "Kategori",
      "Nama Barang",
      "Satuan Dasar",
      "Harga Modal (Rp)",
      "Harga Jual Awal (Rp)",
      "Stok Terkini",
      "Stok Minimum",
      "Nilai Modal (Rp)",
      "Nilai Jual (Rp)",
    ];
    const rows = barangRows.map((b) => [
      String(b.kode_barang || ""),
      String(b.kategori || ""),
      String(b.nama || ""),
      String(b.satuan_dasar || b.satuan || "Pcs"),
      Number(b.harga_modal || b.harga_beli || 0),
      Number(b.harga || 0),
      Number(b.stok || 0),
      Number(b.stok_minimum ?? b.stok_min ?? 5),
      Number(b.harga_modal || b.harga_beli || 0) * Number(b.stok || 0),
      Number(b.harga || 0) * Number(b.stok || 0),
    ]);
    downloadExcelCSV(
      "Laporan_Stok_dan_Daftar_Harga_CV_Kurnia_Mandiri",
      headers,
      rows,
      {
        sheetName: "Stok & Harga",
        title: "CV Kurnia Mandiri - Laporan Stok & Daftar Harga",
        subtitle: `Diunduh: ${new Date().toLocaleDateString("id-ID")} | Total Katalog: ${rows.length} barang`,
        summary: {
          label: "TOTAL PERSEDIAAN",
          sumColumnIndices: [6, 8, 9],
        },
      }
    );
  };

  const handleExportMutasiExcel = () => {
    const headers = [
      "Tanggal",
      "Jenis Mutasi",
      "No. Referensi",
      "Kode Barang",
      "Nama Barang",
      "Stok Sebelum",
      "Jumlah",
      "Stok Sesudah",
      "Harga Satuan (Rp)",
      "Total Harga (Rp)",
      "Pemasok / Tujuan",
      "Keterangan",
    ];
    const rows = mutasiRows.map((m) => {
      const mut = (m.mutasi as Record<string, unknown>) || {};
      const brg = (m.barang as Record<string, unknown>) || {};
      return [
        formatIsoDateCell(mut.tanggal),
        String(mut.jenis || "").toUpperCase(),
        String(mut.no_referensi || "-"),
        String(brg.kode_barang || ""),
        String(brg.nama || ""),
        Number(m.stok_sebelum || 0),
        Number(m.jumlah || 0),
        Number(m.stok_sesudah || 0),
        Number(m.harga_satuan || 0),
        Number(m.total_harga || 0),
        String(mut.supplier || mut.tujuan || "-"),
        String(m.keterangan || "-"),
      ];
    });
    downloadExcelCSV("Laporan_Keluar_Masuk_Barang_Otomatis", headers, rows, {
      sheetName: "Keluar Masuk",
      title: "CV Kurnia Mandiri - Laporan Barang Masuk & Keluar",
      subtitle: periodeLabel,
      summary: {
        label: "TOTAL MUTASI",
        sumColumnIndices: [6, 9],
      },
    });
  };

  const formatStatusBayarLabel = (raw: unknown) => {
    const s = String(raw || "").toLowerCase();
    if (s === "lunas") return "LUNAS";
    if (s === "sebagian") return "BAYAR SEBAGIAN";
    if (s === "menunggu") return "BELUM LUNAS";
    if (s === "dibatalkan") return "DIBATALKAN";
    return s.toUpperCase() || "-";
  };

  const handleExportPenjualanExcel = () => {
    const headers = [
      "No. Nota",
      "Tanggal",
      "Pelanggan",
      "Metode Pembayaran",
      "Total Belanja (Rp)",
      "Jumlah Dibayar (Rp)",
      "Sisa Tagihan (Rp)",
      "Status Pembayaran",
    ];
    const rows = trxRows.map((t) => {
      const plg = (t.pelanggan as Record<string, unknown>) || {};
      return [
        String(t.no_nota || ""),
        formatIsoDateCell(t.tanggal),
        String(plg.nama || "Pelanggan Umum"),
        String(t.jenis_pembayaran || "").toUpperCase(),
        Number(t.total || 0),
        Number(t.jumlah_dibayar || 0),
        Number(t.sisa_tagihan || 0),
        formatStatusBayarLabel(t.status_bayar),
      ];
    });
    downloadExcelCSV("Laporan_Rekap_Penjualan_POS", headers, rows, {
      sheetName: "Rekap Penjualan",
      title: "CV Kurnia Mandiri - Rekapitulasi Penjualan POS",
      subtitle: periodeLabel,
      summary: {
        label: "TOTAL PENJUALAN",
        sumColumnIndices: [4, 5, 6],
      },
    });
  };

  const handleExportPiutangExcel = () => {
    const headers = [
      "Tanggal Pengajuan",
      "Pelanggan",
      "No. Nota",
      "Jumlah Kasbon (Rp)",
      "Status Kasbon",
      "Alasan Penolakan",
    ];
    const rows = kasbonRows.map((k) => {
      const plg = (k.pelanggan as Record<string, unknown>) || {};
      const trx = (k.transaksi as Record<string, unknown>) || {};
      return [
        formatIsoDateCell(k.tanggal_pengajuan || trx.tanggal),
        String(plg.nama || "-"),
        String(trx.no_nota || "-"),
        Number(k.jumlah_kasbon || 0),
        String(k.status || "").toUpperCase(),
        String(k.alasan_penolakan || "-"),
      ];
    });
    downloadExcelCSV("Laporan_Piutang_dan_Kasbon_Pelanggan", headers, rows, {
      sheetName: "Piutang & Kasbon",
      title: "CV Kurnia Mandiri - Laporan Piutang & Kasbon Pelanggan",
      subtitle: periodeLabel,
      summary: {
        label: "TOTAL KASBON",
        sumColumnIndices: [3],
      },
    });
  };

  return {
    dariTanggal,
    setDariTanggal,
    sampaiTanggal,
    setSampaiTanggal,
    loading,
    summary,
    previewTab,
    setPreviewTab,
    trxRows,
    barangRows,
    mutasiRows,
    kasbonRows,
    fetchReportData,
    handleExportStokExcel,
    handleExportMutasiExcel,
    handleExportPenjualanExcel,
    handleExportPiutangExcel,
  };
}
