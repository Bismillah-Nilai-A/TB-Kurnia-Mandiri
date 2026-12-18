"use client";

import { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Button, Card } from "@/components/ui";
import { TabParamSync } from "@/components/ui/tab-param-sync";
import {
  Plus,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Banknote,
  Users,
  Clock,
  ReceiptText,
} from "lucide-react";
import { useSessionUser } from "@/lib/use-session-user";
import { usePiutang } from "./use-piutang";
import { TabelTagihanPiutang } from "./komponen/TabelTagihanPiutang";
import { KasirPembayaranPiutang } from "./komponen/KasirPembayaranPiutang";
import { TabelDataPelanggan } from "./komponen/TabelDataPelanggan";
import { ModalPiutangPelanggan } from "./komponen/ModalPiutangPelanggan";
import type { PelangganRow } from "./layanan-piutang";

const PIUTANG_ALLOWED_TABS = ["tagihan", "persetujuan", "pelanggan"] as const;

export function PiutangPage() {
  const { role } = useSessionUser();
  const isAdmin = role === "admin";

  const [selectedPiutangPelangganId, setSelectedPiutangPelangganId] = useState<
    string | null
  >(null);

  const {
    activeTab,
    setActiveTab,
    search,
    setSearch,
    pelangganList,
    tagihanList,
    kasbonList,
    loading,
    error,
    setError,
    infoMessage,
    setInfoMessage,
    submitting,
    bayarModal,
    setBayarModal,
    nominalBayar,
    setNominalBayar,
    metodeBayar,
    setMetodeBayar,
    buktiTransferRef,
    setBuktiTransferRef,
    kwitansiBayar,
    setKwitansiBayar,
    tolakModal,
    setTolakModal,
    alasanPenolakan,
    setAlasanPenolakan,
    showPelangganModal,
    setShowPelangganModal,
    editingPelanggan,
    pelangganForm,
    setPelangganForm,
    totalPiutangAktif,
    menungguCount,
    handleProsesPembayaranPiutang,
    handleBayarPiutangLangsung,
    handleSetujuiKasbon,
    handleTolakKasbon,
    handleTolakKasbonLangsung,
    handleSavePelanggan,
    handleDeletePelanggan,
    openTambahPelangganModal,
    openEditPelangganModal,
    handleKirimPengingat,
  } = usePiutang();

  useEffect(() => {
    setSelectedPiutangPelangganId(null);
  }, [activeTab]);

  const selectedPiutangPelanggan: PelangganRow | null =
    selectedPiutangPelangganId
      ? pelangganList.find((p) => p.id === selectedPiutangPelangganId) || null
      : null;

  const handleTabFromUrl = useCallback(
    (tab: string) => {
      setActiveTab(tab as "tagihan" | "persetujuan" | "pelanggan");
    },
    [setActiveTab]
  );

  const mitraKasbonAktif = pelangganList.filter(
    (p) => p.status_kasbon === "aktif"
  ).length;

  const kasirMeta =
    activeTab === "pelanggan"
      ? { label: "Data Pelanggan", title: "Data Pelanggan" }
      : selectedPiutangPelanggan
        ? { label: "Piutang & Sisa Tagihan", title: "Piutang & Sisa Tagihan" }
        : { label: "Pembayaran & Piutang", title: "Pembayaran & Piutang" };

  return (
    <div className="flex flex-col gap-6">
      <TabParamSync
        allowedTabs={PIUTANG_ALLOWED_TABS}
        defaultTab="tagihan"
        onTab={handleTabFromUrl}
      />
      <PageHeader
        crumbs={
          isAdmin
            ? [
                { label: "Keuangan & Persetujuan" },
                { label: "Piutang Pelanggan" },
              ]
            : selectedPiutangPelanggan && activeTab !== "pelanggan"
              ? [
                  { label: "Penjualan & Kasir" },
                  { label: "Pembayaran & Piutang" },
                  { label: "Piutang & Sisa Tagihan" },
                ]
              : [{ label: "Penjualan & Kasir" }, { label: kasirMeta.label }]
        }
        title={isAdmin ? "Piutang Pelanggan" : kasirMeta.title}
        actions={
          !isAdmin && activeTab === "pelanggan" ? (
            <Button onClick={openTambahPelangganModal}>
              <Plus className="w-4 h-4" />
              <span>Tambah Pelanggan</span>
            </Button>
          ) : !isAdmin && selectedPiutangPelanggan ? (
            <Button
              variant="outline"
              onClick={() => setSelectedPiutangPelangganId(null)}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Pilih Pelanggan Lain</span>
            </Button>
          ) : undefined
        }
      />

      {isAdmin && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Total Sisa Piutang
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <Banknote className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              Rp {totalPiutangAktif.toLocaleString("id-ID")}
            </div>
          </Card>
          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Pengajuan Kasbon Menunggu
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {menungguCount} Pengajuan
            </div>
          </Card>
          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Nota Belum Lunas
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <ReceiptText className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {tagihanList.length} Nota
            </div>
          </Card>
          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Mitra Kasbon Aktif
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <Users className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {mitraKasbonAktif} Pelanggan
            </div>
          </Card>
        </div>
      )}

      {infoMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between text-sm text-emerald-800 print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{infoMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setInfoMessage(null)}
            className="text-xs underline font-semibold cursor-pointer"
          >
            Tutup
          </button>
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

      {isAdmin ? (
        <TabelTagihanPiutang
          role={role}
          activeTab="semua"
          loading={loading}
          submitting={submitting}
          tagihanList={tagihanList}
          kasbonList={kasbonList}
          onOpenBayarModal={(t) => {
            setBayarModal(t);
            setNominalBayar(String(t.sisa_tagihan));
            setMetodeBayar("tunai");
          }}
          onKirimPengingat={handleKirimPengingat}
          onSetujuiKasbon={handleSetujuiKasbon}
          onTolakKasbonLangsung={handleTolakKasbonLangsung}
          onOpenTolakModal={(k) => {
            setTolakModal(k);
            setAlasanPenolakan("");
          }}
        />
      ) : (
        (activeTab === "tagihan" || activeTab === "persetujuan") && (
          <KasirPembayaranPiutang
            loading={loading}
            submitting={submitting}
            pelangganList={pelangganList}
            tagihanList={tagihanList}
            selectedPelanggan={selectedPiutangPelanggan}
            onSelectPelanggan={(p) => setSelectedPiutangPelangganId(p.id)}
            onProsesBayar={handleBayarPiutangLangsung}
          />
        )
      )}

      {!isAdmin && activeTab === "pelanggan" && (
        <TabelDataPelanggan
          search={search}
          onSearchChange={setSearch}
          pelangganList={pelangganList}
          onEditPelanggan={openEditPelangganModal}
          onDeletePelanggan={handleDeletePelanggan}
          readOnly={isAdmin}
        />
      )}

      <ModalPiutangPelanggan
        submitting={submitting}
        bayarModal={bayarModal}
        setBayarModal={setBayarModal}
        nominalBayar={nominalBayar}
        setNominalBayar={setNominalBayar}
        metodeBayar={metodeBayar}
        setMetodeBayar={setMetodeBayar}
        buktiTransferRef={buktiTransferRef}
        setBuktiTransferRef={setBuktiTransferRef}
        onProsesPembayaranPiutang={handleProsesPembayaranPiutang}
        tolakModal={tolakModal}
        setTolakModal={setTolakModal}
        alasanPenolakan={alasanPenolakan}
        setAlasanPenolakan={setAlasanPenolakan}
        onTolakKasbon={handleTolakKasbon}
        showPelangganModal={showPelangganModal}
        setShowPelangganModal={setShowPelangganModal}
        editingPelanggan={editingPelanggan}
        pelangganForm={pelangganForm}
        setPelangganForm={setPelangganForm}
        onSavePelanggan={handleSavePelanggan}
        kwitansiBayar={kwitansiBayar}
        setKwitansiBayar={setKwitansiBayar}
      />
    </div>
  );
}
export default PiutangPage;
