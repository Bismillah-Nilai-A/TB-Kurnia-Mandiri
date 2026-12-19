"use client";

import { useState, useEffect } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  SearchField,
  CustomSelect,
  TablePagination,
} from "@/components/ui";
import {
  Truck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Camera,
  MapPin,
  Eye,
  X,
} from "lucide-react";
import type {
  PengirimanRow,
  LaporanKendalaRow,
  TransaksiLookup,
  PengirimLookup,
  UpdatePengirimanMode,
} from "../layanan-pengiriman";

interface TabelPengirimanProps {
  isAdmin?: boolean;
  isKasir?: boolean;
  canProcessFieldActions?: boolean;
  selectedKendalaId?: string;
  onSelectKendalaId?: (id: string) => void;
  search?: string;
  onSearchChange?: (val: string) => void;
  filterStatus?: string;
  onFilterStatusChange?: (val: string) => void;
  loading: boolean;
  list: PengirimanRow[];
  filtered: PengirimanRow[];
  kendalaList: LaporanKendalaRow[];
  transaksiList: TransaksiLookup[];
  pengirimList: PengirimLookup[];
  onMulaiKirim: (item: PengirimanRow) => void;
  onOpenActionModal: (
    item: PengirimanRow,
    mode: UpdatePengirimanMode
  ) => void;
  onPreviewFoto: (item: PengirimanRow) => void;
}

