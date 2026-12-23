"use client";

import { useState, useEffect } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  CustomSelect,
  TablePagination,
} from "@/components/ui";
import { ArrowLeft } from "lucide-react";
import type {
  BarangRow,
  RestokJoined,
  PesananPembelianAdminRow,
  FormRestokState,
} from "../layanan-barang";

interface PanelRestokBarangProps {
  lowStockItems?: BarangRow[];
  restokList?: RestokJoined[];
  pesananList?: PesananPembelianAdminRow[];
  items?: BarangRow[];
  setRestokForm?: React.Dispatch<React.SetStateAction<FormRestokState>>;
  setShowRestokModal?: (val: boolean) => void;
  handleUbahStatusRestok?: (r: RestokJoined, nextStatus: string) => void;
  onBukaBayarPemasok?: (pesananId?: string) => void;
  selectedPesananId?: string;
  onSelectPesananId?: (id: string) => void;
  onOpenPenerimaan?: (pesananId?: string) => void;
  onOpenRetur?: (pesananId?: string) => void;
  readOnly?: boolean;
}

export function PanelRestokBarang({
  pesananList = [],
  onBukaBayarPemasok,
  selectedPesananId,
  onSelectPesananId,
  onOpenPenerimaan,
  onOpenRetur,
  readOnly = false,
}: PanelRestokBarangProps) {
  const [poPage, setPoPage] = useState(1);
  const [poPageSize, setPoPageSize] = useState(5);
  const [filterStatusBarang, setFilterStatusBarang] = useState("SEMUA");
  const [filterStatusBayar, setFilterStatusBayar] = useState("SEMUA");
  const [internalDetailId, setInternalDetailId] = useState("");
  const activeDetailId =
    selectedPesananId !== undefined ? selectedPesananId : internalDetailId;
  const setDetailId = (id: string) => {
    if (onSelectPesananId) {
      onSelectPesananId(id);
    } else {
      setInternalDetailId(id);
    }
  };
  const detailPesanan = activeDetailId
    ? pesananList.find((p) => p.id_pesanan === activeDetailId) || null
    : null;

  useEffect(() => {
    setPoPage(1);
  }, [pesananList.length, filterStatusBarang, filterStatusBayar]);

  useEffect(() => {
    if (!detailPesanan) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailId("");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailPesanan]);

  const filteredPesanan = pesananList.filter((p) => {
    const matchBrg =
      filterStatusBarang === "SEMUA" || p.status_barang === filterStatusBarang;
    const matchByr =
      filterStatusBayar === "SEMUA" || p.status_bayar === filterStatusBayar;
    return matchBrg && matchByr;
  });

  const pagedPesanan = filteredPesanan.slice(
    (poPage - 1) * poPageSize,
    poPage * poPageSize
  );

  if (readOnly) {
    if (detailPesanan) {
      const itemRetur = detailPesanan.detail_pesanan.find(
        (d) => Number(d.jumlah_retur || 0) > 0 || Boolean(d.foto_retur)
      );
      return (
        <div className="flex flex-col gap-5 print:hidden">
          {!onSelectPesananId && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDetailId("")}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali ke Laporan Pesanan</span>
                </Button>
                <StatusBadge status={detailPesanan.status_barang} />
                <StatusBadge status={detailPesanan.status_bayar} />
              </div>
              {detailPesanan.sisa_tagihan > 0 && onBukaBayarPemasok && (
                <Button
                  type="button"
                  onClick={() => {
                    const id = detailPesanan.id_pesanan;
                    setDetailId("");
                    onBukaBayarPemasok(id);
                  }}
                >
                  Bayar Tagihan Pemasok
                </Button>
              )}
            </div>
          )}

          <Card>
            <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2">
              <CardTitle>
                Ringkasan Pesanan {detailPesanan.no_pesanan}
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={detailPesanan.status_barang} />
                <StatusBadge status={detailPesanan.status_bayar} />
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="flex flex-col gap-1.5">
                <div>
                  <span className="text-[#64748B]">Pemasok: </span>
                  <strong className="text-[#1E293B]">
                    {detailPesanan.nama_pemasok}
                  </strong>
                </div>
                <div>
                  <span className="text-[#64748B]">Nama Sales: </span>
                  <span className="text-[#1E293B]">
                    {detailPesanan.nama_sales || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B]">Dibuat oleh: </span>
                  <span className="text-[#1E293B]">
                    {detailPesanan.nama_pembuat || "Pegawai Toko"} (
                    {new Date(detailPesanan.tanggal_pesan).toLocaleDateString(
                      "id-ID"
                    )}
                    )
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <div>
                  <span className="text-[#64748B]">Skema Pembayaran: </span>
                  <strong className="text-[#1E293B]">
                    {detailPesanan.jenis_bayar === "tempo"
                      ? "Termin / Tempo"
                      : "Kontan / Tunai"}
                  </strong>
                </div>
                <div>
                  <span className="text-[#64748B]">
                    Total Tagihan Terkunci:{" "}
                  </span>
                  <strong className="text-[#1E293B]">
                    Rp {detailPesanan.total.toLocaleString("id-ID")}
                  </strong>
                </div>
                <div>
                  <span className="text-[#64748B]">Sisa Hutang Pemasok: </span>
                  <strong className="text-[#DC2626]">
                    Rp {detailPesanan.sisa_tagihan.toLocaleString("id-ID")}
                  </strong>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                Daftar Barang, Harga Terkunci, &amp; Status Retur
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] font-semibold">
                      <th className="py-2.5 px-3">Kode</th>
                      <th className="py-2.5 px-3">Nama Barang</th>
                      <th className="py-2.5 px-3">Dipesan</th>
                      <th className="py-2.5 px-3">Diterima</th>
                      <th className="py-2.5 px-3">Harga Beli</th>
                      <th className="py-2.5 px-3">Subtotal</th>
                      <th className="py-2.5 px-3">Catatan Retur</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {detailPesanan.detail_pesanan.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-6 text-center text-[#64748B]"
                        >
                          Rincian item pesanan belum tercatat.
                        </td>
                      </tr>
                    ) : (
                      detailPesanan.detail_pesanan.map((d) => (
                        <tr key={d.id_detail_pesanan}>
                          <td className="py-2.5 px-3 font-mono font-semibold text-[#1E293B]">
                            {d.kode_barang}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-[#1E293B]">
                            {d.nama_barang}
                          </td>
                          <td className="py-2.5 px-3">
                            {d.jumlah_pesan} {d.nama_satuan}
                          </td>
                          <td className="py-2.5 px-3">
                            {d.jumlah_diterima} {d.nama_satuan}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            Rp {d.harga_beli.toLocaleString("id-ID")}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-[#1E293B] whitespace-nowrap">
                            Rp {d.subtotal.toLocaleString("id-ID")}
                          </td>
                          <td className="py-2.5 px-3">
                            {d.jumlah_retur > 0 ? (
                              <div className="flex flex-col gap-1">
                                <StatusBadge
                                  status="Rusak"
                                  tone="danger"
                                  className="min-w-0 px-2"
                                />
                                <span className="text-[#64748B]">
                                  {d.jumlah_retur} unit:{" "}
                                  {d.alasan_retur || "-"}
                                </span>
                              </div>
                            ) : (
                              <span className="text-[#64748B]">-</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Bukti Terima Surat Jalan</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-xs">
                <div>
                  No. Surat Jalan:{" "}
                  <strong className="text-[#1E293B]">
                    {detailPesanan.no_surat_jalan || "Belum diterima"}
                  </strong>
                </div>
                <div>
                  Pengantar:{" "}
                  <strong className="text-[#1E293B]">
                    {detailPesanan.nama_pengantar || "-"}
                  </strong>
                </div>
                {detailPesanan.keterangan_surat_jalan && (
                  <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-2.5 text-[#334155]">
                    {detailPesanan.keterangan_surat_jalan}
                  </div>
                )}
                {detailPesanan.foto_surat_jalan ? (
                  <a
                    href={detailPesanan.foto_surat_jalan}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#2563EB] font-semibold hover:underline truncate"
                  >
                    Lihat Foto Surat Jalan
                  </a>
                ) : (
                  <div className="text-[#64748B]">
                    Menunggu bukti foto surat jalan penerimaan barang di gudang.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Bukti Foto Retur Barang</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-xs">
                <div>
                  Status Retur:{" "}
                  <strong className="text-[#1E293B]">
                    {itemRetur
                      ? itemRetur.status_retur || "Menunggu Pengganti"
                      : "Tidak ada retur"}
                  </strong>
                </div>
                {itemRetur ? (
                  <>
                    <div className="text-[#64748B]">
                      Alasan: {itemRetur.alasan_retur || "-"}
                    </div>
                    {itemRetur.foto_retur ? (
                      <a
                        href={itemRetur.foto_retur}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#2563EB] font-semibold hover:underline truncate"
                      >
                        Lihat Foto Retur Barang
                      </a>
                    ) : (
                      <div className="text-[#64748B]">
                        Foto retur belum dilampirkan.
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-[#64748B]">
                    Seluruh barang pesanan dalam kondisi baik.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>
                Jadwal Pembayaran Pemasok (
                {detailPesanan.jenis_bayar === "tempo" ? "Termin" : "Kontan"})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] font-semibold">
                      <th className="py-2.5 px-3">Termin / Tahap</th>
                      <th className="py-2.5 px-3">Jatuh Tempo</th>
                      <th className="py-2.5 px-3">Nominal</th>
                      <th className="py-2.5 px-3">Tanggal Bayar</th>
                      <th className="py-2.5 px-3">Keterangan</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {detailPesanan.jadwal_bayar.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-5 text-center text-[#64748B]"
                        >
                          Belum ada catatan termin pembayaran pemasok.
                        </td>
                      </tr>
                    ) : (
                      detailPesanan.jadwal_bayar.map((j) => (
                        <tr key={j.id_pembayaran_pemasok}>
                          <td className="py-2.5 px-3 font-semibold text-[#1E293B]">
                            Termin {j.termin_ke || 1}
                          </td>
                          <td className="py-2.5 px-3 text-[#64748B]">
                            {j.tanggal_jatuh_tempo || "-"}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-[#1E293B] whitespace-nowrap">
                            Rp {j.nominal.toLocaleString("id-ID")}
                          </td>
                          <td className="py-2.5 px-3 text-[#64748B]">
                            {j.tanggal_bayar
                              ? new Date(j.tanggal_bayar).toLocaleDateString(
                                  "id-ID"
                                )
                              : "-"}
                          </td>
                          <td className="py-2.5 px-3 text-[#64748B]">
                            {j.keterangan || "-"}
                          </td>
                          <td className="py-2.5 px-3">
                            <StatusBadge status={j.status || "belum_lunas"} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return (
      <Card className="print:hidden">
        <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3">
          <CardTitle>Daftar Pesanan Pembelian dari Toko</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <CustomSelect
              value={filterStatusBarang}
              onChange={(e) => setFilterStatusBarang(e.target.value)}
              aria-label="Status barang pesanan"
              className="w-48"
            >
              <option value="SEMUA">Semua Status Barang</option>
              <option value="menunggu">Menunggu Barang</option>
              <option value="retur">Menunggu Pengganti</option>
              <option value="sebagian_diterima">Sebagian Diterima</option>
              <option value="diterima">Selesai</option>
            </CustomSelect>
            <CustomSelect
              value={filterStatusBayar}
              onChange={(e) => setFilterStatusBayar(e.target.value)}
              aria-label="Status bayar pesanan"
              className="w-44"
            >
              <option value="SEMUA">Semua Status Bayar</option>
              <option value="belum_lunas">Belum Lunas</option>
              <option value="sebagian">Sebagian</option>
              <option value="lunas">Lunas</option>
            </CustomSelect>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredPesanan.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              Tidak ada pesanan pembelian yang sesuai dengan saringan ini.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold text-[#64748B]">
                      <th className="py-2.5 px-2.5 whitespace-nowrap">
                        No. Pesanan
                      </th>
                      <th className="py-2.5 px-2.5 whitespace-nowrap">
                        Tanggal
                      </th>
                      <th className="py-2.5 px-2.5">Pemasok &amp; Sales</th>
                      <th className="py-2.5 px-2.5">Skema</th>
                      <th className="py-2.5 px-2.5 whitespace-nowrap">Total</th>
                      <th className="py-2.5 px-2.5">Status Barang</th>
                      <th className="py-2.5 px-2.5">Status Bayar</th>
                      <th className="py-2.5 px-2.5 text-right whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {pagedPesanan.map((p) => (
                      <tr key={p.id_pesanan} className="hover:bg-[#F8FAFC]">
                        <td className="py-2.5 px-2.5 font-mono text-[11px] font-semibold text-[#1E293B] whitespace-nowrap">
                          {p.no_pesanan}
                        </td>
                        <td className="py-2.5 px-2.5 text-[#64748B] whitespace-nowrap">
                          {new Date(p.tanggal_pesan).toLocaleDateString(
                            "id-ID"
                          )}
                        </td>
                        <td className="py-2.5 px-2.5 max-w-[175px]">
                          <div className="font-semibold text-[#1E293B] truncate">
                            {p.nama_pemasok}
                          </div>
                          <div className="text-[11px] text-[#64748B] truncate">
                            Sales: {p.nama_sales || "-"}
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                          <StatusBadge
                            status={
                              p.jenis_bayar === "tempo" ? "Termin" : "Kontan"
                            }
                            className="min-w-0 px-2.5"
                          />
                        </td>
                        <td className="py-2.5 px-2.5 font-semibold text-[#1E293B] whitespace-nowrap">
                          Rp {p.total.toLocaleString("id-ID")}
                        </td>
                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                          <StatusBadge
                            status={p.status_barang}
                            className="min-w-0 px-2.5"
                          />
                        </td>
                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                          <StatusBadge
                            status={p.status_bayar}
                            className="min-w-[8rem] px-2.5"
                          />
                        </td>
                        <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDetailId(p.id_pesanan)}
                          >
                            Rincian Pesanan
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <TablePagination
                currentPage={poPage}
                totalItems={filteredPesanan.length}
                pageSize={poPageSize}
                onPageChange={setPoPage}
                onPageSizeChange={setPoPageSize}
                pageSizeOptions={[5, 10, 25]}
                itemLabel="pesanan"
              />
            </>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6 print:hidden">
      <Card>
        <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3">
          <CardTitle>Daftar Pesanan Pembelian ke Pemasok</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <CustomSelect
              value={filterStatusBarang}
              onChange={(e) => setFilterStatusBarang(e.target.value)}
              aria-label="Saring status barang pesanan"
              className="w-48"
            >
              <option value="SEMUA">Semua Status Barang</option>
              <option value="menunggu">Menunggu Barang</option>
              <option value="sebagian_diterima">Sebagian Diterima</option>
              <option value="retur">Menunggu Pengganti</option>
              <option value="diterima">Selesai</option>
            </CustomSelect>
            <CustomSelect
              value={filterStatusBayar}
              onChange={(e) => setFilterStatusBayar(e.target.value)}
              aria-label="Saring status bayar pesanan"
              className="w-48"
            >
              <option value="SEMUA">Semua Status Bayar</option>
              <option value="belum_lunas">Belum Lunas</option>
              <option value="sebagian">Sebagian</option>
              <option value="lunas">Lunas</option>
            </CustomSelect>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredPesanan.length === 0 ? (
            <div className="p-6 text-center text-sm text-[#64748B]">
              Tidak ada pesanan pembelian yang cocok dengan saringan.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                      <th className="py-3 px-4 whitespace-nowrap">
                        No. Pesanan
                      </th>
                      <th className="py-3 px-4">Pemasok &amp; Sales</th>
                      <th className="py-3 px-4">Daftar Barang</th>
                      <th className="py-3 px-4">Skema</th>
                      <th className="py-3 px-4 whitespace-nowrap">
                        Total Terkunci
                      </th>
                      <th className="py-3 px-4">Status Barang</th>
                      <th className="py-3 px-4">Status Bayar</th>
                      <th className="py-3 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {pagedPesanan.map((p) => {
                      const ringkasan = p.detail_pesanan
                        .map(
                          (d) =>
                            `${d.jumlah_pesan} ${d.nama_satuan} ${d.nama_barang}`
                        )
                        .join(", ");
                      return (
                        <tr key={p.id_pesanan} className="hover:bg-[#F8FAFC]">
                          <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">
                            <div className="font-bold text-[#1E293B]">
                              {p.no_pesanan}
                            </div>
                            <div className="text-[#64748B]">
                              {new Date(p.tanggal_pesan).toLocaleDateString(
                                "id-ID"
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 min-w-[160px]">
                            <div className="font-semibold text-[#1E293B]">
                              {p.nama_pemasok}
                            </div>
                            <div className="text-xs text-[#64748B]">
                              Sales: {p.nama_sales || "-"}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#334155] max-w-[240px]">
                            {ringkasan || "-"}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <StatusBadge
                              status={
                                p.jenis_bayar === "tempo" ? "Termin" : "Kontan"
                              }
                            />
                          </td>
                          <td className="py-3 px-4 font-bold text-[#1E293B] whitespace-nowrap">
                            Rp {p.total.toLocaleString("id-ID")}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <StatusBadge status={p.status_barang} />
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <StatusBadge status={p.status_bayar} />
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {p.status_barang !== "diterima" ? (
                              <Button
                                size="sm"
                                onClick={() => onOpenPenerimaan?.(p.id_pesanan)}
                              >
                                Terima Barang
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onOpenRetur?.(p.id_pesanan)}
                              >
                                Retur ke Sales
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <TablePagination
                currentPage={poPage}
                totalItems={filteredPesanan.length}
                pageSize={poPageSize}
                onPageChange={setPoPage}
                onPageSizeChange={setPoPageSize}
                pageSizeOptions={[5, 10, 25]}
                itemLabel="pesanan pembelian"
              />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
