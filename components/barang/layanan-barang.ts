import { supabase, logAktivitas, getCurrentUser } from "@/lib/supabase";
import type { Database } from "@/lib/types";

export type SatuanBarangRow =
  Database["public"]["Tables"]["satuan_barang"]["Row"];
export type PemasokRow = Database["public"]["Tables"]["pemasok"]["Row"];
export interface PembayaranPemasokTerminRow {
  id_pembayaran_pemasok: string;
  id: string;
  termin_ke?: number;
  nominal: number;
  tanggal_jatuh_tempo?: string | null;
  tanggal_bayar: string | null;
  status?: string;
  keterangan: string | null;
}

export interface DetailPesananAdminRow {
  id_detail_pesanan: string;
  satuan_barang_id: string;
  barang_id: string;
  isi_per_satuan: number;
  kode_barang: string;
  nama_barang: string;
  nama_satuan: string;
  jumlah_pesan: number;
  jumlah_diterima: number;
  harga_beli: number;
  subtotal: number;
  jumlah_retur: number;
  alasan_retur: string | null;
  foto_retur: string | null;
  status_retur: string | null;
}

export interface CreatePesananMultiInput {
  pemasok_id: string;
  nama_sales: string;
  jenis_bayar: "tunai" | "tempo";
  jumlah_termin: number;
  items: Array<{
    barang_id: string;
    jumlah_pesan: number;
    harga_beli: number;
  }>;
}

export interface TerimaPesananInput {
  pesanan: PesananPembelianAdminRow;
  no_surat_jalan: string;
  nama_pengantar: string;
  keterangan: string;
  foto_surat_jalan: string;
  foto_rusak: string;
  baris: Array<{
    id_detail_pesanan: string;
    ada: boolean;
    jumlah_datang: number;
    jumlah_rusak: number;
  }>;
  items: BarangRow[];
}

export interface ReturPesananInput {
  pesanan: PesananPembelianAdminRow;
  id_detail_pesanan: string;
  jumlah_retur: number;
  alasan_retur: string;
  foto_retur: string;
  items: BarangRow[];
}

export interface BarangKeluarMultiInput {
  tujuan: string;
  alasan: string;
  items: Array<{
    barang_id: string;
    jumlah: number;
  }>;
}

export interface PesananPembelianAdminRow {
  id_pesanan: string;
  id: string;
  no_pesanan: string;
  pemasok_id: string;
  nama_pemasok: string;
  nama_sales: string | null;
  nama_pembuat: string | null;
  tanggal_pesan: string;
  jenis_bayar: "tunai" | "tempo";
  total: number;
  sisa_tagihan: number;
  status_barang: string;
  status_bayar: string;
  no_surat_jalan: string | null;
  foto_surat_jalan: string | null;
  nama_pengantar: string | null;
  keterangan_surat_jalan: string | null;
  detail_pesanan: DetailPesananAdminRow[];
  jadwal_bayar: PembayaranPemasokTerminRow[];
}

export type TagihanPemasokRow = {
  id_tagihan: string;
  id: string;
  id_pesanan: string;
  no_pesanan?: string;
  pemasok_id: string;
  mutasi_id: string | null;
  nama_sales?: string | null;
  jenis_bayar?: "tunai" | "tempo";
  jumlah_tagihan: number;
  sisa_tagihan: number;
  tanggal_jatuh_tempo: string;
  status: string;
  created_at: string;
  pemasok?: { nama: string; kontak?: string | null } | null;
  mutasi?: { no_surat_jalan: string | null; tanggal: string } | null;
  pembayaran_pemasok?: PembayaranPemasokTerminRow[];
};

export type BarangRow = Database["public"]["Tables"]["barang"]["Row"] & {
  id: string;
  satuan_barang?: SatuanBarangRow[];
  // Properti turunan kompatibilitas untuk tampilan katalog & POS
  harga: number;
  stok_min: number;
  satuan: string;
  satuan_utama_id?: string;
};

export interface MutasiJoined {
  id: string;
  id_detail_mutasi: string;
  satuan_pembelian: string;
  jumlah: number;
  harga_beli: number;
  subtotal: number;
  stok_sebelum: number;
  stok_sesudah: number;
  // Alias kompatibilitas tampilan tabel
  harga_satuan: number;
  total_harga: number;
  keterangan: string | null;
  nama_pengguna?: string | null;
  mutasi: {
    id: string;
    id_mutasi: string;
    jenis: "masuk" | "keluar";
    pemasok_id: string | null;
    no_surat_jalan: string | null;
    jenis_bayar: "tunai" | "tempo" | null;
    tujuan: string | null;
    alasan: string | null;
    tanggal: string;
    pemasok?: { nama: string } | null;
    // Alias kompatibilitas tampilan tabel
    supplier?: string | null;
    no_referensi?: string | null;
  } | null;
  barang: {
    kode_barang: string;
    nama: string;
    satuan_dasar: string;
    satuan?: string;
  } | null;
}

export interface RestokJoined {
  id: string;
  id_restok: string;
  barang_id: string;
  jumlah_restok: number;
  status: string;
  tanggal: string;
  barang?: {
    kode_barang: string;
    nama: string;
    stok: number;
    stok_minimum: number;
    satuan_dasar: string;
    stok_min?: number;
    satuan?: string;
  } | null;
}

export interface FormBarangState {
  kode_barang: string;
  nama: string;
  kategori: string;
  barcode: string;
  barcode_fisik: boolean;
  harga_beli: string;
  harga: string;
  stok: string;
  stok_min: string;
  satuan: string;
  satuan_pembelian: string;
  isi_per_satuan_beli: string;
}

export interface FormMutasiState {
  jenis: "masuk" | "keluar";
  barang_id: string;
  jumlah: string;
  pemasok_id: string;
  supplier: string;
  no_referensi: string;
  jenis_bayar: "tunai" | "tempo";
  tanggal_jatuh_tempo: string;
  tujuan: string;
  keterangan: string;
}

export interface FormRestokState {
  barang_id: string;
  restok: string;
}

export interface FormTagihanPemasokState {
  pemasok_id: string;
  nama_pemasok_baru: string;
  jumlah_tagihan: string;
  tanggal_jatuh_tempo: string;
}

export interface FormBayarPemasokState {
  tagihan_id: string;
  nominal: string;
  keterangan: string;
}

export const INITIAL_KATALOG: BarangRow[] = [];
export const INITIAL_MUTASI: MutasiJoined[] = [];
export const INITIAL_RESTOK: RestokJoined[] = [];
export const INITIAL_PEMASOK: PemasokRow[] = [];
export const INITIAL_TAGIHAN_PEMASOK: TagihanPemasokRow[] = [];

export interface Code128Segment {
  key: string;
  color: "black" | "white";
  width: number;
}

export function renderCode128SVG(value: string): Code128Segment[] {
  return value.split("").flatMap((ch, idx) => {
    const code = ch.charCodeAt(0);
    return [
      { key: `${idx}-a`, color: "black" as const, width: (code % 3) + 1 },
      {
        key: `${idx}-s`,
        color: "white" as const,
        width: ((code >> 1) % 2) + 1,
      },
      {
        key: `${idx}-b`,
        color: "black" as const,
        width: ((code >> 2) % 3) + 1,
      },
    ];
  });
}

