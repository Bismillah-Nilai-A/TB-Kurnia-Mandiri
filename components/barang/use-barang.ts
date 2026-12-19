"use client";

import { useState, useEffect, useCallback } from "react";
import {
  type BarangRow,
  type MutasiJoined,
  type RestokJoined,
  type PesananPembelianAdminRow,
  type PemasokRow,
  type TagihanPemasokRow,
  type FormBarangState,
  type FormMutasiState,
  type FormRestokState,
  type CreatePesananMultiInput,
  type TerimaPesananInput,
  type ReturPesananInput,
  type BarangKeluarMultiInput,
  INITIAL_KATALOG,
  INITIAL_MUTASI,
  INITIAL_RESTOK,
  INITIAL_PEMASOK,
  INITIAL_TAGIHAN_PEMASOK,
  fetchAllBarangData,
  simpanBarangKeDatabase,
  toggleStatusBarangDiDatabase,
  simpanMutasiKeDatabase,
  simpanRestokKeDatabase,
  ubahStatusRestokDiDatabase,
  catatPembayaranPemasokKeDatabase,
  buatPesananPembelianMultiDB,
  terimaPesananBarangDB,
  returBarangPesananDB,
  simpanBarangKeluarMultiDB,
  ubahBatasStokMinimumDB,
} from "./layanan-barang";
import { downloadExcelCSV } from "../laporan/layanan-laporan";

