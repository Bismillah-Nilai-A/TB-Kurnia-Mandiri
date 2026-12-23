"use client";

import { useState, useEffect } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Label,
  CustomSelect,
  CustomDatePicker,
  TablePagination,
} from "@/components/ui";
import { ArrowLeft, Banknote, Check } from "lucide-react";
import type { TagihanPemasokRow } from "../layanan-barang";

interface TabelHutangPemasokProps {
  tagihanList: TagihanPemasokRow[];
  selectedId?: string;
  onSelectId?: (id: string) => void;
  submitting: boolean;
  onBayarTagihan: (
    tagihan: TagihanPemasokRow,
    nominal: number,
    keterangan: string,
    pembayaranId?: string,
    tanggalBayar?: string
  ) => Promise<void>;
}

export function TabelHutangPemasok({
  tagihanList,
  selectedId,
  onSelectId,
  submitting,
  onBayarTagihan,
}: TabelHutangPemasokProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [statusFilter, setStatusFilter] = useState("SEMUA");
  const [internalSelectedId, setInternalSelectedId] = useState("");
  const activeSelectedId =
    selectedId !== undefined ? selectedId : internalSelectedId;
  const setSelectedId = (id: string) => {
    if (onSelectId) {
      onSelectId(id);
    } else {
      setInternalSelectedId(id);
    }
  };
  const selectedTagihan = activeSelectedId
    ? tagihanList.find(
        (t) =>
          t.id_pesanan === activeSelectedId ||
          t.id === activeSelectedId ||
          t.id_tagihan === activeSelectedId
      ) || null
    : null;
  const [selectedTerminId, setSelectedTerminId] = useState("");
  const [tanggalBayar, setTanggalBayar] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [nominal, setNominal] = useState("");
  const [keterangan, setKeterangan] = useState("");

  useEffect(() => {
    setPage(1);
  }, [tagihanList.length, statusFilter]);

  useEffect(() => {
    if (!selectedTagihan) return;
    const belumBayar = (selectedTagihan.pembayaran_pemasok || []).filter(
      (pb) => pb.status !== "lunas"
    );
    const firstTermin = belumBayar[0] || null;
    setSelectedTerminId(firstTermin ? firstTermin.id_pembayaran_pemasok : "");
    setTanggalBayar(new Date().toISOString().slice(0, 10));
    setNominal(
      String(
        firstTermin
          ? firstTermin.nominal
          : Number(selectedTagihan.sisa_tagihan || 0)
      )
    );
    setKeterangan(
      firstTermin?.keterangan ||
        `Pembayaran termin ke-${firstTermin?.termin_ke || (selectedTagihan.pembayaran_pemasok?.length || 0) + 1}`
    );
  }, [selectedTagihan]);

  const openBayar = (t: TagihanPemasokRow) => {
    setSelectedId(t.id_pesanan || t.id);
  };

  const filteredTagihan = tagihanList.filter((t) => {
    const lunas = t.status === "lunas" || Number(t.sisa_tagihan) <= 0;
    if (statusFilter === "lunas") return lunas;
    if (statusFilter === "belum_lunas") return !lunas;
    return true;
  });

  const paged = filteredTagihan.slice((page - 1) * pageSize, page * pageSize);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTagihan) return;
    await onBayarTagihan(
      selectedTagihan,
      Number(nominal) || 0,
      keterangan,
      selectedTerminId || undefined,
      tanggalBayar
    );
    setSelectedId("");
  };

  if (selectedTagihan) {
    const terminList = selectedTagihan.pembayaran_pemasok || [];
    const belumBayarTermin = terminList.filter((pb) => pb.status !== "lunas");
    const sisaTagihan = Number(selectedTagihan.sisa_tagihan || 0);

    return (
      <div className="flex flex-col gap-5 print:hidden">
        {!onSelectId && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSelectedId("")}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Hutang Pemasok</span>
            </Button>
          </div>
        )}

        <Card>
          <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2">
            <CardTitle>
              Rincian Termin Pesanan {selectedTagihan.no_pesanan || "-"} (
              {selectedTagihan.pemasok?.nama || "Pemasok"})
            </CardTitle>
            <StatusBadge
              status={sisaTagihan <= 0 ? "lunas" : selectedTagihan.status}
              tone={sisaTagihan <= 0 ? "success" : "warning"}
            />
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] font-semibold">
                    <th className="py-2.5 px-3">Termin / Tahap</th>
                    <th className="py-2.5 px-3">Jatuh Tempo</th>
                    <th className="py-2.5 px-3">Nominal Termin</th>
                    <th className="py-2.5 px-3">Sisa Termin</th>
                    <th className="py-2.5 px-3">Tanggal Bayar</th>
                    <th className="py-2.5 px-3">Keterangan</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {terminList.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-5 text-center text-[#64748B]"
                      >
                        Belum ada catatan termin pembayaran.
                      </td>
                    </tr>
                  ) : (
                    terminList.map((pb, idx) => {
                      const sisaTermin =
                        pb.status === "lunas" ? 0 : Number(pb.nominal || 0);
                      return (
                        <tr key={pb.id_pembayaran_pemasok}>
                          <td className="py-2.5 px-3 font-semibold text-[#1E293B]">
                            Termin {pb.termin_ke || idx + 1}
                          </td>
                          <td className="py-2.5 px-3 text-[#64748B]">
                            {pb.tanggal_jatuh_tempo || "-"}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-[#1E293B] whitespace-nowrap">
                            Rp {Number(pb.nominal).toLocaleString("id-ID")}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-[#1E293B] whitespace-nowrap">
                            Rp {sisaTermin.toLocaleString("id-ID")}
                          </td>
                          <td className="py-2.5 px-3 text-[#64748B]">
                            {pb.tanggal_bayar
                              ? new Date(pb.tanggal_bayar).toLocaleDateString(
                                  "id-ID"
                                )
                              : "-"}
                          </td>
                          <td className="py-2.5 px-3 text-[#64748B]">
                            {pb.keterangan || "-"}
                          </td>
                          <td className="py-2.5 px-3">
                            <StatusBadge
                              status={
                                pb.status ||
                                (pb.tanggal_bayar ? "lunas" : "belum_lunas")
                              }
                            />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {sisaTagihan > 0 ? (
          <Card>
            <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2">
              <CardTitle>Formulir Pembayaran Tagihan Pemasok</CardTitle>
              <span className="text-sm font-bold text-[#DC2626]">
                Sisa Hutang: Rp {sisaTagihan.toLocaleString("id-ID")}
              </span>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="termin-bayar-pemasok">
                      Pilih Termin yang Akan Dibayar
                    </Label>
                    <CustomSelect
                      id="termin-bayar-pemasok"
                      value={selectedTerminId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedTerminId(val);
                        const match = belumBayarTermin.find(
                          (b) => b.id_pembayaran_pemasok === val
                        );
                        if (match) {
                          setNominal(String(match.nominal));
                          setKeterangan(
                            match.keterangan ||
                              `Pembayaran termin ke-${match.termin_ke || 1}`
                          );
                        }
                      }}
                    >
                      {belumBayarTermin.length === 0 ? (
                        <option value="">
                          Pelunasan Sisa Tagihan (Rp{" "}
                          {sisaTagihan.toLocaleString("id-ID")})
                        </option>
                      ) : (
                        belumBayarTermin.map((pb) => (
                          <option
                            key={pb.id_pembayaran_pemasok}
                            value={pb.id_pembayaran_pemasok}
                          >
                            Termin {pb.termin_ke || 1} - Jatuh Tempo{" "}
                            {pb.tanggal_jatuh_tempo || "-"} (Rp{" "}
                            {Number(pb.nominal).toLocaleString("id-ID")})
                          </option>
                        ))
                      )}
                    </CustomSelect>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tanggal-bayar-pemasok">
                      Tanggal Pembayaran
                    </Label>
                    <CustomDatePicker
                      value={tanggalBayar}
                      onChange={setTanggalBayar}
                      placement="top"
                      alignRight
                      aria-label="Pilih tanggal pembayaran pemasok"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="nominal-bayar-pemasok">
                      Nominal Pembayaran (Rp)
                    </Label>
                    <Input
                      id="nominal-bayar-pemasok"
                      type="number"
                      min={1}
                      max={sisaTagihan}
                      value={nominal}
                      onChange={(e) => setNominal(e.target.value)}
                      required
                    />
                    <span className="text-[11px] text-[#64748B]">
                      Nominal divalidasi agar tidak melebihi sisa tagihan. Jika
                      semua termin lunas, status pesanan otomatis menjadi LUNAS.
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="ket-bayar-pemasok">
                      Keterangan / Referensi Pembayaran
                    </Label>
                    <Input
                      id="ket-bayar-pemasok"
                      type="text"
                      value={keterangan}
                      onChange={(e) => setKeterangan(e.target.value)}
                      placeholder="Contoh: Transfer Bank BCA ke rekening pemasok"
                      required
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedId("")}
                  >
                    Batal
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    <Check className="w-4 h-4" />
                    <span>
                      {submitting
                        ? "Menyimpan..."
                        : "Simpan Pembayaran & Perbarui Sisa Hutang"}
                    </span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          <div className="flex items-center justify-between rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-4 py-3 text-xs text-[#166534]">
            <span>
              Seluruh termin pembayaran untuk pesanan ini telah lunas terbayar.
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedId("")}
            >
              Tutup
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <Card className="print:hidden">
      <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3">
        <CardTitle>
          Daftar Tagihan per Pesanan (Kontan / Termin) ({filteredTagihan.length})
        </CardTitle>
        <CustomSelect
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Status bayar hutang pemasok"
          className="w-48"
        >
          <option value="SEMUA">Semua Status Bayar</option>
          <option value="belum_lunas">Belum Lunas</option>
          <option value="lunas">Lunas</option>
        </CustomSelect>
      </CardHeader>
      <CardContent className="p-0">
        {filteredTagihan.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            Belum ada tagihan pemasok yang sesuai saringan ini.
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
                    <th className="py-2.5 px-2.5">Pemasok &amp; Sales</th>
                    <th className="py-2.5 px-2.5">Skema</th>
                    <th className="py-2.5 px-2.5">Jatuh Tempo</th>
                    <th className="py-2.5 px-2.5 text-right whitespace-nowrap">
                      Total Tagihan
                    </th>
                    <th className="py-2.5 px-2.5 text-right whitespace-nowrap">
                      Sisa Hutang
                    </th>
                    <th className="py-2.5 px-2.5 text-center">Status</th>
                    <th className="py-2.5 px-2.5 text-right whitespace-nowrap">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {paged.map((t) => {
                    const lunas =
                      t.status === "lunas" || Number(t.sisa_tagihan) <= 0;
                    const nextTermin = (t.pembayaran_pemasok || []).find(
                      (pb) => pb.status !== "lunas"
                    );
                    return (
                      <tr key={t.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-2.5 px-2.5 font-mono text-[11px] font-semibold text-[#1E293B] whitespace-nowrap">
                          {t.no_pesanan || "-"}
                        </td>
                        <td className="py-2.5 px-2.5 font-semibold text-[#1E293B] max-w-[155px]">
                          <div className="truncate">
                            {t.pemasok?.nama || "Pemasok"}
                          </div>
                          <div className="text-[11px] font-normal text-[#64748B] truncate">
                            Sales: {t.nama_sales || "-"}
                            {t.mutasi?.no_surat_jalan
                              ? ` / SJ: ${t.mutasi.no_surat_jalan}`
                              : ""}
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                          <StatusBadge
                            status={
                              t.jenis_bayar === "tempo" ? "Termin" : "Kontan"
                            }
                            className="min-w-0 px-2"
                          />
                        </td>
                        <td className="py-2.5 px-2.5 text-[11px] text-[#64748B] max-w-[125px]">
                          {nextTermin
                            ? `Termin ${nextTermin.termin_ke || 1} (${nextTermin.tanggal_jatuh_tempo || "-"})`
                            : "Seluruh termin lunas"}
                        </td>
                        <td className="py-2.5 px-2.5 text-right text-[#1E293B] whitespace-nowrap">
                          Rp {Number(t.jumlah_tagihan).toLocaleString("id-ID")}
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-bold text-[#DC2626] whitespace-nowrap">
                          Rp {Number(t.sisa_tagihan).toLocaleString("id-ID")}
                        </td>
                        <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                          <StatusBadge
                            status={lunas ? "lunas" : t.status}
                            tone={lunas ? "success" : "warning"}
                            className="min-w-[7.5rem] px-2"
                          />
                        </td>
                        <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                          {!lunas ? (
                            <Button size="sm" onClick={() => openBayar(t)}>
                              <Banknote className="w-3.5 h-3.5" />
                              <span>Bayar Tagihan</span>
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openBayar(t)}
                            >
                              Lihat Termin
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
              currentPage={page}
              totalItems={filteredTagihan.length}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[5, 10, 25]}
              itemLabel="tagihan"
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}
