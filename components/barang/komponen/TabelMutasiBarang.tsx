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
import { Plus, Trash2, Check, Barcode } from "lucide-react";
import type {
  BarangRow,
  MutasiJoined,
  FormMutasiState,
  BarangKeluarMultiInput,
} from "../layanan-barang";

interface TabelMutasiBarangProps {
  mutasiList: MutasiJoined[];
  items: BarangRow[];
  setMutasiForm?: React.Dispatch<React.SetStateAction<FormMutasiState>>;
  setShowMutasiModal?: (val: boolean) => void;
  submitting?: boolean;
  scanOpen?: boolean;
  onCloseScan?: () => void;
  onSaveBarangKeluarMulti?: (input: BarangKeluarMultiInput) => Promise<void>;
  readOnly?: boolean;
}

export function TabelMutasiBarang({
  mutasiList,
  items,
  submitting = false,
  scanOpen = false,
  onCloseScan,
  onSaveBarangKeluarMulti,
  readOnly = false,
}: TabelMutasiBarangProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const aktifBarang = useMemo(
    () => items.filter((b) => Number(b.stok) > 0),
    [items]
  );

  const [tujuan, setTujuan] = useState("");
  const [alasan, setAlasan] = useState("");
  const [scanCode, setScanCode] = useState("");
  const [scanMsg, setScanMsg] = useState<string | null>(null);
  const [lines, setLines] = useState<Array<{ barang_id: string; jumlah: string }>>(
    [{ barang_id: aktifBarang[0]?.id || "", jumlah: "1" }]
  );

  useEffect(() => {
    if (lines.length === 1 && !lines[0].barang_id && aktifBarang[0]) {
      setLines([{ barang_id: aktifBarang[0].id, jumlah: "1" }]);
    }
  }, [aktifBarang, lines]);

  const displayedList = useMemo(
    () =>
      readOnly
        ? mutasiList
        : mutasiList.filter((m) => m.mutasi?.jenis === "keluar"),
    [mutasiList, readOnly]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [displayedList.length, readOnly]);

  const startIndex = (currentPage - 1) * pageSize;
  const pagedMutasi = displayedList.slice(startIndex, startIndex + pageSize);

  const handleScanAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const q = scanCode.trim().toLowerCase();
    if (!q) return;
    const found = aktifBarang.find(
      (b) =>
        b.kode_barang.toLowerCase() === q ||
        (b.barcode || "").toLowerCase() === q ||
        b.nama.toLowerCase().includes(q)
    );
    if (!found) {
      setScanMsg(`Barang dengan kode/barcode "${scanCode.trim()}" tidak ditemukan atau stok kosong.`);
      return;
    }
    setLines((prev) => {
      const existingIdx = prev.findIndex((l) => l.barang_id === found.id);
      if (existingIdx >= 0) {
        return prev.map((l, idx) =>
          idx === existingIdx
            ? {
                ...l,
                jumlah: String(
                  Math.min(Number(found.stok), Number(l.jumlah || 0) + 1)
                ),
              }
            : l
        );
      }
      if (prev.length === 1 && !prev[0].barang_id) {
        return [{ barang_id: found.id, jumlah: "1" }];
      }
      return [...prev, { barang_id: found.id, jumlah: "1" }];
    });
    setScanMsg(`Ditambahkan: ${found.kode_barang} - ${found.nama}`);
    setScanCode("");
  };

  const handleSubmitKeluar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveBarangKeluarMulti) return;
    await onSaveBarangKeluarMulti({
      tujuan,
      alasan,
      items: lines.map((l) => ({
        barang_id: l.barang_id,
        jumlah: Number(l.jumlah || 1),
      })),
    });
    setTujuan("");
    setAlasan("");
    setLines([{ barang_id: aktifBarang[0]?.id || "", jumlah: "1" }]);
    setScanMsg(null);
  };

  if (!readOnly) {
    return (
      <div className="flex flex-col gap-6 print:hidden">
        {scanOpen && (
          <Card className="border-[#BFDBFE] bg-[#EFF6FF]/60">
            <CardContent className="p-4">
              <form
                onSubmit={handleScanAdd}
                className="flex flex-wrap items-center gap-2.5"
              >
                <Barcode className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                <Input
                  id="f-klr-scan"
                  autoFocus
                  value={scanCode}
                  onChange={(e) => setScanCode(e.target.value)}
                  placeholder="Pindai barcode (otomatis Enter) atau ketik kode barang (mis. A001)..."
                  className="flex-1 min-w-[220px] bg-white"
                />
                <Button type="submit" size="sm">
                  Tambah ke Daftar
                </Button>
                {onCloseScan && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={onCloseScan}
                  >
                    Tutup
                  </Button>
                )}
              </form>
              {scanMsg && (
                <p className="text-xs font-medium text-[#1D4ED8] mt-2">
                  {scanMsg}
                </p>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="border-b border-[#E2E8F0]">
            <CardTitle>Catat Pengeluaran Barang Non-Penjualan</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmitKeluar} className="flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-klr-tujuan">Tujuan Barang Keluar</Label>
                  <Input
                    id="f-klr-tujuan"
                    value={tujuan}
                    onChange={(e) => setTujuan(e.target.value)}
                    placeholder="Contoh: Pemakaian Internal Toko / Sampel Kontraktor / Gudang Rusak"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-klr-alasan">Alasan Pengeluaran Barang</Label>
                  <Input
                    id="f-klr-alasan"
                    value={alasan}
                    onChange={(e) => setAlasan(e.target.value)}
                    placeholder="Contoh: Perbaikan rak gudang atau kemasan pecah..."
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#1E293B]">
                    Daftar Barang &amp; Jumlah Keluar
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setLines((prev) => [
                        ...prev,
                        { barang_id: aktifBarang[0]?.id || "", jumlah: "1" },
                      ])
                    }
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Barang Lain</span>
                  </Button>
                </div>

                <div className="hidden md:grid md:grid-cols-[2.4fr_140px_140px_44px] gap-2.5 px-2 text-xs font-semibold text-[#64748B]">
                  <span>Pilih / Pindai Barang</span>
                  <span>Stok Saat Ini</span>
                  <span>Jumlah Keluar</span>
                  <span className="text-right">Hapus</span>
                </div>

                <div className="flex flex-col gap-2">
                  {lines.map((row, idx) => {
                    const brg =
                      aktifBarang.find((x) => x.id === row.barang_id) ||
                      aktifBarang[0];
                    return (
                      <div
                        key={idx}
                        className="grid grid-cols-1 md:grid-cols-[2.4fr_140px_140px_44px] gap-2.5 items-center p-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]"
                      >
                        <div>
                          <CustomSelect
                            id={`klr-brg-${idx}`}
                            value={row.barang_id}
                            onChange={(e) =>
                              setLines((prev) =>
                                prev.map((l, i) =>
                                  i === idx
                                    ? { ...l, barang_id: e.target.value }
                                    : l
                                )
                              )
                            }
                            aria-label={`Pilih barang keluar baris ${idx + 1}`}
                            className="w-full"
                          >
                            {aktifBarang.map((x) => (
                              <option key={x.id} value={x.id}>
                                {x.kode_barang} - {x.nama} (Stok: {x.stok}{" "}
                                {x.satuan_dasar})
                              </option>
                            ))}
                          </CustomSelect>
                        </div>
                        <div className="text-xs font-medium text-[#475569]">
                          {brg
                            ? `${brg.stok} ${brg.satuan_dasar}`
                            : "0 Pcs"}
                        </div>
                        <div>
                          <Input
                            id={`klr-qty-${idx}`}
                            type="number"
                            min={1}
                            max={Math.max(1, Number(brg?.stok || 1))}
                            value={row.jumlah}
                            onChange={(e) =>
                              setLines((prev) =>
                                prev.map((l, i) =>
                                  i === idx
                                    ? { ...l, jumlah: e.target.value }
                                    : l
                                )
                              )
                            }
                            aria-label={`Jumlah keluar baris ${idx + 1}`}
                          />
                        </div>
                        <div className="flex justify-end">
                          {lines.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setLines((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              aria-label={`Hapus baris barang ${idx + 1}`}
                              className="h-9 w-9 inline-flex items-center justify-center rounded-md text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-[#E2E8F0]">
                <Button type="submit" disabled={submitting}>
                  <Check className="w-4 h-4" />
                  <span>
                    {submitting
                      ? "Menyimpan..."
                      : "Simpan & Kurangi Stok Gudang"}
                  </span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-[#E2E8F0]">
            <CardTitle>Riwayat Barang Keluar</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {displayedList.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#64748B]">
                Belum ada riwayat pengeluaran barang non-penjualan.
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                        <th className="py-3 px-4">Waktu</th>
                        <th className="py-3 px-4">No. Referensi</th>
                        <th className="py-3 px-4">Barang &amp; Jumlah</th>
                        <th className="py-3 px-4">Tujuan &amp; Alasan</th>
                        <th className="py-3 px-4">Perubahan Stok</th>
                        <th className="py-3 px-4">Petugas</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {pagedMutasi.map((m) => (
                        <tr key={m.id} className="hover:bg-[#F8FAFC]">
                          <td className="py-3 px-4 text-xs text-[#64748B] whitespace-nowrap">
                            {m.mutasi?.tanggal
                              ? new Date(m.mutasi.tanggal).toLocaleString(
                                  "id-ID",
                                  {
                                    dateStyle: "short",
                                    timeStyle: "short",
                                  }
                                )
                              : "-"}
                          </td>
                          <td className="py-3 px-4 font-mono text-xs font-semibold text-[#1E293B] whitespace-nowrap">
                            {m.mutasi?.no_referensi || "-"}
                          </td>
                          <td className="py-3 px-4 text-sm text-[#1E293B]">
                            <strong>{m.barang?.nama || "Barang"}</strong>{" "}
                            <span className="text-xs text-[#64748B]">
                              ({m.jumlah} {m.barang?.satuan_dasar || m.satuan_pembelian})
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-sm font-medium text-[#1E293B]">
                              {m.mutasi?.tujuan || "-"}
                            </div>
                            <div className="text-xs text-[#64748B]">
                              {m.mutasi?.alasan || m.keterangan || "-"}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#475569] whitespace-nowrap">
                            {m.stok_sebelum} &rarr;{" "}
                            <strong className="text-[#1E293B]">
                              {m.stok_sesudah}
                            </strong>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#475569] whitespace-nowrap">
                            {m.nama_pengguna || "Pegawai Toko"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <TablePagination
                  currentPage={currentPage}
                  totalItems={displayedList.length}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={setPageSize}
                  pageSizeOptions={[5, 10, 25]}
                  itemLabel="riwayat barang keluar"
                />
              </>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Card className="print:hidden">
      <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3">
        <CardTitle>Riwayat Barang Masuk & Keluar</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-500">
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4 text-center">Jenis</th>
                <th className="py-3 px-4">No. Referensi</th>
                <th className="py-3 px-4">Kode & Nama Barang</th>
                <th className="py-3 px-4 text-right">Stok Awal</th>
                <th className="py-3 px-4 text-right">Jumlah</th>
                <th className="py-3 px-4 text-right">Stok Akhir</th>
                <th className="py-3 px-4 text-right">Harga Satuan</th>
                <th className="py-3 px-4 text-right">Total Nilai</th>
                <th className="py-3 px-4">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-xs">
              {pagedMutasi.map((m) => {
                const isMasuk = m.mutasi?.jenis === "masuk";
                return (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="py-2.5 px-4 text-gray-500 whitespace-nowrap">
                      {m.mutasi?.tanggal
                        ? new Date(m.mutasi.tanggal).toLocaleDateString(
                            "id-ID",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )
                        : "-"}
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <StatusBadge
                        status={isMasuk ? "masuk" : "keluar"}
                        label={m.mutasi?.jenis ? undefined : "Mutasi"}
                      />
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-gray-700 whitespace-nowrap">
                      {m.mutasi?.no_referensi || "-"}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-gray-900">
                      <span className="font-bold text-blue-600 mr-1.5">
                        {m.barang?.kode_barang}
                      </span>
                      {m.barang?.nama}
                    </td>
                    <td className="py-2.5 px-4 text-right text-gray-600">
                      {m.stok_sebelum}
                    </td>
                    <td
                      className={`py-2.5 px-4 text-right font-bold whitespace-nowrap ${
                        isMasuk ? "text-emerald-600" : "text-red-600"
                      }`}
                    >
                      {isMasuk ? `+${m.jumlah}` : `-${m.jumlah}`}{" "}
                      {m.barang?.satuan}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-gray-900">
                      {m.stok_sesudah}
                    </td>
                    <td className="py-2.5 px-4 text-right text-gray-600 whitespace-nowrap">
                      Rp {Number(m.harga_satuan || 0).toLocaleString("id-ID")}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold text-gray-900 whitespace-nowrap">
                      Rp {Number(m.total_harga || 0).toLocaleString("id-ID")}
                    </td>
                    <td className="py-2.5 px-4 text-gray-500">
                      {m.mutasi?.supplier ||
                        m.mutasi?.tujuan ||
                        m.keterangan ||
                        "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <TablePagination
          currentPage={currentPage}
          totalItems={displayedList.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          pageSizeOptions={[5, 10, 25]}
          itemLabel="mutasi"
        />
      </CardContent>
    </Card>
  );
}
