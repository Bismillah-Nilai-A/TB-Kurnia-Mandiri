import { supabase, logAktivitas, getCurrentUser } from "@/lib/supabase";
import type { Database } from "@/lib/types";

export type SatuanBarangRow =
  Database["public"]["Tables"]["satuan_barang"]["Row"];
export type PemasokRow = Database["public"]["Tables"]["pemasok"]["Row"];
export type TagihanPemasokRow = {
  id_tagihan: string;
  id: string;
  id_pesanan: string;
  pemasok_id: string;
  mutasi_id: string | null;
  jumlah_tagihan: number;
  sisa_tagihan: number;
  tanggal_jatuh_tempo: string;
  status: string;
  created_at: string;
  pemasok?: { nama: string; kontak?: string | null } | null;
  mutasi?: { no_surat_jalan: string | null; tanggal: string } | null;
  pembayaran_pemasok?: Array<{
    id_pembayaran_pemasok: string;
    id: string;
    nominal: number;
    tanggal_bayar: string;
    keterangan: string | null;
  }>;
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
  pemasokList: PemasokRow[];
  tagihanPemasokList: TagihanPemasokRow[];
}> {
  const [brgRes, mutRes, rstRes, pmkRes, tghRes] = await Promise.all([
    supabase
      .from("barang")
      .select("*, satuan_barang(*)")
      .order("kode_barang", { ascending: true }),
    supabase
      .from("detail_mutasi_barang")
      .select(
        `
        id_detail_mutasi, satuan, jumlah, jumlah_rusak, stok_sebelum, stok_sesudah,
        mutasi:mutasi_barang(id_mutasi, jenis, pesanan_id, no_surat_jalan, foto_surat_jalan, nama_pengantar, tujuan, alasan, tanggal, pesanan:pesanan_id(pemasok_id, jenis_bayar, pemasok:pemasok_id(nama))),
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
        mutasi_barang(no_surat_jalan, tanggal),
        pembayaran_pemasok(id_pembayaran_pemasok, termin_ke, nominal, tanggal_jatuh_tempo, tanggal_bayar, status, keterangan)
      `
      )
      .eq("jenis_bayar", "tempo")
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

  const tagihanPemasokList: TagihanPemasokRow[] = (
    (tghRes.data || []) as Array<Record<string, unknown>>
  ).map((t) => {
    const pbRaw = Array.isArray(t.pembayaran_pemasok)
      ? (t.pembayaran_pemasok as Array<Record<string, unknown>>)
      : [];
    const pbList = pbRaw
      .filter((pb) => pb.tanggal_bayar)
      .map((pb) => ({
        id_pembayaran_pemasok: String(pb.id_pembayaran_pemasok || pb.id),
        id: String(pb.id_pembayaran_pemasok || pb.id),
        nominal: Number(pb.nominal || 0),
        tanggal_bayar: String(pb.tanggal_bayar),
        keterangan: pb.keterangan ? String(pb.keterangan) : null,
      }));
    const firstDue = pbRaw[0]?.tanggal_jatuh_tempo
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
      pemasok_id: String(t.pemasok_id),
      mutasi_id: null,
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

export async function hapusBarangDariDatabase(item: BarangRow): Promise<void> {
  const { error: delError } = await supabase
    .from("barang")
    .delete()
    .eq("id_barang", item.id_barang || item.id);
  if (delError) throw delError;

  await logAktivitas({
    modul: "Barang",
    aktivitas: `Menghapus barang ${item.kode_barang}`.slice(0, 50),
    dataSebelum: { kode_barang: item.kode_barang, nama: item.nama },
  });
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
  keterangan?: string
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

  const { error: payErr } = await supabase.from("pembayaran_pemasok").insert({
    pesanan_id: pesananId,
    termin_ke: terminBerikutnya,
    nominal: nominalBayar,
    tanggal_jatuh_tempo: tagihan.tanggal_jatuh_tempo,
    status: "lunas",
    keterangan: keterangan || "Pembayaran tempo pemasok",
    tanggal_bayar: new Date().toISOString(),
  });
  if (payErr) throw payErr;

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
