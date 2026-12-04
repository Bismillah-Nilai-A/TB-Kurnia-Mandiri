import { supabase } from "@/lib/supabase";

export interface TransactionRow {
  no_nota: string;
  pelanggan: string;
  total: number;
  metode: string;
  status: string;
  tanggal: string;
}

export interface PengirimanRingkasRow {
  id_pengiriman: string;
  no_nota: string;
  pelanggan: string;
  alamat_tujuan: string;
  status: string;
  tanggal: string;
}

export interface DashboardDataResult {
  totalTransaksi: number;
  pendapatanHariIni: number;
  stokMenipisCount: number;
  pelangganCount: number;
  kasbonMenungguCount: number;
  totalHutangPemasok: number;
  pengirimanStats: {
    menunggu: number;
    perjalanan: number;
    selesai: number;
    kendala: number;
  };
  recentTransactions: TransactionRow[];
  recentDeliveries: PengirimanRingkasRow[];
}

export const EMPTY_DASHBOARD_DATA: DashboardDataResult = {
  totalTransaksi: 0,
  pendapatanHariIni: 0,
  stokMenipisCount: 0,
  pelangganCount: 0,
  kasbonMenungguCount: 0,
  totalHutangPemasok: 0,
  pengirimanStats: {
    menunggu: 0,
    perjalanan: 0,
    selesai: 0,
    kendala: 0,
  },
  recentTransactions: [],
  recentDeliveries: [],
};

export async function muatDataDashboard(
  penggunaId?: string
): Promise<DashboardDataResult> {
  const result: DashboardDataResult = {
    ...EMPTY_DASHBOARD_DATA,
    pengirimanStats: { ...EMPTY_DASHBOARD_DATA.pengirimanStats },
    recentTransactions: [],
    recentDeliveries: [],
  };

  const [txRes, brgRes, custRes, ksbRes, poRes, krmRes] = await Promise.all([
    supabase
      .from("transaksi")
      .select(
        "no_nota, total, jenis_pembayaran, status_bayar, tanggal, pelanggan:pelanggan_id(nama)"
      )
      .order("tanggal", { ascending: false })
      .limit(5),
    supabase.from("barang").select("id_barang, stok, stok_minimum"),
    supabase.from("pelanggan").select("*", { count: "exact", head: true }),
    supabase
      .from("kasbon")
      .select("*", { count: "exact", head: true })
      .eq("status", "menunggu"),
    supabase
      .from("pesanan_pembelian")
      .select("sisa_tagihan")
      .gt("sisa_tagihan", 0),
    supabase
      .from("pengiriman")
      .select(
        "id_pengiriman, pengguna_id, alamat_tujuan, status, tanggal_penugasan, transaksi:transaksi_id(no_nota, pelanggan:pelanggan_id(nama))"
      )
      .order("tanggal_penugasan", { ascending: false })
      .limit(20),
  ]);

  if (txRes.data) {
    result.recentTransactions = (
      txRes.data as Array<Record<string, unknown>>
    ).map((t) => {
      const plg = (t.pelanggan as Record<string, unknown>) || null;
      return {
        no_nota: String(t.no_nota),
        pelanggan: plg?.nama ? String(plg.nama) : "Pelanggan Umum",
        total: Number(t.total) || 0,
        metode: String(t.jenis_pembayaran || "tunai").toUpperCase(),
        status: String(t.status_bayar || "lunas"),
        tanggal: new Date(String(t.tanggal)).toLocaleString("id-ID", {
          dateStyle: "short",
          timeStyle: "short",
        }),
      };
    });
    result.totalTransaksi = txRes.data.length;
    result.pendapatanHariIni = (
      txRes.data as Array<Record<string, unknown>>
    ).reduce((acc, curr) => acc + (Number(curr.total) || 0), 0);
  }

  if (brgRes.data) {
    result.stokMenipisCount = brgRes.data.filter(
      (b) => Number(b.stok) <= Number(b.stok_minimum ?? 5)
    ).length;
  }

  if (custRes.count !== null && custRes.count !== undefined) {
    result.pelangganCount = custRes.count;
  }

  if (ksbRes.count !== null && ksbRes.count !== undefined) {
    result.kasbonMenungguCount = ksbRes.count;
  }

  if (poRes.data) {
    result.totalHutangPemasok = poRes.data.reduce(
      (acc, p) => acc + (Number(p.sisa_tagihan) || 0),
      0
    );
  }

  if (krmRes.data) {
    const rawKrm = krmRes.data as Array<Record<string, unknown>>;
    const scopedKrm = penggunaId
      ? rawKrm.filter(
          (k) => !k.pengguna_id || String(k.pengguna_id) === penggunaId
        )
      : rawKrm;

    for (const k of scopedKrm) {
      const st = String(k.status || "belum_dikirim");
      if (st === "belum_dikirim") result.pengirimanStats.menunggu += 1;
      else if (st === "sedang_dikirim") result.pengirimanStats.perjalanan += 1;
      else if (st === "diterima" || st === "terkirim")
        result.pengirimanStats.selesai += 1;
      else result.pengirimanStats.kendala += 1;
    }

    result.recentDeliveries = scopedKrm.slice(0, 5).map((k) => {
      const trx = (k.transaksi as Record<string, unknown>) || null;
      const plg = (trx?.pelanggan as Record<string, unknown>) || null;
      return {
        id_pengiriman: String(k.id_pengiriman),
        no_nota: trx?.no_nota ? String(trx.no_nota) : "-",
        pelanggan: plg?.nama ? String(plg.nama) : "Pelanggan",
        alamat_tujuan: String(k.alamat_tujuan || "-"),
        status: String(k.status || "belum_dikirim"),
        tanggal: new Date(String(k.tanggal_penugasan)).toLocaleString("id-ID", {
          dateStyle: "short",
          timeStyle: "short",
        }),
      };
    });
  }

  return result;
}
