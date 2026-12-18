"use client";

import { useState, useEffect, useMemo } from "react";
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
  TablePagination,
} from "@/components/ui";
import { Plus, CheckCircle2, XCircle, X } from "lucide-react";
import type {
  PenukaranRow,
  TransaksiRow,
  BarangRow,
} from "../layanan-transaksi";

interface TabelPenukaranBarangProps {
  loading: boolean;
  submitting: boolean;
  penukaranList: PenukaranRow[];
  transactions?: TransaksiRow[];
  barangList?: BarangRow[];
  onOpenDetailPenukaran: (penukaran?: PenukaranRow | null) => void;
  onTolakPenukaran: (
    penukaran: PenukaranRow | null,
    alasanPenolakan: string,
    fallbackTransaksiId?: string
  ) => Promise<void>;
}

export function TabelPenukaranBarang({
  loading,
  submitting,
  penukaranList,
  onOpenDetailPenukaran,
  onTolakPenukaran,
}: TabelPenukaranBarangProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [statusFilter, setStatusFilter] = useState("SEMUA");

  const [tolakTarget, setTolakTarget] = useState<PenukaranRow | null>(null);
  const [alasanTolak, setAlasanTolak] = useState("");

  const filteredPenukaran = useMemo(
    () =>
      penukaranList.filter(
        (p) => statusFilter === "SEMUA" || p.status === statusFilter
      ),
    [penukaranList, statusFilter]
  );

  const menungguCount = useMemo(
    () => penukaranList.filter((p) => p.status === "menunggu").length,
    [penukaranList]
  );

  useEffect(() => {
    setPage(1);
  }, [filteredPenukaran.length, statusFilter]);

  useEffect(() => {
    if (!tolakTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTolakTarget(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tolakTarget]);

  const paged = filteredPenukaran.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const handleSubmitTolak = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tolakTarget) return;
    await onTolakPenukaran(tolakTarget, alasanTolak);
    setTolakTarget(null);
  };

  return (
    <>
      <Card className="print:hidden overflow-hidden">
        <CardHeader className="border-b border-[#E2E8F0] flex flex-wrap flex-row items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <CardTitle>
              Daftar Pengajuan & Riwayat Penukaran ({filteredPenukaran.length})
            </CardTitle>
            {menungguCount > 0 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#92400E]">
                {menungguCount} Menunggu
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CustomSelect
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status penukaran"
              className="w-[170px]"
            >
              <option value="SEMUA">Semua Status</option>
              <option value="menunggu">Menunggu</option>
              <option value="selesai">Selesai</option>
              <option value="ditolak">Ditolak</option>
            </CustomSelect>
            <Button size="sm" onClick={() => onOpenDetailPenukaran(null)}>
              <Plus className="w-4 h-4" />
              <span>Proses Penukaran Baru</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              Memuat data penukaran barang...
            </div>
          ) : filteredPenukaran.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              Belum ada pengajuan atau riwayat penukaran barang sesuai filter.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                      <th className="py-3 px-4">Tanggal</th>
                      <th className="py-3 px-4">No. Nota & Pelanggan</th>
                      <th className="py-3 px-4">Alasan / Rincian</th>
                      <th className="py-3 px-4 text-right">Selisih Harga</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {paged.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4 text-xs text-gray-500 whitespace-nowrap">
                          {new Date(p.tanggal_pengajuan).toLocaleDateString(
                            "id-ID"
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-blue-600 text-xs">
                            {p.no_nota}
                          </div>
                          <div className="font-medium text-gray-900">
                            {p.nama_pelanggan}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-gray-700">
                          <div>{p.alasan_penukaran || "-"}</div>
                          <div className="text-gray-500 mt-0.5">
                            {p.alasan_penolakan
                              ? `Ditolak: ${p.alasan_penolakan}`
                              : p.ringkasan_tukar}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-gray-900 whitespace-nowrap">
                          Rp {Number(p.selisih_harga).toLocaleString("id-ID")}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <StatusBadge
                            status={p.status}
                            tone={
                              p.status === "selesai"
                                ? "success"
                                : p.status === "ditolak"
                                  ? "danger"
                                  : "warning"
                            }
                          />
                        </td>
                        <td className="py-3 px-4 text-center">
                          {p.status === "menunggu" ? (
                            <div className="flex items-center justify-center gap-1.5">
                              <Button
                                size="sm"
                                onClick={() => onOpenDetailPenukaran(p)}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Proses</span>
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => {
                                  setTolakTarget(p);
                                  setAlasanTolak("");
                                }}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Tolak</span>
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-600">
                              Selesai diproses
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <TablePagination
                currentPage={page}
                totalItems={filteredPenukaran.length}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                pageSizeOptions={[5, 10, 25]}
                itemLabel="penukaran"
              />
            </>
          )}
        </CardContent>
      </Card>

      {tolakTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-tolak-pnk-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2
                id="modal-tolak-pnk-title"
                className="font-bold text-gray-900 text-base"
              >
                Tolak Penukaran ({tolakTarget.no_nota})
              </h2>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => setTolakTarget(null)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitTolak} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="alasan-tolak-pnk">Alasan Penolakan</Label>
                <Input
                  id="alasan-tolak-pnk"
                  type="text"
                  placeholder="Contoh: Barang sudah dipotong dan melewati 7 hari"
                  value={alasanTolak}
                  onChange={(e) => setAlasanTolak(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setTolakTarget(null)}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={submitting}
                >
                  Tolak Pengajuan
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
