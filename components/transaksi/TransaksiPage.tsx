"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Button, Card } from "@/components/ui";
import { TabParamSync } from "@/components/ui/tab-param-sync";
import {
  AlertCircle,
  ArrowLeft,
  Download,
  Banknote,
  ReceiptText,
  CheckCircle2,
  ClipboardList,
  Plus,
  Printer,
} from "lucide-react";
import { useSessionUser } from "@/lib/use-session-user";
import { useTransaksi } from "./use-transaksi";
import { KatalogPos } from "./komponen/KatalogPos";
import { KeranjangPos } from "./komponen/KeranjangPos";
import { TabelRiwayatTransaksi } from "./komponen/TabelRiwayatTransaksi";
import { TabelPenukaranBarang } from "./komponen/TabelPenukaranBarang";
import { DetailTransaksiAsalCard } from "./komponen/DetailTransaksiAsalCard";
import { ModalStrukTransaksi } from "./komponen/ModalStrukTransaksi";
import type { PenukaranRow } from "./layanan-transaksi";

const TRANSAKSI_ALLOWED_MODES = ["pos", "penukaran", "riwayat"] as const;

export function TransaksiPage() {
  const { role } = useSessionUser();
  const isAdmin = role === "admin";
  const [penukaranDetail, setPenukaranDetail] = useState<{
    open: boolean;
    item: PenukaranRow | null;
  }>({ open: false, item: null });

  const {
    mode,
    setMode,
    searchTrx,
    setSearchTrx,
    activeTab,
    setActiveTab,
    periodeFilter,
    setPeriodeFilter,
    pelangganFilter,
    setPelangganFilter,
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
    openSnapPopup,
    finalizeTransactionToDB,
    handleProsesPenukaran,
    handleTolakPenukaran,
    handleExportRekapCSV,
  } = useTransaksi();

  const handleModeFromUrl = useCallback(
    (nextMode: string) => {
      if (isAdmin) return;
      setMode(nextMode as "pos" | "penukaran" | "riwayat");
    },
    [isAdmin, setMode]
  );

  useEffect(() => {
    if (isAdmin && mode !== "riwayat") {
      setMode("riwayat");
    }
  }, [isAdmin, mode, setMode]);

  const activeMode = isAdmin ? "riwayat" : mode;

  useEffect(() => {
    setPenukaranDetail({ open: false, item: null });
    setStrukTrx(null);
  }, [activeMode, setStrukTrx]);

  const totalOmzetFiltered = filteredTransactions.reduce(
    (acc, t) => acc + Number(t.total || 0),
    0
  );
  const totalPiutangFiltered = filteredTransactions.reduce(
    (acc, t) => acc + Number(t.sisa_tagihan || 0),
    0
  );
  const lunasFilteredCount = filteredTransactions.filter(
    (t) => t.status_bayar === "lunas"
  ).length;

  const kasirMeta =
    activeMode === "riwayat"
      ? { crumb: "Riwayat Transaksi", title: "Riwayat Transaksi" }
      : activeMode === "penukaran"
        ? { crumb: "Penukaran Barang", title: "Penukaran Barang" }
        : { crumb: "Transaksi Penjualan", title: "Transaksi Penjualan" };

  const inPenukaranDetail = activeMode === "penukaran" && penukaranDetail.open;
  const inStrukView = Boolean(strukTrx);

  return (
    <div className="flex flex-col gap-6">
      <TabParamSync
        paramName="mode"
        allowedTabs={TRANSAKSI_ALLOWED_MODES}
        defaultTab="pos"
        onTab={handleModeFromUrl}
      />
      <PageHeader
        crumbs={
          isAdmin
            ? inStrukView
              ? [
                  { label: "Pemantauan Toko" },
                  { label: "Riwayat Transaksi" },
                  { label: "Struk Transaksi" },
                ]
              : [
                  { label: "Pemantauan Toko" },
                  { label: "Riwayat Transaksi" },
                ]
            : inStrukView
              ? [
                  { label: "Penjualan & Kasir" },
                  { label: "Riwayat Transaksi" },
                  { label: "Struk Transaksi" },
                ]
              : inPenukaranDetail
                ? [
                    { label: "Penjualan & Kasir" },
                    { label: "Penukaran Barang" },
                    { label: "Detail Transaksi Asal" },
                  ]
                : [
                    { label: "Penjualan & Kasir" },
                    { label: kasirMeta.crumb },
                  ]
        }
        title={
          inStrukView
            ? "Struk Transaksi"
            : isAdmin
              ? "Riwayat Transaksi"
              : inPenukaranDetail
                ? "Detail Transaksi Asal"
                : kasirMeta.title
        }
        actions={
          inStrukView ? (
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <Button variant="outline" onClick={() => setStrukTrx(null)}>
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </Button>
              <Button onClick={() => window.print()}>
                <Printer className="w-4 h-4" />
                <span>Cetak Ulang Struk (Thermal)</span>
              </Button>
            </div>
          ) : isAdmin ? (
            <Button onClick={handleExportRekapCSV}>
              <Download className="w-4 h-4" />
              <span>Ekspor Rekap ke Excel</span>
            </Button>
          ) : inPenukaranDetail ? (
            <Button
              variant="outline"
              onClick={() => setPenukaranDetail({ open: false, item: null })}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </Button>
          ) : activeMode === "penukaran" ? (
            <Button
              onClick={() => setPenukaranDetail({ open: true, item: null })}
            >
              <Plus className="w-4 h-4" />
              <span>Proses Penukaran Baru</span>
            </Button>
          ) : activeMode === "pos" ? (
            <Button variant="outline" asChild>
              <Link href="/transaksi?mode=riwayat">
                <ReceiptText className="w-4 h-4" />
                <span>Riwayat Transaksi</span>
              </Link>
            </Button>
          ) : undefined
        }
      />

      {activeMode === "riwayat" && !inStrukView && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Total Rekap Penjualan
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <ReceiptText className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              Rp {totalOmzetFiltered.toLocaleString("id-ID")}
            </div>
          </Card>
          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Sisa Piutang Nota
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <Banknote className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              Rp {totalPiutangFiltered.toLocaleString("id-ID")}
            </div>
          </Card>
          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Transaksi Lunas
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {lunasFilteredCount} Nota
            </div>
          </Card>
          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Total Nota Tersaring
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {filteredTransactions.length} Nota
            </div>
          </Card>
        </div>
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

      {!inStrukView && activeMode === "pos" && !isAdmin && (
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

      {!inStrukView &&
        activeMode === "penukaran" &&
        !isAdmin &&
        (penukaranDetail.open ? (
          <DetailTransaksiAsalCard
            submitting={submitting}
            editingPnk={penukaranDetail.item}
            transactions={transactions}
            barangList={barangList}
            onProsesPenukaran={handleProsesPenukaran}
            onTolakPenukaran={handleTolakPenukaran}
            onSuccessPrintReceipt={(trx) => setStrukTrx(trx)}
            onCancel={() => setPenukaranDetail({ open: false, item: null })}
          />
        ) : (
          <TabelPenukaranBarang
            loading={loading}
            submitting={submitting}
            penukaranList={penukaranList}
            onOpenDetailPenukaran={(item) =>
              setPenukaranDetail({ open: true, item: item || null })
            }
            onTolakPenukaran={handleTolakPenukaran}
          />
        ))}

      {!inStrukView && activeMode === "riwayat" && (
        <TabelRiwayatTransaksi
          isAdmin={isAdmin}
          searchTrx={searchTrx}
          setSearchTrx={setSearchTrx}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          periodeFilter={periodeFilter}
          setPeriodeFilter={setPeriodeFilter}
          pelangganFilter={pelangganFilter}
          setPelangganFilter={setPelangganFilter}
          pelangganList={pelangganList}
          filteredTransactions={filteredTransactions}
          setStrukTrx={setStrukTrx}
        />
      )}

      <ModalStrukTransaksi
        snapModal={snapModal}
        setSnapModal={setSnapModal}
        onOpenSnapPopup={() => {
          if (snapModal) {
            void openSnapPopup(snapModal);
          }
        }}
        submitting={submitting}
        setSubmitting={setSubmitting}
        finalizeTransactionToDB={finalizeTransactionToDB}
        strukTrx={strukTrx}
        setStrukTrx={setStrukTrx}
      />
    </div>
  );
}