export function TabelPengiriman({
  isAdmin = false,
  isKasir = false,
  canProcessFieldActions = true,
  selectedKendalaId,
  onSelectKendalaId,
  search = "",
  onSearchChange,
  filterStatus = "SEMUA",
  onFilterStatusChange,
  loading,
  list,
  filtered,
  kendalaList,
  transaksiList,
  pengirimList,
  onMulaiKirim,
  onOpenActionModal,
  onPreviewFoto,
}: TabelPengirimanProps) {
  const [kirimPage, setKirimPage] = useState(1);
  const [kirimPageSize, setKirimPageSize] = useState(5);

  const [kendalaPage, setKendalaPage] = useState(1);
  const [kendalaPageSize, setKendalaPageSize] = useState(5);
  const [internalDetailKendalaId, setInternalDetailKendalaId] = useState("");
  const activeDetailKendalaId =
    selectedKendalaId !== undefined
      ? selectedKendalaId
      : internalDetailKendalaId;
  const setDetailKendalaId = (id: string) => {
    if (onSelectKendalaId) {
      onSelectKendalaId(id);
    } else {
      setInternalDetailKendalaId(id);
    }
  };
  const detailKendala = activeDetailKendalaId
    ? kendalaList.find((k) => k.id === activeDetailKendalaId) || null
    : null;

  useEffect(() => {
    setKirimPage(1);
  }, [filtered.length]);

  useEffect(() => {
    setKendalaPage(1);
  }, [kendalaList.length]);

  useEffect(() => {
    if (!detailKendala) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailKendalaId("");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailKendala]);

  const pagedKirim = filtered.slice(
    (kirimPage - 1) * kirimPageSize,
    kirimPage * kirimPageSize
  );
  const pagedKendala = kendalaList.slice(
    (kendalaPage - 1) * kendalaPageSize,
    kendalaPage * kendalaPageSize
  );

  const pengirimanCard = (
    <Card>
      <CardHeader className="flex flex-col gap-3 border-b border-[#E2E8F0]">
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <CardTitle>Daftar Penugasan Armada Pengiriman</CardTitle>
        </div>
        {onSearchChange && onFilterStatusChange && (
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] items-center gap-3 w-full">
            <SearchField
              placeholder="Cari nama penerima, nomor nota, atau alamat tujuan..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full"
            />
            <CustomSelect
              value={filterStatus}
              onChange={(e) => onFilterStatusChange(e.target.value)}
              aria-label="Saring status pengiriman"
              className="w-full"
            >
              <option value="SEMUA">Semua Status Pengiriman</option>
              <option value="belum_dikirim">Menunggu Dikirim</option>
              <option value="sedang_dikirim">Dalam Perjalanan</option>
              <option value="diterima">Terkirim / Selesai</option>
              <option value="gagal">Kendala / Tukar</option>
            </CustomSelect>
          </div>
        )}
      </CardHeader>
      <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-sm text-gray-500">
              Memuat daftar pengiriman...
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-500">
                      <th className="py-3 px-4">Waktu</th>
                      <th className="py-3 px-4">Penerima & Nota</th>
                      <th className="py-3 px-4">Alamat Tujuan</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4">Bukti / Catatan</th>
                      {canProcessFieldActions && (
                        <th className="py-3 px-4 text-center">Aksi Lapangan</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-sm">
                    {pagedKirim.map((item) => {
                      const isImageData =
                        item.foto_bukti_url?.startsWith("data:image") ||
                        item.foto_bukti_url?.startsWith("http");

                      return (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="py-3 px-4 text-xs text-gray-500 whitespace-nowrap">
                            {new Date(item.tanggal_penugasan).toLocaleString(
                              "id-ID",
                              {
                                dateStyle: "medium",
                                timeStyle: "short",
                              }
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-gray-900">
                              {item.detail_penerima || "Pelanggan"}
                            </div>
                            <div className="text-xs text-gray-500 mt-0.5">
                              {item.transaksi_id && (
                                <span className="text-blue-600 font-bold mr-2">
                                  {transaksiList.find(
                                    (t) => t.id === item.transaksi_id
                                  )?.no_nota || item.transaksi_id.slice(0, 8)}
                                </span>
                              )}
                              {item.pengguna_id && (
                                <span>
                                  Kurir:{" "}
                                  {pengirimList.find(
                                    (d) => d.id === item.pengguna_id
                                  )?.nama || "Petugas"}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-gray-600">
                            <div className="flex items-start gap-1">
                              <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                              <span>{item.alamat_tujuan}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <StatusBadge status={item.status} />
                          </td>
                          <td className="py-3 px-4 text-xs">
                            <div className="flex flex-col gap-1.5">
                              {item.foto_bukti_url && (
                                <div className="flex items-center gap-2">
                                  {isImageData ? (
                                    <button
                                      type="button"
                                      onClick={() => onPreviewFoto(item)}
                                      className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold transition cursor-pointer"
                                    >
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={item.foto_bukti_url}
                                        alt="Bukti pengiriman"
                                        width={28}
                                        height={28}
                                        className="w-7 h-7 rounded object-cover border border-emerald-300"
                                      />
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>Lihat Bukti</span>
                                    </button>
                                  ) : (
                                    <span className="text-emerald-700 font-medium">
                                      File:{" "}
                                      {item.foto_bukti_nama ||
                                        item.foto_bukti_url}
                                    </span>
                                  )}
                                </div>
                              )}
                              {item.alasan_retur && (
                                <div className="text-red-600 font-medium">
                                  {item.alasan_retur}
                                </div>
                              )}
                              {!item.foto_bukti_url && !item.alasan_retur && (
                                <span className="text-gray-500">-</span>
                              )}
                            </div>
                          </td>
                          {canProcessFieldActions && (
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                                {item.status === "belum_dikirim" && (
                                  <Button
                                    size="sm"
                                    onClick={() => onMulaiKirim(item)}
                                  >
                                    <Truck className="w-3.5 h-3.5" />
                                    <span>Berangkat</span>
                                  </Button>
                                )}
                                {item.status !== "diterima" ? (
                                  <>
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      onClick={() =>
                                        onOpenActionModal(item, "diterima")
                                      }
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>Terima</span>
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      onClick={() =>
                                        onOpenActionModal(item, "kendala")
                                      }
                                    >
                                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                                      <span>Kendala</span>
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      onClick={() =>
                                        onOpenActionModal(item, "retur")
                                      }
                                    >
                                      <RotateCcw className="w-3.5 h-3.5 text-red-600" />
                                      <span>Ajukan Tukar</span>
                                    </Button>
                                  </>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() =>
                                      onOpenActionModal(item, "diterima")
                                    }
                                  >
                                    <Camera className="w-3.5 h-3.5 text-blue-600" />
                                    <span>Ubah Bukti</span>
                                  </Button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <TablePagination
                currentPage={kirimPage}
                totalItems={filtered.length}
                pageSize={kirimPageSize}
                onPageChange={setKirimPage}
                onPageSizeChange={setKirimPageSize}
                pageSizeOptions={[5, 10, 25]}
                itemLabel="pengiriman"
              />
            </>
          )}
        </CardContent>
      </Card>
  );

  const kendalaCard = (
      <Card>
        <CardHeader>
          <CardTitle>
            Pemantauan Status &amp; Laporan Kendala ({kendalaList.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {kendalaList.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#64748B]">
              Belum ada laporan kendala pengiriman tercatat.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] font-semibold text-[#64748B]">
                      <th className="py-2.5 px-4">Waktu Lapor</th>
                      <th className="py-2.5 px-4">No. Nota &amp; Penerima</th>
                      <th className="py-2.5 px-4">Petugas Pengirim</th>
                      <th className="py-2.5 px-4">Jenis Kendala</th>
                      <th className="py-2.5 px-4">Status Pengiriman</th>
                      <th className="py-2.5 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {pagedKendala.map((k) => {
                      const krm = list.find((l) => l.id === k.pengiriman_id);
                      const noNota = krm?.transaksi?.no_nota;
                      const kurirNama =
                        krm?.pengirim?.nama ||
                        pengirimList.find((d) => d.id === krm?.pengguna_id)
                          ?.nama ||
                        "Petugas";
                      return (
                        <tr key={k.id} className="hover:bg-[#F8FAFC]">
                          <td className="py-2.5 px-4 text-[#64748B] whitespace-nowrap">
                            {new Date(k.created_at).toLocaleString("id-ID")}
                          </td>
                          <td className="py-2.5 px-4">
                            <div className="font-mono font-semibold text-[#1E293B]">
                              {noNota || k.pengiriman_id.slice(0, 8)}
                            </div>
                            <div className="text-[#64748B]">
                              {krm?.detail_penerima ||
                                krm?.transaksi?.pelanggan?.nama ||
                                "-"}
                            </div>
                          </td>
                          <td className="py-2.5 px-4 font-semibold text-[#1E293B]">
                            {kurirNama}
                          </td>
                          <td className="py-2.5 px-4">
                            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                              {k.jenis_kendala}
                            </span>
                          </td>
                          <td className="py-2.5 px-4">
                            <StatusBadge status={krm?.status || "gagal"} />
                          </td>
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setDetailKendalaId(k.id)}
                            >
                              Rincian Kendala
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <TablePagination
                currentPage={kendalaPage}
                totalItems={kendalaList.length}
                pageSize={kendalaPageSize}
                onPageChange={setKendalaPage}
                onPageSizeChange={setKendalaPageSize}
                pageSizeOptions={[5, 10, 25]}
                itemLabel="kendala"
              />
            </>
          )}
        </CardContent>
      </Card>
  );

  if (isAdmin && detailKendala) {
    const krm = list.find((l) => l.id === detailKendala.pengiriman_id);
    const kurirNama =
      krm?.pengirim?.nama ||
      pengirimList.find((d) => d.id === krm?.pengguna_id)?.nama ||
      "Petugas";
    const isImg =
      krm?.foto_bukti_url?.startsWith("data:image") ||
      krm?.foto_bukti_url?.startsWith("http");

    return (
      <div className="flex flex-col gap-5">
        {!onSelectKendalaId && (
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDetailKendalaId("")}
            >
              Kembali
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          <Card className="h-full flex flex-col">
            <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2">
              <CardTitle>
                Rincian Kendala Pengiriman (
                {krm?.transaksi?.no_nota ||
                  detailKendala.pengiriman_id.slice(0, 8)}
                )
              </CardTitle>
              <StatusBadge status={krm?.status || "gagal"} />
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-3 text-sm">
              <div>
                <span className="font-semibold text-[#1E293B]">
                  Waktu Dilaporkan:{" "}
                </span>
                <span className="text-[#475569]">
                  {new Date(detailKendala.created_at).toLocaleString("id-ID")}
                </span>
              </div>
              <div>
                <span className="font-semibold text-[#1E293B]">
                  Petugas Pengirim:{" "}
                </span>
                <span className="text-[#475569]">{kurirNama}</span>
              </div>
              <div>
                <span className="font-semibold text-[#1E293B]">
                  Pelanggan &amp; Tujuan:{" "}
                </span>
                <span className="text-[#475569]">
                  {krm?.detail_penerima ||
                    krm?.transaksi?.pelanggan?.nama ||
                    "-"}{" "}
                  - {krm?.alamat_tujuan || "-"}
                </span>
              </div>
              {krm?.ringkasan_barang && (
                <div>
                  <span className="font-semibold text-[#1E293B]">
                    Muatan Barang:{" "}
                  </span>
                  <span className="text-[#475569]">
                    {krm.ringkasan_barang}
                  </span>
                </div>
              )}
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col gap-1.5 mt-auto">
                <div className="text-xs font-semibold text-[#1E293B]">
                  Jenis Kendala: {detailKendala.jenis_kendala}
                </div>
                <p className="text-sm text-[#475569]">
                  {detailKendala.deskripsi}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="h-full flex flex-col">
            <CardHeader>
              <CardTitle>Bukti Foto Kendala Lapangan</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between gap-3">
              {isImg && krm?.foto_bukti_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={krm.foto_bukti_url}
                  alt="Bukti dokumentasi kendala lapangan"
                  className="max-h-72 w-full rounded-lg border border-[#E2E8F0] object-contain bg-[#F8FAFC]"
                />
              ) : (
                <div className="flex-1 min-h-[180px] rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center gap-2">
                  <Camera className="w-7 h-7 text-[#94A3B8]" />
                  <p className="text-xs font-medium text-[#64748B]">
                    {krm?.foto_bukti_url
                      ? krm.foto_bukti_url
                      : "Belum ada foto kendala lapangan"}
                  </p>
                </div>
              )}
              <p className="text-xs text-[#64748B]">
                Dokumentasi lapangan dari petugas {kurirNama}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <>
      {isAdmin ? (
        kendalaCard
      ) : isKasir ? (
        pengirimanCard
      ) : (
        <>
          {pengirimanCard}
          {kendalaCard}
        </>
      )}
    </>
  );
}
