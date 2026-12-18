"use client";

import { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  SearchField,
  CustomSelect,
  Button,
} from "@/components/ui";
import { Plus, Info, X } from "lucide-react";
import type { BarangRow, CartItem } from "../layanan-transaksi";

interface KatalogPosProps {
  searchProduk: string;
  setSearchProduk: (val: string) => void;
  kategoriProduk: string;
  setKategoriProduk: (val: string) => void;
  categories: string[];
  loading: boolean;
  filteredProducts: BarangRow[];
  cart: CartItem[];
  addToCart: (item: BarangRow) => void;
  onCariAlternatif?: (kategori: string) => void;
}

export function KatalogPos({
  searchProduk,
  setSearchProduk,
  kategoriProduk,
  setKategoriProduk,
  categories,
  loading,
  filteredProducts,
  cart,
  addToCart,
  onCariAlternatif,
}: KatalogPosProps) {
  const [altTarget, setAltTarget] = useState<BarangRow | null>(null);
  const [scanFeedback, setScanFeedback] = useState<string | null>(null);

  const handleKlikAlternatif = (item: BarangRow) => {
    setAltTarget(item);
    onCariAlternatif?.(item.kategori);
  };

  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = searchProduk.trim().toLowerCase();
    if (!raw) return;
    const exactMatch =
      filteredProducts.find(
        (b) =>
          (b.barcode || "").toLowerCase() === raw ||
          b.kode_barang.toLowerCase() === raw
      ) || (filteredProducts.length === 1 ? filteredProducts[0] : null);

    if (!exactMatch) return;
    if (Number(exactMatch.stok) <= 0) {
      setScanFeedback(`Stok "${exactMatch.nama}" habis.`);
      return;
    }
    addToCart(exactMatch);
    setScanFeedback(
      `Scan berhasil: ${exactMatch.kode_barang} - ${exactMatch.nama}`
    );
    setSearchProduk("");
  };

  return (
    <div className="lg:col-span-7 flex flex-col">
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-3 border-b border-[#E2E8F0]">
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Pilih Barang</CardTitle>
            <span className="text-xs font-medium text-[#64748B]">
              {filteredProducts.length} Produk
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] items-center gap-2.5 mt-2">
            <form onSubmit={handleScanSubmit} className="w-full">
              <SearchField
                placeholder="Pindai barcode (Enter) atau cari nama / kode barang..."
                value={searchProduk}
                onChange={(e) => {
                  setSearchProduk(e.target.value);
                  if (scanFeedback) setScanFeedback(null);
                }}
                className="w-full"
              />
            </form>
            <CustomSelect
              value={kategoriProduk}
              onChange={(e) => {
                setKategoriProduk(e.target.value);
                setAltTarget(null);
              }}
              aria-label="Filter kategori barang"
              className="w-full"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "SEMUA" ? "Semua Kategori" : cat}
                </option>
              ))}
            </CustomSelect>
          </div>
        </CardHeader>
        <CardContent className="flex-1 max-h-[560px] overflow-y-auto pt-4 flex flex-col gap-3">
          {scanFeedback && (
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-emerald-200 bg-emerald-50 text-xs text-emerald-800">
              <span className="font-medium">{scanFeedback}</span>
              <button
                type="button"
                onClick={() => setScanFeedback(null)}
                className="text-xs font-semibold underline cursor-pointer"
              >
                Tutup
              </button>
            </div>
          )}
          {altTarget && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] text-xs text-[#1E293B]">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>
                  Alternatif untuk <strong>{altTarget.nama}</strong> (Kategori:{" "}
                  <strong>{altTarget.kategori}</strong>)
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAltTarget(null);
                  setKategoriProduk("SEMUA");
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Tampilkan Semua</span>
              </button>
            </div>
          )}

          {loading ? (
            <p className="text-sm text-[#64748B] py-8 text-center">
              Memuat katalog barang...
            </p>
          ) : filteredProducts.length === 0 ? (
            <p className="text-sm text-[#64748B] py-8 text-center">
              Tidak ada barang yang cocok dengan pencarian.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredProducts.slice(0, 60).map((item) => {
                const inCart = cart.find((c) => c.barang.id === item.id);
                const stokHabis = item.stok <= 0;

                if (stokHabis) {
                  return (
                    <div
                      key={item.id}
                      className="text-left p-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#64748B]">
                            {item.kode_barang}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded font-semibold bg-red-50 text-[#DC2626] border border-red-200">
                            Stok Habis
                          </span>
                        </div>
                        <p className="font-semibold text-[#64748B] text-sm mt-1.5 line-clamp-1">
                          {item.nama}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
                        <span className="text-sm font-semibold text-[#64748B]">
                          Rp {Number(item.harga).toLocaleString("id-ID")}
                        </span>
                        {onCariAlternatif && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleKlikAlternatif(item)}
                          >
                            Tawarkan Alternatif
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={item.id}
                    className={`text-left p-3.5 rounded-lg border transition flex flex-col justify-between gap-2.5 ${
                      inCart
                        ? "border-[#2563EB] bg-[#EFF6FF]"
                        : "border-[#E2E8F0] bg-white hover:border-[#2563EB]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#1D4ED8]">
                          {item.kode_barang}
                        </span>
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
                            item.stok <= item.stok_min
                              ? "bg-[#FEF3C7] text-[#92400E]"
                              : "bg-[#F1F5F9] text-[#64748B]"
                          }`}
                        >
                          Stok: {item.stok} {item.satuan}
                        </span>
                      </div>
                      <p className="font-semibold text-[#1E293B] text-sm mt-1.5 line-clamp-1">
                        {item.nama}
                      </p>
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="text-base font-bold text-[#1E293B]">
                          Rp {Number(item.harga).toLocaleString("id-ID")}
                        </span>
                        <span className="text-xs text-[#64748B]">
                          / {item.satuan}
                        </span>
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={inCart ? "default" : "outline"}
                      onClick={() => addToCart(item)}
                      className="w-full"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {inCart
                          ? `Tambah Lagi (${inCart.jumlah}x)`
                          : "Tambah ke Keranjang"}
                      </span>
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
