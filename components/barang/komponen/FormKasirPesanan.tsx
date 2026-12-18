"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Label,
  CustomSelect,
} from "@/components/ui";
import { Plus, Trash2, Check, Upload } from "lucide-react";
import type {
  BarangRow,
  PemasokRow,
  PesananPembelianAdminRow,
  CreatePesananMultiInput,
  TerimaPesananInput,
  ReturPesananInput,
} from "../layanan-barang";

interface FormBuatPesananCardProps {
  pemasokList: PemasokRow[];
  items: BarangRow[];
  submitting: boolean;
  onSubmit: (input: CreatePesananMultiInput) => Promise<void>;
  onCancel: () => void;
}

export function FormBuatPesananCard({
  pemasokList,
  items,
  submitting,
  onSubmit,
  onCancel,
}: FormBuatPesananCardProps) {
  const firstBrg = items[0];
  const [pemasokId, setPemasokId] = useState(pemasokList[0]?.id_pemasok || "");
  const [namaSales, setNamaSales] = useState("");
  const [jenisBayar, setJenisBayar] = useState<"tunai" | "tempo">("tunai");
  const [jumlahTermin, setJumlahTermin] = useState("4");
  const [lines, setLines] = useState<
    Array<{ barang_id: string; jumlah_pesan: string; harga_beli: string }>
  >([
    {
      barang_id: firstBrg?.id || "",
      jumlah_pesan: "10",
      harga_beli: String(firstBrg?.harga_beli || 10000),
    },
  ]);

  useEffect(() => {
    if (!pemasokId && pemasokList[0]?.id_pemasok) {
      setPemasokId(pemasokList[0].id_pemasok);
    }
  }, [pemasokId, pemasokList]);

  useEffect(() => {
    if (lines.length === 1 && !lines[0].barang_id && items[0]) {
      setLines([
        {
          barang_id: items[0].id,
          jumlah_pesan: "10",
          harga_beli: String(items[0].harga_beli || 10000),
        },
      ]);
    }
  }, [items, lines]);

  const handleChangeBarang = (idx: number, barangId: string) => {
    const found = items.find((b) => b.id === barangId);
    setLines((prev) =>
      prev.map((row, i) =>
        i === idx
          ? {
              ...row,
              barang_id: barangId,
              harga_beli: String(found?.harga_beli || row.harga_beli),
            }
          : row
      )
    );
  };

  const grandTotal = lines.reduce(
    (sum, l) =>
      sum + Math.max(0, Number(l.jumlah_pesan || 0)) * Math.max(0, Number(l.harga_beli || 0)),
    0
  );
  const jmlTerminNum = jenisBayar === "tempo" ? Number(jumlahTermin || 4) : 1;
  const estimasiPerTermin = Math.round(grandTotal / Math.max(1, jmlTerminNum));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      pemasok_id: pemasokId,
      nama_sales: namaSales,
      jenis_bayar: jenisBayar,
      jumlah_termin: jmlTerminNum,
      items: lines.map((l) => ({
        barang_id: l.barang_id,
        jumlah_pesan: Number(l.jumlah_pesan || 1),
        harga_beli: Number(l.harga_beli || 0),
      })),
    });
  };

  return (
    <Card className="print:hidden">
      <CardHeader className="border-b border-[#E2E8F0]">
        <CardTitle>
          Data Sales, Pemasok, Barang Dipesan (Harga Terkunci), &amp; Skema Pembayaran
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-po-pemasok">Pilih Mitra Pemasok</Label>
              <CustomSelect
                id="f-po-pemasok"
                value={pemasokId}
                onChange={(e) => setPemasokId(e.target.value)}
                className="w-full"
              >
                {pemasokList.map((s) => (
                  <option key={s.id_pemasok} value={s.id_pemasok}>
                    {s.nama} {s.kontak ? `(${s.kontak})` : ""}
                  </option>
                ))}
              </CustomSelect>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-po-sales">Nama Sales Pemasok</Label>
              <Input
                id="f-po-sales"
                name="nama_sales"
                value={namaSales}
                onChange={(e) => setNamaSales(e.target.value)}
                placeholder="Contoh: Hendra Wijaya (Sales Tiga Roda)"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-po-skema">Skema Pembayaran ke Pemasok</Label>
              <CustomSelect
                id="f-po-skema"
                value={jenisBayar}
                onChange={(e) =>
                  setJenisBayar(e.target.value as "tunai" | "tempo")
                }
                className="w-full"
              >
                <option value="tunai">
                  Pembayaran Kontan (1x Tagihan Penuh)
                </option>
                <option value="tempo">
                  Termin Mingguan (Maksimal 1 Bulan / 4 Minggu)
                </option>
              </CustomSelect>
            </div>
            {jenisBayar === "tempo" ? (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="f-po-jml-termin">Jumlah Termin Mingguan</Label>
                <CustomSelect
                  id="f-po-jml-termin"
                  value={jumlahTermin}
                  onChange={(e) => setJumlahTermin(e.target.value)}
                  className="w-full"
                >
                  <option value="2">2 Termin Mingguan (2 Minggu)</option>
                  <option value="3">3 Termin Mingguan (3 Minggu)</option>
                  <option value="4">4 Termin Mingguan (Maks. 1 Bulan)</option>
                </CustomSelect>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-[#1E293B]">
                  Jadwal Tagihan Otomatis
                </span>
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#475569]">
                  1 jadwal pembayaran kontan dibuat otomatis untuk Pemilik.
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-[#E2E8F0] pt-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#1E293B]">
                Daftar Barang Dipesan (Harga Beli Dikunci Saat Pesan)
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setLines((prev) => [
                    ...prev,
                    {
                      barang_id: items[0]?.id || "",
                      jumlah_pesan: "10",
                      harga_beli: String(items[0]?.harga_beli || 10000),
                    },
                  ])
                }
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Baris Barang</span>
              </Button>
            </div>

            <div className="flex flex-col gap-2">
              <div className="hidden md:grid md:grid-cols-[2.2fr_100px_110px_150px_130px_44px] gap-2.5 px-2 text-xs font-semibold text-[#64748B]">
                <span>Barang</span>
                <span>Satuan Beli</span>
                <span>Jumlah</span>
                <span>Harga Beli Terkunci</span>
                <span>Subtotal</span>
                <span className="text-right">Hapus</span>
              </div>
              {lines.map((row, idx) => {
                const brg =
                  items.find((x) => x.id === row.barang_id) || items[0];
                const sub =
                  Math.max(0, Number(row.jumlah_pesan || 0)) *
                  Math.max(0, Number(row.harga_beli || 0));
                return (
                  <div
                    key={idx}
                    className="grid grid-cols-1 md:grid-cols-[2.2fr_100px_110px_150px_130px_44px] gap-2.5 items-center p-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]"
                  >
                    <div>
                      <CustomSelect
                        id={`po-item-brg-${idx}`}
                        value={row.barang_id}
                        onChange={(e) =>
                          handleChangeBarang(idx, e.target.value)
                        }
                        aria-label={`Pilih barang baris ${idx + 1}`}
                        className="w-full"
                      >
                        {items.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.kode_barang} - {x.nama} ({x.satuan_pembelian})
                          </option>
                        ))}
                      </CustomSelect>
                    </div>
                    <div className="text-xs font-medium text-[#475569]">
                      {brg?.satuan_pembelian || brg?.satuan_dasar || "Pcs"}
                    </div>
                    <div>
                      <Input
                        id={`po-qty-${idx}`}
                        name={`po_qty_${idx}`}
                        type="number"
                        min={1}
                        value={row.jumlah_pesan}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((l, i) =>
                              i === idx
                                ? { ...l, jumlah_pesan: e.target.value }
                                : l
                            )
                          )
                        }
                        aria-label={`Jumlah pesan baris ${idx + 1}`}
                      />
                    </div>
                    <div>
                      <Input
                        id={`po-price-${idx}`}
                        name={`po_price_${idx}`}
                        type="number"
                        min={100}
                        value={row.harga_beli}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((l, i) =>
                              i === idx ? { ...l, harga_beli: e.target.value } : l
                            )
                          )
                        }
                        aria-label={`Harga beli baris ${idx + 1}`}
                      />
                    </div>
                    <div className="text-sm font-bold text-[#1E293B]">
                      Rp {sub.toLocaleString("id-ID")}
                    </div>
                    <div className="flex justify-end">
                      {lines.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setLines((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={`Hapus baris barang ${idx + 1}`}
                          className="h-9 w-9 inline-flex items-center justify-center rounded-md text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#475569]">
              Status awal: <strong>MENUNGGU BARANG</strong> &amp;{" "}
              <strong>BELUM LUNAS</strong>. Estimasi jadwal bayar:{" "}
              <strong>
                {jmlTerminNum}x Rp {estimasiPerTermin.toLocaleString("id-ID")}
              </strong>
              .
            </div>
            <div className="text-base font-bold text-[#1E293B]">
              Total Pesanan: Rp {grandTotal.toLocaleString("id-ID")}
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 pt-4 border-t border-[#E2E8F0]">
            <Button type="button" variant="outline" onClick={onCancel}>
              Batal
            </Button>
            <Button type="submit" disabled={submitting}>
              <Check className="w-4 h-4" />
              <span>
                {submitting
                  ? "Menyimpan..."
                  : "Simpan Pesanan & Kirim Laporan ke Pemilik"}
              </span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

interface FormPenerimaanPesananCardProps {
  pesananList: PesananPembelianAdminRow[];
  initialPesananId?: string;
  submitting: boolean;
  onSubmit: (input: Omit<TerimaPesananInput, "items">) => Promise<void>;
  onCancel: () => void;
}

export function FormPenerimaanPesananCard({
  pesananList,
  initialPesananId,
  submitting,
  onSubmit,
  onCancel,
}: FormPenerimaanPesananCardProps) {
  const kandidat = pesananList.filter((p) => p.status_barang !== "diterima");
  const poPool = kandidat.length > 0 ? kandidat : pesananList;
  const [selectedPoId, setSelectedPoId] = useState(
    initialPesananId && poPool.some((p) => p.id_pesanan === initialPesananId)
      ? initialPesananId
      : poPool[0]?.id_pesanan || ""
  );
  const selectedPo =
    poPool.find((p) => p.id_pesanan === selectedPoId) || poPool[0] || null;

  const [barisState, setBarisState] = useState<
    Record<string, { ada: boolean; jumlah_datang: string; jumlah_rusak: string }>
  >({});
  const [noSuratJalan, setNoSuratJalan] = useState(
    `SJ-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-01`
  );
  const [namaPengantar, setNamaPengantar] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [fotoSuratJalan, setFotoSuratJalan] = useState("foto-surat-jalan.jpg");
  const [fotoRusak, setFotoRusak] = useState("");

  useEffect(() => {
    if (!selectedPo) return;
    const next: Record<
      string,
      { ada: boolean; jumlah_datang: string; jumlah_rusak: string }
    > = {};
    selectedPo.detail_pesanan.forEach((d) => {
      const sisa = Math.max(1, d.jumlah_pesan - d.jumlah_diterima);
      next[d.id_detail_pesanan] = {
        ada: true,
        jumlah_datang: String(sisa),
        jumlah_rusak: "0",
      };
    });
    setBarisState(next);
  }, [selectedPo]);

  if (!selectedPo) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-[#64748B]">
          Belum ada pesanan pembelian yang dapat diproses penerimaannya.
        </CardContent>
      </Card>
    );
  }

  const handleFileName = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (file) setter(file.name);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      pesanan: selectedPo,
      no_surat_jalan: noSuratJalan,
      nama_pengantar: namaPengantar,
      keterangan,
      foto_surat_jalan: fotoSuratJalan,
      foto_rusak: fotoRusak,
      baris: selectedPo.detail_pesanan.map((d) => {
        const st = barisState[d.id_detail_pesanan] || {
          ada: true,
          jumlah_datang: String(d.jumlah_pesan),
          jumlah_rusak: "0",
        };
        return {
          id_detail_pesanan: d.id_detail_pesanan,
          ada: st.ada,
          jumlah_datang: Number(st.jumlah_datang || 0),
          jumlah_rusak: Number(st.jumlah_rusak || 0),
        };
      }),
    });
  };

  return (
    <Card className="print:hidden">
      <CardHeader className="border-b border-[#E2E8F0]">
        <CardTitle>
          Pemeriksaan Fisik Barang Datang, Surat Jalan, &amp; Bukti Foto
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-rcv-po">Pilih Pesanan Pembelian</Label>
              <CustomSelect
                id="f-rcv-po"
                value={selectedPo.id_pesanan}
                onChange={(e) => setSelectedPoId(e.target.value)}
                className="w-full"
              >
                {poPool.map((p) => (
                  <option key={p.id_pesanan} value={p.id_pesanan}>
                    {p.no_pesanan} - {p.nama_pemasok} [{p.status_barang}]
                  </option>
                ))}
              </CustomSelect>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
              <strong>Panduan Pemerimaan:</strong> Centang barang yang ada,
              kosongkan centang untuk mencoret barang yang tidak terbawa armada,
              dan isi jumlah rusak untuk diretur langsung ke pengantar.
            </div>
          </div>

          <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                  <th className="py-2.5 px-3">Cek Fisik</th>
                  <th className="py-2.5 px-3">Barang Dipesan</th>
                  <th className="py-2.5 px-3">Jumlah Pesan</th>
                  <th className="py-2.5 px-3">Jumlah Datang</th>
                  <th className="py-2.5 px-3">Jumlah Rusak (Retur)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {selectedPo.detail_pesanan.map((d, idx) => {
                  const st = barisState[d.id_detail_pesanan] || {
                    ada: true,
                    jumlah_datang: String(d.jumlah_pesan),
                    jumlah_rusak: "0",
                  };
                  const dicoret = !st.ada;
                  return (
                    <tr
                      key={d.id_detail_pesanan}
                      className={dicoret ? "bg-red-50/40" : ""}
                    >
                      <td className="py-2.5 px-3">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={st.ada}
                            onChange={(e) =>
                              setBarisState((prev) => ({
                                ...prev,
                                [d.id_detail_pesanan]: {
                                  ...st,
                                  ada: e.target.checked,
                                },
                              }))
                            }
                            className="w-4 h-4 rounded border-gray-300"
                          />
                          <span>{st.ada ? "Ada" : "Dicoret"}</span>
                        </label>
                      </td>
                      <td className="py-2.5 px-3">
                        <div
                          className={`font-semibold text-[#1E293B] ${dicoret ? "line-through text-[#94A3B8]" : ""}`}
                        >
                          {d.nama_barang}
                        </div>
                        <div className="text-xs text-[#64748B]">
                          Satuan: {d.nama_satuan} &middot; Harga Terkunci: Rp{" "}
                          {d.harga_beli.toLocaleString("id-ID")}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-xs text-[#475569]">
                        {d.jumlah_pesan} (Sudah diterima: {d.jumlah_diterima})
                      </td>
                      <td className="py-2.5 px-3 w-36">
                        <Input
                          id={`rcv-dtg-${idx}`}
                          name={`rcv_dtg_${idx}`}
                          type="number"
                          min={0}
                          max={d.jumlah_pesan}
                          disabled={dicoret}
                          value={dicoret ? "0" : st.jumlah_datang}
                          onChange={(e) =>
                            setBarisState((prev) => ({
                              ...prev,
                              [d.id_detail_pesanan]: {
                                ...st,
                                jumlah_datang: e.target.value,
                              },
                            }))
                          }
                          aria-label={`Jumlah datang ${d.nama_barang}`}
                        />
                      </td>
                      <td className="py-2.5 px-3 w-36">
                        <Input
                          id={`rcv-rsk-${idx}`}
                          name={`rcv_rsk_${idx}`}
                          type="number"
                          min={0}
                          max={dicoret ? 0 : Number(st.jumlah_datang || 0)}
                          disabled={dicoret}
                          value={dicoret ? "0" : st.jumlah_rusak}
                          onChange={(e) =>
                            setBarisState((prev) => ({
                              ...prev,
                              [d.id_detail_pesanan]: {
                                ...st,
                                jumlah_rusak: e.target.value,
                              },
                            }))
                          }
                          aria-label={`Jumlah rusak ${d.nama_barang}`}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-rcv-sj">Nomor Surat Jalan Pemasok</Label>
              <Input
                id="f-rcv-sj"
                name="no_surat_jalan"
                value={noSuratJalan}
                onChange={(e) => setNoSuratJalan(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-rcv-supir">
                Nama Pengantar &amp; Tanda Tangan Surat Jalan
              </Label>
              <Input
                id="f-rcv-supir"
                name="nama_pengantar"
                value={namaPengantar}
                onChange={(e) => setNamaPengantar(e.target.value)}
                placeholder="Nama sopir / pengantar pemasok..."
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="f-rcv-ket">Keterangan pada Surat Jalan</Label>
            <Input
              id="f-rcv-ket"
              name="keterangan"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Contoh: Barang diterima baik, atau 1 ikat rusak diretur lewat sopir..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-rcv-foto-sj">
                Foto Surat Jalan Bertanda Tangan
              </Label>
              <label
                htmlFor="f-rcv-foto-sj"
                className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2.5 text-xs text-[#475569] cursor-pointer hover:border-[#2563EB]"
              >
                <span className="truncate font-medium">
                  {fotoSuratJalan || "Pilih foto surat jalan..."}
                </span>
                <Upload className="w-4 h-4 text-[#2563EB] shrink-0" />
              </label>
              <input
                id="f-rcv-foto-sj"
                name="foto_surat_jalan"
                type="file"
                accept="image/*"
                onChange={(e) => handleFileName(e, setFotoSuratJalan)}
                className="sr-only"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-rcv-foto-rusak">
                Foto Barang Rusak (Jika Ada yang Diretur)
              </Label>
              <label
                htmlFor="f-rcv-foto-rusak"
                className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2.5 text-xs text-[#475569] cursor-pointer hover:border-[#2563EB]"
              >
                <span className="truncate font-medium">
                  {fotoRusak || "Pilih foto barang cacat (opsional)..."}
                </span>
                <Upload className="w-4 h-4 text-[#2563EB] shrink-0" />
              </label>
              <input
                id="f-rcv-foto-rusak"
                name="foto_rusak"
                type="file"
                accept="image/*"
                onChange={(e) => handleFileName(e, setFotoRusak)}
                className="sr-only"
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 pt-4 border-t border-[#E2E8F0]">
            <Button type="button" variant="outline" onClick={onCancel}>
              Batal
            </Button>
            <Button type="submit" disabled={submitting}>
              <Check className="w-4 h-4" />
              <span>
                {submitting
                  ? "Menyimpan..."
                  : "Simpan Penerimaan, Tambah Stok Baik & Beri Tahu Pemilik"}
              </span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

interface FormReturPesananCardProps {
  pesananList: PesananPembelianAdminRow[];
  initialPesananId?: string;
  submitting: boolean;
  onSubmit: (input: Omit<ReturPesananInput, "items">) => Promise<void>;
  onCancel: () => void;
}

export function FormReturPesananCard({
  pesananList,
  initialPesananId,
  submitting,
  onSubmit,
  onCancel,
}: FormReturPesananCardProps) {
  const diterimaPool = pesananList.filter((p) =>
    p.detail_pesanan.some((d) => d.jumlah_diterima > 0)
  );
  const poPool = diterimaPool.length > 0 ? diterimaPool : pesananList;

  const [selectedPoId, setSelectedPoId] = useState(
    initialPesananId && poPool.some((p) => p.id_pesanan === initialPesananId)
      ? initialPesananId
      : poPool[0]?.id_pesanan || ""
  );
  const selectedPo =
    poPool.find((p) => p.id_pesanan === selectedPoId) || poPool[0] || null;
  const [detailId, setDetailId] = useState(
    selectedPo?.detail_pesanan[0]?.id_detail_pesanan || ""
  );
  const [jumlahRetur, setJumlahRetur] = useState("1");
  const [alasanRetur, setAlasanRetur] = useState("");
  const [fotoRetur, setFotoRetur] = useState("foto-retur-pemasok.jpg");

  useEffect(() => {
    if (selectedPo && selectedPo.detail_pesanan[0]) {
      setDetailId(selectedPo.detail_pesanan[0].id_detail_pesanan);
    }
  }, [selectedPo]);

  if (!selectedPo || selectedPo.detail_pesanan.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-[#64748B]">
          Belum ada pesanan barang diterima yang dapat diretur ke sales.
        </CardContent>
      </Card>
    );
  }

  const selectedDetail =
    selectedPo.detail_pesanan.find((d) => d.id_detail_pesanan === detailId) ||
    selectedPo.detail_pesanan[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      pesanan: selectedPo,
      id_detail_pesanan: selectedDetail.id_detail_pesanan,
      jumlah_retur: Number(jumlahRetur || 1),
      alasan_retur: alasanRetur,
      foto_retur: fotoRetur,
    });
  };

  return (
    <Card className="print:hidden">
      <CardHeader className="border-b border-[#E2E8F0]">
        <CardTitle>
          Retur Barang yang Sudah Diterima &amp; Komplain ke Sales (
          {selectedPo.nama_sales || "Sales Pemasok"})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-ret-po">
                Pilih Nomor Pesanan yang Sudah Diterima
              </Label>
              <CustomSelect
                id="f-ret-po"
                value={selectedPo.id_pesanan}
                onChange={(e) => setSelectedPoId(e.target.value)}
                className="w-full"
              >
                {poPool.map((p) => (
                  <option key={p.id_pesanan} value={p.id_pesanan}>
                    {p.no_pesanan} - {p.nama_pemasok} (Sales:{" "}
                    {p.nama_sales || "-"})
                  </option>
                ))}
              </CustomSelect>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-ret-item">Pilih Barang pada Pesanan</Label>
              <CustomSelect
                id="f-ret-item"
                value={selectedDetail.id_detail_pesanan}
                onChange={(e) => setDetailId(e.target.value)}
                className="w-full"
              >
                {selectedPo.detail_pesanan.map((d) => (
                  <option key={d.id_detail_pesanan} value={d.id_detail_pesanan}>
                    {d.nama_barang} (Diterima: {d.jumlah_diterima}{" "}
                    {d.nama_satuan})
                  </option>
                ))}
              </CustomSelect>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-ret-qty">
                Jumlah Retur ({selectedDetail.nama_satuan})
              </Label>
              <Input
                id="f-ret-qty"
                name="jumlah_retur"
                type="number"
                min={1}
                max={Math.max(1, selectedDetail.jumlah_diterima)}
                value={jumlahRetur}
                onChange={(e) => setJumlahRetur(e.target.value)}
                required
              />
              <span className="text-xs text-[#64748B]">
                Mengurangi stok gudang dan mengubah status pesanan menjadi
                MENUNGGU PENGGANTI (tagihan pemasok tetap penuh).
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-ret-alasan">
                Alasan Retur &amp; Komplain ke Sales
              </Label>
              <textarea
                id="f-ret-alasan"
                name="alasan_retur"
                rows={3}
                value={alasanRetur}
                onChange={(e) => setAlasanRetur(e.target.value)}
                placeholder="Contoh: Soket pipa retak halus saat dibuka dari ikatan, minta unit pengganti..."
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="f-ret-foto">Foto Bukti Barang Diretur</Label>
            <label
              htmlFor="f-ret-foto"
              className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2.5 text-xs text-[#475569] cursor-pointer hover:border-[#2563EB]"
            >
              <span className="truncate font-medium">
                {fotoRetur || "Pilih foto bukti barang diretur..."}
              </span>
              <Upload className="w-4 h-4 text-[#2563EB] shrink-0" />
            </label>
            <input
              id="f-ret-foto"
              name="foto_retur"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setFotoRetur(file.name);
              }}
              className="sr-only"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 pt-4 border-t border-[#E2E8F0]">
            <Button type="button" variant="outline" onClick={onCancel}>
              Batal
            </Button>
            <Button type="submit" disabled={submitting}>
              <Check className="w-4 h-4" />
              <span>
                {submitting
                  ? "Menyimpan..."
                  : "Simpan Retur, Kurangi Stok & Beri Tahu Pemilik"}
              </span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