export function mapBarangWithSatuan(raw: Record<string, unknown>): BarangRow {
  const satuanList: SatuanBarangRow[] = Array.isArray(raw.satuan_barang)
    ? (raw.satuan_barang as Array<Record<string, unknown>>).map((s) => ({
        ...(s as unknown as SatuanBarangRow),
        id_satuan_barang: String(s.id_satuan_barang || s.id),
        id: String(s.id_satuan_barang || s.id),
      }))
    : [];
  const primarySatuan =
    satuanList.find(
      (s) =>
        s.nama_satuan.toLowerCase() ===
        String(raw.satuan_dasar || "").toLowerCase()
    ) ||
    satuanList[0] ||
    null;

  const hargaModal = Number(raw.harga_modal ?? raw.harga_beli ?? 0);
  const hargaJualAwal = primarySatuan
    ? Number(primarySatuan.harga_jual_awal)
    : Math.round(hargaModal * 1.3);
  const stokNum = Number(raw.stok ?? 0);
  const stokMinNum = Number(raw.stok_minimum ?? 5);
  const satuanDasar = String(
    raw.satuan_dasar || primarySatuan?.nama_satuan || "Pcs"
  );
  const idBarang = String(raw.id_barang || raw.id);

  return {
    id_barang: idBarang,
    id: idBarang,
    kode_barang: String(raw.kode_barang),
    nama: String(raw.nama),
    kategori: String(raw.kategori),
    barcode: raw.barcode ? String(raw.barcode) : null,
    barcode_fisik: Boolean(raw.barcode_fisik ?? true),
    satuan_dasar: satuanDasar,
    stok: stokNum,
    stok_minimum: stokMinNum,
    satuan_pembelian: String(raw.satuan_pembelian || satuanDasar),
    isi_per_satuan_beli: Number(raw.isi_per_satuan_beli ?? 1),
    harga_beli: Number(raw.harga_beli ?? hargaModal),
    harga_modal: hargaModal,
    status: raw.status === "nonaktif" ? "nonaktif" : "aktif",
    created_at: String(raw.created_at || new Date().toISOString()),
    satuan_barang: satuanList,
    harga: hargaJualAwal,
    stok_min: stokMinNum,
    satuan: satuanDasar,
    satuan_utama_id: primarySatuan?.id_satuan_barang || primarySatuan?.id,
  };
}

