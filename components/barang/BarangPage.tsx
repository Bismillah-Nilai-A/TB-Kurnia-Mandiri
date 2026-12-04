"use client";

import { useEffect } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Button, ResponsiveTabs } from "@/components/ui";
import {
  Plus,
  AlertCircle,
  ArrowDownCircle,
  ArrowUpCircle,
  ClipboardList,
  Package,
  Banknote,
  Download,
} from "lucide-react";
import { useSessionUser } from "@/lib/use-session-user";
import { useBarang } from "./use-barang";
import { TabelKatalogBarang } from "./komponen/TabelKatalogBarang";
import { TabelMutasiBarang } from "./komponen/TabelMutasiBarang";
import { PanelRestokBarang } from "./komponen/PanelRestokBarang";
import { TabelHutangPemasok } from "./komponen/TabelHutangPemasok";
import { ModalBarang } from "./komponen/ModalBarang";

export default function BarangPage() {
  const { role } = useSessionUser();
  const isAdmin = role === "admin";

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
    totalNilaiStokJual,
    totalNilaiModal,
    lowStockItems,
    openAddModal,
    openEditModal,
    handleSaveBarang,
    handleDeleteBarang,
    handleSaveMutasi,
    handleSaveRestok,
    handleUbahStatusRestok,
    handleBayarTagihanPemasok,
    handleExportStokCSV,
  } = useBarang();

  useEffect(() => {
    if (!isAdmin && activeTab === "hutang") {
      setActiveTab("katalog");
    }
  }, [isAdmin, activeTab, setActiveTab]);

  const tabOptions = isAdmin
    ? [
        {
          id: "katalog" as const,
          label: `Pantau Stok Barang (${items.length})`,
          icon: Package,
        },
        {
          id: "restok" as const,
          label: `Laporan Pesanan PO (${restokList.length})`,
          icon: ClipboardList,
        },
        {
          id: "hutang" as const,
          label: `Hutang Pemasok (${tagihanPemasokList.length})`,
          icon: Banknote,
        },
        {
          id: "mutasi" as const,
          label: `Riwayat Keluar Masuk (${mutasiList.length})`,
          icon: ArrowUpCircle,
        },
      ]
    : [
        {
          id: "katalog" as const,
          label: `Katalog & Harga (${items.length})`,
          icon: Package,
        },
        {
          id: "mutasi" as const,
          label: `Barang Masuk & Keluar (${mutasiList.length})`,
          icon: ArrowUpCircle,
        },
        {
          id: "restok" as const,
          label: `Pesanan PO & Stok Menipis (${lowStockItems.length})`,
          icon: ClipboardList,
        },
      ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: isAdmin ? "Stok & Pemasok" : "Persediaan & PO" },
          { label: isAdmin ? "Stok & Hutang Pemasok" : "Barang, Stok & PO" },
        ]}
        title={isAdmin ? "Stok & Hutang Pemasok" : "Barang, Stok & Pesanan PO"}
        actions={
          isAdmin ? (
            <Button onClick={handleExportStokCSV}>
              <Download className="w-4 h-4" />
              <span>Ekspor Stok ke CSV</span>
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setMutasiForm({
                    jenis: "keluar",
                    barang_id: items[0]?.id || "",
                    jumlah: "1",
                    pemasok_id: "",
                    supplier: "",
                    no_referensi: `OUT-${Date.now().toString().slice(-5)}`,
                    jenis_bayar: "tunai",
                    tanggal_jatuh_tempo: "",
                    tujuan: "Operasional Toko",
                    keterangan: "",
                  });
                  setShowMutasiModal(true);
                }}
              >
                <ArrowDownCircle className="w-4 h-4 text-emerald-600" />
                <span>Catat Barang Masuk / Keluar</span>
              </Button>
              <Button onClick={openAddModal}>
                <Plus className="w-4 h-4" />
                <span>Tambah Barang</span>
              </Button>
            </div>
          )
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 print:hidden">
        <div className="km-card p-5">
          <p className="text-xs font-semibold text-gray-500">Total Barang</p>
          <p className="mt-1 text-xl font-bold text-gray-900">
            {filtered.length} barang
          </p>
        </div>
        <div className="km-card p-5">
          <p className="text-xs font-semibold text-gray-500">Total Unit</p>
          <p className="mt-1 text-xl font-bold text-blue-600">
            {filtered
              .reduce((acc, i) => acc + Number(i.stok), 0)
              .toLocaleString("id-ID")}{" "}
            unit
          </p>
        </div>
        <div className="km-card p-5">
          <p className="text-xs font-semibold text-gray-500">Nilai Modal</p>
          <p className="mt-1 text-xl font-bold text-gray-800">
            Rp {totalNilaiModal.toLocaleString("id-ID")}
          </p>
        </div>
        <div className="km-card p-5">
          <p className="text-xs font-semibold text-gray-500">
            Estimasi Nilai Jual
          </p>
          <p className="mt-1 text-xl font-bold text-emerald-600">
            Rp {totalNilaiStokJual.toLocaleString("id-ID")}
          </p>
        </div>
      </div>

      <ResponsiveTabs
        value={activeTab}
        onChange={(v) => setActiveTab(v)}
        aria-label="Pilih tab manajemen barang"
        options={tabOptions}
      />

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

      {activeTab === "katalog" && (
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
      )}

      {activeTab === "mutasi" && (
        <TabelMutasiBarang
          mutasiList={mutasiList}
          items={items}
          setMutasiForm={setMutasiForm}
          setShowMutasiModal={setShowMutasiModal}
          readOnly={isAdmin}
        />
      )}

      {activeTab === "restok" && (
        <PanelRestokBarang
          lowStockItems={lowStockItems}
          restokList={restokList}
          items={items}
          setRestokForm={setRestokForm}
          setShowRestokModal={setShowRestokModal}
          handleUbahStatusRestok={handleUbahStatusRestok}
          readOnly={isAdmin}
        />
      )}

      {activeTab === "hutang" && isAdmin && (
        <TabelHutangPemasok
          tagihanList={tagihanPemasokList}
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
