"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { PageHeader } from "@/components/ui/page-header";
import {
  ReceiptText,
  TriangleAlert,
  Banknote,
  RefreshCw,
  ChevronRight,
  Truck,
  Clock,
  CheckCircle2,
  Package,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { useSessionUser } from "@/lib/use-session-user";
import {
  EMPTY_DASHBOARD_DATA,
  muatDataDashboard,
  type DashboardDataResult,
} from "./layanan-dashboard";

export function DashboardPage() {
  const { user, role } = useSessionUser();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DashboardDataResult>(EMPTY_DASHBOARD_DATA);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await muatDataDashboard(
        role === "pengirim" ? user?.id : undefined
      );
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat ringkasan dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [role, user?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (role === "pengirim") {
    return (
      <div className="flex flex-col gap-5 sm:gap-6">
        <PageHeader
          crumbs={[{ label: "Utama" }, { label: "Dashboard" }]}
          title="Dashboard Pengirim"
          actions={
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                onClick={loadData}
                disabled={loading}
                className="flex-1 sm:flex-none min-h-10"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                />
                <span>Muat Ulang</span>
              </Button>
              <Button asChild className="flex-1 sm:flex-none min-h-10">
                <Link href="/pengiriman">
                  <Truck className="h-4 w-4" />
                  <span>Daftar Penugasan Pengiriman</span>
                </Link>
              </Button>
            </div>
          }
        />

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="p-4 sm:p-5 flex flex-col justify-between gap-2 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Penugasan Hari Ini
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <Truck className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {data.pengirimanStats.total} Tugas
            </div>
            <p className="text-xs text-[#64748B]">Seluruh penugasan armada</p>
          </Card>

          <Card className="p-4 sm:p-5 flex flex-col justify-between gap-2 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Menunggu Dikirim
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <Package className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {data.pengirimanStats.menunggu} Nota
            </div>
            <p className="text-xs text-[#64748B]">
              Periksa kelengkapan muatan di gudang
            </p>
          </Card>

          <Card className="p-4 sm:p-5 flex flex-col justify-between gap-2 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Dalam Perjalanan
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {data.pengirimanStats.perjalanan} Armada
            </div>
            <p className="text-xs text-[#64748B]">
              Sedang diantar ke alamat pelanggan
            </p>
          </Card>

          <Card className="p-4 sm:p-5 flex flex-col justify-between gap-2 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] font-medium text-[#64748B]">
                Terkirim
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {data.pengirimanStats.selesai} Lokasi
            </div>
            <p className="text-xs text-[#64748B]">
              Tanda terima dan foto tersimpan
            </p>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2 border-b border-[#E2E8F0]">
            <CardTitle>Penugasan Pengiriman Hari Ini</CardTitle>
            <Link
              href="/pengiriman"
              className="inline-flex items-center gap-0.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
            >
              <span>Lihat Daftar Penugasan</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </CardHeader>

          {loading ? (
            <p className="px-5 py-8 text-center text-sm text-[#64748B]">
              Memuat daftar tugas pengiriman...
            </p>
          ) : data.recentDeliveries.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-[#64748B]">
              Belum ada penugasan pengiriman aktif saat ini.
            </p>
          ) : (
            <>
              {/* Tampilan Kartu Mobile (Handphone) */}
              <div className="md:hidden divide-y divide-[#E2E8F0]">
                {data.recentDeliveries.map((row) => {
                  const bisaProses =
                    row.status === "belum_dikirim" ||
                    row.status === "sedang_dikirim";
                  return (
                    <div
                      key={row.id_pengiriman}
                      className="p-4 flex flex-col gap-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-mono text-xs font-bold text-[#1D4ED8]">
                            {row.no_nota}
                          </div>
                          <div className="text-sm font-semibold text-[#1E293B] break-words">
                            {row.pelanggan}
                          </div>
                        </div>
                        <StatusBadge status={row.status} />
                      </div>
                      <div className="text-xs text-[#475569] break-words">
                        <strong>Alamat:</strong> {row.alamat_tujuan}
                      </div>
                      <div className="text-xs text-[#64748B] break-words">
                        <strong>Muatan:</strong> {row.ringkasan_barang}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Button
                          size="sm"
                          variant="outline"
                          asChild
                          className="flex-1 min-h-10"
                        >
                          <Link
                            href={`/pengiriman?tab=daftar&detail=${row.id_pengiriman}`}
                          >
                            Detail
                          </Link>
                        </Button>
                        {bisaProses && (
                          <Button
                            size="sm"
                            asChild
                            className="flex-1 min-h-10"
                          >
                            <Link
                              href={`/pengiriman?tab=proses&id=${row.id_pengiriman}`}
                            >
                              Proses
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tampilan Tabel Desktop / Tablet */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                      <th className="py-3 px-4">No. Nota</th>
                      <th className="py-3 px-4">Pemesan</th>
                      <th className="py-3 px-4">Alamat Tujuan</th>
                      <th className="py-3 px-4">Daftar Barang</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {data.recentDeliveries.map((row) => {
                      const bisaProses =
                        row.status === "belum_dikirim" ||
                        row.status === "sedang_dikirim";
                      return (
                        <tr
                          key={row.id_pengiriman}
                          className="hover:bg-[#F8FAFC]"
                        >
                          <td className="py-3 px-4 font-mono text-xs font-bold text-[#1D4ED8] whitespace-nowrap">
                            {row.no_nota}
                          </td>
                          <td className="py-3 px-4 font-medium text-[#1E293B]">
                            {row.pelanggan}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#475569]">
                            {row.alamat_tujuan}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#64748B] max-w-[220px]">
                            {row.ringkasan_barang}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <StatusBadge status={row.status} />
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <Button size="sm" variant="outline" asChild>
                                <Link
                                  href={`/pengiriman?tab=daftar&detail=${row.id_pengiriman}`}
                                >
                                  Detail
                                </Link>
                              </Button>
                              {bisaProses && (
                                <Button size="sm" asChild>
                                  <Link
                                    href={`/pengiriman?tab=proses&id=${row.id_pengiriman}`}
                                  >
                                    Proses
                                  </Link>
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
            </>
          )}
        </Card>
      </div>
    );
  }

  if (role === "admin") {
    return (
      <div>
        <PageHeader
          crumbs={[{ label: "Utama" }, { label: "Dashboard" }]}
          title="Dashboard Pemilik"
          actions={
            <>
              <Button variant="outline" onClick={loadData} disabled={loading}>
                <RefreshCw
                  className={`h-5 w-5 ${loading ? "animate-spin" : ""}`}
                />
                Muat Ulang
              </Button>
              <Button asChild>
                <Link href="/barang?tab=hutang">
                  <Banknote className="h-5 w-5" />
                  Bayar Hutang Pemasok
                </Link>
              </Button>
            </>
          }
        />

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] leading-snug font-medium text-[#64748B]">
                Stok Hampir Habis ({data.barangAktifCount} Aktif)
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <Package className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {data.stokMenipisCount} Barang
            </div>
            <Link
              href="/barang"
              className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#1D4ED8] hover:underline"
            >
              <span>Pantau Stok Barang</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </Card>

          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] leading-snug font-medium text-[#64748B]">
                Rekap Penjualan ({data.transaksiCountAll} Nota)
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <ReceiptText className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              Rp {data.totalPenjualanAll.toLocaleString("id-ID")}
            </div>
            <Link
              href="/transaksi"
              className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#1D4ED8] hover:underline"
            >
              <span>Tinjau Riwayat Transaksi</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </Card>

          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] leading-snug font-medium text-[#64748B]">
                Laporan Pesanan Toko
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <Truck className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              {data.pesananCount} Pesanan
            </div>
            <Link
              href="/barang?tab=restok"
              className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#1D4ED8] hover:underline"
            >
              <span>Lihat Laporan Pesanan</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </Card>

          <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-[13px] leading-snug font-medium text-[#64748B]">
                Hutang Pemasok &amp; Piutang
              </span>
              <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
                <Banknote className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
              Rp {data.totalHutangPemasok.toLocaleString("id-ID")}
            </div>
            <Link
              href="/piutang"
              className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap"
            >
              <span className="truncate">
                Piutang: Rp {data.totalPiutang.toLocaleString("id-ID")} (
                {data.kasbonMenungguCount} Kasbon)
              </span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </Card>
        </div>

        <div className="mt-6 flex flex-col gap-6 min-w-0">
          <Card className="min-w-0 overflow-hidden">
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
              <CardTitle>
                Pengajuan Kasbon Menunggu Persetujuan Pemilik
              </CardTitle>
              <Button size="sm" variant="outline" asChild>
                <Link href="/piutang?tab=persetujuan">
                  Buka Piutang Pelanggan
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardHeader>

            {loading ? (
              <p className="px-4 py-8 text-center text-sm text-[#64748B]">
                Memuat pengajuan kasbon...
              </p>
            ) : data.pendingKasbonList.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-[#64748B]">
                Tidak ada pengajuan kasbon yang menunggu keputusan saat ini.
              </p>
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#F8FAFC] text-left text-[#64748B]">
                    <tr>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        No. Nota
                      </th>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        Pelanggan
                      </th>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        Waktu Pengajuan
                      </th>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        Nominal Kasbon
                      </th>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        Status
                      </th>
                      <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {data.pendingKasbonList.map((k) => (
                      <tr key={k.id_kasbon} className="hover:bg-[#F8FAFC]">
                        <td className="px-4 py-3 font-mono font-bold text-[#1D4ED8] whitespace-nowrap">
                          {k.no_nota}
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#1E293B]">
                          {k.nama_pelanggan}
                        </td>
                        <td className="px-4 py-3 text-[#64748B] whitespace-nowrap">
                          {k.tanggal}
                        </td>
                        <td className="px-4 py-3 font-bold text-[#1E293B] whitespace-nowrap">
                          Rp {k.jumlah_kasbon.toLocaleString("id-ID")}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={k.status} tone="warning" />
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <Button size="sm" asChild>
                            <Link href="/piutang?tab=persetujuan">
                              Rincian Kasbon
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card className="min-w-0 overflow-hidden">
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
              <CardTitle>Laporan Pesanan Pembelian dari Toko</CardTitle>
              <Button size="sm" variant="outline" asChild>
                <Link href="/barang?tab=restok">
                  Semua Pesanan
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardHeader>

            {loading ? (
              <p className="px-4 py-8 text-center text-sm text-[#64748B]">
                Memuat laporan pesanan pembelian...
              </p>
            ) : data.recentPesananList.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-[#64748B]">
                Belum ada pesanan pembelian dari toko ke pemasok.
              </p>
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#F8FAFC] text-left text-[#64748B]">
                    <tr>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        No. Pesanan
                      </th>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        Pemasok &amp; Sales
                      </th>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        Skema
                      </th>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        Status Barang
                      </th>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        Status Bayar
                      </th>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        Total
                      </th>
                      <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {data.recentPesananList.map((p) => (
                      <tr key={p.id_pesanan} className="hover:bg-[#F8FAFC]">
                        <td className="px-4 py-3 font-mono font-bold text-[#1D4ED8] whitespace-nowrap">
                          {p.no_pesanan}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#1E293B]">
                            {p.nama_pemasok}
                          </div>
                          <div className="text-xs text-[#64748B]">
                            Sales: {p.nama_sales}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={p.jenis_bayar} />
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={p.status_barang} />
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={p.status_bayar} />
                        </td>
                        <td className="px-4 py-3 font-bold text-[#1E293B] whitespace-nowrap">
                          Rp {p.total.toLocaleString("id-ID")}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <Button size="sm" variant="outline" asChild>
                            <Link href="/barang?tab=restok">
                              Rincian Pesanan
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        crumbs={[{ label: "Utama" }, { label: "Dashboard" }]}
        title="Dashboard Kasir"
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/barang?tab=restok">
                <Package className="h-4 w-4" />
                Buat Pesanan Pemasok
              </Link>
            </Button>
            <Button asChild>
              <Link href="/transaksi">
                <Plus className="h-4 w-4" />
                Transaksi Penjualan
              </Link>
            </Button>
          </>
        }
      />

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2.5">
            <span className="text-[13px] leading-snug font-medium text-[#64748B]">
              Transaksi Penjualan ({data.transaksiCountAll} Nota)
            </span>
            <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
              <ReceiptText className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
            Rp {data.totalPenjualanAll.toLocaleString("id-ID")}
          </div>
          <Link
            href="/transaksi"
            className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#1D4ED8] hover:underline"
          >
            <span>Buka Kasir POS</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </Card>

        <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2.5">
            <span className="text-[13px] leading-snug font-medium text-[#64748B]">
              Stok Hampir Habis
            </span>
            <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
              <TriangleAlert className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
            {data.stokMenipisCount} Barang
          </div>
          <Link
            href="/barang"
            className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#1D4ED8] hover:underline"
          >
            <span>Kelola Barang &amp; Stok</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </Card>

        <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2.5">
            <span className="text-[13px] leading-snug font-medium text-[#64748B]">
              Pesanan Menunggu Barang
            </span>
            <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
              <Package className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
            {data.pesananMenungguList.length} Pesanan
          </div>
          <Link
            href="/barang?tab=restok"
            className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#1D4ED8] hover:underline"
          >
            <span>Kelola Pesanan Pembelian</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </Card>

        <Card className="p-5 flex flex-col justify-between gap-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2.5">
            <span className="text-[13px] leading-snug font-medium text-[#64748B]">
              Piutang &amp; Penukaran ({data.penukaranMenungguCount} Baru)
            </span>
            <span className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#1E293B] inline-flex items-center justify-center shrink-0">
              <Banknote className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
            Rp {data.totalPiutang.toLocaleString("id-ID")}
          </div>
          <Link
            href="/piutang?tab=tagihan"
            className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap"
          >
            <span className="truncate">Terima Pembayaran Piutang</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </Card>
      </div>

      <div className="mt-6 flex flex-col gap-6 min-w-0">
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle>
              Pesanan Pembelian Menunggu Barang / Pengganti
            </CardTitle>
            <Button size="sm" variant="outline" asChild>
              <Link href="/barang?tab=restok">
                Lihat Semua Pesanan
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>

          {loading ? (
            <p className="px-4 py-8 text-center text-sm text-[#64748B]">
              Memuat pesanan pembelian...
            </p>
          ) : data.pesananMenungguList.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-[#64748B]">
              Seluruh pesanan pembelian dari pemasok sudah diterima lengkap.
            </p>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F8FAFC] text-left text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      No. Pesanan
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Pemasok &amp; Sales
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Tanggal Pesan
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Status Barang
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Total Terkunci
                    </th>
                    <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {data.pesananMenungguList.map((p) => (
                    <tr key={p.id_pesanan} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3 font-mono font-bold text-[#1E293B] whitespace-nowrap">
                        {p.no_pesanan}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#1E293B]">
                          {p.nama_pemasok}
                        </div>
                        <div className="text-xs text-[#64748B]">
                          Sales: {p.nama_sales}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#64748B] whitespace-nowrap">
                        {p.tanggal_pesan}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={p.status_barang} />
                      </td>
                      <td className="px-4 py-3 font-bold text-[#1E293B] whitespace-nowrap">
                        Rp {p.total.toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Button size="sm" asChild>
                          <Link href="/barang?tab=restok">Terima Barang</Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle>Barang Hampir Habis &amp; Kosong</CardTitle>
            <Button size="sm" variant="outline" asChild>
              <Link href="/barang">
                Buka Barang &amp; Stok
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>

          {loading ? (
            <p className="px-4 py-8 text-center text-sm text-[#64748B]">
              Memuat stok barang...
            </p>
          ) : data.stokMenipisList.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-[#64748B]">
              Seluruh stok barang berada di atas batas minimum.
            </p>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F8FAFC] text-left text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Kode
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Nama Barang
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Sisa Stok
                    </th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">
                      Status
                    </th>
                    <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                      Tindak Lanjut
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {data.stokMenipisList.map((b) => (
                    <tr key={b.id_barang} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3 font-mono font-semibold text-[#1E293B] whitespace-nowrap">
                        {b.kode_barang}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#1E293B]">
                        {b.nama}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-semibold text-[#1E293B]">
                          {b.stok} {b.satuan_dasar}
                        </span>{" "}
                        <span className="text-xs text-[#64748B]">
                          (Min: {b.stok_minimum})
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          status={b.stok <= 0 ? "habis" : "menipis"}
                        />
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Button size="sm" variant="outline" asChild>
                          <Link href="/barang?tab=restok">Pesan ke Sales</Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
