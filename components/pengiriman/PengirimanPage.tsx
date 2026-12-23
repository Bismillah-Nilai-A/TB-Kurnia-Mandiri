"use client";

import { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { TabParamSync } from "@/components/ui/tab-param-sync";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Input,
  Label,
  CustomSelect,
} from "@/components/ui";
import {
  Plus,
  ArrowLeft,
  Send,
  Truck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { useSessionUser } from "@/lib/use-session-user";
import { usePengiriman } from "./use-pengiriman";
import { TabelPengiriman } from "./komponen/TabelPengiriman";
import { ModalPengiriman } from "./komponen/ModalPengiriman";
import {
  PengirimDaftarCard,
  PengirimDetailPenugasanCard,
  PengirimProsesCard,
} from "./komponen/PengirimDaftarDanProses";
import {
  PengirimKendalaCard,
  PengirimFormKendalaCard,
  PengirimRiwayatCard,
  PengirimDetailBuktiCard,
} from "./komponen/PengirimKendalaDanRiwayat";

const PENGIRIM_ALLOWED_TABS = [
  "daftar",
  "proses",
  "kendala",
  "riwayat",
] as const;

export function PengirimanPage() {
  const { user, role } = useSessionUser();
  const isAdmin = role === "admin";
  const isKasir = role === "kasir";
  const isPengirim = role === "pengirim";
  const [kasirFormOpen, setKasirFormOpen] = useState(false);
  const [adminKendalaDetailId, setAdminKendalaDetailId] = useState("");

  const [pengirimTab, setPengirimTab] = useState<
    "daftar" | "proses" | "kendala" | "riwayat"
  >("daftar");
  const [pengirimSubView, setPengirimSubView] = useState<
    "main" | "detail-penugasan" | "form-kendala" | "detail-bukti"
  >("main");
  const [pengirimSelectedId, setPengirimSelectedId] = useState("");
  const [pengirimInfo, setPengirimInfo] = useState<string | null>(null);

  const handlePengirimTabFromUrl = useCallback((tab: string) => {
    setPengirimTab(tab as "daftar" | "proses" | "kendala" | "riwayat");
    setPengirimSubView("main");
  }, []);

  useEffect(() => {
    if (!isPengirim || typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const detailId = sp.get("detail");
    const prosesId = sp.get("id");
    if (detailId) {
      setPengirimTab("daftar");
      setPengirimSelectedId(detailId);
      setPengirimSubView("detail-penugasan");
    } else if (prosesId) {
      setPengirimTab("proses");
      setPengirimSelectedId(prosesId);
      setPengirimSubView("main");
    }
  }, [isPengirim]);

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
    handleLaporTidakLengkap,
    handleSubmitFieldUpdate,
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
      : "Kendala Pengiriman";

  const crumbRoot = isPengirim
    ? "Operasional Lapangan"
    : isKasir
      ? "Koordinasi Kirim"
      : "Pengawasan & Sistem";

  const terkirimCount = scopedList.filter(
    (i) => i.status === "diterima" || i.status === "terkirim"
  ).length;
  const tukarLokasiCount = scopedList.filter(
    (i) => i.status === "pengajuan_penukaran" || i.status === "gagal"
  ).length;

  const pengirimMeta = (() => {
    if (pengirimTab === "daftar") {
      if (pengirimSubView === "detail-penugasan") {
        return {
          crumbs: [
            { label: "Operasional Lapangan" },
            { label: "Daftar Penugasan Pengiriman" },
            { label: "Detail Penugasan" },
          ],
          title: "Detail Penugasan",
        };
      }
      return {
        crumbs: [
          { label: "Operasional Lapangan" },
          { label: "Daftar Penugasan Pengiriman" },
        ],
        title: "Daftar Penugasan Pengiriman",
      };
    }
    if (pengirimTab === "proses") {
      return {
        crumbs: [
          { label: "Operasional Lapangan" },
          { label: "Proses Pengiriman Barang" },
        ],
        title: "Proses Pengiriman Barang",
      };
    }
    if (pengirimTab === "kendala") {
      if (pengirimSubView === "form-kendala") {
        return {
          crumbs: [
            { label: "Operasional Lapangan" },
            { label: "Laporan Kendala Pengiriman" },
            { label: "Form Laporan Kendala" },
          ],
          title: "Form Laporan Kendala",
        };
      }
      return {
        crumbs: [
          { label: "Operasional Lapangan" },
          { label: "Laporan Kendala Pengiriman" },
        ],
        title: "Laporan Kendala Pengiriman",
      };
    }
    if (pengirimSubView === "detail-bukti") {
      return {
        crumbs: [
          { label: "Operasional Lapangan" },
          { label: "Riwayat Pengiriman" },
          { label: "Detail & Bukti Penerimaan" },
        ],
        title: "Detail & Bukti Penerimaan",
      };
    }
    return {
      crumbs: [
        { label: "Operasional Lapangan" },
        { label: "Riwayat Pengiriman" },
      ],
      title: "Riwayat Pengiriman",
    };
  })();

  const selectedPengirimItem =
    scopedList.find((x) => x.id === pengirimSelectedId) ||
    scopedList[0] ||
    null;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <TabParamSync
        allowedTabs={PENGIRIM_ALLOWED_TABS}
        defaultTab="daftar"
        onTab={handlePengirimTabFromUrl}
      />
      <PageHeader
        crumbs={
          isPengirim
            ? pengirimMeta.crumbs
            : isAdmin && adminKendalaDetailId
              ? [
                  { label: "Pengawasan & Sistem" },
                  { label: "Kendala Pengiriman" },
                  { label: "Rincian Kendala" },
                ]
              : isKasir && kasirFormOpen
                ? [
                    { label: crumbRoot },
                    { label: "Penugasan Pengiriman" },
                    { label: "Formulir Penugasan" },
                  ]
                : [{ label: crumbRoot }, { label: pageTitle }]
        }
        title={
          isPengirim
            ? pengirimMeta.title
            : isAdmin && adminKendalaDetailId
              ? "Rincian Kendala"
              : isKasir && kasirFormOpen
                ? "Formulir Penugasan"
                : pageTitle
        }
        actions={
          isAdmin && adminKendalaDetailId ? (
            <Button
              variant="outline"
              onClick={() => setAdminKendalaDetailId("")}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </Button>
          ) : isPengirim ? (
            pengirimTab === "daftar" &&
            pengirimSubView === "detail-penugasan" &&
            selectedPengirimItem ? (
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <Button
                  variant="outline"
                  onClick={() => setPengirimSubView("main")}
                  className="flex-1 sm:flex-none min-h-10"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali</span>
                </Button>
                <Button
                  onClick={() => {
                    setPengirimSelectedId(selectedPengirimItem.id);
                    setPengirimTab("proses");
                    setPengirimSubView("main");
                  }}
                  className="flex-1 sm:flex-none min-h-10"
                >
                  <Truck className="w-4 h-4" />
                  <span>Buka Proses Pengiriman</span>
                </Button>
              </div>
            ) : pengirimTab === "kendala" &&
              pengirimSubView === "main" ? (
              <Button
                onClick={() => {
                  setFotoDataUrl(null);
                  setFotoFileName("");
                  setPengirimSubView("form-kendala");
                }}
                className="w-full sm:w-auto min-h-10"
              >
                <Plus className="w-4 h-4" />
                <span>Form Laporan Kendala</span>
              </Button>
            ) : pengirimTab === "kendala" &&
              pengirimSubView === "form-kendala" ? (
              <Button
                variant="outline"
                onClick={() => setPengirimSubView("main")}
                className="w-full sm:w-auto min-h-10"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </Button>
            ) : pengirimTab === "riwayat" &&
              pengirimSubView === "detail-bukti" ? (
              <Button
                variant="outline"
                onClick={() => setPengirimSubView("main")}
                className="w-full sm:w-auto min-h-10"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </Button>
            ) : undefined
          ) : isKasir ? (
            kasirFormOpen ? (
              <Button
                variant="outline"
                onClick={() => setKasirFormOpen(false)}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </Button>
            ) : (
              <Button onClick={() => setKasirFormOpen(true)}>
                <Plus className="w-4 h-4" />
                <span>Buat Penugasan</span>
              </Button>
            )
          ) : undefined
        }
      />

      {isAdmin && !adminKendalaDetailId && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Total Pengiriman
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <Truck className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {scopedList.length} Nota
            </div>
          </Card>
          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                {isAdmin
                  ? "Laporan Kendala Lapangan"
                  : "Menunggu / Dalam Perjalanan"}
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                {isAdmin ? (
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                )}
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {isAdmin
                ? `${kendalaList.length} Laporan`
                : `${scopedList.filter((i) => i.status === "belum_dikirim" || i.status === "sedang_dikirim").length} Tugas`}
            </div>
          </Card>
          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Pengiriman Terkirim
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {terkirimCount} Lokasi
            </div>
          </Card>
          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                {isAdmin ? "Pengajuan Penukaran Lokasi" : "Kendala / Penukaran"}
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {tukarLokasiCount} Nota
            </div>
          </Card>
        </div>
      )}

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

      {pengirimInfo && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between gap-2 text-sm text-emerald-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{pengirimInfo}</span>
          </div>
          <button
            type="button"
            onClick={() => setPengirimInfo(null)}
            className="text-xs underline font-medium cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {isPengirim ? (
        pengirimTab === "daftar" ? (
          pengirimSubView === "detail-penugasan" && selectedPengirimItem ? (
            <PengirimDetailPenugasanCard item={selectedPengirimItem} />
          ) : (
            <PengirimDaftarCard
              loading={loading}
              list={scopedList}
              onOpenDetail={(item) => {
                setPengirimSelectedId(item.id);
                setPengirimSubView("detail-penugasan");
              }}
              onOpenProses={(item) => {
                setPengirimSelectedId(item.id);
                setPengirimTab("proses");
                setPengirimSubView("main");
              }}
            />
          )
        ) : pengirimTab === "proses" ? (
          <PengirimProsesCard
            list={scopedList}
            initialSelectedId={pengirimSelectedId}
            submitting={submitting}
            fotoDataUrl={fotoDataUrl}
            fotoFileName={fotoFileName}
            cameraActive={cameraActive}
            cameraError={cameraError}
            videoRef={videoRef}
            fileInputRef={fileInputRef}
            cameraInputRef={cameraInputRef}
            onStartCamera={startCameraStream}
            onStopCamera={stopCameraStream}
            onCapturePhoto={capturePhotoFromVideo}
            onFileUpload={handleFileUpload}
            onClearFoto={() => {
              setFotoDataUrl(null);
              setFotoFileName("");
            }}
            onMulaiKirim={async (item) => {
              await handleMulaiKirim(item);
              setPengirimInfo(
                `Pengiriman ${item.transaksi?.no_nota || ""} berstatus Dalam Perjalanan.`
              );
            }}
            onLaporTidakLengkap={async (item, catatan) => {
              await handleLaporTidakLengkap(item, catatan);
              setPengirimInfo(
                `Laporan muatan tidak lengkap untuk ${item.transaksi?.no_nota || "penugasan ini"} telah dikirim ke Kasir.`
              );
            }}
            onSelesaikanKirim={async (item, fotoUrl) => {
              await handleSubmitFieldUpdate({
                selectedItem: item,
                updateMode: "diterima",
                alasanReturText: "",
                fotoDataUrl: fotoUrl,
              });
              setPengirimInfo(
                `Pengiriman ${item.transaksi?.no_nota || ""} selesai (Terkirim) dan bukti tersimpan.`
              );
            }}
            onAjukanPenukaran={async (item, alasan, fotoUrl) => {
              await handleSubmitFieldUpdate({
                selectedItem: item,
                updateMode: "retur",
                alasanReturText: alasan,
                fotoDataUrl: fotoUrl,
              });
              setPengirimInfo(
                `Pengajuan penukaran barang untuk ${item.transaksi?.no_nota || ""} dicatat dan diteruskan ke Kasir.`
              );
            }}
          />
        ) : pengirimTab === "kendala" ? (
          pengirimSubView === "form-kendala" ? (
            <PengirimFormKendalaCard
              list={scopedList}
              submitting={submitting}
              fotoDataUrl={fotoDataUrl}
              fotoFileName={fotoFileName}
              fileInputRef={fileInputRef}
              onStartCamera={startCameraStream}
              onFileUpload={handleFileUpload}
              onClearFoto={() => {
                setFotoDataUrl(null);
                setFotoFileName("");
              }}
              onSubmitKendala={async ({
                item,
                jenisKendala: jns,
                deskripsi,
                fotoDataUrl: foto,
              }) => {
                await handleSubmitFieldUpdate({
                  selectedItem: item,
                  updateMode: "kendala",
                  jenisKendala: jns,
                  alasanReturText: deskripsi,
                  fotoDataUrl: foto,
                });
                setPengirimSubView("main");
                setPengirimInfo(
                  "Laporan kendala berhasil disimpan dan diberitahukan ke Kasir serta Pemilik."
                );
              }}
              onCancel={() => setPengirimSubView("main")}
            />
          ) : (
            <PengirimKendalaCard
              loading={loading}
              kendalaList={kendalaList}
              list={scopedList}
            />
          )
        ) : pengirimSubView === "detail-bukti" && selectedPengirimItem ? (
          <PengirimDetailBuktiCard item={selectedPengirimItem} />
        ) : (
          <PengirimRiwayatCard
            loading={loading}
            list={scopedList}
            onOpenDetailBukti={(item) => {
              setPengirimSelectedId(item.id);
              setPengirimSubView("detail-bukti");
            }}
          />
        )
      ) : isKasir && kasirFormOpen ? (
        <Card>
          <CardHeader className="border-b border-[#E2E8F0]">
            <CardTitle>
              Pilih Transaksi yang Perlu Dikirim &amp; Tetapkan Pengirim
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form
              onSubmit={async (e) => {
                await handleCreateDelivery(e);
                setKasirFormOpen(false);
              }}
              className="flex flex-col gap-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-tgs-trx">
                    Pilih Transaksi yang Perlu Dikirim
                  </Label>
                  <CustomSelect
                    id="f-tgs-trx"
                    value={newForm.transaksi_id}
                    onChange={(e) => {
                      const trxId = e.target.value;
                      const trx = transaksiList.find((t) => t.id === trxId);
                      setNewForm({
                        ...newForm,
                        transaksi_id: trxId,
                        detail_penerima: trx
                          ? `${trx.pelanggan?.nama || "Pelanggan"} (${trx.no_nota})`
                          : newForm.detail_penerima,
                        alamat_tujuan:
                          trx?.pelanggan?.alamat || newForm.alamat_tujuan,
                      });
                    }}
                    className="w-full"
                  >
                    <option value="">Pilih Nota Transaksi (Opsional)</option>
                    {transaksiList.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.no_nota} - {t.pelanggan?.nama || "Pelanggan Umum"}
                      </option>
                    ))}
                  </CustomSelect>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-tgs-pengirim">
                    Pilih Petugas Pengirim Tersedia
                  </Label>
                  <CustomSelect
                    id="f-tgs-pengirim"
                    value={newForm.pengirim_id || pengirimList[0]?.id || ""}
                    onChange={(e) =>
                      setNewForm({ ...newForm, pengirim_id: e.target.value })
                    }
                    className="w-full"
                  >
                    {pengirimList.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.nama} (@{d.username})
                      </option>
                    ))}
                  </CustomSelect>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="f-tgs-penerima">
                  Nama Penerima &amp; Referensi Nota
                </Label>
                <Input
                  id="f-tgs-penerima"
                  placeholder="Contoh: PT Maju Jaya (INV-20261110-001)"
                  value={newForm.detail_penerima}
                  onChange={(e) =>
                    setNewForm({
                      ...newForm,
                      detail_penerima: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="f-tgs-alamat">
                  Alamat Tujuan Pengiriman
                </Label>
                <textarea
                  id="f-tgs-alamat"
                  rows={3}
                  value={newForm.alamat_tujuan}
                  onChange={(e) =>
                    setNewForm({ ...newForm, alamat_tujuan: e.target.value })
                  }
                  placeholder="Masukkan alamat lengkap proyek / rumah pelanggan..."
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                  required
                />
              </div>

              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
                Menyimpan tugas pengiriman akan mengirim pemberitahuan otomatis
                ke petugas pengirim melalui Email serta mencatat aktivitas.
              </div>

              <div className="flex flex-wrap justify-end gap-2.5 pt-4 border-t border-[#E2E8F0]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setKasirFormOpen(false)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={submitting}>
                  <Send className="w-4 h-4" />
                  <span>
                    {submitting
                      ? "Menyimpan..."
                      : "Simpan Penugasan & Kirim Notifikasi"}
                  </span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        <TabelPengiriman
          isAdmin={isAdmin}
          isKasir={isKasir}
          canProcessFieldActions={isPengirim}
          selectedKendalaId={adminKendalaDetailId}
          onSelectKendalaId={setAdminKendalaDetailId}
          search={search}
          onSearchChange={setSearch}
          filterStatus={filterStatus}
          onFilterStatusChange={setFilterStatus}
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
      )}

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
