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
} from "@/components/ui";
import { Printer, XCircle } from "lucide-react";
import type {
  PenukaranRow,
  TransaksiRow,
  BarangRow,
} from "../layanan-transaksi";

interface DetailTransaksiAsalCardProps {
  submitting: boolean;
  editingPnk: PenukaranRow | null;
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
    penukaran: PenukaranRow | null,
    alasanPenolakan: string,
    fallbackTransaksiId?: string
  ) => Promise<void>;
  onSuccessPrintReceipt: (trx: TransaksiRow) => void;
  onCancel: () => void;
}

export function DetailTransaksiAsalCard({
  submitting,
  editingPnk,
  transactions,
  barangList,
  onProsesPenukaran,
  onTolakPenukaran,
  onSuccessPrintReceipt,
  onCancel,
}: DetailTransaksiAsalCardProps) {
  const availableBarang = useMemo(
    () => barangList.filter((b) => Number(b.stok) > 0),
    [barangList]
  );

  const [transaksiId, setTransaksiId] = useState(
    editingPnk?.transaksi_id || transactions[0]?.id || ""
  );
  const [memenuhiKetentuan, setMemenuhiKetentuan] = useState<"ya" | "tidak">(
    "ya"
  );
  const [alasanPenolakan, setAlasanPenolakan] = useState("");
  const [jumlahKembali, setJumlahKembali] = useState("1");
  const [kondisiBarang, setKondisiBarang] = useState<"layak_jual" | "rusak">(
    editingPnk ? "rusak" : "layak_jual"
  );
  const [barangPenggantiId, setBarangPenggantiId] = useState(
    availableBarang[0]?.id || ""
  );
  const [jumlahPengganti, setJumlahPengganti] = useState("1");
  const [alasanPenukaran, setAlasanPenukaran] = useState(
    editingPnk?.alasan_penukaran || ""
  );

  useEffect(() => {
    if (!transaksiId && transactions[0]?.id) {
      setTransaksiId(transactions[0].id);
    }
  }, [transaksiId, transactions]);

  useEffect(() => {
    if (!barangPenggantiId && availableBarang[0]?.id) {
      setBarangPenggantiId(availableBarang[0].id);
    }
  }, [barangPenggantiId, availableBarang]);

  const trx =
    transactions.find((t) => t.id === transaksiId) || transactions[0] || null;
  const brgGanti =
    availableBarang.find((b) => b.id === barangPenggantiId) ||
    availableBarang[0] ||
    null;

  if (!trx) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-[#64748B]">
          Belum ada data transaksi asal untuk diperiksa.
        </CardContent>
      </Card>
    );
  }

  const daysAgo = Math.max(
    0,
    Math.floor(
      (Date.now() - new Date(trx.tanggal).getTime()) / (24 * 60 * 60 * 1000)
    )
  );
  const lewatBatas = daysAgo > 7;

  const asalDetail = trx.detail_transaksi?.[0];
  const hargaAsalSatuan = Number(asalDetail?.harga_satuan || 0);
  const nilaiDikembalikan = hargaAsalSatuan * Math.max(1, Number(jumlahKembali) || 1);
  const totalPengganti =
    Number(brgGanti?.harga || 0) * Math.max(1, Number(jumlahPengganti) || 1);
  const selisihHarga = Math.max(0, totalPengganti - nilaiDikembalikan);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (memenuhiKetentuan === "tidak") {
      await onTolakPenukaran(editingPnk, alasanPenolakan, trx.id);
      onCancel();
      return;
    }
    if (!brgGanti) return;
    await onProsesPenukaran({
      existingPenukaranId: editingPnk?.id_penukaran,
      transaksiId: trx.id,
      barangPenggantiId: brgGanti.id,
      jumlahKembali: Math.max(1, Number(jumlahKembali) || 1),
      kondisiBarang,
      jumlahPengganti: Math.max(1, Number(jumlahPengganti) || 1),
      alasanPenukaran,
    });
    onSuccessPrintReceipt(trx);
    onCancel();
  };

  return (
    <div className="flex flex-col gap-6 print:hidden">
      <Card>
        <CardHeader className="border-b border-[#E2E8F0]">
          <CardTitle>
            1. Cari Nota Transaksi Asal &amp; Periksa Ketentuan Toko
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-pnk-nota">Pilih Nomor Nota Pembelian Asal</Label>
              <CustomSelect
                id="f-pnk-nota"
                value={trx.id}
                disabled={Boolean(editingPnk)}
                onChange={(e) => setTransaksiId(e.target.value)}
                className="w-full"
              >
                {transactions.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.no_nota} - {t.pelanggan?.nama || "Pelanggan Umum"} (
                    {new Date(t.tanggal).toLocaleDateString("id-ID")})
                  </option>
                ))}
              </CustomSelect>
            </div>
            <div
              className={`rounded-lg border p-3.5 text-xs ${
                lewatBatas
                  ? "border-amber-200 bg-[#FEF3C7] text-[#92400E]"
                  : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-[#1E293B]">
                <span>Ketentuan Penukaran Toko</span>
                <StatusBadge
                  status={lewatBatas ? "keluar" : "aman"}
                  label={`${daysAgo} Hari Lalu`}
                />
              </div>
              <p className="mt-1">
                Maksimal 7 hari sejak tanggal nota pembelian dan barang belum
                dipotong atau dipakai sebagian oleh pelanggan.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                  <th className="py-2.5 px-4">Barang pada Nota Asal</th>
                  <th className="py-2.5 px-4">Jumlah Dibeli</th>
                  <th className="py-2.5 px-4">Harga Satuan</th>
                  <th className="py-2.5 px-4 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {!trx.detail_transaksi || trx.detail_transaksi.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-5 px-4 text-center text-xs text-[#64748B]"
                    >
                      Rincian item transaksi tidak tersedia.
                    </td>
                  </tr>
                ) : (
                  trx.detail_transaksi.map((d) => (
                    <tr key={d.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-2.5 px-4 font-semibold text-[#1E293B]">
                        {d.barang?.nama || "Barang"}
                      </td>
                      <td className="py-2.5 px-4 text-[#475569]">
                        {d.jumlah} {d.barang?.satuan || "Pcs"}
                      </td>
                      <td className="py-2.5 px-4 text-[#475569]">
                        Rp {Number(d.harga_satuan || 0).toLocaleString("id-ID")}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-[#1E293B]">
                        Rp {Number(d.subtotal || 0).toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-[#E2E8F0]">
          <CardTitle>
            2. Keputusan Ketentuan, Kondisi Barang, &amp; Selisih Harga
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-pnk-ketentuan">
                Hasil Pemeriksaan Ketentuan Penukaran Toko
              </Label>
              <CustomSelect
                id="f-pnk-ketentuan"
                value={memenuhiKetentuan}
                onChange={(e) =>
                  setMemenuhiKetentuan(e.target.value as "ya" | "tidak")
                }
                className="w-full"
              >
                <option value="ya">
                  Memenuhi Ketentuan Toko (Lanjut Proses Penukaran)
                </option>
                <option value="tidak">
                  Tidak Memenuhi Ketentuan Toko (Tolak Pengajuan)
                </option>
              </CustomSelect>
            </div>

            {memenuhiKetentuan === "tidak" ? (
              <>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-pnk-tolak">
                    Alasan Penolakan Penukaran untuk Pelanggan
                  </Label>
                  <textarea
                    id="f-pnk-tolak"
                    rows={3}
                    value={alasanPenolakan}
                    onChange={(e) => setAlasanPenolakan(e.target.value)}
                    placeholder="Contoh: Masa penukaran melebihi 7 hari atau barang sudah dipotong tukang..."
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                    required
                  />
                </div>
                <div className="flex flex-wrap justify-end gap-2.5 pt-4 border-t border-[#E2E8F0]">
                  <Button type="button" variant="outline" onClick={onCancel}>
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    variant="destructive"
                    disabled={submitting}
                  >
                    <XCircle className="w-4 h-4" />
                    <span>
                      {submitting
                        ? "Menyimpan..."
                        : "Tolak Penukaran & Simpan Penjelasan"}
                    </span>
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="f-pnk-jml-kembali">
                      Jumlah Dikembalikan
                    </Label>
                    <Input
                      id="f-pnk-jml-kembali"
                      type="number"
                      min={1}
                      value={jumlahKembali}
                      onChange={(e) => setJumlahKembali(e.target.value)}
                      required
                    />
                    <span className="text-xs text-[#64748B]">
                      Estimasi nilai kembali: Rp{" "}
                      {nilaiDikembalikan.toLocaleString("id-ID")}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="f-pnk-kondisi">
                      Kondisi Barang yang Dikembalikan
                    </Label>
                    <CustomSelect
                      id="f-pnk-kondisi"
                      value={kondisiBarang}
                      onChange={(e) =>
                        setKondisiBarang(
                          e.target.value as "layak_jual" | "rusak"
                        )
                      }
                      className="w-full"
                    >
                      <option value="layak_jual">
                        Layak Jual (Menambah Kembali Stok Gudang)
                      </option>
                      <option value="rusak">
                        Rusak / Cacat (Tidak Masuk Stok Jual)
                      </option>
                    </CustomSelect>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="f-pnk-ganti">Pilih Barang Pengganti</Label>
                    <CustomSelect
                      id="f-pnk-ganti"
                      value={brgGanti?.id || ""}
                      onChange={(e) => setBarangPenggantiId(e.target.value)}
                      className="w-full"
                    >
                      {availableBarang.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.nama} (Rp {Number(b.harga).toLocaleString("id-ID")}{" "}
                          · Stok: {b.stok} {b.satuan_dasar})
                        </option>
                      ))}
                    </CustomSelect>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="f-pnk-qty">
                      Jumlah Pengganti ({brgGanti?.satuan_dasar || "Pcs"})
                    </Label>
                    <Input
                      id="f-pnk-qty"
                      type="number"
                      min={1}
                      max={Math.max(1, Number(brgGanti?.stok || 1))}
                      value={jumlahPengganti}
                      onChange={(e) => setJumlahPengganti(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-[#1E293B]">
                      Perhitungan Selisih Harga
                    </span>
                    <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm font-bold text-[#1E293B]">
                      Rp {selisihHarga.toLocaleString("id-ID")}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-pnk-alasan">
                    Catatan / Alasan Penukaran
                  </Label>
                  <textarea
                    id="f-pnk-alasan"
                    rows={3}
                    value={alasanPenukaran}
                    onChange={(e) => setAlasanPenukaran(e.target.value)}
                    placeholder="Contoh: Ukuran pipa ditukar ke 4 inch sesuai kebutuhan proyek..."
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                    required
                  />
                </div>

                <div className="flex flex-wrap justify-end gap-2.5 pt-4 border-t border-[#E2E8F0]">
                  <Button type="button" variant="outline" onClick={onCancel}>
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    disabled={
                      submitting ||
                      !brgGanti ||
                      Number(brgGanti.stok) < Number(jumlahPengganti || 1)
                    }
                  >
                    <Printer className="w-4 h-4" />
                    <span>
                      {submitting
                        ? "Menyimpan..."
                        : "Simpan Penukaran & Cetak Struk"}
                    </span>
                  </Button>
                </div>
              </>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
