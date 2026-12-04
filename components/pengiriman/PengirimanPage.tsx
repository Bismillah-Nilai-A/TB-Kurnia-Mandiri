"use client";

import { PageHeader } from "@/components/ui/page-header";
import { Button, SearchField, ResponsiveTabs } from "@/components/ui";
import { Plus } from "lucide-react";
import { useSessionUser } from "@/lib/use-session-user";
import { usePengiriman } from "./use-pengiriman";
import { TabelPengiriman } from "./komponen/TabelPengiriman";
import { ModalPengiriman } from "./komponen/ModalPengiriman";

export function PengirimanPage() {
  const { user, role } = useSessionUser();
  const isKasir = role === "kasir";
  const isPengirim = role === "pengirim";

  const {
    search,
    setSearch,
    filterStatus,
    setFilterStatus,
    list,
    kendalaList,
    transaksiList,
    pengirimList,
    loading,
    error,
    setError,
    submitting,
    showNewModal,
    setShowNewModal,
    newForm,
    setNewForm,
    selectedItem,
    setSelectedItem,
    updateMode,
    namaPenerimaAktual,
    setNamaPenerimaAktual,
    jenisKendala,
    setJenisKendala,
    alasanReturText,
    setAlasanReturText,
    fotoDataUrl,
    setFotoDataUrl,
    fotoFileName,
    setFotoFileName,
    cameraActive,
    cameraError,
    videoRef,
    fileInputRef,
    cameraInputRef,
    previewItem,
    setPreviewItem,
    filtered,
    startCameraStream,
    stopCameraStream,
    capturePhotoFromVideo,
    handleFileUpload,
    openActionModal,
    handleCreateDelivery,
    handleMulaiKirim,
    handleUpdateAction,
  } = usePengiriman();

  const scopedList =
    isPengirim && user?.id
      ? list.filter((i) => !i.pengguna_id || i.pengguna_id === user.id)
      : list;
  const scopedFiltered =
    isPengirim && user?.id
      ? filtered.filter((i) => !i.pengguna_id || i.pengguna_id === user.id)
      : filtered;

  const pageTitle = isPengirim
    ? "Tugas, Proses & Riwayat Pengiriman"
    : isKasir
      ? "Penugasan Pengiriman"
      : "Pemantauan & Kendala Pengiriman";

  const crumbRoot = isPengirim
    ? "Operasional Lapangan"
    : isKasir
      ? "Penjualan & Pelanggan"
      : "Penjualan & Pengiriman";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        crumbs={[{ label: crumbRoot }, { label: pageTitle }]}
        title={pageTitle}
        actions={
          isKasir ? (
            <Button onClick={() => setShowNewModal(true)}>
              <Plus className="w-4 h-4" />
              <span>Buat Penugasan</span>
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="km-card p-5">
          <p className="text-xs font-semibold text-gray-500">Total Penugasan</p>
          <p className="mt-1 text-xl font-bold text-gray-900">
            {scopedList.length}
          </p>
        </div>
        <div className="km-card p-5">
          <p className="text-xs font-semibold text-gray-500">
            Menunggu Dikirim
          </p>
          <p className="mt-1 text-xl font-bold text-amber-600">
            {scopedList.filter((i) => i.status === "belum_dikirim").length}
          </p>
        </div>
        <div className="km-card p-5">
          <p className="text-xs font-semibold text-gray-500">
            Dalam Perjalanan
          </p>
          <p className="mt-1 text-xl font-bold text-blue-600">
            {scopedList.filter((i) => i.status === "sedang_dikirim").length}
          </p>
        </div>
        <div className="km-card p-5">
          <p className="text-xs font-semibold text-gray-500">Selesai</p>
          <p className="mt-1 text-xl font-bold text-emerald-600">
            {scopedList.filter((i) => i.status === "diterima").length}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchField
          placeholder="Cari nama penerima, nomor nota, atau alamat tujuan..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md flex-1 min-w-[220px]"
        />
        <ResponsiveTabs
          value={filterStatus}
          onChange={(id) => setFilterStatus(id)}
          aria-label="Filter status pengiriman"
          options={[
            { id: "SEMUA", label: "Semua" },
            { id: "belum_dikirim", label: "Menunggu" },
            { id: "sedang_dikirim", label: "Dalam Perjalanan" },
            { id: "diterima", label: "Selesai" },
            { id: "gagal", label: "Kendala / Tukar" },
          ]}
        />
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-xs underline font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      <TabelPengiriman
        canProcessFieldActions={isPengirim}
        loading={loading}
        list={scopedList}
        filtered={scopedFiltered}
        kendalaList={kendalaList}
        transaksiList={transaksiList}
        pengirimList={pengirimList}
        onMulaiKirim={handleMulaiKirim}
        onOpenActionModal={openActionModal}
        onPreviewFoto={setPreviewItem}
      />

      <ModalPengiriman
        submitting={submitting}
        showNewModal={showNewModal}
        setShowNewModal={setShowNewModal}
        newForm={newForm}
        setNewForm={setNewForm}
        transaksiList={transaksiList}
        pengirimList={pengirimList}
        onCreateDelivery={handleCreateDelivery}
        selectedItem={selectedItem}
        setSelectedItem={setSelectedItem}
        updateMode={updateMode}
        namaPenerimaAktual={namaPenerimaAktual}
        setNamaPenerimaAktual={setNamaPenerimaAktual}
        jenisKendala={jenisKendala}
        setJenisKendala={setJenisKendala}
        alasanReturText={alasanReturText}
        setAlasanReturText={setAlasanReturText}
        fotoDataUrl={fotoDataUrl}
        setFotoDataUrl={setFotoDataUrl}
        fotoFileName={fotoFileName}
        setFotoFileName={setFotoFileName}
        cameraActive={cameraActive}
        cameraError={cameraError}
        videoRef={videoRef}
        fileInputRef={fileInputRef}
        cameraInputRef={cameraInputRef}
        onStartCamera={startCameraStream}
        onStopCamera={stopCameraStream}
        onCapturePhoto={capturePhotoFromVideo}
        onFileUpload={handleFileUpload}
        onUpdateAction={handleUpdateAction}
        previewItem={previewItem}
        setPreviewItem={setPreviewItem}
      />
    </div>
  );
}
export default PengirimanPage;
