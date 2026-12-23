"use client";

import { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/ui/page-header";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Input,
  Label,
} from "@/components/ui";
import { TabParamSync } from "@/components/ui/tab-param-sync";
import {
  Plus,
  AlertCircle,
  ArrowLeft,
  Barcode,
  ClipboardList,
  Package,
  Banknote,
  Download,
  Boxes,
  AlertTriangle,
  Truck,
  CheckCircle2,
  Printer,
} from "lucide-react";
import { useSessionUser } from "@/lib/use-session-user";
import { useBarang } from "./use-barang";
import { TabelKatalogBarang } from "./komponen/TabelKatalogBarang";
import { TabelMutasiBarang } from "./komponen/TabelMutasiBarang";
import { PanelRestokBarang } from "./komponen/PanelRestokBarang";
import { TabelHutangPemasok } from "./komponen/TabelHutangPemasok";
import { ModalBarang } from "./komponen/ModalBarang";
import {
  FormBuatPesananCard,
  FormPenerimaanPesananCard,
  FormReturPesananCard,
} from "./komponen/FormKasirPesanan";
import {
  FormBatasStokCard,
  CetakBarcodeMassalCard,
} from "./komponen/KasirBatasStokDanBarcode";

const BARANG_ALLOWED_TABS = ["katalog", "mutasi", "restok", "hutang"] as const;

