"use client";

import { useState, useEffect, useMemo } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Card,
  CardHeader,
  CardContent,
  SearchField,
  CustomSelect,
  TablePagination,
  Button,
} from "@/components/ui";
import { Edit3, Trash2, History, AlertTriangle, X, Banknote } from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  muatRiwayatBayarPelangganDB,
  type PelangganRow,
  type RiwayatBayarPelangganRow,
} from "../layanan-piutang";

interface RiwayatTrxPelangganRow {
  id_transaksi: string;
  no_nota: string;
  tanggal: string;
  jenis_pembayaran: string;
  total: number;
  sisa_tagihan: number;
  status_bayar: string;
}

interface TabelDataPelangganProps {
  search: string;
  onSearchChange: (val: string) => void;
  pelangganList: PelangganRow[];
  riwayatTarget: PelangganRow | null;
  onSelectRiwayatTarget: (pelanggan: PelangganRow | null) => void;
  onEditPelanggan: (pelanggan: PelangganRow) => void;
  onDeletePelanggan: (pelanggan: PelangganRow) => Promise<boolean> | void;
  onBayarPiutangPelanggan?: (pelanggan: PelangganRow) => void;
  submitting?: boolean;
  readOnly?: boolean;
}

export function TabelDataPelanggan({
  search,
  onSearchChange,
  pelangganList,
  riwayatTarget,
  onSelectRiwayatTarget,
  onEditPelanggan,
  onDeletePelanggan,
  onBayarPiutangPelanggan,
  submitting = false,
  readOnly = false,
}: TabelDataPelangganProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [jenisFilter, setJenisFilter] = useState("SEMUA");

  const [riwayatLoading, setRiwayatLoading] = useState(false);
  const [riwayatTrx, setRiwayatTrx] = useState<RiwayatTrxPelangganRow[]>([]);
  const [riwayatBayar, setRiwayatBayar] = useState<RiwayatBayarPelangganRow[]>(
    []
  );
  const [deleteTarget, setDeleteTarget] = useState<PelangganRow | null>(null);

  useEffect(() => {
    if (!riwayatTarget) {
      setRiwayatTrx([]);
      setRiwayatBayar([]);
      return;
    }
    let cancelled = false;
    setRiwayatLoading(true);
    setRiwayatTrx([]);
    setRiwayatBayar([]);
    Promise.all([
      supabase
        .from("transaksi")
        .select(
          "id_transaksi, no_nota, tanggal, jenis_pembayaran, total, sisa_tagihan, status_bayar"
        )
        .eq("pelanggan_id", riwayatTarget.id)
        .order("tanggal", { ascending: false })
        .limit(20),
      muatRiwayatBayarPelangganDB(riwayatTarget.id),
    ])
      .then(([trxRes, bayarList]) => {
        if (cancelled) return;
        const rows = (
          (trxRes.data || []) as Array<Record<string, unknown>>
        ).map((r) => ({
          id_transaksi: String(r.id_transaksi || ""),
          no_nota: String(r.no_nota || "-"),
          tanggal: String(r.tanggal || ""),
          jenis_pembayaran: String(r.jenis_pembayaran || "tunai"),
          total: Number(r.total || 0),
          sisa_tagihan: Number(r.sisa_tagihan || 0),
          status_bayar: String(r.status_bayar || "lunas"),
        }));
        setRiwayatTrx(rows);
        setRiwayatBayar(bayarList);
      })
      .finally(() => {
        if (!cancelled) setRiwayatLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [riwayatTarget]);

  useEffect(() => {
    if (!deleteTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) setDeleteTarget(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteTarget, submitting]);

  const filteredPelanggan = useMemo(
    () =>
      pelangganList.filter((p) => {
        const matchJenis = jenisFilter === "SEMUA" || p.jenis === jenisFilter;
        const q = search.toLowerCase();
        const matchQ =
          !q ||
          p.nama.toLowerCase().includes(q) ||
          (p.kontak || "").toLowerCase().includes(q) ||
          (p.alamat || "").toLowerCase().includes(q);
        return matchJenis && matchQ;
      }),
    [pelangganList, search, jenisFilter]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, jenisFilter, filteredPelanggan.length]);

  const pagedPelanggan = filteredPelanggan.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  if (riwayatTarget) {
    const totalPiutang = riwayatTrx.reduce(
      (sum, t) => sum + Number(t.sisa_tagihan || 0),
      0
    );
    const sisaLimit = Math.max(
      0,
      Number(riwayatTarget.batas_kasbon || 0) - totalPiutang
    );
    return (
      <Card className="print:hidden">
        <CardHeader className="border-b border-[#E2E8F0] flex flex-wrap flex-row items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-[#1E293B]">
              {riwayatTarget.nama}
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Jenis: {riwayatTarget.jenis.toUpperCase()} · Kontak:{" "}
              {riwayatTarget.kontak || "-"} · Alamat:{" "}
              {riwayatTarget.alamat || "-"}
            </p>
          </div>
          {onBayarPiutangPelanggan && totalPiutang > 0 && (
            <Button
              size="sm"
              onClick={() => onBayarPiutangPelanggan(riwayatTarget)}
            >
              <Banknote className="w-4 h-4" />
              <span>Terima Pembayaran Piutang</span>
            </Button>
          )}
        </CardHeader>
        <CardContent className="p-5 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]">
              <div className="text-xs text-[#64748B]">Batas Maksimal Kasbon</div>
              <div className="text-lg font-bold text-[#1E293B] mt-0.5">
                Rp {Number(riwayatTarget.batas_kasbon || 0).toLocaleString("id-ID")}
              </div>
            </div>
            <div className="p-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]">
              <div className="text-xs text-[#64748B]">Sisa Tagihan Piutang</div>
              <div className="text-lg font-bold text-[#B91C1C] mt-0.5">
                Rp {totalPiutang.toLocaleString("id-ID")}
              </div>
            </div>
            <div className="p-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]">
              <div className="text-xs text-[#64748B]">Kuota Kasbon Tersedia</div>
              <div className="text-lg font-bold text-[#16A34A] mt-0.5">
                Rp {sisaLimit.toLocaleString("id-ID")}
              </div>
            </div>
          </div>

          {riwayatLoading ? (
            <p className="text-sm text-[#64748B] py-8 text-center">
              Memuat riwayat transaksi dan pembayaran...
            </p>
          ) : (
            <>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-2">
                  Riwayat Transaksi Pembelian ({riwayatTrx.length})
                </h4>
                <div className="border border-[#E2E8F0] rounded-lg overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] font-semibold text-[#64748B]">
                        <th className="py-2.5 px-3">No. Nota</th>
                        <th className="py-2.5 px-3">Tanggal</th>
                        <th className="py-2.5 px-3">Metode</th>
                        <th className="py-2.5 px-3 text-right">Total</th>
                        <th className="py-2.5 px-3 text-right">Sisa</th>
                        <th className="py-2.5 px-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {riwayatTrx.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="py-4 px-3 text-center text-[#64748B]"
                          >
                            Belum ada riwayat transaksi untuk pelanggan ini.
                          </td>
                        </tr>
                      ) : (
                        riwayatTrx.map((t) => (
                          <tr key={t.id_transaksi}>
                            <td className="py-2.5 px-3 font-mono font-semibold text-[#1D4ED8]">
                              {t.no_nota}
                            </td>
                            <td className="py-2.5 px-3 text-[#475569] whitespace-nowrap">
                              {t.tanggal
                                ? new Date(t.tanggal).toLocaleDateString("id-ID")
                                : "-"}
                            </td>
                            <td className="py-2.5 px-3 uppercase font-semibold">
                              {t.jenis_pembayaran}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              Rp {t.total.toLocaleString("id-ID")}
                            </td>
                            <td className="py-2.5 px-3 text-right font-semibold whitespace-nowrap">
                              Rp {t.sisa_tagihan.toLocaleString("id-ID")}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <StatusBadge
                                status={t.status_bayar}
                                tone={
                                  t.status_bayar === "lunas"
                                    ? "success"
                                    : "warning"
                                }
                              />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-2">
                  Riwayat Pembayaran Piutang ({riwayatBayar.length})
                </h4>
                <div className="border border-[#E2E8F0] rounded-lg overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] font-semibold text-[#64748B]">
                        <th className="py-2.5 px-3">Tanggal</th>
                        <th className="py-2.5 px-3">No. Nota</th>
                        <th className="py-2.5 px-3">Metode</th>
                        <th className="py-2.5 px-3">Referensi</th>
                        <th className="py-2.5 px-3 text-right">Nominal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {riwayatBayar.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-4 px-3 text-center text-[#64748B]"
                          >
                            Belum ada riwayat pelunasan piutang.
                          </td>
                        </tr>
                      ) : (
                        riwayatBayar.map((b) => (
                          <tr key={b.id_pembayaran}>
                            <td className="py-2.5 px-3 text-[#475569] whitespace-nowrap">
                              {b.tanggal
                                ? new Date(b.tanggal).toLocaleDateString("id-ID")
                                : "-"}
                            </td>
                            <td className="py-2.5 px-3 font-mono font-semibold text-[#1E293B]">
                              {b.no_nota}
                            </td>
                            <td className="py-2.5 px-3 uppercase font-semibold">
                              {b.metode}
                            </td>
                            <td className="py-2.5 px-3 text-[#475569]">
                              {b.referensi}
                            </td>
                            <td className="py-2.5 px-3 text-right font-semibold text-[#16A34A] whitespace-nowrap">
                              Rp {b.nominal.toLocaleString("id-ID")}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="print:hidden">
      <CardHeader className="border-b border-[#E2E8F0]">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-3 items-center w-full">
          <SearchField
            placeholder="Cari nama pelanggan, proyek, atau alamat..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full"
          />
          <CustomSelect
            value={jenisFilter}
            onChange={(e) => setJenisFilter(e.target.value)}
            aria-label="Saring jenis pelanggan"
            className="w-full"
          >
            <option value="SEMUA">Semua Jenis Pelanggan</option>
            <option value="proyek">Proyek / Kontraktor</option>
            <option value="perorangan">Perorangan</option>
          </CustomSelect>
        </div>
      </CardHeader>
      <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-500">
                  <th className="py-3 px-4">Nama Pelanggan</th>
                  <th className="py-3 px-4">Jenis</th>
                  <th className="py-3 px-4">Kontak</th>
                  <th className="py-3 px-4">Alamat</th>
                  <th className="py-3 px-4 text-right">Batas Kasbon</th>
                  <th className="py-3 px-4 text-center">Status Kasbon</th>
                  {!readOnly && (
                    <th className="py-3 px-4 text-center">Aksi</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm">
                {pagedPelanggan.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-semibold text-gray-900">
                      {p.nama}
                    </td>
                    <td className="py-3 px-4 uppercase text-xs text-gray-600">
                      {p.jenis}
                    </td>
                    <td className="py-3 px-4 text-gray-600 whitespace-nowrap">
                      {p.kontak || "-"}
                    </td>
                    <td className="py-3 px-4 text-gray-600 text-xs">
                      {p.alamat || "-"}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-gray-900 whitespace-nowrap">
                      Rp {Number(p.batas_kasbon).toLocaleString("id-ID")}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={p.status_kasbon} />
                    </td>
                    {!readOnly && (
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => onSelectRiwayatTarget(p)}
                          >
                            <History className="w-3.5 h-3.5" />
                            <span>Riwayat</span>
                          </Button>
                          <button
                            type="button"
                            aria-label={`Ubah ${p.nama}`}
                            onClick={() => onEditPelanggan(p)}
                            className="h-9 w-9 inline-flex items-center justify-center text-gray-500 hover:text-blue-600 rounded cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Hapus ${p.nama}`}
                            onClick={() => setDeleteTarget(p)}
                            className="h-9 w-9 inline-flex items-center justify-center text-gray-500 hover:text-red-600 rounded cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TablePagination
            currentPage={currentPage}
            totalItems={filteredPelanggan.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[5, 10, 25]}
            itemLabel="pelanggan"
          />
        </CardContent>
      </Card>

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="hapus-pelanggan-title"
          onClick={() => {
            if (!submitting) setDeleteTarget(null);
          }}
        >
          <div
            className="bg-white rounded-xl max-w-md w-full p-5 shadow-xl border border-[#E2E8F0] flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 inline-flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    id="hapus-pelanggan-title"
                    className="font-bold text-base text-[#1E293B]"
                  >
                    Hapus Data Pelanggan?
                  </h3>
                  <p className="text-sm text-[#475569] mt-1">
                    Apakah Anda yakin ingin menghapus pelanggan{" "}
                    <span className="font-semibold text-[#1E293B]">
                      &ldquo;{deleteTarget.nama}&rdquo;
                    </span>
                    ? Tindakan ini tidak dapat dibatalkan.
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => {
                  if (!submitting) setDeleteTarget(null);
                }}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => setDeleteTarget(null)}
              >
                Batal
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={submitting}
                onClick={async () => {
                  const target = deleteTarget;
                  await onDeletePelanggan(target);
                  setDeleteTarget(null);
                }}
              >
                {submitting ? "Menghapus..." : "Ya, Hapus Pelanggan"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
