"use client";

import { useState, useEffect, useMemo, type RefObject } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Label,
  CustomSelect,
  CustomDatePicker,
  TablePagination,
} from "@/components/ui";
import {
  Truck,
  AlertTriangle,
  Check,
  Camera,
  Upload,
  X,
} from "lucide-react";
import type { PengirimanRow } from "../layanan-pengiriman";

interface PengirimDaftarCardProps {
  loading: boolean;
  list: PengirimanRow[];
  onOpenDetail: (item: PengirimanRow) => void;
  onOpenProses: (item: PengirimanRow) => void;
}

export function PengirimDaftarCard({
  loading,
  list,
  onOpenDetail,
  onOpenProses,
}: PengirimDaftarCardProps) {
  const [filterTanggal, setFilterTanggal] = useState("");
  const [filterStatus, setFilterStatus] = useState("SEMUA");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const filtered = useMemo(() => {
    return list.filter((p) => {
      const mS = filterStatus === "SEMUA" || p.status === filterStatus;
      const tgl = String(p.tanggal_penugasan || "").slice(0, 10);
      const mT = !filterTanggal || tgl === filterTanggal;
      return mS && mT;
    });
  }, [list, filterStatus, filterTanggal]);

  useEffect(() => {
    setPage(1);
  }, [filterStatus, filterTanggal, filtered.length]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <Card>
      <CardHeader className="border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <CardTitle>Saring Penugasan Berdasarkan Tanggal &amp; Status</CardTitle>
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-center gap-2 w-full lg:w-auto">
          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <CustomDatePicker
              value={filterTanggal}
              onChange={setFilterTanggal}
              aria-label="Saring tanggal penugasan"
              placeholder="Semua Tanggal"
              allowClear
              alignRight
              className="w-full sm:w-52"
            />
            {filterTanggal && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setFilterTanggal("")}
                aria-label="Hapus saringan tanggal"
                className="shrink-0 h-11 px-2.5"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
          <CustomSelect
            id="wf-kur-st"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Saring status penugasan"
            className="w-full sm:w-52"
          >
            <option value="SEMUA">Semua Status</option>
            <option value="belum_dikirim">Menunggu Dikirim</option>
            <option value="sedang_dikirim">Dalam Perjalanan</option>
            <option value="diterima">Terkirim</option>
            <option value="gagal">Kendala / Pengajuan Tukar</option>
          </CustomSelect>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            Memuat daftar penugasan pengiriman...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            Tidak ada data penugasan pada saringan tanggal atau status tersebut.
          </div>
        ) : (
          <>
            {/* Kartu Mobile (Handphone) */}
            <div className="md:hidden divide-y divide-[#E2E8F0]">
              {paged.map((p) => {
                const bisaProses =
                  p.status === "belum_dikirim" || p.status === "sedang_dikirim";
                return (
                  <div key={p.id} className="p-4 flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-bold text-[#1D4ED8]">
                          {p.transaksi?.no_nota || p.id.slice(0, 8)}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {new Date(p.tanggal_penugasan).toLocaleString(
                            "id-ID",
                            {
                              dateStyle: "short",
                              timeStyle: "short",
                            }
                          )}
                        </div>
                      </div>
                      <StatusBadge status={p.status} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#1E293B] break-words">
                        {p.transaksi?.pelanggan?.nama ||
                          p.detail_penerima ||
                          "Pelanggan"}
                      </div>
                      {p.transaksi?.pelanggan?.kontak && (
                        <div className="text-xs text-[#64748B]">
                          {p.transaksi.pelanggan.kontak}
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-[#475569] break-words">
                      <strong>Alamat:</strong> {p.alamat_tujuan}
                    </div>
                    <div className="text-xs text-[#64748B] break-words">
                      <strong>Muatan:</strong>{" "}
                      {p.ringkasan_barang || "Muatan sesuai nota transaksi"}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenDetail(p)}
                        className="flex-1 min-h-11"
                      >
                        Detail Penugasan
                      </Button>
                      {bisaProses && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => onOpenProses(p)}
                          className="flex-1 min-h-11"
                        >
                          Proses
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tabel Desktop / Tablet */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                    <th className="py-3 px-4">No. Nota &amp; Waktu</th>
                    <th className="py-3 px-4">Pemesan</th>
                    <th className="py-3 px-4">Alamat Tujuan</th>
                    <th className="py-3 px-4">Daftar Barang</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {paged.map((p) => {
                    const bisaProses =
                      p.status === "belum_dikirim" ||
                      p.status === "sedang_dikirim";
                    return (
                      <tr key={p.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">
                          <div className="font-bold text-[#1D4ED8]">
                            {p.transaksi?.no_nota || p.id.slice(0, 8)}
                          </div>
                          <div className="text-[#64748B]">
                            {new Date(p.tanggal_penugasan).toLocaleString(
                              "id-ID",
                              {
                                dateStyle: "short",
                                timeStyle: "short",
                              }
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#1E293B]">
                            {p.transaksi?.pelanggan?.nama ||
                              p.detail_penerima ||
                              "Pelanggan"}
                          </div>
                          <div className="text-xs text-[#64748B]">
                            {p.transaksi?.pelanggan?.kontak || "-"}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#475569] max-w-[220px]">
                          {p.alamat_tujuan}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#64748B] max-w-[220px]">
                          {p.ringkasan_barang || "Muatan sesuai nota"}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => onOpenDetail(p)}
                            >
                              Detail Penugasan
                            </Button>
                            {bisaProses && (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => onOpenProses(p)}
                              >
                                Proses
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <TablePagination
              currentPage={page}
              totalItems={filtered.length}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[5, 10]}
              itemLabel="penugasan"
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}

interface PengirimDetailPenugasanCardProps {
  item: PengirimanRow;
}

export function PengirimDetailPenugasanCard({
  item,
}: PengirimDetailPenugasanCardProps) {
  const details = item.transaksi?.detail_transaksi || [];
  return (
    <div className="flex flex-col gap-5">
      <Card>
        <CardHeader className="border-b border-[#E2E8F0] flex flex-wrap flex-row items-center justify-between gap-2">
          <CardTitle>Rincian Nota, Pemesan, &amp; Alamat Tujuan</CardTitle>
          <StatusBadge status={item.status} />
        </CardHeader>
        <CardContent className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex flex-col gap-2">
            <div>
              <span className="text-[#64748B]">Nomor Nota: </span>
              <strong className="font-mono text-[#1D4ED8]">
                {item.transaksi?.no_nota || "-"}
              </strong>
            </div>
            <div>
              <span className="text-[#64748B]">Nama Pemesan: </span>
              <strong className="text-[#1E293B]">
                {item.transaksi?.pelanggan?.nama ||
                  item.detail_penerima ||
                  "Pelanggan"}
              </strong>
            </div>
            <div>
              <span className="text-[#64748B]">Kontak Penerima: </span>
              <span className="text-[#1E293B]">
                {item.transaksi?.pelanggan?.kontak || "-"}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <div className="break-words">
              <span className="text-[#64748B]">Alamat Tujuan: </span>
              <strong className="text-[#1E293B]">{item.alamat_tujuan}</strong>
            </div>
            <div>
              <span className="text-[#64748B]">Waktu Penugasan: </span>
              <span className="text-[#1E293B]">
                {new Date(item.tanggal_penugasan).toLocaleString("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
            </div>
            <div>
              <span className="text-[#64748B]">Petugas Pengirim: </span>
              <span className="text-[#1E293B]">
                {item.pengirim?.nama || "Karyawan Lapangan"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-[#E2E8F0]">
          <CardTitle>Daftar Barang yang Harus Diantar</CardTitle>
        </CardHeader>
        <CardContent className="p-0 sm:p-4">
          {details.length === 0 ? (
            <div className="p-4 text-sm text-[#475569]">
              {item.ringkasan_barang || "Lihat rincian barang pada nota transaksi."}
            </div>
          ) : (
            <>
              <div className="md:hidden divide-y divide-[#E2E8F0]">
                {details.map((it) => (
                  <div
                    key={it.id_detail_transaksi}
                    className="p-4 flex items-center justify-between gap-2 text-sm"
                  >
                    <span className="font-semibold text-[#1E293B]">
                      {it.nama_barang}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#1D4ED8] shrink-0">
                      {it.jumlah} {it.nama_satuan}
                    </span>
                  </div>
                ))}
              </div>
              <div className="hidden md:block overflow-x-auto border border-[#E2E8F0] rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                      <th className="py-2.5 px-4">Nama Barang</th>
                      <th className="py-2.5 px-4">Jumlah</th>
                      <th className="py-2.5 px-4">Satuan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {details.map((it) => (
                      <tr key={it.id_detail_transaksi}>
                        <td className="py-2.5 px-4 font-semibold text-[#1E293B]">
                          {it.nama_barang}
                        </td>
                        <td className="py-2.5 px-4 text-[#1E293B]">
                          {it.jumlah}
                        </td>
                        <td className="py-2.5 px-4 text-[#475569]">
                          {it.nama_satuan}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

interface PengirimProsesCardProps {
  list: PengirimanRow[];
  initialSelectedId?: string;
  submitting: boolean;
  fotoDataUrl: string | null;
  fotoFileName: string;
  cameraActive: boolean;
  cameraError: string | null;
  videoRef: RefObject<HTMLVideoElement | null>;
  fileInputRef: RefObject<HTMLInputElement | null>;
  cameraInputRef: RefObject<HTMLInputElement | null>;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onCapturePhoto: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearFoto: () => void;
  onMulaiKirim: (item: PengirimanRow) => Promise<void>;
  onLaporTidakLengkap: (item: PengirimanRow, catatan?: string) => Promise<void>;
  onSelesaikanKirim: (item: PengirimanRow, fotoUrl: string | null) => Promise<void>;
  onAjukanPenukaran: (
    item: PengirimanRow,
    alasan: string,
    fotoUrl: string | null
  ) => Promise<void>;
}

export function PengirimProsesCard({
  list,
  initialSelectedId,
  submitting,
  fotoDataUrl,
  fotoFileName,
  cameraActive,
  cameraError,
  videoRef,
  fileInputRef,
  cameraInputRef,
  onStartCamera,
  onStopCamera,
  onCapturePhoto,
  onFileUpload,
  onClearFoto,
  onMulaiKirim,
  onLaporTidakLengkap,
  onSelesaikanKirim,
  onAjukanPenukaran,
}: PengirimProsesCardProps) {
  const aktifList = useMemo(
    () => list.filter((x) => x.status !== "diterima"),
    [list]
  );
  const pilihan = aktifList.length > 0 ? aktifList : list;

  const [selectedId, setSelectedId] = useState(
    initialSelectedId || pilihan[0]?.id || ""
  );
  const [catatanKurang, setCatatanKurang] = useState("");
  const [showLaporKurangBox, setShowLaporKurangBox] = useState(false);
  const [alasanTukar, setAlasanTukar] = useState("");
  const [fotoTargetMode, setFotoTargetMode] = useState<"terima" | "tukar">(
    "terima"
  );

  useEffect(() => {
    if (initialSelectedId && list.some((x) => x.id === initialSelectedId)) {
      setSelectedId(initialSelectedId);
    }
  }, [initialSelectedId, list]);

  useEffect(() => {
    if (!selectedId && pilihan[0]?.id) {
      setSelectedId(pilihan[0].id);
    }
  }, [selectedId, pilihan]);

  const currentItem =
    list.find((x) => x.id === selectedId) || pilihan[0] || null;

  if (!currentItem) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-[#64748B]">
          Belum ada penugasan pengiriman aktif untuk diproses.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <CardHeader className="border-b border-[#E2E8F0] flex flex-wrap flex-row items-center justify-between gap-2">
          <CardTitle>Pilih Penugasan Pengiriman Aktif</CardTitle>
          <StatusBadge status={currentItem.status} />
        </CardHeader>
        <CardContent className="p-4 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="f-pk-select">Penugasan Pengiriman</Label>
            <CustomSelect
              id="f-pk-select"
              value={currentItem.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full"
            >
              {pilihan.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.transaksi?.no_nota || p.id.slice(0, 8)} -{" "}
                  {p.transaksi?.pelanggan?.nama || p.detail_penerima} [
                  {p.status}]
                </option>
              ))}
            </CustomSelect>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="flex flex-col gap-1 break-words">
              <div>
                <strong>Pemesan:</strong>{" "}
                {currentItem.transaksi?.pelanggan?.nama ||
                  currentItem.detail_penerima}{" "}
                ({currentItem.transaksi?.pelanggan?.kontak || "-"})
              </div>
              <div className="text-[#475569]">
                <strong>Alamat:</strong> {currentItem.alamat_tujuan}
              </div>
            </div>
            <div className="flex flex-col gap-1 break-words">
              <div>
                <strong>Daftar Muatan:</strong>{" "}
                {currentItem.ringkasan_barang || "-"}
              </div>
              <div className="text-[#475569]">
                <strong>Petugas:</strong>{" "}
                {currentItem.pengirim?.nama || "Karyawan Lapangan"}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <Card className="h-full flex flex-col">
          <CardHeader className="border-b border-[#E2E8F0]">
            <CardTitle>
              1. Pemeriksaan Kelengkapan &amp; Muat Kendaraan
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 flex flex-col gap-4 flex-1">
            <p className="text-sm text-[#475569]">
              Periksa kelengkapan barang di gudang sebelum dimuat ke kendaraan
              dan berangkat menuju lokasi pelanggan.
            </p>
            <div className="flex flex-col gap-2.5">
              <Button
                type="button"
                disabled={submitting}
                onClick={() => onMulaiKirim(currentItem)}
                className="w-full min-h-11 whitespace-normal h-auto py-2.5 text-center"
              >
                <Truck className="w-4 h-4 shrink-0" />
                <span>
                  Barang Lengkap, Muat ke Kendaraan (Dalam Perjalanan)
                </span>
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => setShowLaporKurangBox((v) => !v)}
                className="w-full min-h-11 whitespace-normal h-auto py-2.5 text-center"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Laporkan Barang Tidak Lengkap ke Kasir</span>
              </Button>
            </div>

            {showLaporKurangBox && (
              <div className="rounded-lg border border-[#FDE68A] bg-[#FEF3C7]/60 p-3.5 flex flex-col gap-2.5">
                <Label htmlFor="f-pk-kurang">
                  Catatan Kekurangan Muatan (Untuk Kasir)
                </Label>
                <Input
                  id="f-pk-kurang"
                  value={catatanKurang}
                  onChange={(e) => setCatatanKurang(e.target.value)}
                  placeholder="Contoh: Semen kurang 2 sak dari daftar nota..."
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={submitting}
                    onClick={async () => {
                      await onLaporTidakLengkap(currentItem, catatanKurang);
                      setCatatanKurang("");
                      setShowLaporKurangBox(false);
                    }}
                    className="min-h-10"
                  >
                    Kirim Laporan ke Kasir
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setShowLaporKurangBox(false)}
                    className="min-h-10"
                  >
                    Batal
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="h-full flex flex-col">
          <CardHeader className="border-b border-[#E2E8F0]">
            <CardTitle>
              2. Serah Terima &amp; Pemeriksaan Pelanggan di Lokasi
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 flex flex-col gap-5 flex-1">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await onSelesaikanKirim(
                  currentItem,
                  fotoTargetMode === "terima" ? fotoDataUrl : null
                );
              }}
              className="flex flex-col gap-3.5"
            >
              <Label>
                Jika Barang Sesuai: Tanda Terima &amp; Foto Bukti Penerimaan
              </Label>

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={onFileUpload}
                className="hidden"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onFileUpload}
                className="hidden"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setFotoTargetMode("terima");
                    if (cameraActive) onStopCamera();
                    else onStartCamera();
                  }}
                  className="min-h-11"
                >
                  <Camera className="w-4 h-4 shrink-0" />
                  <span>{cameraActive ? "Tutup Kamera" : "Buka Kamera HP"}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setFotoTargetMode("terima");
                    fileInputRef.current?.click();
                  }}
                  className="min-h-11"
                >
                  <Upload className="w-4 h-4 shrink-0" />
                  <span>Pilih Foto / Galeri</span>
                </Button>
              </div>

              {cameraError && (
                <p className="text-xs text-[#92400E] bg-[#FEF3C7] rounded-md px-3 py-2">
                  {cameraError}
                </p>
              )}

              {cameraActive && (
                <div className="rounded-lg overflow-hidden border border-[#E2E8F0] bg-black flex flex-col gap-2 p-2">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="w-full max-h-56 object-cover rounded"
                  />
                  <Button
                    type="button"
                    onClick={onCapturePhoto}
                    className="w-full min-h-11"
                  >
                    Ambil Foto Sekarang
                  </Button>
                </div>
              )}

              {fotoDataUrl && (
                <div className="rounded-lg border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={fotoDataUrl}
                      alt="Pratinjau foto bukti"
                      className="w-14 h-14 object-cover rounded border border-[#CBD5E1] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#1E293B] truncate">
                        {fotoFileName || "foto-bukti.jpg"}
                      </div>
                      <div className="text-[11px] text-[#16A34A]">
                        Siap disimpan ke server
                      </div>
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={onClearFoto}
                    aria-label="Hapus foto bukti"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}

              <Button
                type="submit"
                disabled={submitting}
                className="w-full min-h-11 whitespace-normal h-auto py-2.5 text-center"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>
                  {submitting
                    ? "Menyimpan..."
                    : "Selesaikan Pengiriman (Status Terkirim)"}
                </span>
              </Button>
            </form>

            <div className="border-t border-[#E2E8F0] pt-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await onAjukanPenukaran(
                    currentItem,
                    alasanTukar,
                    fotoDataUrl
                  );
                  setAlasanTukar("");
                }}
                className="flex flex-col gap-3"
              >
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-krm-tukar">
                    Jika Barang Tidak Sesuai: Pengajuan Penukaran Pelanggan
                  </Label>
                  <Input
                    id="f-krm-tukar"
                    value={alasanTukar}
                    onChange={(e) => setAlasanTukar(e.target.value)}
                    placeholder="Catat alasan penukaran & kondisi fisik barang..."
                    required
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setFotoTargetMode("tukar");
                    fileInputRef.current?.click();
                  }}
                  className="w-full min-h-11"
                >
                  <Upload className="w-4 h-4 shrink-0" />
                  <span>
                    {fotoTargetMode === "tukar" && fotoFileName
                      ? `Foto: ${fotoFileName}`
                      : "Unggah Foto Kondisi Barang Tukar"}
                  </span>
                </Button>
                <Button
                  type="submit"
                  variant="outline"
                  disabled={submitting}
                  className="w-full min-h-11 whitespace-normal h-auto py-2.5 text-center"
                >
                  Catat Pengajuan Penukaran &amp; Beri Tahu Kasir
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
