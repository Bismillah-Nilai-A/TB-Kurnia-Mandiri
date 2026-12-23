"use client";

import { useState, useEffect, useMemo, type RefObject } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Label,
  CustomSelect,
  TablePagination,
} from "@/components/ui";
import { Send, Camera, Upload, X, FileImage } from "lucide-react";
import type { PengirimanRow, LaporanKendalaRow } from "../layanan-pengiriman";

interface PengirimKendalaCardProps {
  loading: boolean;
  kendalaList: LaporanKendalaRow[];
  list: PengirimanRow[];
}

export function PengirimKendalaCard({
  loading,
  kendalaList,
  list,
}: PengirimKendalaCardProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  useEffect(() => {
    setPage(1);
  }, [kendalaList.length]);

  const paged = kendalaList.slice((page - 1) * pageSize, page * pageSize);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-[#E2E8F0]">
        <CardTitle>Daftar Kendala Lapangan yang Dilaporkan</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            Memuat laporan kendala pengiriman...
          </div>
        ) : kendalaList.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            Belum ada laporan kendala pengiriman tercatat.
          </div>
        ) : (
          <>
            {/* Kartu Mobile (Handphone) */}
            <div className="md:hidden divide-y divide-[#E2E8F0]">
              {paged.map((k) => {
                const krm = list.find((l) => l.id === k.pengiriman_id);
                return (
                  <div key={k.id} className="p-4 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-xs font-bold text-[#1D4ED8]">
                          {krm?.transaksi?.no_nota ||
                            k.pengiriman_id.slice(0, 8)}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {new Date(k.created_at).toLocaleString("id-ID", {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </div>
                      </div>
                      <StatusBadge status="kendala" label={k.jenis_kendala} />
                    </div>
                    <div className="text-sm font-semibold text-[#1E293B] break-words">
                      {krm?.transaksi?.pelanggan?.nama ||
                        krm?.detail_penerima ||
                        "-"}
                    </div>
                    <div className="text-xs text-[#64748B] break-words">
                      {krm?.alamat_tujuan || "-"}
                    </div>
                    <p className="text-xs text-[#334155] bg-[#F8FAFC] rounded-md p-2.5 border border-[#E2E8F0] break-words">
                      {k.deskripsi}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Tabel Desktop / Tablet */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                    <th className="py-3 px-4">Waktu Lapor</th>
                    <th className="py-3 px-4">No. Nota</th>
                    <th className="py-3 px-4">Pelanggan &amp; Lokasi</th>
                    <th className="py-3 px-4">Jenis Kendala</th>
                    <th className="py-3 px-4">Deskripsi Kendala</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {paged.map((k) => {
                    const krm = list.find((l) => l.id === k.pengiriman_id);
                    return (
                      <tr key={k.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 px-4 text-xs text-[#64748B] whitespace-nowrap">
                          {new Date(k.created_at).toLocaleString("id-ID", {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs font-bold text-[#1D4ED8] whitespace-nowrap">
                          {krm?.transaksi?.no_nota ||
                            k.pengiriman_id.slice(0, 8)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#1E293B]">
                            {krm?.transaksi?.pelanggan?.nama ||
                              krm?.detail_penerima ||
                              "-"}
                          </div>
                          <div className="text-xs text-[#64748B]">
                            {krm?.alamat_tujuan || "-"}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#1E293B] whitespace-nowrap">
                          {k.jenis_kendala}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#475569] max-w-[280px]">
                          {k.deskripsi}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <TablePagination
              currentPage={page}
              totalItems={kendalaList.length}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[5, 10]}
              itemLabel="laporan kendala"
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}

interface PengirimFormKendalaCardProps {
  list: PengirimanRow[];
  submitting: boolean;
  fotoDataUrl: string | null;
  fotoFileName: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onStartCamera: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearFoto: () => void;
  onSubmitKendala: (args: {
    item: PengirimanRow;
    jenisKendala: string;
    deskripsi: string;
    fotoDataUrl: string | null;
  }) => Promise<void>;
  onCancel: () => void;
}

export function PengirimFormKendalaCard({
  list,
  submitting,
  fotoDataUrl,
  fotoFileName,
  fileInputRef,
  onStartCamera,
  onFileUpload,
  onClearFoto,
  onSubmitKendala,
  onCancel,
}: PengirimFormKendalaCardProps) {
  const [selectedId, setSelectedId] = useState(list[0]?.id || "");
  const [jenisKendala, setJenisKendala] = useState("Akses Jalan Sempit");
  const [deskripsi, setDeskripsi] = useState("");

  useEffect(() => {
    if (!selectedId && list[0]?.id) setSelectedId(list[0].id);
  }, [selectedId, list]);

  const targetItem = list.find((p) => p.id === selectedId) || list[0] || null;

  if (!targetItem) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-[#64748B]">
          Belum ada penugasan pengiriman untuk dilaporkan kendalanya.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="border-b border-[#E2E8F0]">
        <CardTitle>Laporkan Kendala Pengiriman di Lapangan</CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await onSubmitKendala({
              item: targetItem,
              jenisKendala,
              deskripsi,
              fotoDataUrl,
            });
            setDeskripsi("");
          }}
          className="flex flex-col gap-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-knd-krm">
                Pilih Penugasan yang Mengalami Kendala
              </Label>
              <CustomSelect
                id="f-knd-krm"
                value={targetItem.id}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full"
              >
                {list.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.transaksi?.no_nota || p.id.slice(0, 8)} -{" "}
                    {p.transaksi?.pelanggan?.nama || p.detail_penerima} (
                    {p.status})
                  </option>
                ))}
              </CustomSelect>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-knd-jenis">Jenis Kendala Lapangan</Label>
              <CustomSelect
                id="f-knd-jenis"
                value={jenisKendala}
                onChange={(e) => setJenisKendala(e.target.value)}
                className="w-full"
              >
                <option value="Akses Jalan Sempit">
                  Akses Jalan Sempit / Ditutup
                </option>
                <option value="Kendaraan Bermasalah">
                  Kendaraan Armada Mengalami Gangguan
                </option>
                <option value="Alamat Tidak Ditemukan">
                  Alamat Tujuan Tidak Ditemukan
                </option>
                <option value="Penerima Tidak di Lokasi">
                  Penerima Tidak Berada di Lokasi
                </option>
                <option value="Cuaca Buruk / Hujan">
                  Cuaca Buruk / Hujan Deras
                </option>
              </CustomSelect>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="f-knd-desc">Deskripsi Detail Kendala</Label>
            <textarea
              id="f-knd-desc"
              rows={3}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Jelaskan kondisi di lapangan agar Kasir dan Pemilik dapat menindaklanjuti..."
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Foto Situasi Kendala (Opsional)</Label>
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
                onClick={onStartCamera}
                className="min-h-11"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span>Ambil Foto Kamera</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-11"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>Unggah Foto Situasi</span>
              </Button>
            </div>
            {fotoDataUrl && (
              <div className="rounded-lg border border-[#E2E8F0] p-2.5 bg-[#F8FAFC] flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#1E293B] truncate">
                  {fotoFileName || "foto-kendala.jpg"}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onClearFoto}
                  aria-label="Hapus foto kendala"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-4 border-t border-[#E2E8F0]">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="min-h-11"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto min-h-11 whitespace-normal h-auto py-2.5 text-center"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>
                {submitting
                  ? "Menyimpan..."
                  : "Simpan Laporan & Beri Tahu Kasir serta Pemilik"}
              </span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

interface PengirimRiwayatCardProps {
  loading: boolean;
  list: PengirimanRow[];
  onOpenDetailBukti: (item: PengirimanRow) => void;
}

export function PengirimRiwayatCard({
  loading,
  list,
  onOpenDetailBukti,
}: PengirimRiwayatCardProps) {
  const [filterPeriode, setFilterPeriode] = useState("SEMUA");
  const [filterStatus, setFilterStatus] = useState("SEMUA");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const filtered = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    return list.filter((p) => {
      const mS = filterStatus === "SEMUA" || p.status === filterStatus;
      const tgl = String(p.tanggal_penugasan || "").slice(0, 10);
      const mP =
        filterPeriode === "SEMUA" ||
        (filterPeriode === "hari_ini" && tgl === todayStr) ||
        (filterPeriode === "7hari" && tgl >= sevenDaysAgo);
      return mS && mP;
    });
  }, [list, filterStatus, filterPeriode]);

  useEffect(() => {
    setPage(1);
  }, [filterStatus, filterPeriode, filtered.length]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-[#E2E8F0] flex flex-col gap-3">
        <CardTitle>Daftar Riwayat &amp; Bukti Penerimaan Pengiriman</CardTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
          <CustomSelect
            id="wf-rk-per"
            value={filterPeriode}
            onChange={(e) => setFilterPeriode(e.target.value)}
            aria-label="Saring periode pengiriman"
            className="w-full"
          >
            <option value="SEMUA">Semua Periode</option>
            <option value="hari_ini">Hari Ini</option>
            <option value="7hari">7 Hari Terakhir</option>
          </CustomSelect>
          <CustomSelect
            id="wf-rk-st"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Saring status riwayat pengiriman"
            className="w-full"
          >
            <option value="SEMUA">Semua Status Pengiriman</option>
            <option value="diterima">Terkirim</option>
            <option value="gagal">Kendala / Pengajuan Penukaran</option>
            <option value="sedang_dikirim">Dalam Perjalanan</option>
            <option value="belum_dikirim">Menunggu Dikirim</option>
          </CustomSelect>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            Memuat riwayat pengiriman...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            Tidak ada riwayat pengiriman pada saringan ini.
          </div>
        ) : (
          <>
            {/* Kartu Mobile (Handphone) */}
            <div className="md:hidden divide-y divide-[#E2E8F0]">
              {paged.map((p) => {
                const adaFoto = Boolean(p.foto_bukti_url || p.foto_barang_url);
                return (
                  <div key={p.id} className="p-4 flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-xs font-bold text-[#1D4ED8]">
                          {p.transaksi?.no_nota || p.id.slice(0, 8)}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {new Date(
                            p.tanggal_terima || p.tanggal_penugasan
                          ).toLocaleString("id-ID", {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </div>
                      </div>
                      <StatusBadge status={p.status} />
                    </div>
                    <div className="text-sm font-semibold text-[#1E293B] break-words">
                      {p.transaksi?.pelanggan?.nama ||
                        p.detail_penerima ||
                        "Pelanggan"}
                    </div>
                    <div className="text-xs text-[#64748B] break-words">
                      {p.alamat_tujuan}
                    </div>
                    <div className="text-xs text-[#475569]">
                      <strong>Bukti:</strong>{" "}
                      {adaFoto ? "Foto bukti tersimpan" : "Belum ada berkas"}
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => onOpenDetailBukti(p)}
                      className="w-full min-h-11"
                    >
                      Detail &amp; Bukti Penerimaan
                    </Button>
                  </div>
                );
              })}
            </div>

            {/* Tabel Desktop / Tablet */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                    <th className="py-3 px-4">No. Nota</th>
                    <th className="py-3 px-4">Pelanggan &amp; Alamat</th>
                    <th className="py-3 px-4">Waktu</th>
                    <th className="py-3 px-4">Berkas Bukti</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {paged.map((p) => {
                    const adaFoto = Boolean(
                      p.foto_bukti_url || p.foto_barang_url
                    );
                    return (
                      <tr key={p.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 px-4 font-mono text-xs font-bold text-[#1D4ED8] whitespace-nowrap">
                          {p.transaksi?.no_nota || p.id.slice(0, 8)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#1E293B]">
                            {p.transaksi?.pelanggan?.nama ||
                              p.detail_penerima ||
                              "Pelanggan"}
                          </div>
                          <div className="text-xs text-[#64748B]">
                            {p.alamat_tujuan}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#475569] whitespace-nowrap">
                          {new Date(
                            p.tanggal_terima || p.tanggal_penugasan
                          ).toLocaleString("id-ID", {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#475569]">
                          {adaFoto
                            ? p.foto_bukti_nama || "foto-bukti-serah-terima.jpg"
                            : "Belum ada berkas"}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => onOpenDetailBukti(p)}
                          >
                            Detail &amp; Bukti Penerimaan
                          </Button>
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
              itemLabel="riwayat pengiriman"
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}

interface PengirimDetailBuktiCardProps {
  item: PengirimanRow;
}

export function PengirimDetailBuktiCard({
  item,
}: PengirimDetailBuktiCardProps) {
  const buktiUrl = item.foto_bukti_url || item.foto_barang_url || null;
  const isImage =
    buktiUrl?.startsWith("data:image") || buktiUrl?.startsWith("http");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
      <Card className="h-full flex flex-col">
        <CardHeader className="border-b border-[#E2E8F0] flex flex-wrap flex-row items-center justify-between gap-2">
          <CardTitle>
            Informasi Pengiriman ({item.transaksi?.no_nota || "-"})
          </CardTitle>
          <StatusBadge status={item.status} />
        </CardHeader>
        <CardContent className="p-4 sm:p-6 flex flex-col gap-2.5 text-sm break-words flex-1">
          <div>
            <strong>Pemesan:</strong>{" "}
            {item.transaksi?.pelanggan?.nama || item.detail_penerima} (
            {item.transaksi?.pelanggan?.kontak || "-"})
          </div>
          <div>
            <strong>Alamat Tujuan:</strong> {item.alamat_tujuan}
          </div>
          <div>
            <strong>Daftar Barang:</strong> {item.ringkasan_barang || "-"}
          </div>
          <div>
            <strong>Waktu Penugasan:</strong>{" "}
            {new Date(item.tanggal_penugasan).toLocaleString("id-ID", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </div>
          <div>
            <strong>Waktu Diterima:</strong>{" "}
            {item.tanggal_terima
              ? new Date(item.tanggal_terima).toLocaleString("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })
              : "-"}
          </div>
          {item.alasan_penukaran && (
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#334155]">
              <strong>Catatan Pengajuan Penukaran / Kendala:</strong>{" "}
              {item.alasan_penukaran}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="h-full flex flex-col">
        <CardHeader className="border-b border-[#E2E8F0]">
          <CardTitle>Pratinjau Bukti Foto Serah Terima</CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 flex-1">
          {isImage && buktiUrl ? (
            <div className="flex flex-col gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={buktiUrl}
                alt={`Bukti penerimaan ${item.transaksi?.no_nota || ""}`}
                className="w-full max-h-80 object-contain rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]"
              />
              <p className="text-xs text-[#64748B]">
                Tersimpan oleh{" "}
                {item.pengirim?.nama || "Karyawan Lapangan (Pengirim)"}
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center flex flex-col items-center gap-2 text-xs text-[#64748B]">
              <FileImage className="w-8 h-8 text-[#94A3B8]" />
              <p className="font-semibold text-[#1E293B]">
                {buktiUrl || "Belum ada foto bukti diunggah"}
              </p>
              <p>
                Foto serah terima akan tampil di sini setelah pengiriman
                diselesaikan.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
