"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  TablePagination,
} from "@/components/ui";
import { StatusBadge } from "@/components/ui/status-badge";
import type { PreviewTabLaporan } from "../layanan-laporan";

interface TabelPratinjauLaporanProps {
  previewTab: PreviewTabLaporan;
  trxRows: Array<Record<string, unknown>>;
  barangRows: Array<Record<string, unknown>>;
  mutasiRows: Array<Record<string, unknown>>;
  kasbonRows: Array<Record<string, unknown>>;
}

export function TabelPratinjauLaporan({
  previewTab,
  trxRows,
  barangRows,
  mutasiRows,
  kasbonRows,
}: TabelPratinjauLaporanProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  useEffect(() => {
    setCurrentPage(1);
  }, [previewTab, trxRows.length, barangRows.length, mutasiRows.length, kasbonRows.length]);

  const activeRows =
    previewTab === "penjualan"
      ? trxRows
      : previewTab === "stok"
        ? barangRows
        : previewTab === "mutasi"
          ? mutasiRows
          : kasbonRows;

  const activeLabel =
    previewTab === "penjualan"
      ? "nota"
      : previewTab === "stok"
        ? "barang"
        : previewTab === "mutasi"
          ? "mutasi"
          : "kasbon";

  const startIndex = (currentPage - 1) * pageSize;
  const pagedTrx = trxRows.slice(startIndex, startIndex + pageSize);
  const pagedBarang = barangRows.slice(startIndex, startIndex + pageSize);
  const pagedMutasi = mutasiRows.slice(startIndex, startIndex + pageSize);
  const pagedKasbon = kasbonRows.slice(startIndex, startIndex + pageSize);

  const renderTrxRows = (rows: Array<Record<string, unknown>>) =>
    rows.length === 0 ? (
      <tr>
        <td colSpan={8} className="py-8 text-center text-gray-500 text-xs">
          Belum ada transaksi penjualan pada periode ini.
        </td>
      </tr>
    ) : (
      rows.map((t) => {
        const plg = (t.pelanggan as Record<string, unknown>) || {};
        return (
          <tr
            key={String(t.id)}
            className="hover:bg-gray-50 print:break-inside-avoid"
          >
            <td className="py-3 px-4 print:py-1.5 print:px-2 font-bold text-blue-600 whitespace-nowrap print:whitespace-normal">
              {String(t.no_nota)}
            </td>
            <td className="py-3 px-4 print:py-1.5 print:px-2 text-gray-500 whitespace-nowrap">
              {new Date(String(t.tanggal)).toLocaleDateString("id-ID")}
            </td>
            <td className="py-3 px-4 print:py-1.5 print:px-2 font-semibold text-gray-900">
              {String(plg.nama || "Pelanggan Umum")}
            </td>
            <td className="py-3 px-4 print:py-1.5 print:px-2 font-medium uppercase text-gray-600 whitespace-nowrap">
              {String(t.jenis_pembayaran)}
            </td>
            <td className="py-3 px-4 print:py-1.5 print:px-2 text-right font-bold text-gray-900 whitespace-nowrap">
              Rp {Number(t.total).toLocaleString("id-ID")}
            </td>
            <td className="py-3 px-4 print:py-1.5 print:px-2 text-right font-semibold text-emerald-700 whitespace-nowrap">
              Rp {Number(t.jumlah_dibayar).toLocaleString("id-ID")}
            </td>
            <td className="py-3 px-4 print:py-1.5 print:px-2 text-right font-semibold text-red-600 whitespace-nowrap">
              Rp {Number(t.sisa_tagihan).toLocaleString("id-ID")}
            </td>
            <td className="py-3 px-4 print:py-1.5 print:px-2 text-center whitespace-nowrap">
              <StatusBadge
                status={String(t.status_bayar)}
                className="print:min-w-0 print:px-1.5 print:py-0.5 print:text-[9px]"
              />
            </td>
          </tr>
        );
      })
    );

  const renderStokRows = (rows: Array<Record<string, unknown>>) =>
    rows.length === 0 ? (
      <tr>
        <td colSpan={8} className="py-8 text-center text-gray-500 text-xs">
          Belum ada data barang.
        </td>
      </tr>
    ) : (
      rows.map((b) => (
        <tr
          key={String(b.id)}
          className="hover:bg-gray-50 print:break-inside-avoid"
        >
          <td className="py-2.5 px-4 print:py-1.5 print:px-2 font-bold text-blue-600 whitespace-nowrap">
            {String(b.kode_barang)}
          </td>
          <td className="py-2.5 px-4 print:py-1.5 print:px-2">
            {String(b.kategori)}
          </td>
          <td className="py-2.5 px-4 print:py-1.5 print:px-2 font-semibold text-gray-900">
            {String(b.nama)}
          </td>
          <td className="py-2.5 px-4 print:py-1.5 print:px-2 whitespace-nowrap">
            {String(b.satuan_dasar || b.satuan || "Pcs")}
          </td>
          <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-right whitespace-nowrap">
            Rp{" "}
            {Number(b.harga_modal || b.harga_beli || 0).toLocaleString("id-ID")}
          </td>
          <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-right font-semibold whitespace-nowrap">
            Rp {Number(b.harga || 0).toLocaleString("id-ID")}
          </td>
          <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-right font-bold whitespace-nowrap">
            {Number(b.stok)}
          </td>
          <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-right font-semibold text-emerald-700 whitespace-nowrap">
            Rp{" "}
            {(
              Number(b.harga || 0) * Number(b.stok || 0)
            ).toLocaleString("id-ID")}
          </td>
        </tr>
      ))
    );

  const renderMutasiRows = (rows: Array<Record<string, unknown>>) =>
    rows.length === 0 ? (
      <tr>
        <td colSpan={7} className="py-8 text-center text-gray-500 text-xs">
          Belum ada data mutasi barang pada periode ini.
        </td>
      </tr>
    ) : (
      rows.map((m) => {
        const mut = (m.mutasi as Record<string, unknown>) || {};
        const brg = (m.barang as Record<string, unknown>) || {};
        return (
          <tr
            key={String(m.id)}
            className="hover:bg-gray-50 print:break-inside-avoid"
          >
            <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-gray-500 whitespace-nowrap">
              {mut.tanggal
                ? new Date(String(mut.tanggal)).toLocaleDateString("id-ID")
                : "-"}
            </td>
            <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-center whitespace-nowrap">
              <StatusBadge
                status={String(mut.jenis || "masuk")}
                className="print:min-w-0 print:px-1.5 print:py-0.5 print:text-[9px]"
              />
            </td>
            <td className="py-2.5 px-4 print:py-1.5 print:px-2 font-semibold text-gray-900">
              [{String(brg.kode_barang)}] {String(brg.nama)}
            </td>
            <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-right whitespace-nowrap">
              {Number(m.stok_sebelum)}
            </td>
            <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-right font-bold whitespace-nowrap">
              {Number(m.jumlah)}
            </td>
            <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-right font-bold whitespace-nowrap">
              {Number(m.stok_sesudah)}
            </td>
            <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-right whitespace-nowrap">
              Rp {Number(m.total_harga || 0).toLocaleString("id-ID")}
            </td>
          </tr>
        );
      })
    );

  const renderKasbonRows = (rows: Array<Record<string, unknown>>) =>
    rows.length === 0 ? (
      <tr>
        <td colSpan={5} className="py-8 text-center text-gray-500 text-xs">
          Belum ada data kasbon pada periode ini.
        </td>
      </tr>
    ) : (
      rows.map((k) => {
        const plg = (k.pelanggan as Record<string, unknown>) || {};
        const trx = (k.transaksi as Record<string, unknown>) || {};
        return (
          <tr
            key={String(k.id)}
            className="hover:bg-gray-50 print:break-inside-avoid"
          >
            <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-gray-500 whitespace-nowrap">
              {new Date(String(k.tanggal_pengajuan)).toLocaleDateString(
                "id-ID"
              )}
            </td>
            <td className="py-2.5 px-4 print:py-1.5 print:px-2 font-semibold text-gray-900">
              {String(plg.nama || "-")}
            </td>
            <td className="py-2.5 px-4 print:py-1.5 print:px-2 font-bold text-blue-600 whitespace-nowrap">
              {String(trx.no_nota || "-")}
            </td>
            <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-right font-bold whitespace-nowrap">
              Rp {Number(k.jumlah_kasbon || 0).toLocaleString("id-ID")}
            </td>
            <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-center whitespace-nowrap">
              <StatusBadge
                status={String(k.status)}
                className="print:min-w-0 print:px-1.5 print:py-0.5 print:text-[9px]"
              />
            </td>
          </tr>
        );
      })
    );

  return (
    <Card className="print:border print:border-[#CBD5E1] print:shadow-none print:rounded-lg">
      <CardHeader className="print:py-2.5 print:px-3 print:border-b print:border-[#E2E8F0] flex flex-row items-center justify-between gap-2">
        <CardTitle className="print:text-sm">
          {previewTab === "penjualan" && "Rekapitulasi Penjualan"}
          {previewTab === "stok" && "Daftar Harga & Stok Barang"}
          {previewTab === "mutasi" && "Barang Masuk & Keluar"}
          {previewTab === "piutang" && "Piutang & Kasbon Pelanggan"}
        </CardTitle>
        <span className="hidden print:inline text-[11px] font-medium text-[#64748B]">
          Total: {activeRows.length} {activeLabel}
        </span>
      </CardHeader>
      <CardContent className="p-0">
        {previewTab === "penjualan" && (
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full text-left border-collapse text-xs print:text-[10px]">
              <thead className="print:table-header-group">
                <tr className="border-b border-gray-200 bg-gray-50 font-semibold text-gray-500">
                  <th className="py-3 px-4 print:py-2 print:px-2">No. Nota</th>
                  <th className="py-3 px-4 print:py-2 print:px-2">Tanggal</th>
                  <th className="py-3 px-4 print:py-2 print:px-2">Pelanggan</th>
                  <th className="py-3 px-4 print:py-2 print:px-2">Metode</th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-right">
                    Total
                  </th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-right">
                    Dibayar
                  </th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-right">
                    Sisa Tagihan
                  </th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-center">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 print:hidden">
                {renderTrxRows(pagedTrx)}
              </tbody>
              <tbody className="hidden print:table-row-group divide-y divide-gray-200">
                {renderTrxRows(trxRows)}
              </tbody>
            </table>
          </div>
        )}

        {previewTab === "stok" && (
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full text-left border-collapse text-xs print:text-[10px]">
              <thead className="print:table-header-group">
                <tr className="border-b border-gray-200 bg-gray-50 font-semibold text-gray-500">
                  <th className="py-3 px-4 print:py-2 print:px-2">Kode</th>
                  <th className="py-3 px-4 print:py-2 print:px-2">Kategori</th>
                  <th className="py-3 px-4 print:py-2 print:px-2">
                    Nama Barang
                  </th>
                  <th className="py-3 px-4 print:py-2 print:px-2">Satuan</th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-right">
                    Harga Modal
                  </th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-right">
                    Harga Jual
                  </th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-right">
                    Stok Terkini
                  </th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-right">
                    Nilai Jual
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 print:hidden">
                {renderStokRows(pagedBarang)}
              </tbody>
              <tbody className="hidden print:table-row-group divide-y divide-gray-200">
                {renderStokRows(barangRows)}
              </tbody>
            </table>
          </div>
        )}

        {previewTab === "mutasi" && (
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full text-left border-collapse text-xs print:text-[10px]">
              <thead className="print:table-header-group">
                <tr className="border-b border-gray-200 bg-gray-50 font-semibold text-gray-500">
                  <th className="py-3 px-4 print:py-2 print:px-2">Tanggal</th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-center">
                    Jenis
                  </th>
                  <th className="py-3 px-4 print:py-2 print:px-2">Barang</th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-right">
                    Stok Sebelum
                  </th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-right">
                    Jumlah
                  </th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-right">
                    Stok Sesudah
                  </th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-right">
                    Total Nilai
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 print:hidden">
                {renderMutasiRows(pagedMutasi)}
              </tbody>
              <tbody className="hidden print:table-row-group divide-y divide-gray-200">
                {renderMutasiRows(mutasiRows)}
              </tbody>
            </table>
          </div>
        )}

        {previewTab === "piutang" && (
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full text-left border-collapse text-xs print:text-[10px]">
              <thead className="print:table-header-group">
                <tr className="border-b border-gray-200 bg-gray-50 font-semibold text-gray-500">
                  <th className="py-3 px-4 print:py-2 print:px-2">Tanggal</th>
                  <th className="py-3 px-4 print:py-2 print:px-2">Pelanggan</th>
                  <th className="py-3 px-4 print:py-2 print:px-2">No. Nota</th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-right">
                    Jumlah Kasbon
                  </th>
                  <th className="py-3 px-4 print:py-2 print:px-2 text-center">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 print:hidden">
                {renderKasbonRows(pagedKasbon)}
              </tbody>
              <tbody className="hidden print:table-row-group divide-y divide-gray-200">
                {renderKasbonRows(kasbonRows)}
              </tbody>
            </table>
          </div>
        )}

        <TablePagination
          currentPage={currentPage}
          totalItems={activeRows.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          itemLabel={activeLabel}
        />
      </CardContent>
    </Card>
  );
}