export function useBarang() {
  const [activeTab, setActiveTab] = useState<
    "katalog" | "mutasi" | "restok" | "hutang"
  >("katalog");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("SEMUA");
  const [filterStok, setFilterStok] = useState<
    "semua" | "menipis" | "aktif" | "nonaktif"
  >("semua");
  const [items, setItems] = useState<BarangRow[]>(INITIAL_KATALOG);
  const [mutasiList, setMutasiList] = useState<MutasiJoined[]>(INITIAL_MUTASI);
  const [restokList, setRestokList] = useState<RestokJoined[]>(INITIAL_RESTOK);
  const [pesananList, setPesananList] = useState<PesananPembelianAdminRow[]>(
    []
  );
  const [pemasokList, setPemasokList] =
    useState<PemasokRow[]>(INITIAL_PEMASOK);
  const [tagihanPemasokList, setTagihanPemasokList] = useState<
    TagihanPemasokRow[]
  >(INITIAL_TAGIHAN_PEMASOK);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal Tambah / Edit Barang
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<BarangRow | null>(null);
  const [formData, setFormData] = useState<FormBarangState>({
    kode_barang: "",
    nama: "",
    kategori: "Material Dasar",
    barcode: "",
    barcode_fisik: true,
    harga_beli: "",
    harga: "",
    stok: "",
    stok_min: "5",
    satuan: "Pcs",
    satuan_pembelian: "Pcs",
    isi_per_satuan_beli: "1",
  });
  const [submitting, setSubmitting] = useState(false);

  // Modal Barcode Print
  const [barcodeItem, setBarcodeItem] = useState<BarangRow | null>(null);

  // Modal Mutasi Barang Masuk / Keluar
  const [showMutasiModal, setShowMutasiModal] = useState(false);
  const [mutasiForm, setMutasiForm] = useState<FormMutasiState>({
    jenis: "masuk",
    barang_id: "",
    jumlah: "1",
    pemasok_id: "",
    supplier: "",
    no_referensi: "",
    jenis_bayar: "tunai",
    tanggal_jatuh_tempo: "",
    tujuan: "Penjualan / Operasional",
    keterangan: "",
  });

  // Modal Rencana Restok
  const [showRestokModal, setShowRestokModal] = useState(false);
  const [restokForm, setRestokForm] = useState<FormRestokState>({
    barang_id: "",
    restok: "20",
  });

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllBarangData();
      setItems(data.items);
      setMutasiList(data.mutasiList);
      setRestokList(data.restokList);
      setPesananList(data.pesananList);
      setPemasokList(data.pemasokList);
      setTagihanPemasokList(data.tagihanPemasokList);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const categories = [
    "SEMUA",
    ...Array.from(new Set(items.map((item) => item.kategori))).sort(),
  ];

  const filtered = items.filter((item) => {
    const isNonaktif = item.status === "nonaktif";
    const matchCategory =
      selectedCategory === "SEMUA" || item.kategori === selectedCategory;
    const matchStok =
      filterStok === "semua" ||
      (filterStok === "menipis" && !isNonaktif && item.stok <= item.stok_minimum) ||
      (filterStok === "aktif" && !isNonaktif) ||
      (filterStok === "nonaktif" && isNonaktif);
    const q = search.toLowerCase();
    const matchSearch =
      item.nama.toLowerCase().includes(q) ||
      item.kode_barang.toLowerCase().includes(q) ||
      item.kategori.toLowerCase().includes(q) ||
      (item.barcode || "").toLowerCase().includes(q);
    return matchCategory && matchStok && matchSearch;
  });

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      kode_barang: `A${String(items.length + 1).padStart(3, "0")}`,
      nama: "",
      kategori: "Material Dasar",
      barcode: `8992026${String(items.length + 1).padStart(5, "0")}`,
      barcode_fisik: true,
      harga_beli: "",
      harga: "",
      stok: "20",
      stok_min: "5",
      satuan: "Pcs",
      satuan_pembelian: "Pcs",
      isi_per_satuan_beli: "1",
    });
    setShowModal(true);
  };

  const openEditModal = (item: BarangRow) => {
    setEditingItem(item);
    setFormData({
      kode_barang: item.kode_barang,
      nama: item.nama,
      kategori: item.kategori,
      barcode: item.barcode || "",
      barcode_fisik: item.barcode_fisik ?? true,
      harga_beli: String(item.harga_beli || item.harga_modal || 0),
      harga: String(item.harga || 0),
      stok: String(item.stok || 0),
      stok_min: String(item.stok_minimum || 5),
      satuan: item.satuan_dasar || "Pcs",
      satuan_pembelian: item.satuan_pembelian || item.satuan_dasar || "Pcs",
      isi_per_satuan_beli: String(item.isi_per_satuan_beli || 1),
    });
    setShowModal(true);
  };

  const handleSaveBarang = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await simpanBarangKeDatabase(formData, editingItem);
      setShowModal(false);
      await fetchAllData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan barang");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatusBarang = async (
    item: BarangRow
  ): Promise<"aktif" | "nonaktif" | null> => {
    setSubmitting(true);
    setError(null);
    try {
      const nextStatus = await toggleStatusBarangDiDatabase(item);
      await fetchAllData();
      return nextStatus;
    } catch (err) {
      setError(
        `Gagal mengubah status barang (${err instanceof Error ? err.message : ""})`
      );
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveMutasi = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await simpanMutasiKeDatabase(mutasiForm, items);
      setShowMutasiModal(false);
      await fetchAllData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mencatat mutasi");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveRestok = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await simpanRestokKeDatabase(restokForm, items);
      setShowRestokModal(false);
      await fetchAllData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan restok");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUbahStatusRestok = async (
    r: RestokJoined,
    nextStatus: string
  ) => {
    try {
      await ubahStatusRestokDiDatabase(r, nextStatus);
      await fetchAllData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengubah status pesanan"
      );
    }
  };

  const handleBayarTagihanPemasok = async (
    tagihan: TagihanPemasokRow,
    nominal: number,
    keterangan: string,
    pembayaranId?: string,
    tanggalBayar?: string
  ) => {
    setSubmitting(true);
    setError(null);
    try {
      await catatPembayaranPemasokKeDatabase(
        tagihan,
        nominal,
        keterangan,
        pembayaranId,
        tanggalBayar
      );
      await fetchAllData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mencatat pembayaran tagihan pemasok"
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreatePesananMulti = async (input: CreatePesananMultiInput) => {
    setSubmitting(true);
    setError(null);
    try {
      await buatPesananPembelianMultiDB(input, items);
      await fetchAllData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan pesanan pembelian"
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleTerimaPesanan = async (
    input: Omit<TerimaPesananInput, "items">
  ) => {
    setSubmitting(true);
    setError(null);
    try {
      await terimaPesananBarangDB({ ...input, items });
      await fetchAllData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mencatat penerimaan pesanan"
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturPesanan = async (
    input: Omit<ReturPesananInput, "items">
  ) => {
    setSubmitting(true);
    setError(null);
    try {
      await returBarangPesananDB({ ...input, items });
      await fetchAllData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan retur pesanan"
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveBarangKeluarMulti = async (input: BarangKeluarMultiInput) => {
    setSubmitting(true);
    setError(null);
    try {
      await simpanBarangKeluarMultiDB(input, items);
      await fetchAllData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mencatat pengeluaran barang"
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleUbahBatasStok = async (barang: BarangRow, stokMinimum: number) => {
    setSubmitting(true);
    setError(null);
    try {
      await ubahBatasStokMinimumDB(barang, stokMinimum);
      await fetchAllData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui batas stok minimum"
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportStokCSV = () => {
    const headers = [
      "Kode Barang",
      "Nama Barang",
      "Kategori",
      "Satuan Dasar",
      "Stok",
      "Batas Minimum",
      "Harga Modal (Rp)",
      "Harga Jual Awal (Rp)",
    ];
    const rows = filtered.map((b) => [
      b.kode_barang,
      b.nama,
      b.kategori,
      b.satuan_dasar,
      Number(b.stok),
      Number(b.stok_minimum),
      Number(b.harga_modal || b.harga_beli || 0),
      Number(b.harga || 0),
    ]);
    downloadExcelCSV("Stok_Barang_CV_Kurnia_Mandiri", headers, rows, {
      sheetName: "Stok Barang",
      title: "CV Kurnia Mandiri - Stok Barang Tersaring",
      subtitle: `Diunduh: ${new Date().toLocaleDateString("id-ID")} | Total: ${rows.length} barang`,
      summary: {
        label: "TOTAL STOK",
        sumColumnIndices: [4],
      },
    });
  };

  const totalNilaiStokJual = filtered.reduce(
    (acc, item) => acc + Number(item.harga) * Number(item.stok),
    0
  );
  const totalNilaiModal = filtered.reduce(
    (acc, item) =>
      acc +
      Number(item.harga_modal || item.harga_beli || item.harga / 1.3) *
        Number(item.stok),
    0
  );
  const lowStockItems = items.filter(
    (i) =>
      i.status !== "nonaktif" &&
      Number(i.stok) <= Number(i.stok_minimum)
  );

  return {
    activeTab,
    setActiveTab,
    search,
    setSearch,
    selectedCategory,
    setSelectedCategory,
    filterStok,
    setFilterStok,
    items,
    mutasiList,
    restokList,
    pesananList,
    pemasokList,
    tagihanPemasokList,
    loading,
    error,
    setError,
    showModal,
    setShowModal,
    editingItem,
    setEditingItem,
    formData,
    setFormData,
    submitting,
    barcodeItem,
    setBarcodeItem,
    showMutasiModal,
    setShowMutasiModal,
    mutasiForm,
    setMutasiForm,
    showRestokModal,
    setShowRestokModal,
    restokForm,
    setRestokForm,
    categories,
    filtered,
    totalNilaiStokJual,
    totalNilaiModal,
    lowStockItems,
    fetchAllData,
    openAddModal,
    openEditModal,
    handleSaveBarang,
    handleToggleStatusBarang,
    handleSaveMutasi,
    handleSaveRestok,
    handleUbahStatusRestok,
    handleBayarTagihanPemasok,
    handleCreatePesananMulti,
    handleTerimaPesanan,
    handleReturPesanan,
    handleSaveBarangKeluarMulti,
    handleUbahBatasStok,
    handleExportStokCSV,
  };
}
