"use client";

import { useEffect } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Button, ResponsiveTabs } from "@/components/ui";
import {
  Printer,
  AlertCircle,
  ShoppingCart,
  RefreshCcw,
  Download,
} from "lucide-react";
import { useSessionUser } from "@/lib/use-session-user";
import { useTransaksi } from "./use-transaksi";
import { KatalogPos } from "./komponen/KatalogPos";
import { KeranjangPos } from "./komponen/KeranjangPos";
import { TabelRiwayatTransaksi } from "./komponen/TabelRiwayatTransaksi";
import { TabelPenukaranBarang } from "./komponen/TabelPenukaranBarang";
import { ModalStrukTransaksi } from "./komponen/ModalStrukTransaksi";

export function TransaksiPage() {
  const { role } = useSessionUser();
  const isAdmin = role === "admin";

  const {
    mode,
    setMode,
    searchTrx,
    setSearchTrx,
    activeTab,
    setActiveTab,
    transactions,
    barangList,
    pelangganList,
    penukaranList,
    loading,
    error,
    setError,
    searchProduk,
    setSearchProduk,
    kategoriProduk,
    setKategoriProduk,
    cart,
    selectedPelangganId,
    setSelectedPelangganId,
    jenisPembayaran,
    setJenisPembayaran,
    uangDiterima,
    setUangDiterima,
    perluDikirim,
    setPerluDikirim,
    alamatKirim,
    setAlamatKirim,
    submitting,
    setSubmitting,
    snapModal,
    setSnapModal,
    strukTrx,
    setStrukTrx,
    addToCart,
    updateCartNego,
    updateCartQty,
    removeFromCart,
    hasAnyInvalidNego,
    cartTotal,
    kembalian,
    categories,
    filteredProducts,
    filteredTransactions,
    handleCheckoutPOS,
    finalizeTransactionToDB,
    handleProsesPenukaran,
    handleTolakPenukaran,
    handleExportRekapCSV,
  } = useTransaksi();

  useEffect(() => {
    if (isAdmin && mode !== "riwayat") {
      setMode("riwayat");
    }
  }, [isAdmin, mode, setMode]);

  const activeMode = isAdmin ? "riwayat" : mode;
  const menungguTukarCount = penukaranList.filter(
    (p) => p.status === "menunggu"
  ).length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: isAdmin ? "Penjualan & Pengiriman" : "Penjualan & Pelanggan" },
          { label: isAdmin ? "Riwayat Transaksi" : "Kasir & Penukaran" },
        ]}
        title={isAdmin ? "Riwayat Transaksi & Rekap" : "Kasir & Penukaran Barang"}
        actions={
          isAdmin ? (
            <Button onClick={handleExportRekapCSV}>
              <Download className="w-4 h-4" />
              <span>Ekspor Rekap ke CSV</span>
            </Button>
          ) : undefined
        }
      />

      {!isAdmin && (
        <ResponsiveTabs
          value={activeMode}
          onChange={(v) => setMode(v)}
          aria-label="Pilih mode transaksi kasir"
          options={[
            {
              id: "pos",
              label: "Kasir POS Baru",
              icon: ShoppingCart,
            },
            {
              id: "penukaran",
              label: `Penukaran Barang (${menungguTukarCount > 0 ? `${menungguTukarCount} baru` : penukaranList.length})`,
              icon: RefreshCcw,
            },
            {
              id: "riwayat",
              label: `Riwayat Nota (${transactions.length})`,
              icon: Printer,
            },
          ]}
        />
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between text-sm text-red-700 print:hidden">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-xs underline font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {activeMode === "pos" && !isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch pb-6 print:hidden">
          <KatalogPos
            searchProduk={searchProduk}
            setSearchProduk={setSearchProduk}
            kategoriProduk={kategoriProduk}
            setKategoriProduk={setKategoriProduk}
            categories={categories}
            loading={loading}
            filteredProducts={filteredProducts}
            cart={cart}
            addToCart={addToCart}
            onCariAlternatif={(kat) => {
              setKategoriProduk(kat);
              setSearchProduk("");
            }}
          />
          <KeranjangPos
            cart={cart}
            updateCartQty={updateCartQty}
            removeFromCart={removeFromCart}
            updateCartNego={updateCartNego}
            handleCheckoutPOS={handleCheckoutPOS}
            selectedPelangganId={selectedPelangganId}
            setSelectedPelangganId={setSelectedPelangganId}
            pelangganList={pelangganList}
            jenisPembayaran={jenisPembayaran}
            setJenisPembayaran={setJenisPembayaran}
            uangDiterima={uangDiterima}
            setUangDiterima={setUangDiterima}
            kembalian={kembalian}
            perluDikirim={perluDikirim}
            setPerluDikirim={setPerluDikirim}
            alamatKirim={alamatKirim}
            setAlamatKirim={setAlamatKirim}
            cartTotal={cartTotal}
            submitting={submitting}
            hasAnyInvalidNego={hasAnyInvalidNego}
          />
        </div>
      )}

      {activeMode === "penukaran" && !isAdmin && (
        <TabelPenukaranBarang
          loading={loading}
          submitting={submitting}
          penukaranList={penukaranList}
          transactions={transactions}
          barangList={barangList}
          onProsesPenukaran={handleProsesPenukaran}
          onTolakPenukaran={handleTolakPenukaran}
        />
      )}

      {activeMode === "riwayat" && (
        <TabelRiwayatTransaksi
          searchTrx={searchTrx}
          setSearchTrx={setSearchTrx}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          filteredTransactions={filteredTransactions}
          setStrukTrx={setStrukTrx}
        />
      )}

      <ModalStrukTransaksi
        snapModal={snapModal}
        setSnapModal={setSnapModal}
        submitting={submitting}
        setSubmitting={setSubmitting}
        finalizeTransactionToDB={finalizeTransactionToDB}
        strukTrx={strukTrx}
        setStrukTrx={setStrukTrx}
      />
    </div>
  );
}
