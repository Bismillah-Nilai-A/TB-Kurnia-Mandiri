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
  TablePagination,
} from "@/components/ui";
import { Banknote, X } from "lucide-react";
import type { TagihanPemasokRow } from "../layanan-barang";

interface TabelHutangPemasokProps {
  tagihanList: TagihanPemasokRow[];
  submitting: boolean;
  onBayarTagihan: (
    tagihan: TagihanPemasokRow,
    nominal: number,
    keterangan: string
  ) => Promise<void>;
}

export function TabelHutangPemasok({
  tagihanList,
  submitting,
  onBayarTagihan,
}: TabelHutangPemasokProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedTagihan, setSelectedTagihan] =
    useState<TagihanPemasokRow | null>(null);
  const [nominal, setNominal] = useState("");
  const [keterangan, setKeterangan] = useState("");

  useEffect(() => {
    setPage(1);
  }, [tagihanList.length]);

  useEffect(() => {
    if (!selectedTagihan) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedTagihan(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedTagihan]);

  const paged = tagihanList.slice((page - 1) * pageSize, page * pageSize);

  const openBayar = (t: TagihanPemasokRow) => {
    setSelectedTagihan(t);
    setNominal(String(t.sisa_tagihan));
    const nextTermin = (t.pembayaran_pemasok?.length || 0) + 1;
    setKeterangan(`Pembayaran termin ke-${nextTermin}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTagihan) return;
    await onBayarTagihan(selectedTagihan, Number(nominal) || 0, keterangan);
    setSelectedTagihan(null);
  };

  return (
    <>
      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>
            Daftar Tagihan & Pembayaran Tempo Pemasok ({tagihanList.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {tagihanList.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500">
              Belum ada tagihan tempo pemasok yang tercatat.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-500">
                      <th className="py-3 px-4">Pemasok</th>
                      <th className="py-3 px-4">Jatuh Tempo</th>
                      <th className="py-3 px-4 text-right">Total Tagihan</th>
                      <th className="py-3 px-4 text-right">Sisa Hutang</th>
                      <th className="py-3 px-4 text-center">Termin Dibayar</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {paged.map((t) => {
                      const lunas =
                        t.status === "lunas" || Number(t.sisa_tagihan) <= 0;
                      return (
                        <tr key={t.id} className="hover:bg-gray-50">
                          <td className="py-3 px-4 font-semibold text-gray-900">
                            <div>{t.pemasok?.nama || "Pemasok"}</div>
                            {t.mutasi?.no_surat_jalan && (
                              <div className="text-xs font-normal text-gray-500">
                                Surat Jalan: {t.mutasi.no_surat_jalan}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-xs text-gray-600 whitespace-nowrap">
                            {new Date(t.tanggal_jatuh_tempo).toLocaleDateString(
                              "id-ID"
                            )}
                          </td>
                          <td className="py-3 px-4 text-right text-gray-700 whitespace-nowrap">
                            Rp {Number(t.jumlah_tagihan).toLocaleString("id-ID")}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-red-600 whitespace-nowrap">
                            Rp {Number(t.sisa_tagihan).toLocaleString("id-ID")}
                          </td>
                          <td className="py-3 px-4 text-center text-xs text-gray-600">
                            {t.pembayaran_pemasok?.length || 0} kali
                          </td>
                          <td className="py-3 px-4 text-center">
                            <StatusBadge
                              status={lunas ? "lunas" : t.status}
                              tone={lunas ? "success" : "warning"}
                            />
                          </td>
                          <td className="py-3 px-4 text-center">
                            {!lunas ? (
                              <Button size="sm" onClick={() => openBayar(t)}>
                                <Banknote className="w-3.5 h-3.5" />
                                <span>Bayar Termin</span>
                              </Button>
                            ) : (
                              <span className="text-xs font-semibold text-emerald-700">
                                Lunas
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <TablePagination
                currentPage={page}
                totalItems={tagihanList.length}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                itemLabel="tagihan"
              />
            </>
          )}
        </CardContent>
      </Card>

      {selectedTagihan && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-bayar-pemasok-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2
                id="modal-bayar-pemasok-title"
                className="font-bold text-gray-900 text-base"
              >
                Bayar Tagihan Pemasok
              </h2>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => setSelectedTagihan(null)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-600 flex flex-col gap-1">
                <div>
                  Pemasok:{" "}
                  <strong className="text-gray-900">
                    {selectedTagihan.pemasok?.nama || "Pemasok"}
                  </strong>
                </div>
                <div>
                  Sisa Hutang:{" "}
                  <strong className="text-red-600">
                    Rp{" "}
                    {Number(selectedTagihan.sisa_tagihan).toLocaleString(
                      "id-ID"
                    )}
                  </strong>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nominal-bayar-pemasok">
                  Nominal Pembayaran (Rp)
                </Label>
                <Input
                  id="nominal-bayar-pemasok"
                  type="number"
                  min={1}
                  max={Number(selectedTagihan.sisa_tagihan)}
                  value={nominal}
                  onChange={(e) => setNominal(e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ket-bayar-pemasok">Keterangan Termin</Label>
                <Input
                  id="ket-bayar-pemasok"
                  type="text"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setSelectedTagihan(null)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Menyimpan..." : "Simpan Pembayaran"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
