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
  TablePagination,
} from "@/components/ui";
import { Banknote, CheckCircle2, XCircle, Send, X } from "lucide-react";
import type { Role } from "@/lib/db";
import {
  muatRiwayatBayarPelangganDB,
  type PiutangTransaksi,
  type KasbonJoined,
  type RiwayatBayarPelangganRow,
} from "../layanan-piutang";

interface TabelTagihanPiutangProps {
  role: Role;
  activeTab: "tagihan" | "persetujuan" | "semua";
  loading: boolean;
  submitting: boolean;
  tagihanList: PiutangTransaksi[];
  kasbonList: KasbonJoined[];
  onOpenBayarModal: (tagihan: PiutangTransaksi) => void;
  onKirimPengingat: (tagihan: PiutangTransaksi) => void;
  onSetujuiKasbon: (kasbon: KasbonJoined) => Promise<void> | void;
  onTolakKasbonLangsung?: (
    kasbon: KasbonJoined,
    alasan: string
  ) => Promise<boolean>;
  onOpenTolakModal: (kasbon: KasbonJoined) => void;
}

export function TabelTagihanPiutang({
  role,
  activeTab,
  loading,
  submitting,
  tagihanList,
  kasbonList,
  onOpenBayarModal,
  onKirimPengingat,
  onSetujuiKasbon,
  onTolakKasbonLangsung,
  onOpenTolakModal,
}: TabelTagihanPiutangProps) {
  const isAdmin = role === "admin";
  const [tagihanPage, setTagihanPage] = useState(1);
  const [tagihanPageSize, setTagihanPageSize] = useState(isAdmin ? 5 : 10);

  const [kasbonPage, setKasbonPage] = useState(1);
  const [kasbonPageSize, setKasbonPageSize] = useState(isAdmin ? 5 : 10);

  const [detailKasbon, setDetailKasbon] = useState<KasbonJoined | null>(null);
  const [tagihanSearch, setTagihanSearch] = useState("");
  const [riwayatBayar, setRiwayatBayar] = useState<RiwayatBayarPelangganRow[]>(
    []
  );
  const [loadingRiwayat, setLoadingRiwayat] = useState(false);
  const [alasanTolakDetail, setAlasanTolakDetail] = useState("");

  useEffect(() => {
    setTagihanPage(1);
  }, [tagihanList.length, tagihanSearch]);

  useEffect(() => {
    setKasbonPage(1);
  }, [kasbonList.length]);

  useEffect(() => {
    if (!detailKasbon) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailKasbon(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailKasbon]);

  const openDetailKasbon = async (k: KasbonJoined) => {
    setDetailKasbon(k);
    setAlasanTolakDetail("");
    setRiwayatBayar([]);
    if (k.pelanggan_id) {
      setLoadingRiwayat(true);
      try {
        const rows = await muatRiwayatBayarPelangganDB(k.pelanggan_id);
        setRiwayatBayar(rows);
      } finally {
        setLoadingRiwayat(false);
      }
    }
  };

  const filteredTagihan = tagihanList.filter((t) => {
    const q = tagihanSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      t.no_nota.toLowerCase().includes(q) ||
      (t.pelanggan?.nama || "").toLowerCase().includes(q)
    );
  });

  const pagedTagihan = filteredTagihan.slice(
    (tagihanPage - 1) * tagihanPageSize,
    tagihanPage * tagihanPageSize
  );
  const pagedKasbon = kasbonList.slice(
    (kasbonPage - 1) * kasbonPageSize,
    kasbonPage * kasbonPageSize
  );

  const tagihanCard = (
    <Card className="print:hidden">
      <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3">
        <CardTitle>
          {isAdmin
            ? "Daftar Piutang Pelanggan & Jatuh Tempo"
            : "Tagihan Belum Lunas"}
        </CardTitle>
        <SearchField
          placeholder="Cari nomor nota atau nama pelanggan..."
          value={tagihanSearch}
          onChange={(e) => setTagihanSearch(e.target.value)}
          className="w-full sm:w-72"
        />
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            Memuat daftar tagihan piutang...
          </div>
        ) : filteredTagihan.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            Tidak ada nota piutang yang belum lunas saat ini.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                    <th className="py-3 px-4">No. Nota</th>
                    <th className="py-3 px-4">Pelanggan</th>
                    <th className="py-3 px-4">Total Nota</th>
                    <th className="py-3 px-4">Sudah Dibayar</th>
                    <th className="py-3 px-4">Sisa Tagihan</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">
                      {isAdmin ? "Jatuh Tempo" : "Tanggal"}
                    </th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-sm">
                  {pagedTagihan.map((t) => (
                    <tr key={t.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4 font-mono text-xs font-bold text-[#1E293B] whitespace-nowrap">
                        {t.no_nota}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#1E293B]">
                        <div>{t.pelanggan?.nama || "Pelanggan"}</div>
                        {(t.pelanggan as { no_hp?: string } | null)?.no_hp && (
                          <div className="text-xs font-normal text-[#64748B]">
                            {(t.pelanggan as { no_hp?: string }).no_hp}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#1E293B] whitespace-nowrap">
                        Rp {Number(t.total).toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 px-4 text-[#16A34A] font-medium whitespace-nowrap">
                        Rp {Number(t.jumlah_dibayar).toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#DC2626] whitespace-nowrap">
                        Rp {Number(t.sisa_tagihan).toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={t.status_bayar} tone="warning" />
                      </td>
                      <td className="py-3 px-4 text-xs text-[#64748B] whitespace-nowrap">
                        {new Date(t.tanggal).toLocaleDateString("id-ID")}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {isAdmin ? (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={submitting}
                            onClick={() => onKirimPengingat(t)}
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Kirim Tagihan (WA / Email)</span>
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => onOpenBayarModal(t)}
                          >
                            <Banknote className="w-3.5 h-3.5" />
                            <span>Bayar</span>
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <TablePagination
              currentPage={tagihanPage}
              totalItems={filteredTagihan.length}
              pageSize={tagihanPageSize}
              onPageChange={setTagihanPage}
              onPageSizeChange={setTagihanPageSize}
              pageSizeOptions={[5, 10, 25]}
              itemLabel="nota piutang"
            />
          </>
        )}
      </CardContent>
    </Card>
  );

  if (activeTab === "tagihan") {
    return tagihanCard;
  }

  const detailSisaPiutangPelanggan = detailKasbon
    ? tagihanList
        .filter((t) => t.pelanggan_id === detailKasbon.pelanggan_id)
        .reduce((acc, t) => acc + Number(t.sisa_tagihan || 0), 0)
    : 0;

  return (
    <div className="flex flex-col gap-5">
      {!isAdmin && activeTab === "semua" && tagihanCard}
      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>
            {isAdmin ? "Pengajuan Kasbon Pelanggan" : "Persetujuan Kasbon"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {pagedKasbon.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              Belum ada pengajuan kasbon pelanggan saat ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                    <th className="py-3 px-4">No. Nota</th>
                    <th className="py-3 px-4">Pelanggan</th>
                    <th className="py-3 px-4">Tanggal Pengajuan</th>
                    <th className="py-3 px-4">Jumlah Kasbon</th>
                    {isAdmin && <th className="py-3 px-4">Batas Kasbon</th>}
                    <th className="py-3 px-4 text-center">Status</th>
                    {!isAdmin && <th className="py-3 px-4">Keterangan</th>}
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-sm">
                  {pagedKasbon.map((k) => (
                    <tr key={k.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#1E293B] whitespace-nowrap">
                        {k.transaksi?.no_nota || "-"}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#1E293B]">
                        {k.pelanggan?.nama || "-"}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#64748B] whitespace-nowrap">
                        {k.transaksi?.tanggal
                          ? new Date(k.transaksi.tanggal).toLocaleString(
                              "id-ID",
                              {
                                dateStyle: "short",
                                timeStyle: "short",
                              }
                            )
                          : "-"}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#1E293B] whitespace-nowrap">
                        Rp {Number(k.jumlah_kasbon).toLocaleString("id-ID")}
                      </td>
                      {isAdmin && (
                        <td className="py-3 px-4 text-[#64748B] whitespace-nowrap">
                          Rp{" "}
                          {Number(
                            k.pelanggan?.batas_kasbon || 0
                          ).toLocaleString("id-ID")}
                        </td>
                      )}
                      <td className="py-3 px-4 text-center">
                        <StatusBadge
                          status={k.status}
                          tone={
                            k.status === "disetujui" || k.status === "lunas"
                              ? "success"
                              : k.status === "ditolak"
                                ? "danger"
                                : "warning"
                          }
                        />
                      </td>
                      {!isAdmin && (
                        <td className="py-3 px-4 text-xs text-[#64748B]">
                          {k.alasan_penolakan ||
                            (k.status === "disetujui" || k.status === "lunas"
                              ? "Disetujui"
                              : "Menunggu verifikasi")}
                        </td>
                      )}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {isAdmin ? (
                          <Button
                            size="sm"
                            variant={
                              k.status === "menunggu" ? "default" : "outline"
                            }
                            onClick={() => openDetailKasbon(k)}
                          >
                            Rincian Kasbon
                          </Button>
                        ) : k.status === "menunggu" ? (
                          <span className="text-xs font-medium text-amber-700">
                            Menunggu Pemilik
                          </span>
                        ) : (
                          <span className="text-xs text-[#64748B]">
                            Selesai
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <TablePagination
            currentPage={kasbonPage}
            totalItems={kasbonList.length}
            pageSize={kasbonPageSize}
            onPageChange={setKasbonPage}
            onPageSizeChange={setKasbonPageSize}
            pageSizeOptions={[5, 10, 25]}
            itemLabel="pengajuan kasbon"
          />
        </CardContent>
      </Card>

      {isAdmin && activeTab === "semua" && tagihanCard}

      {detailKasbon && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-rincian-kasbon-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 print:hidden"
        >
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] sticky top-0 bg-white z-10">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2
                  id="modal-rincian-kasbon-title"
                  className="font-bold text-[#1E293B] text-lg"
                >
                  Rincian Kasbon ({detailKasbon.transaksi?.no_nota || "-"})
                </h2>
                <StatusBadge
                  status={detailKasbon.status}
                  tone={
                    detailKasbon.status === "disetujui" ||
                    detailKasbon.status === "lunas"
                      ? "success"
                      : detailKasbon.status === "ditolak"
                        ? "danger"
                        : "warning"
                  }
                />
              </div>
              <button
                type="button"
                aria-label="Tutup rincian kasbon"
                onClick={() => setDetailKasbon(null)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm">
                <div className="flex flex-col gap-1.5">
                  <div>
                    <span className="text-[#64748B]">Pelanggan: </span>
                    <strong className="text-[#1E293B]">
                      {detailKasbon.pelanggan?.nama || "-"}
                    </strong>{" "}
                    <span className="text-[#64748B]">
                      ({detailKasbon.pelanggan?.kontak || "-"})
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Waktu Pengajuan: </span>
                    <span className="text-[#1E293B]">
                      {detailKasbon.transaksi?.tanggal
                        ? new Date(
                            detailKasbon.transaksi.tanggal
                          ).toLocaleString("id-ID")
                        : "-"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">
                      Nominal Kasbon Diajukan:{" "}
                    </span>
                    <strong className="text-[#1E293B]">
                      Rp{" "}
                      {Number(detailKasbon.jumlah_kasbon).toLocaleString(
                        "id-ID"
                      )}
                    </strong>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div>
                    <span className="text-[#64748B]">
                      Batas Maksimal Kasbon:{" "}
                    </span>
                    <span className="text-[#1E293B] font-semibold">
                      Rp{" "}
                      {Number(
                        detailKasbon.pelanggan?.batas_kasbon || 0
                      ).toLocaleString("id-ID")}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">
                      Sisa Piutang Saat Ini:{" "}
                    </span>
                    <strong className="text-[#DC2626]">
                      Rp {detailSisaPiutangPelanggan.toLocaleString("id-ID")}
                    </strong>
                  </div>
                  {detailKasbon.alasan_penolakan && (
                    <div>
                      <span className="text-[#64748B]">Alasan Penolakan: </span>
                      <span className="text-[#DC2626] font-medium">
                        {detailKasbon.alasan_penolakan}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#1E293B] mb-2">
                  Riwayat Pembayaran Piutang Pelanggan
                </h3>
                <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] font-semibold">
                        <th className="py-2.5 px-3">Tanggal Bayar</th>
                        <th className="py-2.5 px-3">No. Nota</th>
                        <th className="py-2.5 px-3">Metode</th>
                        <th className="py-2.5 px-3">Referensi / Bukti</th>
                        <th className="py-2.5 px-3 text-right">Nominal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {loadingRiwayat ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-4 text-center text-[#64748B]"
                          >
                            Memuat riwayat pembayaran...
                          </td>
                        </tr>
                      ) : riwayatBayar.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-4 text-center text-[#64748B]"
                          >
                            Belum ada riwayat cicilan sebelumnya untuk pelanggan
                            ini.
                          </td>
                        </tr>
                      ) : (
                        riwayatBayar.map((py) => (
                          <tr key={py.id_pembayaran}>
                            <td className="py-2.5 px-3 text-[#64748B] whitespace-nowrap">
                              {py.tanggal
                                ? new Date(py.tanggal).toLocaleString("id-ID")
                                : "-"}
                            </td>
                            <td className="py-2.5 px-3 font-mono font-semibold text-[#1E293B]">
                              {py.no_nota}
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-[#1E293B]">
                              {py.metode}
                            </td>
                            <td className="py-2.5 px-3 text-[#64748B]">
                              {py.referensi}
                            </td>
                            <td className="py-2.5 px-3 text-right font-semibold text-[#1E293B]">
                              Rp {py.nominal.toLocaleString("id-ID")}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {detailKasbon.status === "menunggu" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#E2E8F0] p-4 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-[#1E293B] mb-1">
                        Setujui Pengajuan Kasbon
                      </h3>
                      <p className="text-xs text-[#64748B]">
                        Mengaktifkan kasbon pelanggan untuk nota{" "}
                        {detailKasbon.transaksi?.no_nota || "-"} dan mengirim
                        pemberitahuan persetujuan ke Kasir.
                      </p>
                    </div>
                    <Button
                      disabled={submitting}
                      onClick={async () => {
                        await onSetujuiKasbon(detailKasbon);
                        setDetailKasbon(null);
                      }}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Setujui Kasbon &amp; Beri Tahu Kasir</span>
                    </Button>
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (onTolakKasbonLangsung) {
                        const ok = await onTolakKasbonLangsung(
                          detailKasbon,
                          alasanTolakDetail
                        );
                        if (ok) setDetailKasbon(null);
                      } else {
                        const target = detailKasbon;
                        setDetailKasbon(null);
                        onOpenTolakModal(target);
                      }
                    }}
                    className="rounded-xl border border-[#E2E8F0] p-4 flex flex-col gap-3"
                  >
                    <h3 className="text-sm font-bold text-[#1E293B]">
                      Tolak Pengajuan Kasbon
                    </h3>
                    <textarea
                      value={alasanTolakDetail}
                      onChange={(e) => setAlasanTolakDetail(e.target.value)}
                      placeholder="Contoh: Tagihan nota minggu lalu belum dilunasi..."
                      required
                      rows={3}
                      className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      disabled={submitting}
                    >
                      <XCircle className="w-4 h-4 text-[#DC2626]" />
                      <span>Tolak Kasbon &amp; Kirim Alasan ke Kasir</span>
                    </Button>
                  </form>
                </div>
              ) : (
                <div className="flex justify-end pt-2 border-t border-[#E2E8F0]">
                  <Button
                    variant="outline"
                    onClick={() => setDetailKasbon(null)}
                  >
                    Tutup
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