export async function fetchAllBarangData(): Promise<{
  items: BarangRow[];
  mutasiList: MutasiJoined[];
  restokList: RestokJoined[];
  pesananList: PesananPembelianAdminRow[];
  pemasokList: PemasokRow[];
  tagihanPemasokList: TagihanPemasokRow[];
}> {
  const [brgRes, mutRes, rstRes, pmkRes, pesRes] = await Promise.all([
    supabase
      .from("barang")
      .select("*, satuan_barang(*)")
      .order("kode_barang", { ascending: true }),
    supabase
      .from("detail_mutasi_barang")
      .select(
        `
        id_detail_mutasi, satuan, jumlah, jumlah_rusak, stok_sebelum, stok_sesudah,
        mutasi:mutasi_barang(id_mutasi, jenis, pesanan_id, no_surat_jalan, foto_surat_jalan, nama_pengantar, tujuan, alasan, tanggal, pengguna:pengguna_id(nama), pesanan:pesanan_id(pemasok_id, jenis_bayar, pemasok:pemasok_id(nama))),
        barang:barang_id(kode_barang, nama, satuan_dasar, harga_beli)
      `
      )
      .order("id_detail_mutasi", { ascending: false })
      .limit(100),
    supabase
      .from("detail_pesanan")
      .select(
        `
        id_detail_pesanan, pesanan_id, jumlah_pesan,
        pesanan:pesanan_id(id_pesanan, status_barang, tanggal_pesan),
        satuan_barang:satuan_barang_id(barang_id, barang:barang_id(kode_barang, nama, stok, stok_minimum, satuan_dasar))
      `
      )
      .order("id_detail_pesanan", { ascending: false }),
    supabase.from("pemasok").select("*").order("nama", { ascending: true }),
    supabase
      .from("pesanan_pembelian")
      .select(
        `
        *,
        pemasok:pemasok_id(nama, kontak),
        pengguna:pengguna_id(nama),
        detail_pesanan(
          id_detail_pesanan, satuan_barang_id, jumlah_pesan, jumlah_diterima, harga_beli, subtotal,
          jumlah_retur, alasan_retur, foto_retur, status_retur,
          satuan_barang:satuan_barang_id(id_satuan_barang, barang_id, nama_satuan, jumlah_konversi, barang:barang_id(kode_barang, nama))
        ),
        mutasi_barang(no_surat_jalan, foto_surat_jalan, nama_pengantar, alasan, tanggal),
        pembayaran_pemasok(id_pembayaran_pemasok, termin_ke, nominal, tanggal_jatuh_tempo, tanggal_bayar, status, keterangan)
      `
      )
      .order("tanggal_pesan", { ascending: false }),
  ]);

  if (brgRes.error) throw brgRes.error;

  const items = ((brgRes.data || []) as Array<Record<string, unknown>>).map(
    mapBarangWithSatuan
  );

  const mutasiList: MutasiJoined[] = (
    (mutRes.data || []) as Array<Record<string, unknown>>
  ).map((m) => {
    const rawMut = (m.mutasi as Record<string, unknown>) || null;
    const rawBrg = (m.barang as Record<string, unknown>) || null;
    const rawPes = (rawMut?.pesanan as Record<string, unknown>) || null;
    const rawPgn = (rawMut?.pengguna as Record<string, unknown>) || null;
    const pmk = (rawPes?.pemasok as Record<string, unknown>) || null;
    const jumlah = Number(m.jumlah ?? 0);
    const hargaBeli = Number(rawBrg?.harga_beli ?? 0);
    const subtotal = jumlah * hargaBeli;
    const idDetailMutasi = String(m.id_detail_mutasi || m.id);

    return {
      id: idDetailMutasi,
      id_detail_mutasi: idDetailMutasi,
      satuan_pembelian: String(m.satuan || "Pcs"),
      jumlah,
      harga_beli: hargaBeli,
      subtotal,
      stok_sebelum: Number(m.stok_sebelum ?? 0),
      stok_sesudah: Number(m.stok_sesudah ?? 0),
      harga_satuan: hargaBeli,
      total_harga: subtotal,
      keterangan: rawMut?.alasan ? String(rawMut.alasan) : null,
      nama_pengguna: rawPgn?.nama ? String(rawPgn.nama) : null,
      mutasi: rawMut
        ? {
            id: String(rawMut.id_mutasi || rawMut.id),
            id_mutasi: String(rawMut.id_mutasi || rawMut.id),
            jenis: (rawMut.jenis as "masuk" | "keluar") || "masuk",
            pemasok_id: rawPes?.pemasok_id ? String(rawPes.pemasok_id) : null,
            no_surat_jalan: rawMut.no_surat_jalan
              ? String(rawMut.no_surat_jalan)
              : null,
            jenis_bayar:
              (rawPes?.jenis_bayar as "tunai" | "tempo" | null) || null,
            tujuan: rawMut.tujuan ? String(rawMut.tujuan) : null,
            alasan: rawMut.alasan ? String(rawMut.alasan) : null,
            tanggal: String(rawMut.tanggal),
            pemasok: pmk ? { nama: String(pmk.nama) } : null,
            supplier: pmk ? String(pmk.nama) : null,
            no_referensi: rawMut.no_surat_jalan
              ? String(rawMut.no_surat_jalan)
              : null,
          }
        : null,
      barang: rawBrg
        ? {
            kode_barang: String(rawBrg.kode_barang),
            nama: String(rawBrg.nama),
            satuan_dasar: String(rawBrg.satuan_dasar || "Pcs"),
            satuan: String(rawBrg.satuan_dasar || "Pcs"),
          }
        : null,
    };
  });

  const restokList: RestokJoined[] = (
    (rstRes.data || []) as Array<Record<string, unknown>>
  ).map((r) => {
    const rawPes = (r.pesanan as Record<string, unknown>) || null;
    const rawSat = (r.satuan_barang as Record<string, unknown>) || null;
    const rawBrg = (rawSat?.barang as Record<string, unknown>) || null;
    const jumlahRestok = Number(r.jumlah_pesan ?? 0);
    const idPesanan = String(rawPes?.id_pesanan || r.pesanan_id || r.id_detail_pesanan);
    return {
      id: idPesanan,
      id_restok: idPesanan,
      barang_id: String(rawSat?.barang_id || ""),
      jumlah_restok: jumlahRestok,
      status: String(rawPes?.status_barang || "menunggu"),
      tanggal: String(rawPes?.tanggal_pesan || new Date().toISOString()),
      barang: rawBrg
        ? {
            kode_barang: String(rawBrg.kode_barang),
            nama: String(rawBrg.nama),
            stok: Number(rawBrg.stok ?? 0),
            stok_minimum: Number(rawBrg.stok_minimum ?? 5),
            satuan_dasar: String(rawBrg.satuan_dasar || "Pcs"),
            stok_min: Number(rawBrg.stok_minimum ?? 5),
            satuan: String(rawBrg.satuan_dasar || "Pcs"),
          }
        : null,
    };
  });

  const pemasokList: PemasokRow[] = (
    (pmkRes.data || []) as Array<Record<string, unknown>>
  ).map((p) => ({
    ...(p as unknown as PemasokRow),
    id_pemasok: String(p.id_pemasok || p.id),
    id: String(p.id_pemasok || p.id),
  }));

  const rawPesananAll = (pesRes.data || []) as Array<Record<string, unknown>>;

  const pesananList: PesananPembelianAdminRow[] = rawPesananAll.map((t) => {
    const idPesanan = String(t.id_pesanan || t.id);
    const pmk = (t.pemasok as { nama?: string; kontak?: string | null } | null) || null;
    const pgn = (t.pengguna as { nama?: string } | null) || null;
    const mutArr = Array.isArray(t.mutasi_barang)
      ? (t.mutasi_barang as Array<Record<string, unknown>>)
      : [];
    const firstMut = mutArr[0] || null;
    const detArr = Array.isArray(t.detail_pesanan)
      ? (t.detail_pesanan as Array<Record<string, unknown>>)
      : [];
    const pbRaw = Array.isArray(t.pembayaran_pemasok)
      ? (t.pembayaran_pemasok as Array<Record<string, unknown>>)
      : [];

    return {
      id_pesanan: idPesanan,
      id: idPesanan,
      no_pesanan: String(t.no_pesanan || "-"),
      pemasok_id: String(t.pemasok_id),
      nama_pemasok: pmk?.nama ? String(pmk.nama) : "Pemasok",
      nama_sales: t.nama_sales ? String(t.nama_sales) : null,
      nama_pembuat: pgn?.nama ? String(pgn.nama) : null,
      tanggal_pesan: String(t.tanggal_pesan || new Date().toISOString()),
      jenis_bayar: (t.jenis_bayar as "tunai" | "tempo") || "tunai",
      total: Number(t.total || 0),
      sisa_tagihan: Number(t.sisa_tagihan || 0),
      status_barang: String(t.status_barang || "menunggu"),
      status_bayar: String(t.status_bayar || "belum_lunas"),
      no_surat_jalan: firstMut?.no_surat_jalan ? String(firstMut.no_surat_jalan) : null,
      foto_surat_jalan: firstMut?.foto_surat_jalan ? String(firstMut.foto_surat_jalan) : null,
      nama_pengantar: firstMut?.nama_pengantar ? String(firstMut.nama_pengantar) : null,
      keterangan_surat_jalan: firstMut?.alasan ? String(firstMut.alasan) : null,
      detail_pesanan: detArr.map((d) => {
        const sat = (d.satuan_barang as Record<string, unknown>) || null;
        const brg = (sat?.barang as Record<string, unknown>) || null;
        return {
          id_detail_pesanan: String(d.id_detail_pesanan || d.id),
          satuan_barang_id: String(d.satuan_barang_id || sat?.id_satuan_barang || ""),
          barang_id: String(sat?.barang_id || ""),
          isi_per_satuan: Math.max(1, Number(sat?.jumlah_konversi || 1)),
          kode_barang: brg?.kode_barang ? String(brg.kode_barang) : "-",
          nama_barang: brg?.nama ? String(brg.nama) : "Barang",
          nama_satuan: sat?.nama_satuan ? String(sat.nama_satuan) : "Pcs",
          jumlah_pesan: Number(d.jumlah_pesan || 0),
          jumlah_diterima: Number(d.jumlah_diterima || 0),
          harga_beli: Number(d.harga_beli || 0),
          subtotal: Number(d.subtotal || 0),
          jumlah_retur: Number(d.jumlah_retur || 0),
          alasan_retur: d.alasan_retur ? String(d.alasan_retur) : null,
          foto_retur: d.foto_retur ? String(d.foto_retur) : null,
          status_retur: d.status_retur ? String(d.status_retur) : null,
        };
      }),
      jadwal_bayar: pbRaw
        .slice()
        .sort((a, b) => Number(a.termin_ke || 0) - Number(b.termin_ke || 0))
        .map((pb) => ({
          id_pembayaran_pemasok: String(pb.id_pembayaran_pemasok || pb.id),
          id: String(pb.id_pembayaran_pemasok || pb.id),
          termin_ke: Number(pb.termin_ke || 1),
          nominal: Number(pb.nominal || 0),
          tanggal_jatuh_tempo: pb.tanggal_jatuh_tempo ? String(pb.tanggal_jatuh_tempo) : null,
          tanggal_bayar: pb.tanggal_bayar ? String(pb.tanggal_bayar) : null,
          status: pb.status ? String(pb.status) : "belum_lunas",
          keterangan: pb.keterangan ? String(pb.keterangan) : null,
        })),
    };
  });

  const tagihanPemasokList: TagihanPemasokRow[] = rawPesananAll.map((t) => {
      const pbRaw = Array.isArray(t.pembayaran_pemasok)
        ? (t.pembayaran_pemasok as Array<Record<string, unknown>>)
        : [];
      const pbList: PembayaranPemasokTerminRow[] = pbRaw
        .slice()
        .sort((a, b) => Number(a.termin_ke || 0) - Number(b.termin_ke || 0))
        .map((pb) => ({
          id_pembayaran_pemasok: String(pb.id_pembayaran_pemasok || pb.id),
          id: String(pb.id_pembayaran_pemasok || pb.id),
          termin_ke: Number(pb.termin_ke || 1),
          nominal: Number(pb.nominal || 0),
          tanggal_jatuh_tempo: pb.tanggal_jatuh_tempo ? String(pb.tanggal_jatuh_tempo) : null,
          tanggal_bayar: pb.tanggal_bayar ? String(pb.tanggal_bayar) : null,
          status: pb.status ? String(pb.status) : "belum_lunas",
          keterangan: pb.keterangan ? String(pb.keterangan) : null,
        }));
      const nextUnpaid = pbRaw.find((pb) => pb.status !== "lunas");
      const firstDue = nextUnpaid?.tanggal_jatuh_tempo
        ? String(nextUnpaid.tanggal_jatuh_tempo)
        : pbRaw[0]?.tanggal_jatuh_tempo
          ? String(pbRaw[0].tanggal_jatuh_tempo)
          : String(t.tanggal_pesan || new Date().toISOString()).slice(0, 10);
      const mutArr = Array.isArray(t.mutasi_barang)
        ? (t.mutasi_barang as Array<Record<string, unknown>>)
        : [];
      const firstMut = mutArr[0] || null;
      const idPesanan = String(t.id_pesanan || t.id);
      return {
        id_tagihan: idPesanan,
        id: idPesanan,
        id_pesanan: idPesanan,
        no_pesanan: String(t.no_pesanan || "-"),
        pemasok_id: String(t.pemasok_id),
        mutasi_id: null,
        nama_sales: t.nama_sales ? String(t.nama_sales) : null,
        jenis_bayar: (t.jenis_bayar as "tunai" | "tempo") || "tempo",
        jumlah_tagihan: Number(t.total || 0),
        sisa_tagihan: Number(t.sisa_tagihan || 0),
        tanggal_jatuh_tempo: firstDue,
        status: String(t.status_bayar || "belum_lunas"),
        created_at: String(t.tanggal_pesan || new Date().toISOString()),
        pemasok: (t.pemasok as { nama: string; kontak?: string | null } | null) || null,
        mutasi: firstMut
          ? {
              no_surat_jalan: firstMut.no_surat_jalan
                ? String(firstMut.no_surat_jalan)
                : null,
              tanggal: String(firstMut.tanggal),
            }
          : null,
        pembayaran_pemasok: pbList,
      };
    });

  return {
    items,
    mutasiList,
    restokList,
    pesananList,
    pemasokList,
    tagihanPemasokList,
  };
}

