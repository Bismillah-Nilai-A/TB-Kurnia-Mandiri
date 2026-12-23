"use client";

import { useState, useEffect } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Card,
  CardHeader,
  CardContent,
  Button,
  SearchField,
  CustomSelect,
  TablePagination,
} from "@/components/ui";
import { Printer } from "lucide-react";
import {
  type TransaksiRow,
  type PelangganRow,
  STATUS_MAP,
} from "../layanan-transaksi";

interface TabelRiwayatTransaksiProps {
  isAdmin?: boolean;
  searchTrx: string;
  setSearchTrx: (val: string) => void;
  activeTab: string;
  setActiveTab: (val: string) => void;
  periodeFilter: string;
  setPeriodeFilter: (val: string) => void;
  pelangganFilter: string;
  setPelangganFilter: (val: string) => void;
  pelangganList: PelangganRow[];
  filteredTransactions: TransaksiRow[];
  setStrukTrx: (trx: TransaksiRow | null) => void;
}

export function TabelRiwayatTransaksi({
  isAdmin = false,
  searchTrx,
  setSearchTrx,
  activeTab,
  setActiveTab,
  periodeFilter,
  setPeriodeFilter,
  pelangganFilter,
  setPelangganFilter,
  pelangganList,
  filteredTransactions,
  setStrukTrx,
}: TabelRiwayatTransaksiProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  useEffect(() => {
    setPage(1);
  }, [
    searchTrx,
    activeTab,
    periodeFilter,
    pelangganFilter,
    filteredTransactions.length,
  ]);

  const pagedTransactions = filteredTransactions.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  return (
    <Card className="print:hidden overflow-hidden">
      <CardHeader className="border-b border-[#E2E8F0]">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[1fr_180px_190px_190px] items-center gap-2.5 w-full">
          <SearchField
            placeholder="Cari nomor nota (INV-...) atau nama pelanggan..."
            value={searchTrx}
            onChange={(e) => setSearchTrx(e.target.value)}
            className="w-full sm:col-span-2 xl:col-span-1"
          />
          <CustomSelect
            value={periodeFilter}
            onChange={(e) => setPeriodeFilter(e.target.value)}
            aria-label="Saring periode transaksi"
            className="w-full"
          >
            <option value="SEMUA">Semua Periode</option>
            <option value="7_HARI">7 Hari Terakhir</option>
            <option value="30_HARI">30 Hari Terakhir</option>
            <option value="BULAN_INI">Bulan Ini</option>
          </CustomSelect>
          <CustomSelect
            value={pelangganFilter}
            onChange={(e) => setPelangganFilter(e.target.value)}
            aria-label="Saring pelanggan"
            className="w-full"
          >
            <option value="SEMUA">Semua Pelanggan</option>
            {pelangganList.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama}
              </option>
            ))}
          </CustomSelect>
          <CustomSelect
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value)}
            aria-label="Saring status pembayaran nota"
            className="w-full"
          >
            <option value="Semua">Semua Status Bayar</option>
            <option value="Lunas">Lunas</option>
            <option value="Menunggu">Belum Lunas (Kasbon)</option>
            <option value="Sebagian">Bayar Sebagian</option>
            <option value="Dibatalkan">Dibatalkan</option>
          </CustomSelect>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                <th className="py-3 px-4">No. Nota</th>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Pelanggan</th>
                <th className="py-3 px-4">Pembayaran</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Sisa Tagihan</th>
                <th className="py-3 px-4">Status Bayar</th>
                {!isAdmin && <th className="py-3 px-4 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {pagedTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 7 : 8}
                    className="py-8 text-center text-sm text-[#64748B]"
                  >
                    Tidak ada riwayat transaksi yang cocok dengan filter ini.
                  </td>
                </tr>
              ) : (
                pagedTransactions.map((t) => {
                  const st =
                    STATUS_MAP[t.status_bayar] || STATUS_MAP.menunggu;
                  const statusLabel =
                    t.status_bayar === "sebagian"
                      ? "Bayar Sebagian"
                      : t.jenis_pembayaran === "kasbon" &&
                          t.status_bayar === "menunggu"
                        ? "Menunggu persetujuan"
                        : st.label;
                  return (
                    <tr key={t.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4 font-mono text-xs font-bold whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setStrukTrx(t)}
                          title="Lihat rincian transaksi"
                          className="text-[#2563EB] hover:underline cursor-pointer"
                        >
                          {t.no_nota}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-[#64748B] text-xs whitespace-nowrap">
                        {new Date(t.tanggal).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#1E293B]">
                        {t.pelanggan?.nama || "Pelanggan Umum"}
                      </td>
                      <td className="py-3 px-4 text-[#1E293B] uppercase text-xs font-semibold">
                        {t.jenis_pembayaran}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#1E293B] whitespace-nowrap">
                        Rp {Number(t.total).toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 px-4 text-[#64748B] whitespace-nowrap">
                        Rp {Number(t.sisa_tagihan).toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge
                          status={t.status_bayar}
                          label={statusLabel}
                        />
                      </td>
                      {!isAdmin && (
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setStrukTrx(t)}
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Struk Transaksi</span>
                          </Button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          currentPage={page}
          totalItems={filteredTransactions.length}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          pageSizeOptions={[5, 10, 25]}
          itemLabel="transaksi"
        />
      </CardContent>
    </Card>
  );
}
