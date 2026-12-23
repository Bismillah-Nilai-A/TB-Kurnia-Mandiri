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
import { Check, Upload } from "lucide-react";
import {
  muatRiwayatBayarPelangganDB,
  type PelangganRow,
  type PiutangTransaksi,
  type RiwayatBayarPelangganRow,
} from "../layanan-piutang";

interface KasirPembayaranPiutangProps {
  loading: boolean;
  submitting: boolean;
  pelangganList: PelangganRow[];
  tagihanList: PiutangTransaksi[];
  selectedPelanggan: PelangganRow | null;
  onSelectPelanggan: (pelanggan: PelangganRow) => void;
  onProsesBayar: (params: {
    bayarModal: PiutangTransaksi;
    nominal: number;
    metodeBayar: "tunai" | "transfer";
    buktiTransferRef: string;
    cetakStruk: boolean;
  }) => Promise<void>;
}

export function KasirPembayaranPiutang({
  loading,
  submitting,
  pelangganList,
  tagihanList,
  selectedPelanggan,
  onSelectPelanggan,
  onProsesBayar,
}: KasirPembayaranPiutangProps) {
  const [searchPelanggan, setSearchPelanggan] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Detail customer state
  const [selectedNotaId, setSelectedNotaId] = useState("");
  const [metodeBayar, setMetodeBayar] = useState<"tunai" | "transfer">("tunai");
  const [buktiTransferRef, setBuktiTransferRef] = useState("");
  const [nominal, setNominal] = useState("");
  const [cetakStruk, setCetakStruk] = useState(true);
  const [riwayatBayar, setRiwayatBayar] = useState<RiwayatBayarPelangganRow[]>(
    []
  );
  const [loadingRiwayat, setLoadingRiwayat] = useState(false);

  const nonUmumPelanggan = useMemo(() => {
    const q = searchPelanggan.trim().toLowerCase();
    return pelangganList.filter((p) => {
      if (p.nama.toLowerCase().includes("umum") && Number(p.batas_kasbon) <= 0) {
        return false;
      }
      if (!q) return true;
      return (
        p.nama.toLowerCase().includes(q) ||
        (p.kontak || "").toLowerCase().includes(q) ||
        (p.alamat || "").toLowerCase().includes(q)
      );
    });
  }, [pelangganList, searchPelanggan]);

  useEffect(() => {
    setPage(1);
  }, [searchPelanggan, nonUmumPelanggan.length]);

  const notaPelanggan = useMemo(() => {
    if (!selectedPelanggan) return [];
    return tagihanList.filter((t) => t.pelanggan_id === selectedPelanggan.id);
  }, [selectedPelanggan, tagihanList]);

  useEffect(() => {
    if (!selectedPelanggan) return;
    const first = notaPelanggan[0];
    setSelectedNotaId(first?.id || "");
    setNominal(first ? String(first.sisa_tagihan) : "");
    setMetodeBayar("tunai");
    setBuktiTransferRef("");
  }, [selectedPelanggan, notaPelanggan]);

  useEffect(() => {
    if (!selectedPelanggan) {
      setRiwayatBayar([]);
      return;
    }
    let cancelled = false;
    setLoadingRiwayat(true);
    muatRiwayatBayarPelangganDB(selectedPelanggan.id)
      .then((rows) => {
        if (!cancelled) setRiwayatBayar(rows);
      })
      .finally(() => {
        if (!cancelled) setLoadingRiwayat(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedPelanggan, tagihanList]);

  if (!selectedPelanggan) {
    const paged = nonUmumPelanggan.slice(
      (page - 1) * pageSize,
      page * pageSize
    );

    return (
      <Card className="print:hidden overflow-hidden">
        <CardHeader className="border-b border-[#E2E8F0]">
          <SearchField
            placeholder="Cari dan pilih nama pelanggan untuk menerima pembayaran piutang..."
            value={searchPelanggan}
            onChange={(e) => setSearchPelanggan(e.target.value)}
            className="w-full"
          />
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              Memuat daftar piutang pelanggan...
            </div>
          ) : nonUmumPelanggan.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              Tidak ada pelanggan yang cocok dengan pencarian.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                      <th className="py-3 px-4">Nama Pelanggan</th>
                      <th className="py-3 px-4">Jenis</th>
                      <th className="py-3 px-4">Nota Belum Lunas</th>
                      <th className="py-3 px-4">Batas Kasbon</th>
                      <th className="py-3 px-4">Sisa Piutang</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {paged.map((p) => {
                      const notaAktif = tagihanList.filter(
                        (t) =>
                          t.pelanggan_id === p.id && Number(t.sisa_tagihan) > 0
                      );
                      const sisaPiutang = notaAktif.reduce(
                        (acc, t) => acc + Number(t.sisa_tagihan || 0),
                        0
                      );
                      return (
                        <tr key={p.id} className="hover:bg-[#F8FAFC]">
                          <td className="py-3 px-4">
                            <div className="font-semibold text-[#1E293B]">
                              {p.nama}
                            </div>
                            <div className="text-xs text-[#64748B]">
                              {p.kontak || "-"}
                            </div>
                          </td>
                          <td className="py-3 px-4 uppercase text-xs font-semibold text-[#475569]">
                            {p.jenis}
                          </td>
                          <td className="py-3 px-4 text-sm text-[#1E293B]">
                            {notaAktif.length} Nota
                          </td>
                          <td className="py-3 px-4 text-sm text-[#1E293B] whitespace-nowrap">
                            Rp {Number(p.batas_kasbon).toLocaleString("id-ID")}
                          </td>
                          <td className="py-3 px-4 font-bold text-[#1E293B] whitespace-nowrap">
                            Rp {sisaPiutang.toLocaleString("id-ID")}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <StatusBadge
                              status={sisaPiutang > 0 ? "belum_lunas" : "lunas"}
                              label={sisaPiutang > 0 ? "Piutang" : "Lunas"}
                            />
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <Button
                              size="sm"
                              variant={sisaPiutang > 0 ? "default" : "outline"}
                              onClick={() => onSelectPelanggan(p)}
                            >
                              Piutang &amp; Sisa Tagihan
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
                totalItems={nonUmumPelanggan.length}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                pageSizeOptions={[5, 10, 25]}
                itemLabel="pelanggan"
              />
            </>
          )}
        </CardContent>
      </Card>
    );
  }

  // Detail View: Piutang & Sisa Tagihan per Pelanggan
  const totalSisaTagihan = notaPelanggan.reduce(
    (sum, t) => sum + Number(t.sisa_tagihan || 0),
    0
  );
  const selectedNota =
    notaPelanggan.find((t) => t.id === selectedNotaId) ||
    notaPelanggan[0] ||
    null;

  const handleSubmitBayar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNota) return;
    await onProsesBayar({
      bayarModal: selectedNota,
      nominal: Number(nominal || 0),
      metodeBayar,
      buktiTransferRef,
      cetakStruk,
    });
    const updatedRows = await muatRiwayatBayarPelangganDB(selectedPelanggan.id);
    setRiwayatBayar(updatedRows);
  };

  return (
    <div className="flex flex-col gap-5 print:hidden">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 flex flex-col justify-between gap-2">
          <span className="text-[13px] font-medium text-[#64748B]">
            Nama Pelanggan
          </span>
          <div>
            <div className="text-base font-bold text-[#1E293B]">
              {selectedPelanggan.nama}
            </div>
            <div className="text-xs text-[#64748B] mt-0.5">
              {selectedPelanggan.kontak || "-"}
            </div>
          </div>
        </Card>
        <Card className="p-5 flex flex-col justify-between gap-2">
          <span className="text-[13px] font-medium text-[#64748B]">
            Total Sisa Tagihan
          </span>
          <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
            Rp {totalSisaTagihan.toLocaleString("id-ID")}
          </div>
        </Card>
        <Card className="p-5 flex flex-col justify-between gap-2">
          <span className="text-[13px] font-medium text-[#64748B]">
            Batas Kasbon
          </span>
          <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
            Rp {Number(selectedPelanggan.batas_kasbon).toLocaleString("id-ID")}
          </div>
        </Card>
        <Card className="p-5 flex flex-col justify-between gap-2">
          <span className="text-[13px] font-medium text-[#64748B]">
            Status Piutang
          </span>
          <div>
            <StatusBadge
              status={totalSisaTagihan > 0 ? "belum_lunas" : "lunas"}
              label={totalSisaTagihan > 0 ? "Piutang" : "Lunas"}
            />
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader className="border-b border-[#E2E8F0]">
          <CardTitle>Daftar Nota Piutang Belum Lunas</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                  <th className="py-3 px-4">No. Nota</th>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Total Nota</th>
                  <th className="py-3 px-4">Sudah Dibayar</th>
                  <th className="py-3 px-4">Sisa Tagihan</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {notaPelanggan.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-6 px-4 text-center text-sm text-[#64748B]"
                    >
                      Seluruh tagihan piutang pelanggan ini sudah lunas.
                    </td>
                  </tr>
                ) : (
                  notaPelanggan.map((t) => (
                    <tr key={t.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4 font-mono text-xs font-bold text-[#1E293B] whitespace-nowrap">
                        {t.no_nota}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#475569] whitespace-nowrap">
                        {new Date(t.tanggal).toLocaleDateString("id-ID")}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        Rp {Number(t.total).toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 px-4 text-[#16A34A] whitespace-nowrap">
                        Rp {Number(t.jumlah_dibayar).toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#1E293B] whitespace-nowrap">
                        Rp {Number(t.sisa_tagihan).toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusBadge status={t.status_bayar} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {selectedNota && (
        <Card>
          <CardHeader className="border-b border-[#E2E8F0]">
            <CardTitle>Formulir Penerimaan Pembayaran Piutang</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmitBayar} className="flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-piu-nota">Pilih Nota Piutang</Label>
                  <CustomSelect
                    id="f-piu-nota"
                    value={selectedNota.id}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setSelectedNotaId(nextId);
                      const found = notaPelanggan.find(
                        (t) => t.id === nextId
                      );
                      if (found) setNominal(String(found.sisa_tagihan));
                    }}
                    className="w-full"
                  >
                    {notaPelanggan.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.no_nota} (Sisa: Rp{" "}
                        {Number(t.sisa_tagihan).toLocaleString("id-ID")})
                      </option>
                    ))}
                  </CustomSelect>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-piu-metode">
                    Metode Pembayaran Piutang
                  </Label>
                  <CustomSelect
                    id="f-piu-metode"
                    value={metodeBayar}
                    onChange={(e) =>
                      setMetodeBayar(e.target.value as "tunai" | "transfer")
                    }
                    className="w-full"
                  >
                    <option value="tunai">
                      Menerima Uang Tunai di Kasir
                    </option>
                    <option value="transfer">
                      Transfer Bank (Periksa &amp; Unggah Bukti Transfer)
                    </option>
                  </CustomSelect>
                </div>
              </div>

              {metodeBayar === "transfer" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="f-piu-ref">
                      Nomor Referensi Transfer Bank
                    </Label>
                    <Input
                      id="f-piu-ref"
                      value={buktiTransferRef}
                      onChange={(e) => setBuktiTransferRef(e.target.value)}
                      placeholder="Contoh: TF-BCA-998123"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="f-piu-bukti">
                      Unggah Bukti Transfer Pelanggan
                    </Label>
                    <label
                      htmlFor="f-piu-bukti"
                      className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2.5 text-xs text-[#475569] cursor-pointer hover:border-[#2563EB]"
                    >
                      <span className="truncate font-medium">
                        {buktiTransferRef || "Pilih foto bukti transfer..."}
                      </span>
                      <Upload className="w-4 h-4 text-[#2563EB] shrink-0" />
                    </label>
                    <input
                      id="f-piu-bukti"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setBuktiTransferRef(file.name);
                      }}
                      className="sr-only"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-piu-nominal">
                    Nominal Pembayaran Diterima (Rp)
                  </Label>
                  <Input
                    id="f-piu-nominal"
                    type="number"
                    min={1}
                    max={Number(selectedNota.sisa_tagihan)}
                    value={nominal}
                    onChange={(e) => setNominal(e.target.value)}
                    required
                  />
                  <span className="text-xs text-[#64748B]">
                    Maksimal sebesar sisa tagihan nota terpilih (Rp{" "}
                    {Number(selectedNota.sisa_tagihan).toLocaleString("id-ID")}
                    ).
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[#1E293B]">
                    Cetak Bukti Pembayaran
                  </span>
                  <label className="flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-semibold text-[#1E293B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cetakStruk}
                      onChange={(e) => setCetakStruk(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <span>
                      Cetak Struk Pembayaran Piutang (Printer Thermal)
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-[#E2E8F0]">
                <Button type="submit" disabled={submitting}>
                  <Check className="w-4 h-4" />
                  <span>
                    {submitting
                      ? "Menyimpan..."
                      : "Simpan Pembayaran & Perbarui Piutang"}
                  </span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="border-b border-[#E2E8F0]">
          <CardTitle>Riwayat Pembayaran Piutang Pelanggan Ini</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                  <th className="py-3 px-4">Tanggal Bayar</th>
                  <th className="py-3 px-4">No. Nota</th>
                  <th className="py-3 px-4">Metode</th>
                  <th className="py-3 px-4">Bukti / Referensi</th>
                  <th className="py-3 px-4 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {loadingRiwayat ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 px-4 text-center text-sm text-[#64748B]"
                    >
                      Memuat riwayat pembayaran pelanggan...
                    </td>
                  </tr>
                ) : riwayatBayar.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 px-4 text-center text-sm text-[#64748B]"
                    >
                      Belum ada riwayat cicilan piutang untuk pelanggan ini.
                    </td>
                  </tr>
                ) : (
                  riwayatBayar.map((py) => (
                    <tr key={py.id_pembayaran} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4 text-xs text-[#475569] whitespace-nowrap">
                        {py.tanggal
                          ? new Date(py.tanggal).toLocaleDateString("id-ID")
                          : "-"}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-bold text-[#1E293B] whitespace-nowrap">
                        {py.no_nota}
                      </td>
                      <td className="py-3 px-4 uppercase text-xs font-semibold text-[#475569]">
                        {py.metode}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#475569]">
                        {py.referensi}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#16A34A] whitespace-nowrap">
                        Rp {py.nominal.toLocaleString("id-ID")}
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