export async function simpanBarangKeDatabase(
  formData: FormBarangState,
  editingItem: BarangRow | null
): Promise<void> {
  const hargaBeliNum = Number(formData.harga_beli) || 0;
  const isiPerBeli = Math.max(1, Number(formData.isi_per_satuan_beli) || 1);
  const hargaModalNum = Math.round((hargaBeliNum / isiPerBeli) * 100) / 100;
  const hargaJualNum =
    Number(formData.harga) || Math.round(hargaModalNum * 1.3);
  const marginPersen =
    hargaModalNum > 0
      ? Math.round(((hargaJualNum - hargaModalNum) / hargaModalNum) * 10000) /
        100
      : 30;
  const stokNum = Number(formData.stok) || 0;
  const stokMinimumNum = Number(formData.stok_min) || 5;
  const satuanDasar = (formData.satuan.trim() || "Pcs").slice(0, 15);
  const satuanPembelian = (
    formData.satuan_pembelian?.trim() || satuanDasar
  ).slice(0, 15);

  const payload = {
    kode_barang: formData.kode_barang.trim().slice(0, 20),
    nama: formData.nama.trim().slice(0, 50),
    kategori: formData.kategori.trim().slice(0, 30),
    barcode: formData.barcode.trim()
      ? formData.barcode.trim().slice(0, 30)
      : null,
    barcode_fisik: formData.barcode_fisik ?? true,
    satuan_dasar: satuanDasar,
    stok: stokNum,
    stok_minimum: stokMinimumNum,
    satuan_pembelian: satuanPembelian,
    isi_per_satuan_beli: isiPerBeli,
    harga_beli: hargaBeliNum,
    harga_modal: hargaModalNum,
  };

  if (editingItem) {
    const { error: updateErr } = await supabase
      .from("barang")
      .update(payload)
      .eq("id_barang", editingItem.id_barang || editingItem.id);
    if (updateErr) throw updateErr;

    if (editingItem.satuan_utama_id) {
      await supabase
        .from("satuan_barang")
        .update({
          nama_satuan: satuanDasar,
          harga_modal: hargaModalNum,
          margin_persen: marginPersen,
          harga_jual_awal: hargaJualNum,
        })
        .eq("id_satuan_barang", editingItem.satuan_utama_id);
    } else {
      await supabase.from("satuan_barang").insert({
        barang_id: editingItem.id_barang || editingItem.id,
        nama_satuan: satuanDasar,
        jumlah_konversi: 1,
        harga_modal: hargaModalNum,
        margin_persen: marginPersen,
        harga_jual_awal: hargaJualNum,
      });
    }

    await logAktivitas({
      modul: "Barang",
      aktivitas: `Mengubah barang ${payload.kode_barang}`.slice(0, 50),
      dataSebelum: {
        kode_barang: editingItem.kode_barang,
        nama: editingItem.nama,
        harga_beli: editingItem.harga_beli,
        stok: editingItem.stok,
      },
      dataSesudah: payload,
    });
  } else {
    const { data: inserted, error: insertErr } = await supabase
      .from("barang")
      .insert(payload)
      .select("id_barang")
      .single();
    if (insertErr || !inserted)
      throw insertErr || new Error("Gagal menambah barang");

    await supabase.from("satuan_barang").insert({
      barang_id: inserted.id_barang,
      nama_satuan: satuanDasar,
      jumlah_konversi: 1,
      harga_modal: hargaModalNum,
      margin_persen: marginPersen,
      harga_jual_awal: hargaJualNum,
    });

    await logAktivitas({
      modul: "Barang",
      aktivitas: `Menambah barang ${payload.kode_barang}`.slice(0, 50),
      dataSesudah: payload,
    });
  }
}

export async function toggleStatusBarangDiDatabase(
  item: BarangRow
): Promise<"aktif" | "nonaktif"> {
  const nextStatus: "aktif" | "nonaktif" =
    item.status === "nonaktif" ? "aktif" : "nonaktif";
  const { error: updError } = await supabase
    .from("barang")
    .update({ status: nextStatus })
    .eq("id_barang", item.id_barang || item.id);
  if (updError) throw updError;

  await logAktivitas({
    modul: "Barang",
    aktivitas: `${nextStatus === "nonaktif" ? "Menonaktifkan" : "Mengaktifkan"} barang ${item.kode_barang}`.slice(0, 50),
    dataSebelum: {
      kode_barang: item.kode_barang,
      nama: item.nama,
      status: item.status || "aktif",
    },
    dataSesudah: {
      kode_barang: item.kode_barang,
      nama: item.nama,
      status: nextStatus,
    },
  });

  return nextStatus;
}

