"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { PageHeader } from "@/components/ui/page-header";
import {
  ReceiptText,
  Users,
  TriangleAlert,
  Banknote,
  RefreshCw,
  ChevronRight,
  Truck,
  FileBarChart,
  Clock,
  CheckCircle2,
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
      <div>
        <PageHeader
          crumbs={[{ label: "Utama" }, { label: "Dashboard" }]}
          title="Ringkasan Tugas Pengiriman"
          actions={
            <>
              <Button variant="outline" onClick={loadData} disabled={loading}>
                <RefreshCw
                  className={`h-5 w-5 ${loading ? "animate-spin" : ""}`}
                />
                Muat Ulang
              </Button>
              <Button asChild>
                <Link href="/pengiriman">
                  <Truck className="h-5 w-5" />
                  Buka Tugas Pengiriman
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

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <span className="text-base font-semibold text-[#64748B]">
              Menunggu Dikirim
            </span>
            <div className="mt-1 flex items-center gap-2 text-2xl font-bold text-[#92400E]">
              <Clock className="h-6 w-6 text-[#F59E0B]" aria-hidden="true" />
              {data.pengirimanStats.menunggu} tugas
            </div>
          </Card>

          <Card className="p-5">
            <span className="text-base font-semibold text-[#64748B]">
              Dalam Perjalanan
            </span>
            <div className="mt-1 flex items-center gap-2 text-2xl font-bold text-[#1D4ED8]">
              <Truck className="h-6 w-6 text-[#2563EB]" aria-hidden="true" />
              {data.pengirimanStats.perjalanan} tugas
            </div>
          </Card>

          <Card className="p-5">
            <span className="text-base font-semibold text-[#64748B]">
              Selesai Terkirim
            </span>
            <div className="mt-1 flex items-center gap-2 text-2xl font-bold text-[#16A34A]">
              <CheckCircle2
                className="h-6 w-6 text-[#16A34A]"
                aria-hidden="true"
              />
              {data.pengirimanStats.selesai} tugas
            </div>
          </Card>

          <Card className="p-5">
            <span className="text-base font-semibold text-[#64748B]">
              Kendala / Penukaran
            </span>
            <div className="mt-1 flex items-center gap-2 text-2xl font-bold text-[#DC2626]">
              <TriangleAlert
                className="h-6 w-6 text-[#DC2626]"
                aria-hidden="true"
              />
              {data.pengirimanStats.kendala} tugas
            </div>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Penugasan Pengiriman Terbaru</CardTitle>
            <Link
              href="/pengiriman"
              className="inline-flex items-center gap-0.5 text-base font-semibold text-[#1D4ED8] hover:underline"
            >
              Proses Pengiriman
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </CardHeader>

          {loading ? (
            <p className="px-5 py-10 text-center text-base text-[#64748B]">
              Memuat daftar tugas pengiriman...
            </p>
          ) : data.recentDeliveries.length === 0 ? (
            <p className="px-5 py-10 text-center text-base text-[#64748B]">
              Belum ada penugasan pengiriman aktif saat ini.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-base">
                <thead className="bg-[#F8FAFC] text-left text-[#64748B]">
                  <tr>
                    <th className="px-5 py-3 font-semibold">No. Nota</th>
                    <th className="px-5 py-3 font-semibold">Pelanggan</th>
                    <th className="px-5 py-3 font-semibold">Alamat Tujuan</th>
                    <th className="px-5 py-3 font-semibold">Waktu Tugas</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {data.recentDeliveries.map((row) => (
                    <tr key={row.id_pengiriman} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3 font-semibold text-[#1D4ED8] whitespace-nowrap">
                        {row.no_nota}
                      </td>
                      <td className="px-5 py-3 text-[#1E293B]">
                        {row.pelanggan}
                      </td>
                      <td className="px-5 py-3 text-[#64748B]">
                        {row.alamat_tujuan}
                      </td>
                      <td className="px-5 py-3 text-[#64748B] whitespace-nowrap">
                        {row.tanggal}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={row.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    );
  }

  const isAdmin = role === "admin";

  return (
    <div>
      <PageHeader
        crumbs={[{ label: "Utama" }, { label: "Dashboard" }]}
        title={isAdmin ? "Ringkasan Operasional Toko" : "Ringkasan Kasir Hari Ini"}
        actions={
          <>
            <Button variant="outline" onClick={loadData} disabled={loading}>
              <RefreshCw
                className={`h-5 w-5 ${loading ? "animate-spin" : ""}`}
              />
              Muat Ulang
            </Button>
            {isAdmin ? (
              <Button asChild>
                <Link href="/laporan">
                  <FileBarChart className="h-5 w-5" />
                  Buka Laporan & Rekap
                </Link>
              </Button>
            ) : (
              <Button asChild>
                <Link href="/transaksi">
                  <ReceiptText className="h-5 w-5" />
                  Mulai Transaksi Baru
                </Link>
              </Button>
            )}
          </>
        }
      />

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card
          className={isAdmin ? "p-5" : "p-5 md:col-span-2"}
          data-total-transaksi={data.totalTransaksi}
        >
          <span className="text-base font-semibold text-[#64748B]">
            Total Penjualan Terbaru
          </span>
          <div className="mt-1 flex items-center gap-2 text-2xl font-bold text-[#1E293B]">
            <Banknote className="h-7 w-7 text-[#2563EB]" aria-hidden="true" />
            Rp {data.pendapatanHariIni.toLocaleString("id-ID")}
          </div>
        </Card>

        {isAdmin && (
          <Card className="p-5">
            <span className="text-base font-semibold text-[#64748B]">
              Hutang Pemasok Aktif
            </span>
            <div className="mt-1 flex items-center gap-2 text-xl font-bold text-[#DC2626]">
              Rp {data.totalHutangPemasok.toLocaleString("id-ID")}
            </div>
            <Link
              href="/barang"
              className="mt-1 inline-flex items-center gap-0.5 text-base font-semibold text-[#1D4ED8] hover:underline"
            >
              Kelola Hutang Pemasok
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Card>
        )}

        <Card className="p-5">
          <span className="text-base font-semibold text-[#64748B]">
            Stok Hampir Habis
          </span>
          <div className="mt-1 flex items-center gap-2 text-xl font-bold text-[#92400E]">
            <TriangleAlert
              className="h-6 w-6 text-[#F59E0B]"
              aria-hidden="true"
            />
            {data.stokMenipisCount} barang
          </div>
          <Link
            href="/barang"
            className="mt-1 inline-flex items-center gap-0.5 text-base font-semibold text-[#1D4ED8] hover:underline"
          >
            {isAdmin ? "Pantau Stok Barang" : "Kelola Stok & PO"}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Card>

        {isAdmin ? (
          <Card className="p-5">
            <span className="text-base font-semibold text-[#64748B]">
              Pengajuan Kasbon Baru
            </span>
            <div className="mt-1 flex items-center gap-2 text-xl font-bold text-[#1E293B]">
              <Clock className="h-6 w-6 text-[#F59E0B]" aria-hidden="true" />
              {data.kasbonMenungguCount} menunggu
            </div>
            <Link
              href="/piutang"
              className="mt-1 inline-flex items-center gap-0.5 text-base font-semibold text-[#1D4ED8] hover:underline"
            >
              Tinjau Persetujuan Kasbon
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Card>
        ) : (
          <Card className="p-5">
            <span className="text-base font-semibold text-[#64748B]">
              Jumlah Pelanggan
            </span>
            <div className="mt-1 flex items-center gap-2 text-xl font-bold text-[#1E293B]">
              <Users className="h-6 w-6 text-[#2563EB]" aria-hidden="true" />
              {data.pelangganCount} pelanggan
            </div>
            <Link
              href="/piutang"
              className="mt-1 inline-flex items-center gap-0.5 text-base font-semibold text-[#1D4ED8] hover:underline"
            >
              Kelola Pelanggan & Piutang
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Card>
        )}
      </div>

      <Card className="mt-6">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Transaksi Terakhir</CardTitle>
          <Link
            href="/transaksi"
            className="inline-flex items-center gap-0.5 text-base font-semibold text-[#1D4ED8] hover:underline"
          >
            {isAdmin ? "Lihat Riwayat Transaksi" : "Lihat Semua"}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </CardHeader>

        {loading ? (
          <p className="px-5 py-10 text-center text-base text-[#64748B]">
            Memuat transaksi terbaru...
          </p>
        ) : data.recentTransactions.length === 0 ? (
          <p className="px-5 py-10 text-center text-base text-[#64748B]">
            Belum ada transaksi penjualan yang tercatat.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-base">
              <thead className="bg-[#F8FAFC] text-left text-[#64748B]">
                <tr>
                  <th className="px-5 py-3 font-semibold">No. Nota</th>
                  <th className="px-5 py-3 font-semibold">Pelanggan</th>
                  <th className="px-5 py-3 font-semibold">Waktu</th>
                  <th className="px-5 py-3 font-semibold">Bayar</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {data.recentTransactions.map((row) => (
                  <tr key={row.no_nota} className="hover:bg-[#F8FAFC]">
                    <td className="px-5 py-3 font-semibold text-[#1D4ED8] whitespace-nowrap">
                      {row.no_nota}
                    </td>
                    <td className="px-5 py-3 text-[#1E293B]">
                      {row.pelanggan}
                    </td>
                    <td className="px-5 py-3 text-[#64748B] whitespace-nowrap">
                      {row.tanggal}
                    </td>
                    <td className="px-5 py-3 text-[#64748B]">{row.metode}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-5 py-3 text-right font-bold text-[#1E293B] whitespace-nowrap">
                      Rp {row.total.toLocaleString("id-ID")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
