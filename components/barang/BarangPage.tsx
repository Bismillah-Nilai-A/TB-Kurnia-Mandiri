"use client";

import { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Button, Card } from "@/components/ui";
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
    handleDeleteBarang,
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
  }, [activeTab]);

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

  const adminPageMeta =
    activeTab === "restok"
      ? {
          crumbs: [{ label: "Pemantauan Toko" }, { label: "Laporan Pesanan" }],
          title: "Laporan Pesanan",
        }
      : activeTab === "hutang"
        ? {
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
        (activeTab === "hutang" ? (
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
        (isAdmin || kasirKatalogView === "list" ? (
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
            filtered={filtered}
            setBarcodeItem={setBarcodeItem}
            openEditModal={openEditModal}
            handleDeleteBarang={handleDeleteBarang}
            readOnly={isAdmin}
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
            onBukaBayarPemasok={(poId) => {
              if (poId) setSelectedPoId(poId);
              setActiveTab("hutang");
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
          initialSelectedId={selectedPoId}
          onClearInitialSelected={() => setSelectedPoId("")}
          submitting={submitting}
          onBayarTagihan={handleBayarTagihanPemasok}
        />
      )}

      {!isAdmin && (
        <ModalBarang
          items={items}
          submitting={submitting}
          showModal={showModal}
          setShowModal={setShowModal}
          editingItem={editingItem}
          formData={formData}
          setFormData={setFormData}
          handleSaveBarang={handleSaveBarang}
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
