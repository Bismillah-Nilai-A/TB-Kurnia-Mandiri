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
  CustomSelect,
} from "@/components/ui";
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
import type { JenisPelanggan, StatusKasbon } from "@/lib/types";
import type { PelangganRow } from "./layanan-piutang";

const PIUTANG_ALLOWED_TABS = ["tagihan", "persetujuan", "pelanggan"] as const;

export function PiutangPage() {
  const { role } = useSessionUser();
  const isAdmin = role === "admin";

  const [selectedPiutangPelangganId, setSelectedPiutangPelangganId] = useState<
    string | null
  >(null);
  const [adminKasbonDetailId, setAdminKasbonDetailId] = useState("");
  const [riwayatPelangganId, setRiwayatPelangganId] = useState<string | null>(
    null
  );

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
    setAdminKasbonDetailId("");
    setRiwayatPelangganId(null);
    setShowPelangganModal(false);
  }, [activeTab, setShowPelangganModal]);

  const riwayatPelanggan: PelangganRow | null = riwayatPelangganId
    ? pelangganList.find((p) => p.id === riwayatPelangganId) || null
    : null;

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
      ? showPelangganModal
        ? {
            label: "Data Pelanggan",
            subLabel: editingPelanggan
              ? "Ubah Data Pelanggan"
              : "Tambah Pelanggan",
            title: editingPelanggan
              ? "Ubah Data Pelanggan"
              : "Tambah Pelanggan Baru",
          }
        : riwayatPelanggan
          ? {
              label: "Data Pelanggan",
              subLabel: "Riwayat Pelanggan",
              title: "Riwayat Pelanggan",
            }
          : {
              label: "Data Pelanggan",
              subLabel: null,
              title: "Data Pelanggan",
            }
      : selectedPiutangPelanggan
        ? {
            label: "Pembayaran & Piutang",
            subLabel: "Piutang & Sisa Tagihan",
            title: "Piutang & Sisa Tagihan",
          }
        : {
            label: "Pembayaran & Piutang",
            subLabel: null,
            title: "Pembayaran & Piutang",
          };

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
            ? adminKasbonDetailId
              ? [
                  { label: "Keuangan & Persetujuan" },
                  { label: "Piutang Pelanggan" },
                  { label: "Rincian Kasbon" },
                ]
              : [
                  { label: "Keuangan & Persetujuan" },
                  { label: "Piutang Pelanggan" },
                ]
            : kasirMeta.subLabel
              ? [
                  { label: "Penjualan & Kasir" },
                  { label: kasirMeta.label },
                  { label: kasirMeta.subLabel },
                ]
              : [{ label: "Penjualan & Kasir" }, { label: kasirMeta.label }]
        }
        title={
          isAdmin
            ? adminKasbonDetailId
              ? "Rincian Kasbon"
              : "Piutang Pelanggan"
            : kasirMeta.title
        }
        actions={
          isAdmin ? (
            adminKasbonDetailId ? (
              <Button
                variant="outline"
                onClick={() => setAdminKasbonDetailId("")}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </Button>
            ) : undefined
          ) : activeTab === "pelanggan" ? (
            showPelangganModal ? (
              <Button
                variant="outline"
                onClick={() => setShowPelangganModal(false)}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </Button>
            ) : riwayatPelanggan ? (
              <Button
                variant="outline"
                onClick={() => setRiwayatPelangganId(null)}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </Button>
            ) : (
              <Button onClick={openTambahPelangganModal}>
                <Plus className="w-4 h-4" />
                <span>Tambah Pelanggan</span>
              </Button>
            )
          ) : selectedPiutangPelanggan ? (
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

      {isAdmin && !adminKasbonDetailId && (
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
          selectedKasbonId={adminKasbonDetailId}
          onSelectKasbonId={setAdminKasbonDetailId}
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
        showPelangganModal ? (
          <Card className="print:hidden">
            <CardHeader className="border-b border-[#E2E8F0]">
              <CardTitle>
                {editingPelanggan
                  ? `Formulir Edit Pelanggan (${editingPelanggan.nama})`
                  : "Formulir Pelanggan Baru"}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5">
              <form
                onSubmit={handleSavePelanggan}
                className="flex flex-col gap-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Nama Pelanggan / Perusahaan</Label>
                    <Input
                      placeholder="Contoh: PT Maju Jaya Konstruksi"
                      value={pelangganForm.nama}
                      onChange={(e) =>
                        setPelangganForm({
                          ...pelangganForm,
                          nama: e.target.value,
                        })
                      }
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label>Jenis Pelanggan</Label>
                    <CustomSelect
                      value={pelangganForm.jenis}
                      onChange={(e) =>
                        setPelangganForm({
                          ...pelangganForm,
                          jenis: e.target.value as JenisPelanggan,
                        })
                      }
                      aria-label="Jenis pelanggan"
                      className="w-full mt-1"
                    >
                      <option value="proyek">Proyek / Kontraktor</option>
                      <option value="perorangan">Perorangan</option>
                    </CustomSelect>
                  </div>
                  <div>
                    <Label>No. Telepon / WA</Label>
                    <Input
                      placeholder="0812..."
                      value={pelangganForm.kontak}
                      onChange={(e) =>
                        setPelangganForm({
                          ...pelangganForm,
                          kontak: e.target.value,
                        })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Batas Maksimal Kasbon (Rp)</Label>
                    <Input
                      type="number"
                      min={0}
                      value={pelangganForm.batas_kasbon}
                      onChange={(e) =>
                        setPelangganForm({
                          ...pelangganForm,
                          batas_kasbon: e.target.value,
                        })
                      }
                      className="mt-1"
                      required
                    />
                  </div>
                  {editingPelanggan && (
                    <div>
                      <Label>Status Kasbon</Label>
                      <CustomSelect
                        value={pelangganForm.status_kasbon}
                        onChange={(e) =>
                          setPelangganForm({
                            ...pelangganForm,
                            status_kasbon: e.target.value as StatusKasbon,
                          })
                        }
                        aria-label="Status kasbon pelanggan"
                        className="w-full mt-1"
                      >
                        <option value="aktif">Aktif</option>
                        <option value="menunggu">Menunggu</option>
                        <option value="ditolak">Ditolak</option>
                      </CustomSelect>
                    </div>
                  )}
                  <div className={editingPelanggan ? "" : "md:col-span-2"}>
                    <Label>Alamat Lengkap</Label>
                    <Input
                      placeholder="Alamat proyek / rumah..."
                      value={pelangganForm.alamat}
                      onChange={(e) =>
                        setPelangganForm({
                          ...pelangganForm,
                          alamat: e.target.value,
                        })
                      }
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t border-[#E2E8F0]">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowPelangganModal(false)}
                  >
                    Batal
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Menyimpan..." : "Simpan Pelanggan"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          <TabelDataPelanggan
            search={search}
            onSearchChange={setSearch}
            pelangganList={pelangganList}
            riwayatTarget={riwayatPelanggan}
            onSelectRiwayatTarget={(p) =>
              setRiwayatPelangganId(p ? p.id : null)
            }
            onEditPelanggan={(p) => {
              setRiwayatPelangganId(null);
              openEditPelangganModal(p);
            }}
            onDeletePelanggan={handleDeletePelanggan}
            onBayarPiutangPelanggan={(p) => {
              setRiwayatPelangganId(null);
              setActiveTab("tagihan");
              setSelectedPiutangPelangganId(p.id);
            }}
            submitting={submitting}
            readOnly={isAdmin}
          />
        )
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
        kwitansiBayar={kwitansiBayar}
        setKwitansiBayar={setKwitansiBayar}
      />
    </div>
  );
}
export default PiutangPage;
