"use client";

import { useState, useEffect, useMemo } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Label,
  SearchField,
  CustomSelect,
  TablePagination,
} from "@/components/ui";
import { Check, Info } from "lucide-react";
import { renderCode128SVG, type BarangRow } from "../layanan-barang";

interface FormBatasStokCardProps {
  items: BarangRow[];
  submitting: boolean;
  onSaveBatasStok: (barang: BarangRow, stokMinimum: number) => Promise<void>;
}

export function FormBatasStokCard({
  items,
  submitting,
  onSaveBatasStok,
}: FormBatasStokCardProps) {
  const [selectedId, setSelectedId] = useState(items[0]?.id || "");
  const [minBaru, setMinBaru] = useState("20");
  const [rowDrafts, setRowDrafts] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  useEffect(() => {
    if (!selectedId && items[0]?.id) {
      setSelectedId(items[0].id);
    }
  }, [selectedId, items]);

  const hampirHabisCount = useMemo(
    () => items.filter((b) => Number(b.stok) <= Number(b.stok_minimum)).length,
    [items]
  );

  const paged = items.slice((page - 1) * pageSize, page * pageSize);

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = items.find((b) => b.id === selectedId) || items[0];
    if (!target) return;
    await onSaveBatasStok(target, Number(minBaru || 1));
  };

  return (
    <div className="flex flex-col gap-6 print:hidden">
      <Card>
        <CardHeader className="border-b border-[#E2E8F0] flex flex-wrap flex-row items-center justify-between gap-2">
          <CardTitle>Tetapkan Batas Stok Minimum Barang</CardTitle>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border border-dashed border-[#CBD5E1] text-[#475569]">
            {hampirHabisCount} Barang di Bawah Batas
          </span>
        </CardHeader>
        <CardContent className="p-6">
          <form
            onSubmit={handleSubmitForm}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1.4fr_auto] gap-4 items-end"
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-bst-barang">Pilih Barang</Label>
              <CustomSelect
                id="f-bst-barang"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full"
              >
                {items.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.kode_barang} - {b.nama} (Min saat ini: {b.stok_minimum}{" "}
                    {b.satuan_dasar})
                  </option>
                ))}
              </CustomSelect>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-bst-min">Batas Stok Minimum Baru</Label>
              <Input
                id="f-bst-min"
                type="number"
                min={1}
                value={minBaru}
                onChange={(e) => setMinBaru(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#1E293B]">
                Peringatan Otomatis
              </span>
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#475569]">
                Notifikasi dikirim saat stok mencapai batas ini.
              </div>
            </div>
            <div>
              <Button type="submit" disabled={submitting} className="w-full">
                <Check className="w-4 h-4" />
                <span>Simpan Batas Stok</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-[#E2E8F0]">
          <CardTitle>Daftar Batas Stok Minimum Seluruh Barang</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                  <th className="py-3 px-4">Kode</th>
                  <th className="py-3 px-4">Nama Barang</th>
                  <th className="py-3 px-4">Stok Terkini</th>
                  <th className="py-3 px-4">Batas Stok Minimum</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {paged.map((b) => {
                  const isLow = Number(b.stok) <= Number(b.stok_minimum);
                  const draftVal =
                    rowDrafts[b.id] !== undefined
                      ? rowDrafts[b.id]
                      : String(b.stok_minimum);
                  return (
                    <tr key={b.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4 font-mono text-xs font-bold text-[#1E293B] whitespace-nowrap">
                        {b.kode_barang}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#1E293B]">
                        {b.nama}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-[#475569]">
                        {b.stok} {b.satuan_dasar}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Input
                            id={`min-stok-${b.id}`}
                            type="number"
                            min={1}
                            value={draftVal}
                            onChange={(e) =>
                              setRowDrafts((prev) => ({
                                ...prev,
                                [b.id]: e.target.value,
                              }))
                            }
                            aria-label={`Batas minimum ${b.nama}`}
                            className="w-24"
                          />
                          <span className="text-xs text-[#64748B]">
                            {b.satuan_dasar}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusBadge
                          status={
                            Number(b.stok) <= 0
                              ? "habis"
                              : isLow
                                ? "menipis"
                                : "aman"
                          }
                        />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <Button
                          size="sm"
                          disabled={submitting}
                          onClick={() =>
                            onSaveBatasStok(b, Number(draftVal || 1))
                          }
                        >
                          Simpan Batas
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <TablePagination
            currentPage={page}
            totalItems={items.length}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[6, 12, 24]}
            itemLabel="barang"
          />
        </CardContent>
      </Card>
    </div>
  );
}

export function BarcodeGraphic({
  value,
  height = 36,
  barScale = 1.6,
}: {
  value: string;
  height?: number;
  barScale?: number;
}) {
  const segments = renderCode128SVG(value);
  let cursor = 0;
  const rects: Array<{ key: string; x: number; w: number }> = [];
  for (const seg of segments) {
    const w = seg.width * barScale;
    if (seg.color === "black") {
      rects.push({ key: seg.key, x: cursor, w });
    }
    cursor += w;
  }
  const totalWidth = Math.max(1, Math.ceil(cursor));
  return (
    <svg
      width={totalWidth}
      height={height}
      viewBox={`0 0 ${totalWidth} ${height}`}
      role="img"
      aria-label={`Barcode ${value}`}
      className="max-w-full"
    >
      {rects.map((r) => (
        <rect
          key={r.key}
          x={r.x}
          y={0}
          width={r.w}
          height={height}
          fill="#0F172A"
        />
      ))}
    </svg>
  );
}

interface CetakBarcodeMassalCardProps {
  items: BarangRow[];
  categories: string[];
}

export function CetakBarcodeMassalCard({
  items,
  categories,
}: CetakBarcodeMassalCardProps) {
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("SEMUA");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((b) => {
      const mKat = kategori === "SEMUA" || b.kategori === kategori;
      const mQ =
        !q ||
        b.nama.toLowerCase().includes(q) ||
        b.kode_barang.toLowerCase().includes(q) ||
        (b.barcode || "").toLowerCase().includes(q);
      return mKat && mQ;
    });
  }, [items, search, kategori]);

  useEffect(() => {
    setPage(1);
  }, [search, kategori, filtered.length]);

  const mejaKasir = filtered.filter((b) => !b.barcode_fisik);
  const produkFisik = filtered.filter((b) => b.barcode_fisik);
  const pagedProdukFisik = produkFisik.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const renderCard = (b: BarangRow, tipeLabel: string) => {
    const codeVal = b.barcode || b.kode_barang;
    return (
      <div
        key={b.id}
        className="rounded-lg border border-[#E2E8F0] bg-white p-3.5 text-center flex flex-col items-center gap-1 break-inside-avoid"
      >
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
          CV KURNIA MANDIRI &middot; {tipeLabel}
        </div>
        <div className="font-bold text-sm text-[#1E293B] line-clamp-1">
          {b.nama}
        </div>
        <div className="my-1.5 flex items-center justify-center">
          <BarcodeGraphic value={codeVal} height={36} barScale={1.6} />
        </div>
        <div className="font-mono text-xs text-[#475569]">
          {codeVal} ({b.kode_barang})
        </div>
        <div className="text-sm font-bold text-[#1E293B]">
          Rp {Number(b.harga).toLocaleString("id-ID")} / {b.satuan_dasar}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] p-3.5 flex items-start gap-2.5 text-xs text-[#1E293B] print:hidden">
        <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <div>
          <strong>Perangkat Scan &amp; Printer Thermal Siap:</strong> Klik{" "}
          <strong>Cetak &amp; Tempel Label</strong> di kanan atas untuk
          mencetak stiker label barcode maupun daftar barcode meja kasir, lalu
          arahkan kursor ke kolom cari pada POS atau Barang Keluar saat memindai
          barcode (otomatis masuk daftar saat <code>Enter</code>).
        </div>
      </div>

      <Card className="print:hidden">
        <CardHeader className="border-b border-[#E2E8F0]">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_220px] gap-3 items-center w-full">
            <SearchField
              placeholder="Cari nama barang, kode, atau barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full"
            />
            <CustomSelect
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              aria-label="Saring kategori label barcode"
              className="w-full"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === "SEMUA" || c === "Semua" ? "Semua Kategori" : c}
                </option>
              ))}
            </CustomSelect>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader className="border-b border-[#E2E8F0]">
          <CardTitle>
            Daftar Barcode Meja Kasir (Material Curah Tanpa Kemasan) (
            {mejaKasir.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          {mejaKasir.length === 0 ? (
            <p className="text-sm text-[#64748B] text-center py-6">
              Tidak ada material curah meja kasir sesuai saringan.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {mejaKasir.map((b) => renderCard(b, "KATALOG MEJA KASIR"))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-[#E2E8F0]">
          <CardTitle>
            Stiker Label Barcode Kemasan Produk ({produkFisik.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          {produkFisik.length === 0 ? (
            <p className="text-sm text-[#64748B] text-center py-6">
              Tidak ada label produk fisik sesuai saringan.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {pagedProdukFisik.map((b) => renderCard(b, "LABEL PRODUK"))}
              </div>
              <div className="mt-4 print:hidden">
                <TablePagination
                  currentPage={page}
                  totalItems={produkFisik.length}
                  pageSize={pageSize}
                  onPageChange={setPage}
                  onPageSizeChange={setPageSize}
                  pageSizeOptions={[12, 24, 60]}
                  itemLabel="label produk"
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
