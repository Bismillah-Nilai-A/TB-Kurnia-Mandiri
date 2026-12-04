"use client";

import { PageHeader } from "@/components/ui/page-header";
import { Button, ResponsiveTabs } from "@/components/ui";
import {
  Plus,
  AlertCircle,
  CheckCircle2,
  Banknote,
  Users,
  Clock,
} from "lucide-react";
import { useSessionUser } from "@/lib/use-session-user";
import { usePiutang } from "./use-piutang";
import { TabelTagihanPiutang } from "./komponen/TabelTagihanPiutang";
import { TabelDataPelanggan } from "./komponen/TabelDataPelanggan";
import { ModalPiutangPelanggan } from "./komponen/ModalPiutangPelanggan";

export function PiutangPage() {
  const { role } = useSessionUser();
  const isAdmin = role === "admin";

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
    handleSetujuiKasbon,
    handleTolakKasbon,
    handleSavePelanggan,
    handleDeletePelanggan,
    openTambahPelangganModal,
    openEditPelangganModal,
    handleKirimPengingat,
  } = usePiutang();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: isAdmin ? "Penjualan & Pengiriman" : "Penjualan & Pelanggan" },
          { label: isAdmin ? "Piutang & Kasbon" : "Pelanggan & Piutang" },
        ]}
        title={
          isAdmin ? "Piutang Pelanggan & Persetujuan Kasbon" : "Pelanggan & Pembayaran Piutang"
        }
        actions={
          !isAdmin ? (
            <Button onClick={openTambahPelangganModal}>
              <Plus className="w-4 h-4" />
              <span>Tambah Pelanggan</span>
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:hidden">
        <div className="km-card p-5">
          <p className="text-xs font-semibold text-gray-500">
            Total Sisa Piutang
          </p>
          <p className="mt-1 text-xl font-bold text-red-600">
            Rp {totalPiutangAktif.toLocaleString("id-ID")}
          </p>
        </div>
        <div className="km-card p-5">
          <p className="text-xs font-semibold text-gray-500">
            Menunggu Persetujuan Kasbon
          </p>
          <p className="mt-1 text-xl font-bold text-amber-600">
            {menungguCount} pengajuan
          </p>
        </div>
        <div className="km-card p-5">
          <p className="text-xs font-semibold text-gray-500">
            Jumlah Pelanggan
          </p>
          <p className="mt-1 text-xl font-bold text-blue-600">
            {pelangganList.length} pelanggan
          </p>
        </div>
      </div>

      <ResponsiveTabs
        value={activeTab}
        onChange={(v) => setActiveTab(v)}
        aria-label="Pilih tab piutang dan pelanggan"
        options={[
          {
            id: "tagihan",
            label: isAdmin
              ? `Pantau Tagihan Piutang (${tagihanList.length})`
              : `Pembayaran Piutang (${tagihanList.length})`,
            icon: Banknote,
          },
          {
            id: "persetujuan",
            label: isAdmin
              ? `Persetujuan Kasbon (${menungguCount})`
              : `Status Pengajuan Kasbon (${kasbonList.length})`,
            icon: Clock,
          },
          {
            id: "pelanggan",
            label: `Data Pelanggan (${pelangganList.length})`,
            icon: Users,
          },
        ]}
      />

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

      {(activeTab === "tagihan" || activeTab === "persetujuan") && (
        <TabelTagihanPiutang
          role={role}
          activeTab={activeTab}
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
          onOpenTolakModal={(k) => {
            setTolakModal(k);
            setAlasanPenolakan("");
          }}
        />
      )}

      {activeTab === "pelanggan" && (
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
