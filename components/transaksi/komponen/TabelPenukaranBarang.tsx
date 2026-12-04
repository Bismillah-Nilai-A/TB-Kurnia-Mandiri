"use client";

import { useState, useEffect } from "react";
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
  transactions: TransaksiRow[];
  barangList: BarangRow[];
  onProsesPenukaran: (args: {
    existingPenukaranId?: string;
    transaksiId: string;
    barangPenggantiId: string;
    jumlahKembali: number;
    kondisiBarang: "layak_jual" | "rusak";
    jumlahPengganti: number;
    alasanPenukaran: string;
  }) => Promise<void>;
  onTolakPenukaran: (
    penukaran: PenukaranRow,
    alasanPenolakan: string
  ) => Promise<void>;
}

export function TabelPenukaranBarang({
  loading,
  submitting,
  penukaranList,
  transactions,
  barangList,
  onProsesPenukaran,
  onTolakPenukaran,
}: TabelPenukaranBarangProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [showProsesModal, setShowProsesModal] = useState(false);
  const [editingPnk, setEditingPnk] = useState<PenukaranRow | null>(null);
  const [transaksiId, setTransaksiId] = useState("");
  const [barangPenggantiId, setBarangPenggantiId] = useState("");
  const [jumlahKembali, setJumlahKembali] = useState("1");
  const [kondisiBarang, setKondisiBarang] = useState<"layak_jual" | "rusak">(
    "layak_jual"
  );
  const [jumlahPengganti, setJumlahPengganti] = useState("1");
  const [alasanPenukaran, setAlasanPenukaran] = useState("");

  const [tolakTarget, setTolakTarget] = useState<PenukaranRow | null>(null);
  const [alasanTolak, setAlasanTolak] = useState("");

  useEffect(() => {
    setPage(1);
  }, [penukaranList.length]);

  useEffect(() => {
    if (!showProsesModal && !tolakTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowProsesModal(false);
        setTolakTarget(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showProsesModal, tolakTarget]);

  const availableBarang = barangList.filter((b) => Number(b.stok) > 0);
  const paged = penukaranList.slice((page - 1) * pageSize, page * pageSize);

  const openNewModal = () => {
    setEditingPnk(null);
    setTransaksiId(transactions[0]?.id || "");
    setBarangPenggantiId(availableBarang[0]?.id || "");
    setJumlahKembali("1");
    setKondisiBarang("layak_jual");
    setJumlahPengganti("1");
    setAlasanPenukaran("");
    setShowProsesModal(true);
  };

  const openVerifikasiModal = (p: PenukaranRow) => {
    setEditingPnk(p);
    setTransaksiId(p.transaksi_id);
    setBarangPenggantiId(availableBarang[0]?.id || "");
    setJumlahKembali("1");
    setKondisiBarang("rusak");
    setJumlahPengganti("1");
    setAlasanPenukaran(p.alasan_penukaran || "");
    setShowProsesModal(true);
  };

  const handleSubmitProses = async (e: React.FormEvent) => {
    e.preventDefault();
    await onProsesPenukaran({
      existingPenukaranId: editingPnk?.id_penukaran,
      transaksiId,
      barangPenggantiId,
      jumlahKembali: Math.max(1, Number(jumlahKembali) || 1),
      kondisiBarang,
      jumlahPengganti: Math.max(1, Number(jumlahPengganti) || 1),
      alasanPenukaran,
    });
    setShowProsesModal(false);
  };

  const handleSubmitTolak = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tolakTarget) return;
    await onTolakPenukaran(tolakTarget, alasanTolak);
    setTolakTarget(null);
  };

  return (
    <>
      <Card className="print:hidden">
        <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2">
          <CardTitle>
            Daftar Pengajuan & Riwayat Penukaran Barang ({penukaranList.length})
          </CardTitle>
          <Button size="sm" onClick={openNewModal}>
            <Plus className="w-4 h-4" />
            <span>Catat Penukaran di Toko</span>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-sm text-gray-500">
              Memuat data penukaran barang...
            </div>
          ) : penukaranList.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500">
              Belum ada pengajuan atau riwayat penukaran barang.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-500">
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
                                onClick={() => openVerifikasiModal(p)}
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
                totalItems={penukaranList.length}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                itemLabel="penukaran"
              />
            </>
          )}
        </CardContent>
      </Card>

      {showProsesModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-penukaran-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2
                id="modal-penukaran-title"
                className="font-bold text-gray-900 text-base"
              >
                {editingPnk
                  ? `Proses Pengajuan Penukaran (${editingPnk.no_nota})`
                  : "Catat Penukaran Barang Pelanggan"}
              </h2>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => setShowProsesModal(false)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitProses} className="flex flex-col gap-3.5">
              {!editingPnk && (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pnk-nota">Pilih Nota Transaksi Asal</Label>
                  <CustomSelect
                    id="pnk-nota"
                    value={transaksiId}
                    onChange={(e) => setTransaksiId(e.target.value)}
                  >
                    {transactions.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.no_nota} ({t.pelanggan?.nama || "Pelanggan Umum"})
                      </option>
                    ))}
                  </CustomSelect>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pnk-jml-kembali">Jumlah Dikembalikan</Label>
                  <Input
                    id="pnk-jml-kembali"
                    type="number"
                    min={1}
                    value={jumlahKembali}
                    onChange={(e) => setJumlahKembali(e.target.value)}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pnk-kondisi">Kondisi Barang Kembali</Label>
                  <CustomSelect
                    id="pnk-kondisi"
                    value={kondisiBarang}
                    onChange={(e) =>
                      setKondisiBarang(
                        e.target.value as "layak_jual" | "rusak"
                      )
                    }
                  >
                    <option value="layak_jual">
                      Layak Jual (Kembali ke Stok)
                    </option>
                    <option value="rusak">Rusak (Tidak Masuk Stok)</option>
                  </CustomSelect>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_120px] gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pnk-brg-ganti">Barang Pengganti</Label>
                  <CustomSelect
                    id="pnk-brg-ganti"
                    value={barangPenggantiId}
                    onChange={(e) => setBarangPenggantiId(e.target.value)}
                  >
                    {availableBarang.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.kode_barang} - {b.nama} (Stok: {b.stok})
                      </option>
                    ))}
                  </CustomSelect>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pnk-jml-ganti">Jumlah Ganti</Label>
                  <Input
                    id="pnk-jml-ganti"
                    type="number"
                    min={1}
                    value={jumlahPengganti}
                    onChange={(e) => setJumlahPengganti(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pnk-alasan">Alasan Penukaran</Label>
                <Input
                  id="pnk-alasan"
                  type="text"
                  placeholder="Contoh: Ukuran pipa ditukar ke 4 inch"
                  value={alasanPenukaran}
                  onChange={(e) => setAlasanPenukaran(e.target.value)}
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowProsesModal(false)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Menyimpan..." : "Simpan Penukaran"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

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
