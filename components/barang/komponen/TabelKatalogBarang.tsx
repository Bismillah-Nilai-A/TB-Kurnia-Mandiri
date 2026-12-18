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
} from "@/components/ui";
import { Barcode, Edit3, Trash2 } from "lucide-react";
import type { BarangRow } from "../layanan-barang";

interface TabelKatalogBarangProps {
  search: string;
  setSearch: (val: string) => void;
  selectedCategory: string;
  setSelectedCategory: (val: string) => void;
  categories: string[];
  filterStok: "semua" | "menipis";
  setFilterStok: (val: "semua" | "menipis") => void;
  lowStockCount: number;
  loading: boolean;
  filtered: BarangRow[];
  setBarcodeItem: (item: BarangRow | null) => void;
  openEditModal: (item: BarangRow) => void;
  handleDeleteBarang: (item: BarangRow) => void;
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
  filtered,
  setBarcodeItem,
  openEditModal,
  handleDeleteBarang,
  readOnly = false,
}: TabelKatalogBarangProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategory, filterStok, filtered.length]);

  const startIndex = (currentPage - 1) * pageSize;
  const pagedItems = filtered.slice(startIndex, startIndex + pageSize);

  return (
    <Card className="print:hidden overflow-hidden">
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
              setFilterStok(e.target.value as "semua" | "menipis")
            }
            aria-label="Saring kondisi stok"
            className="w-full"
          >
            <option value="semua">Semua Kondisi Stok</option>
            <option value="menipis">Stok Menipis ({lowStockCount})</option>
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
                        const stokStatus =
                          Number(item.stok) <= 0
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
                                <div className="inline-flex items-center justify-end gap-1">
                                  <button
                                    type="button"
                                    title="Cetak Label Barcode"
                                    aria-label={`Cetak barcode ${item.nama}`}
                                    onClick={() => setBarcodeItem(item)}
                                    className="h-9 w-9 inline-flex items-center justify-center text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-lg cursor-pointer"
                                  >
                                    <Barcode className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    title="Ubah Barang"
                                    aria-label={`Ubah ${item.nama}`}
                                    onClick={() => openEditModal(item)}
                                    className="h-9 w-9 inline-flex items-center justify-center text-[#64748B] hover:text-[#92400E] hover:bg-[#FEF3C7] rounded-lg cursor-pointer"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    title="Hapus Barang"
                                    aria-label={`Hapus ${item.nama}`}
                                    onClick={() => handleDeleteBarang(item)}
                                    className="h-9 w-9 inline-flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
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
  );
}
