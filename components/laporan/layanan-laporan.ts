import { supabase, logAktivitas } from "@/lib/supabase";
import { mapBarangWithSatuan } from "@/components/barang/layanan-barang";
import {
  triggerXlsxDownload,
  type ExcelSummarySpec,
} from "@/lib/excel-export";

export type PreviewTabLaporan = "penjualan" | "stok" | "mutasi" | "piutang";

export interface ExcelMetaOptions {
  sheetName?: string;
  title?: string;
  subtitle?: string;
  summary?: ExcelSummarySpec;
}

export function formatIsoDateCell(val: unknown): string {
  if (!val) return "-";
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str || "-";
  return d.toISOString().slice(0, 10);
}

export interface ReportSummary {
  totalPenjualan: number;
  jumlahTransaksi: number;
  totalPiutang: number;
  totalBarang: number;
  nilaiStokModal: number;
  nilaiStokJual: number;
  stokMenipisCount: number;
}

export const DEFAULT_REPORT_SUMMARY: ReportSummary = {
  totalPenjualan: 0,
  jumlahTransaksi: 0,
  totalPiutang: 0,
  totalBarang: 0,
  nilaiStokModal: 0,
  nilaiStokJual: 0,
  stokMenipisCount: 0,
};

export async function downloadExcelCSV(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>,
  meta?: ExcelMetaOptions
) {
  triggerXlsxDownload({
    filename,
    sheetName: meta?.sheetName || "Laporan",
    title: meta?.title || `CV Kurnia Mandiri - ${filename.replace(/_/g, " ")}`,
    subtitle:
      meta?.subtitle ||
      `Diunduh pada ${new Date().toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })}`,
    headers,
    rows,
    summary: meta?.summary,
  });

  await logAktivitas({
    modul: "Laporan",
    aktivitas: `Unduh Excel ${filename}`.slice(0, 95),
  });
}

export async function muatDataLaporanSupabase(
  dariTanggal?: string,
  sampaiTanggal?: string
) {
  const [trxRes, brgRes, mutRes, ksbRes] = await Promise.all([
    supabase
      .from("transaksi")
      .select("*, pelanggan:pelanggan_id(nama)")
      .order("tanggal", { ascending: false }),
    supabase
      .from("barang")
      .select("*, satuan_barang(*)")
      .order("kode_barang", { ascending: true }),
    supabase
      .from("detail_mutasi_barang")
      .select(
        `
        *,
        mutasi:mutasi_barang(jenis, pesanan_id, no_surat_jalan, nama_pengantar, tujuan, alasan, tanggal, pesanan:pesanan_id(no_pesanan, pemasok:pemasok_id(nama))),
        barang:barang_id(kode_barang, nama, satuan_dasar, harga_beli)
      `
      )
      .order("id_detail_mutasi", { ascending: false }),
    supabase
      .from("kasbon")
      .select(
        "*, pelanggan:pelanggan_id(nama), transaksi:transaksi_id(no_nota, tanggal)"
      )
      .order("id_kasbon", { ascending: false }),
  ]);

  const inDateRange = (dateVal: unknown) => {
    if (!dateVal) return true;
    const d = String(dateVal).slice(0, 10);
    if (dariTanggal && d < dariTanggal) return false;
    if (sampaiTanggal && d > sampaiTanggal) return false;
    return true;
  };

  const trxs: Array<Record<string, unknown>> = (
    (trxRes.data || []) as Array<Record<string, unknown>>
  )
    .filter((t) => inDateRange(t.tanggal))
    .map((t) => ({
      ...t,
      id: String(t.id_transaksi || t.id),
    }));
  const rawBrgs = (brgRes.data || []) as Array<Record<string, unknown>>;
  const brgs = rawBrgs.map(
    (b) => mapBarangWithSatuan(b) as unknown as Record<string, unknown>
  );

  const muts: Array<Record<string, unknown>> = (
    (mutRes.data || []) as Array<Record<string, unknown>>
  )
    .filter((m) => {
      const rawMut = (m.mutasi as Record<string, unknown>) || {};
      return inDateRange(rawMut.tanggal);
    })
    .map((m) => {
      const rawMut = (m.mutasi as Record<string, unknown>) || {};
      const rawPesanan = (rawMut.pesanan as Record<string, unknown>) || {};
      const rawBrg = (m.barang as Record<string, unknown>) || {};
      const pmk = (rawPesanan.pemasok as Record<string, unknown>) || null;
      const hargaBeli = Number(rawBrg.harga_beli ?? 0);
      const jumlahMut = Number(m.jumlah ?? 0);
      return {
        ...m,
        id: String(m.id_detail_mutasi || m.id),
        harga_satuan: hargaBeli,
        total_harga: hargaBeli * jumlahMut,
        keterangan: rawMut.alasan ? String(rawMut.alasan) : "",
        mutasi: {
          ...rawMut,
          supplier: pmk?.nama ? String(pmk.nama) : null,
          no_referensi: rawMut.no_surat_jalan
            ? String(rawMut.no_surat_jalan)
            : rawPesanan.no_pesanan
              ? String(rawPesanan.no_pesanan)
              : null,
        },
        barang: {
          ...rawBrg,
          satuan: String(rawBrg.satuan_dasar || m.satuan || "Pcs"),
        },
      };
    });

  const ksbs: Array<Record<string, unknown>> = (
    (ksbRes.data || []) as Array<Record<string, unknown>>
  )
    .filter((k) => inDateRange(k.tanggal_pengajuan))
    .map((k) => ({
      ...k,
      id: String(k.id_kasbon || k.id),
    }));

  const activeTrx = trxs.filter((t) => t.status_bayar !== "dibatalkan");
  const totalPenjualan = activeTrx.reduce(
    (s, t) => s + Number(t.total || 0),
    0
  );
  const totalPiutang = trxs.reduce(
    (s, t) => s + Number(t.sisa_tagihan || 0),
    0
  );
  const nilaiModal = brgs.reduce(
    (s, b) =>
      s +
      Number(b.harga_modal || b.harga_beli || 0) * Number(b.stok || 0),
    0
  );
  const nilaiJual = brgs.reduce(
    (s, b) => s + Number(b.harga || 0) * Number(b.stok || 0),
    0
  );
  const lowCount = brgs.filter(
    (b) => Number(b.stok) <= Number(b.stok_minimum ?? b.stok_min ?? 5)
  ).length;

  const summary: ReportSummary = {
    totalPenjualan,
    jumlahTransaksi: trxs.length,
    totalPiutang,
    totalBarang: brgs.length,
    nilaiStokModal: nilaiModal,
    nilaiStokJual: nilaiJual,
    stokMenipisCount: lowCount,
  };

  return { trxs, brgs, muts, ksbs, summary };
}