export async function simpanMutasiKeDatabase(
  mutasiForm: FormMutasiState,
  items: BarangRow[]
): Promise<void> {
  const targetItem = items.find((i) => i.id === mutasiForm.barang_id);
  if (!targetItem) {
    throw new Error("Pilih barang terlebih dahulu.");
  }
  const qty = Number(mutasiForm.jumlah) || 0;
  if (qty <= 0) {
    throw new Error("Jumlah mutasi harus lebih dari 0.");
  }

  const stokSebelum = Number(targetItem.stok);
  const konversiBeli =
    mutasiForm.jenis === "masuk"
      ? Math.max(1, Number(targetItem.isi_per_satuan_beli) || 1)
      : 1;
  const deltaStokDasar = qty * konversiBeli;
  const stokSesudah =
    mutasiForm.jenis === "masuk"
      ? stokSebelum + deltaStokDasar
      : stokSebelum - deltaStokDasar;

  if (stokSesudah < 0) {
    throw new Error(
      `Stok tidak mencukupi! Stok saat ini: ${stokSebelum} ${targetItem.satuan_dasar}.`
    );
  }

  const user = await getCurrentUser();
  const hargaBeliSatuan =
    mutasiForm.jenis === "masuk"
      ? Number(targetItem.harga_beli) || Number(targetItem.harga_modal)
      : Number(targetItem.harga_modal);
  const subtotal = hargaBeliSatuan * qty;

  // Pastikan pemasok_id tersedia bila Barang Masuk
  let pemasokId: string | null = mutasiForm.pemasok_id || null;
  if (mutasiForm.jenis === "masuk" && !pemasokId) {
    const supplierName = (mutasiForm.supplier || "Pemasok Umum")
      .trim()
      .slice(0, 50);
    const { data: existingSup } = await supabase
      .from("pemasok")
      .select("id_pemasok")
      .ilike("nama", supplierName)
      .limit(1)
      .maybeSingle();

    if (existingSup?.id_pemasok) {
      pemasokId = existingSup.id_pemasok;
    } else {
      const { data: createdSup } = await supabase
        .from("pemasok")
        .insert({ nama: supplierName })
        .select("id_pemasok")
        .single();
      pemasokId = createdSup?.id_pemasok || null;
    }
  }

  let pesananId: string | null = null;
  if (mutasiForm.jenis === "masuk" && pemasokId) {
    const isTempo = mutasiForm.jenis_bayar === "tempo";
    const { data: pesHeader, error: pesErr } = await supabase
      .from("pesanan_pembelian")
      .insert({
        pemasok_id: pemasokId,
        pengguna_id: user?.id || null,
        no_pesanan: `PO-${Date.now().toString().slice(-8)}`,
        tanggal_pesan: new Date().toISOString(),
        jenis_bayar: isTempo ? "tempo" : "tunai",
        total: subtotal,
        sisa_tagihan: isTempo ? subtotal : 0,
        status_barang: "diterima",
        status_bayar: isTempo ? "belum_lunas" : "lunas",
      })
      .select("id_pesanan")
      .single();
    if (!pesErr && pesHeader) {
      pesananId = pesHeader.id_pesanan;
      const satuanId =
        targetItem.satuan_utama_id || targetItem.satuan_barang?.[0]?.id_satuan_barang;
      if (satuanId) {
        await supabase.from("detail_pesanan").insert({
          pesanan_id: pesananId,
          satuan_barang_id: satuanId,
          jumlah_pesan: qty,
          harga_beli: hargaBeliSatuan,
          jumlah_diterima: qty,
          subtotal,
        });
      }
      if (isTempo) {
        const defaultDue = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
          .toISOString()
          .slice(0, 10);
        await supabase.from("pembayaran_pemasok").insert({
          pesanan_id: pesananId,
          termin_ke: 1,
          nominal: subtotal,
          tanggal_jatuh_tempo: mutasiForm.tanggal_jatuh_tempo || defaultDue,
          status: "belum_lunas",
          keterangan: "Tagihan pembelian tempo",
        });
      }
    }
  }

  // 1. Insert mutasi_barang header sesuai Class Diagram
  const { data: mutHeader, error: mutErr } = await supabase
    .from("mutasi_barang")
    .insert({
      pengguna_id: user?.id || null,
      pesanan_id: mutasiForm.jenis === "masuk" ? pesananId : null,
      jenis: mutasiForm.jenis,
      no_surat_jalan: (
        mutasiForm.no_referensi || `SJ-${Date.now().toString().slice(-6)}`
      ).slice(0, 30),
      tujuan:
        mutasiForm.jenis === "keluar"
          ? (mutasiForm.tujuan || "Operasional Toko").slice(0, 50)
          : "Gudang Utama",
      alasan: mutasiForm.keterangan || null,
      tanggal: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (mutErr || !mutHeader) throw mutErr || new Error("Gagal membuat mutasi");
  const mutasiId = mutHeader.id_mutasi || mutHeader.id;
  const targetBarangId = targetItem.id_barang || targetItem.id;

  // 2. Insert detail_mutasi_barang sesuai Class Diagram
  const { error: detErr } = await supabase.from("detail_mutasi_barang").insert({
    mutasi_id: mutasiId,
    barang_id: targetBarangId,
    satuan: targetItem.satuan_pembelian || targetItem.satuan_dasar,
    jumlah: qty,
    jumlah_rusak: 0,
    stok_sebelum: stokSebelum,
    stok_sesudah: stokSesudah,
  });
  if (detErr) throw detErr;

  // 4. Update stok barang
  const { error: updErr } = await supabase
    .from("barang")
    .update({ stok: stokSesudah })
    .eq("id_barang", targetBarangId);
  if (updErr) throw updErr;

  // 5. Jika stok mencapai batas minimum, kirim notifikasi otomatis
  if (stokSesudah <= Number(targetItem.stok_minimum)) {
    await supabase.from("notifikasi").insert({
      jenis: "stok_hampir_habis",
      penerima: "muhamadirfan.mi966@gmail.com",
      saluran: "email",
      pesan: `Stok ${targetItem.kode_barang} - ${targetItem.nama} menipis (Sisa: ${stokSesudah} ${targetItem.satuan_dasar}, Min: ${targetItem.stok_minimum}).`,
      status_kirim: "pending",
      waktu: new Date().toISOString(),
    });
    fetch("/api/cron/notifikasi", { method: "POST" }).catch(() => {});
  }

  await logAktivitas({
    modul: "Mutasi Barang",
    aktivitas:
      `Mutasi ${mutasiForm.jenis} ${targetItem.kode_barang} (${qty})`.slice(
        0,
        50
      ),
    dataSebelum: { stok: stokSebelum },
    dataSesudah: { stok: stokSesudah, jumlah: qty },
  });
}

export async function simpanRestokKeDatabase(
  restokForm: FormRestokState,
  items: BarangRow[]
): Promise<void> {
  const targetItem = items.find((i) => i.id === restokForm.barang_id);
  if (!targetItem) throw new Error("Pilih barang untuk pesanan pembelian.");

  const user = await getCurrentUser();
  const qty = Number(restokForm.restok) || 10;
  const { data: firstSup } = await supabase
    .from("pemasok")
    .select("id_pemasok")
    .limit(1)
    .maybeSingle();
  if (!firstSup?.id_pemasok) {
    throw new Error("Tambahkan data pemasok terlebih dahulu.");
  }

  const total = qty * Number(targetItem.harga_beli || 0);
  const { data: pesHeader, error: pesErr } = await supabase
    .from("pesanan_pembelian")
    .insert({
      pemasok_id: firstSup.id_pemasok,
      pengguna_id: user?.id || null,
      no_pesanan: `PO-${Date.now().toString().slice(-8)}`,
      tanggal_pesan: new Date().toISOString(),
      jenis_bayar: "tunai",
      total,
      sisa_tagihan: 0,
      status_barang: "menunggu",
      status_bayar: "belum_lunas",
    })
    .select("id_pesanan")
    .single();
  if (pesErr || !pesHeader) throw pesErr || new Error("Gagal membuat pesanan pembelian.");

  const satuanId =
    targetItem.satuan_utama_id || targetItem.satuan_barang?.[0]?.id_satuan_barang;
  if (satuanId) {
    const { error: detErr } = await supabase.from("detail_pesanan").insert({
      pesanan_id: pesHeader.id_pesanan,
      satuan_barang_id: satuanId,
      jumlah_pesan: qty,
      harga_beli: Number(targetItem.harga_beli || 0),
      subtotal: total,
    });
    if (detErr) throw detErr;
  }

  await supabase.from("notifikasi").insert({
    jenis: "stok_hampir_habis",
    penerima: "muhamadirfan.mi966@gmail.com",
    saluran: "email",
    pesan: `Pesanan pembelian dibuat untuk ${targetItem.kode_barang} - ${targetItem.nama} sebanyak ${qty} ${targetItem.satuan_dasar} (Sisa stok: ${targetItem.stok}).`,
    status_kirim: "pending",
    waktu: new Date().toISOString(),
  });
  fetch("/api/cron/notifikasi", { method: "POST" }).catch(() => {});

  await logAktivitas({
    modul: "Pesanan Pembelian",
    aktivitas: `Pesan ${targetItem.kode_barang} (${qty})`.slice(0, 50),
    dataSesudah: {
      barang: targetItem.nama,
      jumlah_pesan: qty,
    },
  });
}

export async function ubahStatusRestokDiDatabase(
  r: RestokJoined,
  nextStatus: string
): Promise<void> {
  const { error: updErr } = await supabase
    .from("pesanan_pembelian")
    .update({ status_barang: nextStatus })
    .eq("id_pesanan", r.id_restok || r.id);
  if (updErr) throw updErr;

  await logAktivitas({
    modul: "Pesanan Pembelian",
    aktivitas:
      `Status pesanan ${r.barang?.kode_barang || ""} -> ${nextStatus}`.slice(
        0,
        50
      ),
    dataSebelum: { status_barang: r.status || "menunggu" },
    dataSesudah: { status_barang: nextStatus },
  });
}

export async function tambahTagihanPemasokKeDatabase(
  form: FormTagihanPemasokState
): Promise<void> {
  let pemasokId = form.pemasok_id;
  if (!pemasokId && form.nama_pemasok_baru.trim()) {
    const { data: newSup, error: supErr } = await supabase
      .from("pemasok")
      .insert({ nama: form.nama_pemasok_baru.trim().slice(0, 50) })
      .select("id_pemasok")
      .single();
    if (supErr || !newSup) throw supErr || new Error("Gagal menambah pemasok");
    pemasokId = newSup.id_pemasok;
  }
  if (!pemasokId) throw new Error("Pilih pemasok terlebih dahulu.");

  const nominal = Number(form.jumlah_tagihan) || 0;
  if (nominal <= 0) throw new Error("Jumlah tagihan harus lebih dari 0.");

  const user = await getCurrentUser();
  const { data: pesHeader, error } = await supabase
    .from("pesanan_pembelian")
    .insert({
      pemasok_id: pemasokId,
      pengguna_id: user?.id || null,
      no_pesanan: `PO-${Date.now().toString().slice(-8)}`,
      tanggal_pesan: new Date().toISOString(),
      jenis_bayar: "tempo",
      total: nominal,
      sisa_tagihan: nominal,
      status_barang: "diterima",
      status_bayar: "belum_lunas",
    })
    .select("id_pesanan")
    .single();
  if (error || !pesHeader) throw error || new Error("Gagal menambah tagihan pemasok.");

  await supabase.from("pembayaran_pemasok").insert({
    pesanan_id: pesHeader.id_pesanan,
    termin_ke: 1,
    nominal,
    tanggal_jatuh_tempo: form.tanggal_jatuh_tempo,
    status: "belum_lunas",
    keterangan: "Tagihan tempo pemasok",
  });

  await logAktivitas({
    modul: "Pesanan Pembelian",
    aktivitas: `Tambah tagihan tempo pemasok Rp ${nominal}`.slice(0, 50),
    dataSesudah: {
      pemasok_id: pemasokId,
      total: nominal,
      tanggal_jatuh_tempo: form.tanggal_jatuh_tempo,
    },
  });
}

export async function catatPembayaranPemasokKeDatabase(
  tagihan: TagihanPemasokRow,
  nominalBayar: number,
  keterangan?: string,
  pembayaranId?: string,
  tanggalBayar?: string
): Promise<void> {
  const sisa = Number(tagihan.sisa_tagihan);
  if (nominalBayar <= 0 || nominalBayar > sisa) {
    throw new Error(
      `Nominal pembayaran harus antara Rp 1 hingga Rp ${sisa.toLocaleString("id-ID")}.`
    );
  }

  const sisaBaru = Math.max(0, sisa - nominalBayar);
  const statusBaru = sisaBaru === 0 ? "lunas" : "sebagian";
  const pesananId = tagihan.id_pesanan || tagihan.id_tagihan || tagihan.id;
  const terminBerikutnya = (tagihan.pembayaran_pemasok?.length || 0) + 1;
  const tglBayarIso = tanggalBayar
    ? new Date(`${tanggalBayar}T12:00:00`).toISOString()
    : new Date().toISOString();

  const targetTermin = pembayaranId
    ? (tagihan.pembayaran_pemasok || []).find(
        (pb) => pb.id_pembayaran_pemasok === pembayaranId
      )
    : undefined;

  if (targetTermin && targetTermin.status !== "lunas") {
    const statusTerminBaru =
      nominalBayar >= Number(targetTermin.nominal) ? "lunas" : "sebagian";
    const { error: payUpdErr } = await supabase
      .from("pembayaran_pemasok")
      .update({
        status: statusTerminBaru,
        keterangan: keterangan || targetTermin.keterangan || "Pembayaran termin pemasok",
        tanggal_bayar: tglBayarIso,
      })
      .eq("id_pembayaran_pemasok", targetTermin.id_pembayaran_pemasok);
    if (payUpdErr) throw payUpdErr;
  } else {
    const { error: payErr } = await supabase.from("pembayaran_pemasok").insert({
      pesanan_id: pesananId,
      termin_ke: terminBerikutnya,
      nominal: nominalBayar,
      tanggal_jatuh_tempo: tagihan.tanggal_jatuh_tempo,
      status: "lunas",
      keterangan: keterangan || "Pembayaran tempo pemasok",
      tanggal_bayar: tglBayarIso,
    });
    if (payErr) throw payErr;
  }

  const { error: updErr } = await supabase
    .from("pesanan_pembelian")
    .update({
      sisa_tagihan: sisaBaru,
      status_bayar: statusBaru,
    })
    .eq("id_pesanan", pesananId);
  if (updErr) throw updErr;

  await logAktivitas({
    modul: "Pembayaran Pemasok",
    aktivitas:
      `Bayar tempo ${tagihan.pemasok?.nama || "Pemasok"} Rp ${nominalBayar}`.slice(
        0,
        50
      ),
    dataSebelum: { sisa_tagihan: sisa, status_bayar: tagihan.status },
    dataSesudah: { sisa_tagihan: sisaBaru, status_bayar: statusBaru },
  });
}

export async function buatPesananPembelianMultiDB(
  input: CreatePesananMultiInput,
  items: BarangRow[]
): Promise<void> {
  if (!input.pemasok_id) throw new Error("Pilih mitra pemasok terlebih dahulu.");
  if (!input.nama_sales.trim()) throw new Error("Isi nama sales pemasok.");
  const validLines = input.items.filter(
    (l) => l.barang_id && Number(l.jumlah_pesan) > 0 && Number(l.harga_beli) > 0
  );
  if (validLines.length === 0) {
    throw new Error("Tambahkan minimal 1 barang dengan jumlah dan harga beli valid.");
  }

  const user = await getCurrentUser();
  const detailRows: Array<{
    satuan_barang_id: string;
    jumlah_pesan: number;
    harga_beli: number;
    subtotal: number;
    nama_barang: string;
  }> = [];

  for (const line of validLines) {
    const brg = items.find((b) => b.id === line.barang_id || b.id_barang === line.barang_id);
    if (!brg) continue;
    const satId =
      brg.satuan_utama_id || brg.satuan_barang?.[0]?.id_satuan_barang;
    if (!satId) {
      throw new Error(`Satuan untuk barang "${brg.nama}" belum terdaftar.`);
    }
    const qty = Math.max(1, Number(line.jumlah_pesan));
    const hargaBeli = Math.max(100, Number(line.harga_beli));
    detailRows.push({
      satuan_barang_id: satId,
      jumlah_pesan: qty,
      harga_beli: hargaBeli,
      subtotal: qty * hargaBeli,
      nama_barang: brg.nama,
    });
  }

  const grandTotal = detailRows.reduce((s, d) => s + d.subtotal, 0);
  const noPesanan = `PO-${Date.now().toString().slice(-8)}`;
  const { data: pesHeader, error: pesErr } = await supabase
    .from("pesanan_pembelian")
    .insert({
      pemasok_id: input.pemasok_id,
      pengguna_id: user?.id || null,
      no_pesanan: noPesanan,
      nama_sales: input.nama_sales.trim().slice(0, 50),
      tanggal_pesan: new Date().toISOString(),
      jenis_bayar: input.jenis_bayar,
      total: grandTotal,
      sisa_tagihan: grandTotal,
      status_barang: "menunggu",
      status_bayar: "belum_lunas",
    })
    .select("id_pesanan")
    .single();
  if (pesErr || !pesHeader) {
    throw pesErr || new Error("Gagal membuat pesanan pembelian.");
  }

  const { error: detErr } = await supabase.from("detail_pesanan").insert(
    detailRows.map((d) => ({
      pesanan_id: pesHeader.id_pesanan,
      satuan_barang_id: d.satuan_barang_id,
      jumlah_pesan: d.jumlah_pesan,
      harga_beli: d.harga_beli,
      subtotal: d.subtotal,
    }))
  );
  if (detErr) throw detErr;

  const jmlTermin =
    input.jenis_bayar === "tempo"
      ? Math.min(4, Math.max(2, Number(input.jumlah_termin || 4)))
      : 1;
  const baseNominal = Math.floor(grandTotal / jmlTermin);
  const remainder = grandTotal - baseNominal * jmlTermin;
  const terminRows = Array.from({ length: jmlTermin }, (_, idx) => {
    const dueDays = input.jenis_bayar === "tempo" ? (idx + 1) * 7 : 0;
    const dueDate = new Date(Date.now() + dueDays * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    return {
      pesanan_id: pesHeader.id_pesanan,
      termin_ke: idx + 1,
      nominal: idx === jmlTermin - 1 ? baseNominal + remainder : baseNominal,
      tanggal_jatuh_tempo: dueDate,
      status: "belum_lunas",
      keterangan:
        input.jenis_bayar === "tempo"
          ? `Termin mingguan ke-${idx + 1} dari ${jmlTermin}`
          : "Pembayaran kontan pesanan pembelian",
    };
  });
  const { error: pbErr } = await supabase
    .from("pembayaran_pemasok")
    .insert(terminRows);
  if (pbErr) throw pbErr;

  await supabase.from("notifikasi").insert({
    jenis: "stok_hampir_habis",
    penerima: "muhamadirfan.mi966@gmail.com",
    saluran: "email",
    pesan: `Pesanan pembelian baru ${noPesanan} (${detailRows.length} jenis barang, total Rp ${grandTotal.toLocaleString("id-ID")}) menunggu verifikasi kedatangan.`,
    status_kirim: "pending",
    waktu: new Date().toISOString(),
  });
  fetch("/api/cron/notifikasi", { method: "POST" }).catch(() => {});

  await logAktivitas({
    modul: "Pesanan Pembelian",
    aktivitas: `Buat ${noPesanan} (${detailRows.length} barang)`.slice(0, 50),
    dataSesudah: {
      no_pesanan: noPesanan,
      total: grandTotal,
      jenis_bayar: input.jenis_bayar,
      jumlah_termin: jmlTermin,
    },
  });
}

export async function terimaPesananBarangDB(
  input: TerimaPesananInput
): Promise<void> {
  const { pesanan, baris, items } = input;
  if (!input.no_surat_jalan.trim()) {
    throw new Error("Isi nomor surat jalan pemasok.");
  }
  if (!input.nama_pengantar.trim()) {
    throw new Error("Isi nama sopir / pengantar pemasok.");
  }

  const user = await getCurrentUser();
  let adaRusak = false;
  let semuaLengkap = true;
  const mutasiDetailPayloads: Array<{
    barang_id: string;
    satuan: string;
    jumlah: number;
    jumlah_rusak: number;
    stok_sebelum: number;
    stok_sesudah: number;
    kode_barang: string;
  }> = [];

  for (const d of pesanan.detail_pesanan) {
    const line = baris.find((b) => b.id_detail_pesanan === d.id_detail_pesanan);
    const ada = line ? line.ada : false;
    const datang = ada ? Math.max(0, Number(line?.jumlah_datang || 0)) : 0;
    const rusak = ada ? Math.min(datang, Math.max(0, Number(line?.jumlah_rusak || 0))) : 0;
    const baik = Math.max(0, datang - rusak);
    const totalDiterimaBaru = Number(d.jumlah_diterima || 0) + baik;

    if (rusak > 0) adaRusak = true;
    if (totalDiterimaBaru < Number(d.jumlah_pesan)) semuaLengkap = false;

    const detUpdate: Record<string, unknown> = {
      jumlah_diterima: totalDiterimaBaru,
    };
    if (rusak > 0) {
      detUpdate.jumlah_retur = Number(d.jumlah_retur || 0) + rusak;
      detUpdate.alasan_retur =
        input.keterangan.trim() || "Barang rusak / cacat saat diterima di gudang";
      detUpdate.foto_retur = input.foto_rusak || null;
      detUpdate.status_retur = "menunggu";
    } else if (d.jumlah_retur > 0 && totalDiterimaBaru >= Number(d.jumlah_pesan)) {
      detUpdate.status_retur = "diganti";
    }

    const { error: detUpdErr } = await supabase
      .from("detail_pesanan")
      .update(detUpdate)
      .eq("id_detail_pesanan", d.id_detail_pesanan);
    if (detUpdErr) throw detUpdErr;

    if (baik > 0 && d.barang_id) {
      const targetBrg = items.find(
        (b) => b.id_barang === d.barang_id || b.id === d.barang_id
      );
      if (targetBrg) {
        const isi = Math.max(1, Number(d.isi_per_satuan || 1));
        const stokSebelum = Number(targetBrg.stok || 0);
        const stokSesudah = stokSebelum + baik * isi;

        const { error: brgUpdErr } = await supabase
          .from("barang")
          .update({ stok: stokSesudah })
          .eq("id_barang", targetBrg.id_barang);
        if (brgUpdErr) throw brgUpdErr;

        mutasiDetailPayloads.push({
          barang_id: targetBrg.id_barang,
          satuan: d.nama_satuan.slice(0, 20),
          jumlah: baik,
          jumlah_rusak: rusak,
          stok_sebelum: stokSebelum,
          stok_sesudah: stokSesudah,
          kode_barang: targetBrg.kode_barang,
        });
      }
    }
  }

  const statusBarangBaru = adaRusak
    ? "retur"
    : semuaLengkap
      ? "diterima"
      : "sebagian_diterima";

  const { error: pesUpdErr } = await supabase
    .from("pesanan_pembelian")
    .update({ status_barang: statusBarangBaru })
    .eq("id_pesanan", pesanan.id_pesanan);
  if (pesUpdErr) throw pesUpdErr;

  if (mutasiDetailPayloads.length > 0) {
    const { data: mutHeader, error: mutErr } = await supabase
      .from("mutasi_barang")
      .insert({
        pengguna_id: user?.id || null,
        pesanan_id: pesanan.id_pesanan,
        jenis: "masuk",
        no_surat_jalan: input.no_surat_jalan.trim().slice(0, 30),
        foto_surat_jalan: input.foto_surat_jalan || null,
        nama_pengantar: input.nama_pengantar.trim().slice(0, 50),
        tujuan: "Gudang Utama",
        alasan: input.keterangan.trim() || `Penerimaan ${pesanan.no_pesanan}`,
        tanggal: new Date().toISOString(),
      })
      .select("id_mutasi")
      .single();
    if (mutErr || !mutHeader) {
      throw mutErr || new Error("Gagal mencatat surat jalan penerimaan.");
    }

    const { error: detMutErr } = await supabase
      .from("detail_mutasi_barang")
      .insert(
        mutasiDetailPayloads.map((m) => ({
          mutasi_id: mutHeader.id_mutasi,
          barang_id: m.barang_id,
          satuan: m.satuan,
          jumlah: m.jumlah,
          jumlah_rusak: m.jumlah_rusak,
          stok_sebelum: m.stok_sebelum,
          stok_sesudah: m.stok_sesudah,
        }))
      );
    if (detMutErr) throw detMutErr;
  }

  await supabase.from("notifikasi").insert({
    jenis: "stok_hampir_habis",
    penerima: "muhamadirfan.mi966@gmail.com",
    saluran: "email",
    pesan: `Penerimaan ${pesanan.no_pesanan} (SJ: ${input.no_surat_jalan.trim()}) dicatat oleh Kasir. Status barang sekarang: ${statusBarangBaru}.`,
    status_kirim: "pending",
    waktu: new Date().toISOString(),
  });
  fetch("/api/cron/notifikasi", { method: "POST" }).catch(() => {});

  await logAktivitas({
    modul: "Penerimaan Pesanan",
    aktivitas: `Terima ${pesanan.no_pesanan} -> ${statusBarangBaru}`.slice(0, 50),
    dataSebelum: { status_barang: pesanan.status_barang },
    dataSesudah: {
      status_barang: statusBarangBaru,
      no_surat_jalan: input.no_surat_jalan.trim(),
    },
  });
}

export async function returBarangPesananDB(
  input: ReturPesananInput
): Promise<void> {
  const { pesanan, id_detail_pesanan, jumlah_retur, alasan_retur, foto_retur, items } =
    input;
  const det = pesanan.detail_pesanan.find(
    (d) => d.id_detail_pesanan === id_detail_pesanan
  );
  if (!det) throw new Error("Pilih barang pada pesanan yang akan diretur.");
  const qty = Math.max(1, Number(jumlah_retur));
  if (qty > Number(det.jumlah_diterima)) {
    throw new Error(
      `Jumlah retur maksimal sesuai jumlah yang diterima (${det.jumlah_diterima} ${det.nama_satuan}).`
    );
  }
  if (!alasan_retur.trim()) {
    throw new Error("Isi alasan retur dan komplain ke sales pemasok.");
  }

  const user = await getCurrentUser();
  const diterimaBaru = Math.max(0, Number(det.jumlah_diterima) - qty);
  const { error: detErr } = await supabase
    .from("detail_pesanan")
    .update({
      jumlah_diterima: diterimaBaru,
      jumlah_retur: Number(det.jumlah_retur || 0) + qty,
      alasan_retur: alasan_retur.trim(),
      foto_retur: foto_retur || null,
      status_retur: "menunggu",
    })
    .eq("id_detail_pesanan", det.id_detail_pesanan);
  if (detErr) throw detErr;

  const { error: pesErr } = await supabase
    .from("pesanan_pembelian")
    .update({ status_barang: "retur" })
    .eq("id_pesanan", pesanan.id_pesanan);
  if (pesErr) throw pesErr;

  const targetBrg = items.find(
    (b) => b.id_barang === det.barang_id || b.id === det.barang_id
  );
  if (targetBrg) {
    const isi = Math.max(1, Number(det.isi_per_satuan || 1));
    const stokSebelum = Number(targetBrg.stok || 0);
    const stokSesudah = Math.max(0, stokSebelum - qty * isi);

    const { error: brgErr } = await supabase
      .from("barang")
      .update({ stok: stokSesudah })
      .eq("id_barang", targetBrg.id_barang);
    if (brgErr) throw brgErr;

    const { data: mutHeader, error: mutErr } = await supabase
      .from("mutasi_barang")
      .insert({
        pengguna_id: user?.id || null,
        pesanan_id: pesanan.id_pesanan,
        jenis: "retur",
        no_surat_jalan: `RET-${pesanan.no_pesanan}`.slice(0, 30),
        tujuan: pesanan.nama_pemasok.slice(0, 50),
        alasan: alasan_retur.trim(),
        tanggal: new Date().toISOString(),
      })
      .select("id_mutasi")
      .single();
    if (mutErr || !mutHeader) {
      throw mutErr || new Error("Gagal mencatat mutasi retur.");
    }

    const { error: detMutErr } = await supabase
      .from("detail_mutasi_barang")
      .insert({
        mutasi_id: mutHeader.id_mutasi,
        barang_id: targetBrg.id_barang,
        satuan: det.nama_satuan.slice(0, 20),
        jumlah: qty,
        jumlah_rusak: qty,
        stok_sebelum: stokSebelum,
        stok_sesudah: stokSesudah,
      });
    if (detMutErr) throw detMutErr;
  }

  await supabase.from("notifikasi").insert({
    jenis: "stok_hampir_habis",
    penerima: "muhamadirfan.mi966@gmail.com",
    saluran: "email",
    pesan: `Retur ${qty} ${det.nama_satuan} ${det.nama_barang} pada ${pesanan.no_pesanan} (Sales: ${pesanan.nama_sales || "-"}). Alasan: ${alasan_retur.trim()}.`,
    status_kirim: "pending",
    waktu: new Date().toISOString(),
  });
  fetch("/api/cron/notifikasi", { method: "POST" }).catch(() => {});

  await logAktivitas({
    modul: "Retur Pesanan",
    aktivitas: `Retur ${pesanan.no_pesanan}: ${qty} ${det.nama_satuan}`.slice(
      0,
      50
    ),
    dataSebelum: { status_barang: pesanan.status_barang },
    dataSesudah: { status_barang: "retur", jumlah_retur: qty },
  });
}

export async function simpanBarangKeluarMultiDB(
  input: BarangKeluarMultiInput,
  items: BarangRow[]
): Promise<void> {
  if (!input.tujuan.trim()) {
    throw new Error("Isi tujuan pengeluaran barang.");
  }
  if (!input.alasan.trim()) {
    throw new Error("Isi alasan pengeluaran barang.");
  }

  const validLines = input.items.filter(
    (l) => l.barang_id && Number(l.jumlah) > 0
  );
  if (validLines.length === 0) {
    throw new Error("Tambahkan minimal 1 barang keluar dengan jumlah valid.");
  }

  // Hitung total keluar per barang agar aman bila ada barang yang dipilih ganda
  const qtyByBarang = new Map<string, number>();
  for (const l of validLines) {
    qtyByBarang.set(
      l.barang_id,
      (qtyByBarang.get(l.barang_id) || 0) + Number(l.jumlah)
    );
  }

  for (const [barangId, totalQty] of qtyByBarang.entries()) {
    const brg = items.find((b) => b.id === barangId || b.id_barang === barangId);
    if (!brg) throw new Error("Barang tidak ditemukan di katalog.");
    if (totalQty > Number(brg.stok)) {
      throw new Error(
        `Stok "${brg.nama}" tidak cukup (Tersedia: ${brg.stok} ${brg.satuan_dasar}, Diminta: ${totalQty}).`
      );
    }
  }

  const user = await getCurrentUser();
  const { data: mutHeader, error: mutErr } = await supabase
    .from("mutasi_barang")
    .insert({
      pengguna_id: user?.id || null,
      pesanan_id: null,
      jenis: "keluar",
      no_surat_jalan: `OUT-${Date.now().toString().slice(-6)}`,
      tujuan: input.tujuan.trim().slice(0, 50),
      alasan: input.alasan.trim(),
      tanggal: new Date().toISOString(),
    })
    .select("id_mutasi")
    .single();
  if (mutErr || !mutHeader) {
    throw mutErr || new Error("Gagal mencatat pengeluaran barang.");
  }

  const detailPayloads: Array<{
    mutasi_id: string;
    barang_id: string;
    satuan: string;
    jumlah: number;
    jumlah_rusak: number;
    stok_sebelum: number;
    stok_sesudah: number;
  }> = [];

  for (const [barangId, totalQty] of qtyByBarang.entries()) {
    const brg = items.find((b) => b.id === barangId || b.id_barang === barangId)!;
    const stokSebelum = Number(brg.stok);
    const stokSesudah = Math.max(0, stokSebelum - totalQty);

    const { error: updErr } = await supabase
      .from("barang")
      .update({ stok: stokSesudah })
      .eq("id_barang", brg.id_barang);
    if (updErr) throw updErr;

    detailPayloads.push({
      mutasi_id: mutHeader.id_mutasi,
      barang_id: brg.id_barang,
      satuan: (brg.satuan_dasar || "Pcs").slice(0, 20),
      jumlah: totalQty,
      jumlah_rusak: 0,
      stok_sebelum: stokSebelum,
      stok_sesudah: stokSesudah,
    });

    if (stokSesudah <= Number(brg.stok_minimum)) {
      await supabase.from("notifikasi").insert({
        jenis: "stok_hampir_habis",
        penerima: "muhamadirfan.mi966@gmail.com",
        saluran: "email",
        pesan: `Stok ${brg.kode_barang} - ${brg.nama} menipis pasca barang keluar (Sisa: ${stokSesudah} ${brg.satuan_dasar}, Min: ${brg.stok_minimum}).`,
        status_kirim: "pending",
        waktu: new Date().toISOString(),
      });
      fetch("/api/cron/notifikasi", { method: "POST" }).catch(() => {});
    }
  }

  const { error: detErr } = await supabase
    .from("detail_mutasi_barang")
    .insert(detailPayloads);
  if (detErr) throw detErr;

  await logAktivitas({
    modul: "Barang Keluar",
    aktivitas: `Barang keluar (${detailPayloads.length} jenis) -> ${input.tujuan.trim()}`.slice(
      0,
      50
    ),
    dataSesudah: {
      tujuan: input.tujuan.trim(),
      alasan: input.alasan.trim(),
      jumlah_item: detailPayloads.length,
    },
  });
}

export async function ubahBatasStokMinimumDB(
  barang: BarangRow,
  stokMinimum: number
): Promise<void> {
  const nilaiBaru = Math.max(1, Math.floor(Number(stokMinimum) || 1));
  const targetId = barang.id_barang || barang.id;
  const { error } = await supabase
    .from("barang")
    .update({ stok_minimum: nilaiBaru })
    .eq("id_barang", targetId);
  if (error) throw error;

  await logAktivitas({
    modul: "Barang",
    aktivitas: `Ubah batas min ${barang.kode_barang}: ${barang.stok_minimum} -> ${nilaiBaru}`.slice(
      0,
      50
    ),
    dataSebelum: { stok_minimum: barang.stok_minimum },
    dataSesudah: { stok_minimum: nilaiBaru },
  });
}