export default function BarangPage() {
  const { role } = useSessionUser();
  const isAdmin = role === "admin";

  const [kasirPoView, setKasirPoView] = useState<
    "list" | "formulir" | "penerimaan" | "retur"
  >("list");
  const [kasirKatalogView, setKasirKatalogView] = useState<
    "list" | "batas-stok" | "cetak-barcode"
  >("list");
  const [selectedPoId, setSelectedPoId] = useState("");
  const [adminRestokDetailId, setAdminRestokDetailId] = useState("");
  const [adminHutangSelectedId, setAdminHutangSelectedId] = useState("");
  const [kasirPoInfo, setKasirPoInfo] = useState<string | null>(null);
  const [showKeluarScan, setShowKeluarScan] = useState(false);

  const openKasirPoView = (
    view: "list" | "formulir" | "penerimaan" | "retur",
    poId = ""
  ) => {
    setSelectedPoId(poId);
    setKasirPoView(view);
    setKasirPoInfo(null);
  };

  const openKasirKatalogView = (
    view: "list" | "batas-stok" | "cetak-barcode"
  ) => {
    setKasirKatalogView(view);
    setKasirPoInfo(null);
  };

  const {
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
    lowStockItems,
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
  } = useBarang();

  const handleTabFromUrl = useCallback(
    (tab: string) => {
      if (tab === "hutang" && !isAdmin) return;
      setActiveTab(tab as "katalog" | "mutasi" | "restok" | "hutang");
    },
    [isAdmin, setActiveTab]
  );

  useEffect(() => {
    setKasirPoView("list");
    setKasirKatalogView("list");
    setShowModal(false);
    setAdminRestokDetailId("");
    setAdminHutangSelectedId("");
  }, [activeTab, setShowModal]);

  useEffect(() => {
    if (!isAdmin && activeTab === "hutang") {
      setActiveTab("katalog");
    }
  }, [isAdmin, activeTab, setActiveTab]);

  const kosongCount = items.filter((i) => Number(i.stok) <= 0).length;
  const totalNilaiPesanan = pesananList.reduce(
    (acc, p) => acc + Number(p.total || 0),
    0
  );
  const totalSisaHutang = tagihanPemasokList.reduce(
    (acc, t) => acc + Number(t.sisa_tagihan || 0),
    0
  );
  const belumLunasCount = tagihanPemasokList.filter(
    (t) => Number(t.sisa_tagihan || 0) > 0
  ).length;
  const menungguPesananCount = pesananList.filter(
    (p) =>
      p.status_barang === "menunggu" ||
      p.status_barang === "Menunggu Barang" ||
      p.status_barang === "retur" ||
      p.status_barang === "Menunggu Pengganti" ||
      p.status_barang === "sebagian_diterima"
  ).length;
  const selesaiPesananCount = pesananList.filter(
    (p) => p.status_barang === "diterima" || p.status_barang === "Selesai"
  ).length;

  const activeRestokAdminPo = adminRestokDetailId
    ? pesananList.find((p) => p.id_pesanan === adminRestokDetailId) || null
    : null;

  const adminPageMeta =
    activeTab === "restok"
      ? activeRestokAdminPo
        ? {
            crumbs: [
              { label: "Pemantauan Toko" },
              { label: "Laporan Pesanan", href: "/barang?tab=restok" },
              { label: "Rincian Pesanan" },
            ],
            title: "Rincian Pesanan",
          }
        : {
            crumbs: [{ label: "Pemantauan Toko" }, { label: "Laporan Pesanan" }],
            title: "Laporan Pesanan",
          }
      : activeTab === "hutang"
        ? adminHutangSelectedId
          ? {
              crumbs: [
                { label: "Keuangan & Persetujuan" },
                { label: "Hutang Pemasok", href: "/barang?tab=hutang" },
                { label: "Pembayaran Tagihan Pemasok" },
              ],
              title: "Pembayaran Tagihan Pemasok",
            }
          : {
              crumbs: [
                { label: "Keuangan & Persetujuan" },
                { label: "Hutang Pemasok" },
              ],
              title: "Hutang Pemasok",
            }
        : activeTab === "mutasi"
          ? {
              crumbs: [
                { label: "Pemantauan Toko" },
                { label: "Riwayat Keluar Masuk" },
              ],
              title: "Riwayat Keluar Masuk",
            }
          : {
              crumbs: [{ label: "Pemantauan Toko" }, { label: "Stok Barang" }],
              title: "Stok Barang",
            };

  const kasirPageMeta =
    activeTab === "restok"
      ? kasirPoView === "formulir"
        ? {
            crumbs: [
              { label: "Persediaan & Pembelian" },
              { label: "Pesanan Pembelian" },
              { label: "Formulir Pesanan" },
            ],
            title: "Formulir Pesanan",
          }
        : kasirPoView === "penerimaan"
          ? {
              crumbs: [
                { label: "Persediaan & Pembelian" },
                { label: "Pesanan Pembelian" },
                { label: "Penerimaan Barang / Pengganti" },
              ],
              title: "Penerimaan Barang / Pengganti",
            }
          : kasirPoView === "retur"
            ? {
                crumbs: [
                  { label: "Persediaan & Pembelian" },
                  { label: "Pesanan Pembelian" },
                  { label: "Retur Barang" },
                ],
                title: "Retur Barang",
              }
            : {
                crumbs: [
                  { label: "Persediaan & Pembelian" },
                  { label: "Pesanan Pembelian" },
                ],
                title: "Pesanan Pembelian",
              }
      : activeTab === "mutasi"
        ? {
            crumbs: [
              { label: "Persediaan & Pembelian" },
              { label: "Barang Keluar" },
            ],
            title: "Barang Keluar",
          }
        : showModal
          ? {
              crumbs: [
                { label: "Persediaan & Pembelian" },
                { label: "Barang & Stok" },
                { label: editingItem ? "Ubah Barang" : "Tambah Barang" },
              ],
              title: editingItem
                ? `Ubah Barang (${editingItem.kode_barang})`
                : "Tambah Barang Baru",
            }
          : kasirKatalogView === "batas-stok"
          ? {
              crumbs: [
                { label: "Persediaan & Pembelian" },
                { label: "Barang & Stok" },
                { label: "Formulir Batas Stok" },
              ],
              title: "Formulir Batas Stok",
            }
          : kasirKatalogView === "cetak-barcode"
            ? {
                crumbs: [
                  { label: "Persediaan & Pembelian" },
                  { label: "Barang & Stok" },
                  { label: "Cetak Label Barcode" },
                ],
                title: "Cetak Label Barcode",
              }
            : {
                crumbs: [
                  { label: "Persediaan & Pembelian" },
                  { label: "Barang & Stok" },
                ],
                title: "Barang & Stok",
              };

  return (
    <div className="flex flex-col gap-6">
      <TabParamSync
        allowedTabs={BARANG_ALLOWED_TABS}
        defaultTab="katalog"
        onTab={handleTabFromUrl}
      />
      <PageHeader
        crumbs={isAdmin ? adminPageMeta.crumbs : kasirPageMeta.crumbs}
        title={isAdmin ? adminPageMeta.title : kasirPageMeta.title}
        actions={
          isAdmin ? (
            activeTab === "katalog" ? (
              <Button onClick={handleExportStokCSV}>
                <Download className="w-4 h-4" />
                <span>Ekspor Stok ke Excel</span>
              </Button>
            ) : activeTab === "hutang" && adminHutangSelectedId ? (
              <Button
                variant="outline"
                onClick={() => setAdminHutangSelectedId("")}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </Button>
            ) : activeTab === "restok" && activeRestokAdminPo ? (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => setAdminRestokDetailId("")}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali</span>
                </Button>
                {activeRestokAdminPo.sisa_tagihan > 0 && (
                  <Button
                    onClick={() => {
                      const poId = activeRestokAdminPo.id_pesanan;
                      setAdminRestokDetailId("");
                      setActiveTab("hutang");
                      setTimeout(() => setAdminHutangSelectedId(poId), 0);
                    }}
                  >
                    Bayar Tagihan Pemasok
                  </Button>
                )}
              </div>
            ) : undefined
          ) : activeTab === "restok" ? (
            kasirPoView === "list" ? (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => openKasirPoView("retur")}
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Retur Barang</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => openKasirPoView("penerimaan")}
                >
                  <Truck className="w-4 h-4" />
                  <span>Penerimaan Barang / Pengganti</span>
                </Button>
                <Button onClick={() => openKasirPoView("formulir")}>
                  <Plus className="w-4 h-4" />
                  <span>Buat Pesanan Baru</span>
                </Button>
              </div>
            ) : (
              <Button variant="outline" onClick={() => openKasirPoView("list")}>
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </Button>
            )
          ) : activeTab === "mutasi" ? (
            <Button
              variant="outline"
              onClick={() => setShowKeluarScan((v) => !v)}
            >
              <Barcode className="w-4 h-4" />
              <span>Pindai Barcode Barang</span>
            </Button>
          ) : showModal ? (
            <Button variant="outline" onClick={() => setShowModal(false)}>
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Barang &amp; Stok</span>
            </Button>
          ) : kasirKatalogView === "batas-stok" ? (
            <Button
              variant="outline"
              onClick={() => openKasirKatalogView("list")}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Barang &amp; Stok</span>
            </Button>
          ) : kasirKatalogView === "cetak-barcode" ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                onClick={() => openKasirKatalogView("list")}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </Button>
              <Button onClick={() => window.print()}>
                <Printer className="w-4 h-4" />
                <span>Cetak &amp; Tempel Label</span>
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                onClick={() => openKasirKatalogView("batas-stok")}
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Atur Batas Stok</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => openKasirKatalogView("cetak-barcode")}
              >
                <Barcode className="w-4 h-4" />
                <span>Cetak Label Barcode</span>
              </Button>
              <Button onClick={openAddModal}>
                <Plus className="w-4 h-4" />
                <span>Tambah Barang</span>
              </Button>
            </div>
          )
        }
      />

      {isAdmin &&
        (activeTab === "hutang" && !adminHutangSelectedId ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
            <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2.5">
                <span className="text-[13px] font-medium text-[#64748B]">
                  Total Nilai Pesanan
                </span>
                <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                  <ClipboardList className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
                Rp {totalNilaiPesanan.toLocaleString("id-ID")}
              </div>
            </Card>
            <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2.5">
                <span className="text-[13px] font-medium text-[#64748B]">
                  Sisa Hutang Pemasok
                </span>
                <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                  <Banknote className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
                Rp {totalSisaHutang.toLocaleString("id-ID")}
              </div>
            </Card>
            <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2.5">
                <span className="text-[13px] font-medium text-[#64748B]">
                  Pesanan Belum Lunas
                </span>
                <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
                {belumLunasCount} Pesanan
              </div>
            </Card>
            <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2.5">
                <span className="text-[13px] font-medium text-[#64748B]">
                  Mitra Pemasok
                </span>
                <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                  <Truck className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
                {pemasokList.length} Pemasok
              </div>
            </Card>
          </div>
        ) : activeTab === "katalog" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
            <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2.5">
                <span className="text-[13px] font-medium text-[#64748B]">
                  Total Katalog Barang
                </span>
                <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                  <Boxes className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
                {items.length} Produk
              </div>
            </Card>
            <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2.5">
                <span className="text-[13px] font-medium text-[#64748B]">
                  Barang Aktif Dijual
                </span>
                <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                  <Package className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
                {items.length} Produk
              </div>
            </Card>
            <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2.5">
                <span className="text-[13px] font-medium text-[#64748B]">
                  Stok Hampir Habis
                </span>
                <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
                {lowStockItems.length} Barang
              </div>
            </Card>
            <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2.5">
                <span className="text-[13px] font-medium text-[#64748B]">
                  Stok Kosong (0)
                </span>
                <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                  <AlertCircle className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
                {kosongCount} Barang
              </div>
            </Card>
          </div>
        ) : null)}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between gap-2 text-sm text-red-700 print:hidden">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-xs underline font-medium cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {activeTab === "katalog" &&
        (isAdmin ? (
          <TabelKatalogBarang
            search={search}
            setSearch={setSearch}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            categories={categories}
            filterStok={filterStok}
            setFilterStok={setFilterStok}
            lowStockCount={lowStockItems.length}
            loading={loading}
            submitting={submitting}
            filtered={filtered}
            setBarcodeItem={setBarcodeItem}
            openEditModal={openEditModal}
            handleToggleStatusBarang={handleToggleStatusBarang}
            readOnly={true}
          />
        ) : showModal ? (
          <Card className="print:hidden">
            <CardHeader className="border-b border-[#E2E8F0]">
              <CardTitle>
                {editingItem
                  ? `Formulir Ubah Data Barang (${editingItem.kode_barang} - ${editingItem.nama})`
                  : "Formulir Tambah Barang Baru"}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5">
              <form
                onSubmit={async (e) => {
                  await handleSaveBarang(e);
                  setKasirPoInfo(
                    editingItem
                      ? `Perubahan barang ${formData.kode_barang} berhasil disimpan.`
                      : `Barang baru ${formData.kode_barang} berhasil ditambahkan ke katalog.`
                  );
                }}
                className="flex flex-col gap-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Kode Barang</Label>
                    <Input
                      placeholder="Contoh: A089"
                      value={formData.kode_barang}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          kode_barang: e.target.value,
                        })
                      }
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label>Kategori</Label>
                    <Input
                      placeholder="Contoh: Material Dasar"
                      value={formData.kategori}
                      onChange={(e) =>
                        setFormData({ ...formData, kategori: e.target.value })
                      }
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label>Nama Barang</Label>
                    <Input
                      placeholder="Masukkan nama lengkap barang"
                      value={formData.nama}
                      onChange={(e) =>
                        setFormData({ ...formData, nama: e.target.value })
                      }
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label>Barcode (Code 128 / EAN)</Label>
                    <Input
                      placeholder="Contoh: 899202600089"
                      value={formData.barcode}
                      onChange={(e) =>
                        setFormData({ ...formData, barcode: e.target.value })
                      }
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label>Satuan Pembelian</Label>
                    <Input
                      placeholder="Sak / Dus / Truck"
                      value={formData.satuan_pembelian}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          satuan_pembelian: e.target.value,
                        })
                      }
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label>Isi per Satuan Beli</Label>
                    <Input
                      type="number"
                      min={1}
                      value={formData.isi_per_satuan_beli}
                      onChange={(e) => {
                        const isi = e.target.value;
                        const beliNum = Number(formData.harga_beli) || 0;
                        const isiNum = Math.max(1, Number(isi) || 1);
                        const modalUnit = Math.round(beliNum / isiNum);
                        setFormData({
                          ...formData,
                          isi_per_satuan_beli: isi,
                          harga: beliNum
                            ? String(Math.round(modalUnit * 1.3))
                            : formData.harga,
                        });
                      }}
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label>Satuan Jual Dasar</Label>
                    <Input
                      placeholder="Pcs / Sak / Batang"
                      value={formData.satuan}
                      onChange={(e) =>
                        setFormData({ ...formData, satuan: e.target.value })
                      }
                      className="mt-1"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <Label>Harga Beli Pemasok (Rp)</Label>
                    <Input
                      type="number"
                      placeholder="50000"
                      value={formData.harga_beli}
                      onChange={(e) => {
                        const beli = e.target.value;
                        const isiNum = Math.max(
                          1,
                          Number(formData.isi_per_satuan_beli) || 1
                        );
                        const modalUnit = beli
                          ? Math.round(Number(beli) / isiNum)
                          : 0;
                        const jualOtomatis = beli
                          ? String(Math.round(modalUnit * 1.3))
                          : formData.harga;
                        setFormData({
                          ...formData,
                          harga_beli: beli,
                          harga: jualOtomatis,
                        });
                      }}
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label>Harga Jual Awal (Rp) [+30%]</Label>
                    <Input
                      type="number"
                      placeholder="65000"
                      value={formData.harga}
                      onChange={(e) =>
                        setFormData({ ...formData, harga: e.target.value })
                      }
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label>Stok Terkini</Label>
                    <Input
                      type="number"
                      value={formData.stok}
                      onChange={(e) =>
                        setFormData({ ...formData, stok: e.target.value })
                      }
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label>Stok Minimum</Label>
                    <Input
                      type="number"
                      value={formData.stok_min}
                      onChange={(e) =>
                        setFormData({ ...formData, stok_min: e.target.value })
                      }
                      className="mt-1"
                      required
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-sm text-[#334155] cursor-pointer w-fit">
                  <input
                    type="checkbox"
                    checked={formData.barcode_fisik}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        barcode_fisik: e.target.checked,
                      })
                    }
                    className="rounded border-[#CBD5E1]"
                  />
                  <span>
                    Barang menggunakan label barcode fisik pada kemasan (centang
                    jika ditempel label)
                  </span>
                </label>

                <div className="flex justify-end gap-2 pt-4 border-t border-[#E2E8F0]">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowModal(false)}
                  >
                    Batal
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Menyimpan..." : "Simpan Barang"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : kasirKatalogView === "list" ? (
          <TabelKatalogBarang
            search={search}
            setSearch={setSearch}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            categories={categories}
            filterStok={filterStok}
            setFilterStok={setFilterStok}
            lowStockCount={lowStockItems.length}
            loading={loading}
            submitting={submitting}
            filtered={filtered}
            setBarcodeItem={setBarcodeItem}
            openEditModal={openEditModal}
            handleToggleStatusBarang={handleToggleStatusBarang}
            readOnly={false}
          />
        ) : kasirKatalogView === "batas-stok" ? (
          <FormBatasStokCard
            items={items}
            submitting={submitting}
            onSaveBatasStok={async (barang, stokMin) => {
              await handleUbahBatasStok(barang, stokMin);
              setKasirPoInfo(
                `Batas stok minimum ${barang.kode_barang} (${barang.nama}) diperbarui menjadi ${stokMin} ${barang.satuan_dasar}.`
              );
            }}
          />
        ) : (
          <CetakBarcodeMassalCard items={items} categories={categories} />
        ))}

      {kasirPoInfo && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between gap-2 text-sm text-emerald-800 print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{kasirPoInfo}</span>
          </div>
          <button
            type="button"
            onClick={() => setKasirPoInfo(null)}
            className="text-xs underline font-medium cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {activeTab === "mutasi" && (
        <TabelMutasiBarang
          mutasiList={mutasiList}
          items={items}
          submitting={submitting}
          scanOpen={showKeluarScan}
          onCloseScan={() => setShowKeluarScan(false)}
          onSaveBarangKeluarMulti={async (input) => {
            await handleSaveBarangKeluarMulti(input);
            setKasirPoInfo(
              "Pengeluaran barang berhasil dicatat dan stok gudang dikurangi."
            );
          }}
          readOnly={isAdmin}
        />
      )}

      {activeTab === "restok" &&
        (isAdmin || kasirPoView === "list" ? (
          <PanelRestokBarang
            lowStockItems={lowStockItems}
            restokList={restokList}
            pesananList={pesananList}
            items={items}
            setRestokForm={setRestokForm}
            setShowRestokModal={setShowRestokModal}
            handleUbahStatusRestok={handleUbahStatusRestok}
            selectedPesananId={adminRestokDetailId}
            onSelectPesananId={setAdminRestokDetailId}
            onBukaBayarPemasok={(poId) => {
              setActiveTab("hutang");
              if (poId) {
                setTimeout(() => setAdminHutangSelectedId(poId), 0);
              }
            }}
            onOpenPenerimaan={(poId) => openKasirPoView("penerimaan", poId)}
            onOpenRetur={(poId) => openKasirPoView("retur", poId)}
            readOnly={isAdmin}
          />
        ) : kasirPoView === "formulir" ? (
          <FormBuatPesananCard
            pemasokList={pemasokList}
            items={items}
            submitting={submitting}
            onSubmit={async (input) => {
              await handleCreatePesananMulti(input);
              setKasirPoView("list");
              setKasirPoInfo(
                "Pesanan pembelian berhasil dibuat dan dilaporkan ke Pemilik."
              );
            }}
            onCancel={() => openKasirPoView("list")}
          />
        ) : kasirPoView === "penerimaan" ? (
          <FormPenerimaanPesananCard
            pesananList={pesananList}
            initialPesananId={selectedPoId}
            submitting={submitting}
            onSubmit={async (input) => {
              await handleTerimaPesanan(input);
              setKasirPoView("list");
              setKasirPoInfo(
                "Penerimaan barang dan surat jalan berhasil dicatat; stok bertambah otomatis."
              );
            }}
            onCancel={() => openKasirPoView("list")}
          />
        ) : (
          <FormReturPesananCard
            pesananList={pesananList}
            initialPesananId={selectedPoId}
            submitting={submitting}
            onSubmit={async (input) => {
              await handleReturPesanan(input);
              setKasirPoView("list");
              setKasirPoInfo(
                "Retur barang ke sales pemasok dicatat dan menunggu unit pengganti."
              );
            }}
            onCancel={() => openKasirPoView("list")}
          />
        ))}

      {activeTab === "hutang" && isAdmin && (
        <TabelHutangPemasok
          tagihanList={tagihanPemasokList}
          selectedId={adminHutangSelectedId}
          onSelectId={setAdminHutangSelectedId}
          submitting={submitting}
          onBayarTagihan={handleBayarTagihanPemasok}
        />
      )}

      {!isAdmin && (
        <ModalBarang
          items={items}
          submitting={submitting}
          showMutasiModal={showMutasiModal}
          setShowMutasiModal={setShowMutasiModal}
          mutasiForm={mutasiForm}
          setMutasiForm={setMutasiForm}
          handleSaveMutasi={handleSaveMutasi}
          showRestokModal={showRestokModal}
          setShowRestokModal={setShowRestokModal}
          restokForm={restokForm}
          setRestokForm={setRestokForm}
          handleSaveRestok={handleSaveRestok}
          barcodeItem={barcodeItem}
          setBarcodeItem={setBarcodeItem}
        />
      )}
    </div>
  );
}
