"use client";

import { useState, useEffect } from "react";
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
import { Barcode, Edit3, Ban, CheckCircle2, AlertTriangle, X } from "lucide-react";
import type { BarangRow } from "../layanan-barang";

export type FilterKondisiStok = "semua" | "menipis" | "aktif" | "nonaktif";

interface TabelKatalogBarangProps {
  search: string;
  setSearch: (val: string) => void;
  selectedCategory: string;
  setSelectedCategory: (val: string) => void;
  categories: string[];
  filterStok: FilterKondisiStok;
  setFilterStok: (val: FilterKondisiStok) => void;
  lowStockCount: number;
  loading: boolean;
  submitting?: boolean;
  filtered: BarangRow[];
  setBarcodeItem: (item: BarangRow | null) => void;
  openEditModal: (item: BarangRow) => void;
  handleToggleStatusBarang: (
    item: BarangRow
  ) => Promise<"aktif" | "nonaktif" | null>;
  readOnly?: boolean;
}

export function TabelKatalogBarang({
  search,
  setSearch,
  selectedCategory,
  setSelectedCategory,
  categories,
  filterStok,
  setFilterStok,
  lowStockCount,
  loading,
  submitting = false,
  filtered,
  setBarcodeItem,
  openEditModal,
  handleToggleStatusBarang,
  readOnly = false,
}: TabelKatalogBarangProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [confirmToggleItem, setConfirmToggleItem] = useState<BarangRow | null>(
    null
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategory, filterStok, filtered.length]);

  useEffect(() => {
    if (!confirmToggleItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) setConfirmToggleItem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmToggleItem, submitting]);

  const startIndex = (currentPage - 1) * pageSize;
  const pagedItems = filtered.slice(startIndex, startIndex + pageSize);

  return (
    <>
      <Card className="print:hidden">
      <CardHeader className="border-b border-[#E2E8F0]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_200px_200px] items-center gap-3 w-full">
          <SearchField
            placeholder="Cari nama, kode barang, atau nomor barcode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:col-span-2 lg:col-span-1"
          />
          <CustomSelect
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Saring kategori barang"
            className="w-full"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "SEMUA" || cat === "Semua"
                  ? "Semua Kategori"
                  : cat}
              </option>
            ))}
          </CustomSelect>
          <CustomSelect
            value={filterStok}
            onChange={(e) =>
              setFilterStok(e.target.value as FilterKondisiStok)
            }
            aria-label="Saring kondisi stok"
            className="w-full"
          >
            <option value="semua">Semua Kondisi Stok</option>
            <option value="menipis">Stok Menipis ({lowStockCount})</option>
            <option value="aktif">Barang Aktif Dijual</option>
            <option value="nonaktif">Barang Nonaktif</option>
          </CustomSelect>
        </div>
      </CardHeader>
      <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              Memuat data barang...
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                      <th className="py-3 px-4">Kode &amp; Barcode</th>
                      <th className="py-3 px-4">Nama Barang</th>
                      <th className="py-3 px-4">Harga Beli &amp; Modal</th>
                      <th className="py-3 px-4">
                        {readOnly
                          ? "Harga Jual Awal (+30%)"
                          : "Satuan Jual (+30%)"}
                      </th>
                      <th className="py-3 px-4">
                        {readOnly ? "Jumlah Stok" : "Stok Terkini"}
                      </th>
                      <th className="py-3 px-4">Status</th>
                      {!readOnly && (
                        <th className="py-3 px-4 text-right">Aksi</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-sm">
                    {pagedItems.length === 0 ? (
                      <tr>
                        <td
                          colSpan={readOnly ? 6 : 7}
                          className="py-8 text-center text-sm text-[#64748B]"
                        >
                          Tidak ada barang yang cocok dengan saringan pencarian.
                        </td>
                      </tr>
                    ) : (
                      pagedItems.map((item) => {
                        const hargaBeli =
                          Number(item.harga_beli) || Number(item.harga_modal) || 0;
                        const hargaModal =
                          Number(item.harga_modal) ||
                          hargaBeli ||
                          Math.round(Number(item.harga) / 1.3);
                        const hargaJual = Number(item.harga);
                        const isLow = item.stok <= item.stok_minimum;
                        const isNonaktif = item.status === "nonaktif";
                        const stokStatus = isNonaktif
                          ? "nonaktif"
                          : Number(item.stok) <= 0
                            ? "habis"
                            : isLow
                              ? "menipis"
                              : "aman";
                        const satuanList =
                          item.satuan_barang && item.satuan_barang.length > 0
                            ? item.satuan_barang
                            : [
                                {
                                  id_satuan_barang: "def",
                                  nama_satuan: item.satuan_dasar,
                                  harga_jual_awal: hargaJual,
                                  margin_persen: 30,
                                },
                              ];

                        return (
                          <tr key={item.id} className="hover:bg-[#F8FAFC]">
                            <td className="py-3 px-4 font-mono whitespace-nowrap">
                              <div className="text-xs font-bold text-[#1E293B]">
                                {item.kode_barang}
                              </div>
                              <div className="text-xs text-[#64748B]">
                                {item.barcode || "-"}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-[#1E293B]">
                                {item.nama}
                              </div>
                              <div className="text-xs text-[#64748B]">
                                {item.kategori}
                                {!readOnly &&
                                  ` / ${item.barcode_fisik ? "Label Kemasan" : "Katalog Meja Kasir"}`}
                              </div>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="text-xs font-medium text-[#1E293B]">
                                Rp {hargaBeli.toLocaleString("id-ID")} /{" "}
                                {item.satuan_pembelian || item.satuan_dasar}
                              </div>
                              <div className="text-xs text-[#64748B]">
                                Modal: Rp {hargaModal.toLocaleString("id-ID")} /{" "}
                                {item.satuan_dasar}
                              </div>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              {readOnly ? (
                                <>
                                  <strong className="text-[#1E293B]">
                                    Rp {hargaJual.toLocaleString("id-ID")}
                                  </strong>{" "}
                                  <span className="text-xs text-[#64748B]">
                                    / {item.satuan_dasar}
                                  </span>
                                </>
                              ) : (
                                <div className="flex flex-col gap-0.5 text-xs">
                                  {satuanList.map((s) => (
                                    <div key={s.id_satuan_barang}>
                                      <strong className="text-[#1E293B]">
                                        {s.nama_satuan}
                                      </strong>
                                      :{" "}
                                      <span>
                                        Rp{" "}
                                        {Number(
                                          s.harga_jual_awal
                                        ).toLocaleString("id-ID")}
                                      </span>
                                      <span className="text-[#64748B] ml-1">
                                        (+{Number(s.margin_persen ?? 30)}%)
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="font-bold text-[#1E293B]">
                                {item.stok} {item.satuan_dasar}
                              </div>
                              <div className="text-xs text-[#64748B]">
                                Batas Min: {item.stok_minimum}{" "}
                                {item.satuan_dasar}
                              </div>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <StatusBadge status={stokStatus} />
                            </td>
                            {!readOnly && (
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    title="Cetak Label Barcode"
                                    aria-label={`Cetak barcode ${item.nama}`}
                                    onClick={() => setBarcodeItem(item)}
                                    className="h-9 w-9 inline-flex items-center justify-center text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-lg cursor-pointer"
                                  >
                                    <Barcode className="w-4 h-4" />
                                  </button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    aria-label={`Ubah ${item.nama}`}
                                    onClick={() => openEditModal(item)}
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    <span>Ubah</span>
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    aria-label={`${isNonaktif ? "Aktifkan" : "Nonaktifkan"} ${item.nama}`}
                                    onClick={() => setConfirmToggleItem(item)}
                                    className={
                                      isNonaktif
                                        ? "text-[#15803D] border-[#BBF7D0] hover:bg-[#F0FDF4]"
                                        : "text-[#B91C1C] border-[#FECACA] hover:bg-[#FEF2F2]"
                                    }
                                  >
                                    {isNonaktif ? (
                                      <>
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        <span>Aktifkan</span>
                                      </>
                                    ) : (
                                      <>
                                        <Ban className="w-3.5 h-3.5" />
                                        <span>Nonaktifkan</span>
                                      </>
                                    )}
                                  </Button>
                                </div>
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
                currentPage={currentPage}
                totalItems={filtered.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
                pageSizeOptions={[5, 10, 25]}
                itemLabel="barang"
              />
            </>
          )}
        </CardContent>
      </Card>

      {confirmToggleItem && (() => {
        const akanDiaktifkan = confirmToggleItem.status === "nonaktif";
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="toggle-barang-title"
            onClick={() => {
              if (!submitting) setConfirmToggleItem(null);
            }}
          >
            <div
              className="bg-white rounded-xl max-w-md w-full p-5 shadow-xl border border-[#E2E8F0] flex flex-col gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 ${
                      akanDiaktifkan
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    {akanDiaktifkan ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h3
                      id="toggle-barang-title"
                      className="font-bold text-base text-[#1E293B]"
                    >
                      {akanDiaktifkan
                        ? "Aktifkan Kembali Barang?"
                        : "Nonaktifkan Barang?"}
                    </h3>
                    <p className="text-sm text-[#475569] mt-1">
                      {akanDiaktifkan ? (
                        <>
                          Apakah Anda yakin ingin mengaktifkan kembali barang{" "}
                          <span className="font-semibold text-[#1E293B]">
                            &ldquo;{confirmToggleItem.kode_barang} -{" "}
                            {confirmToggleItem.nama}&rdquo;
                          </span>
                          ? Barang akan kembali tersedia untuk dijual.
                        </>
                      ) : (
                        <>
                          Apakah Anda yakin ingin menonaktifkan barang{" "}
                          <span className="font-semibold text-[#1E293B]">
                            &ldquo;{confirmToggleItem.kode_barang} -{" "}
                            {confirmToggleItem.nama}&rdquo;
                          </span>
                          ? Data riwayat transaksi tetap tersimpan dan barang
                          tidak ditawarkan sebagai stok aktif.
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Tutup dialog"
                  onClick={() => {
                    if (!submitting) setConfirmToggleItem(null);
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
                  onClick={() => setConfirmToggleItem(null)}
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  variant={akanDiaktifkan ? "default" : "destructive"}
                  disabled={submitting}
                  onClick={async () => {
                    const target = confirmToggleItem;
                    await handleToggleStatusBarang(target);
                    setConfirmToggleItem(null);
                  }}
                >
                  {submitting
                    ? "Memproses..."
                    : akanDiaktifkan
                      ? "Ya, Aktifkan"
                      : "Ya, Nonaktifkan"}
                </Button>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
}
