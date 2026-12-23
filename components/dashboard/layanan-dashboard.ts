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
  ringkasan_barang: string;
  status: string;
  tanggal: string;
}

export interface AdminKasbonPendingRow {
  id_kasbon: string;
  no_nota: string;
  nama_pelanggan: string;
  tanggal: string;
  jumlah_kasbon: number;
  status: string;
}

export interface AdminPesananRow {
  id_pesanan: string;
  no_pesanan: string;
  nama_pemasok: string;
  nama_sales: string;
  tanggal_pesan: string;
  jenis_bayar: string;
  status_barang: string;
  status_bayar: string;
  total: number;
}

export interface StokMenipisRingkasRow {
  id_barang: string;
  kode_barang: string;
  nama: string;
  stok: number;
  stok_minimum: number;
  satuan_dasar: string;
}

export interface DashboardDataResult {
  totalTransaksi: number;
  pendapatanHariIni: number;
  totalPenjualanAll: number;
  transaksiCountAll: number;
  barangAktifCount: number;
  stokMenipisCount: number;
  pelangganCount: number;
  totalPiutang: number;
  kasbonMenungguCount: number;
  penukaranMenungguCount: number;
  pesananCount: number;
  totalHutangPemasok: number;
  pengirimanStats: {
    total: number;
    menunggu: number;
    perjalanan: number;
    selesai: number;
    kendala: number;
  };
  recentTransactions: TransactionRow[];
  recentDeliveries: PengirimanRingkasRow[];
  pendingKasbonList: AdminKasbonPendingRow[];
  recentPesananList: AdminPesananRow[];
  pesananMenungguList: AdminPesananRow[];
  stokMenipisList: StokMenipisRingkasRow[];
}

export const EMPTY_DASHBOARD_DATA: DashboardDataResult = {
  totalTransaksi: 0,
  pendapatanHariIni: 0,
  totalPenjualanAll: 0,
  transaksiCountAll: 0,
  barangAktifCount: 0,
  stokMenipisCount: 0,
  pelangganCount: 0,
  totalPiutang: 0,
  kasbonMenungguCount: 0,
  penukaranMenungguCount: 0,
  pesananCount: 0,
  totalHutangPemasok: 0,
  pengirimanStats: {
    total: 0,
    menunggu: 0,
    perjalanan: 0,
    selesai: 0,
    kendala: 0,
  },
  recentTransactions: [],
  recentDeliveries: [],
  pendingKasbonList: [],
  recentPesananList: [],
  pesananMenungguList: [],
  stokMenipisList: [],
};

export async function muatDataDashboard(
  penggunaId?: string
): Promise<DashboardDataResult> {
  const result: DashboardDataResult = {
    ...EMPTY_DASHBOARD_DATA,
    pengirimanStats: { ...EMPTY_DASHBOARD_DATA.pengirimanStats },
    recentTransactions: [],
    recentDeliveries: [],
    pendingKasbonList: [],
    recentPesananList: [],
    pesananMenungguList: [],
    stokMenipisList: [],
  };

  const [txRes, txAllRes, brgRes, custRes, ksbRes, poRes, krmRes, tukarRes] =
    await Promise.all([
      supabase
        .from("transaksi")
        .select(
          "no_nota, total, jenis_pembayaran, status_bayar, tanggal, pelanggan:pelanggan_id(nama)"
        )
        .order("tanggal", { ascending: false })
        .limit(5),
      supabase.from("transaksi").select("total, sisa_tagihan"),
      supabase
        .from("barang")
        .select("id_barang, kode_barang, nama, stok, stok_minimum, satuan_dasar")
        .order("stok", { ascending: true }),
      supabase.from("pelanggan").select("*", { count: "exact", head: true }),
      supabase
        .from("kasbon")
        .select(
          "id_kasbon, jumlah_kasbon, status, pelanggan:pelanggan_id(nama), transaksi:transaksi_id(no_nota, tanggal)"
        )
        .eq("status", "menunggu")
        .order("id_kasbon", { ascending: false }),
      supabase
        .from("pesanan_pembelian")
        .select(
          "id_pesanan, no_pesanan, nama_sales, jenis_bayar, status_barang, status_bayar, total, sisa_tagihan, tanggal_pesan, pemasok:pemasok_id(nama)"
        )
        .order("tanggal_pesan", { ascending: false }),
      supabase
        .from("pengiriman")
        .select(
          `
          id_pengiriman, pengguna_id, alamat_tujuan, status, tanggal_penugasan,
          transaksi:transaksi_id(
            no_nota,
            pelanggan:pelanggan_id(nama),
            detail_transaksi(
              jumlah,
              satuan_barang:satuan_barang_id(nama_satuan, barang:barang_id(nama))
            )
          )
          `
        )
        .order("tanggal_penugasan", { ascending: false })
        .limit(20),
      supabase
        .from("penukaran")
        .select("id_penukaran", { count: "exact", head: true })
        .eq("status", "menunggu"),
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

  if (txAllRes.data) {
    result.transaksiCountAll = txAllRes.data.length;
    result.totalPenjualanAll = txAllRes.data.reduce(
      (acc, curr) => acc + (Number(curr.total) || 0),
      0
    );
    result.totalPiutang = txAllRes.data.reduce(
      (acc, curr) => acc + (Number(curr.sisa_tagihan) || 0),
      0
    );
  }

  if (brgRes.data) {
    const rawBrg = brgRes.data as Array<Record<string, unknown>>;
    result.barangAktifCount = rawBrg.length;
    const lowItems = rawBrg.filter(
      (b) => Number(b.stok) <= Number(b.stok_minimum ?? 5)
    );
    result.stokMenipisCount = lowItems.length;
    result.stokMenipisList = lowItems.slice(0, 6).map((b) => ({
      id_barang: String(b.id_barang),
      kode_barang: String(b.kode_barang || "-"),
      nama: String(b.nama || "Barang"),
      stok: Number(b.stok ?? 0),
      stok_minimum: Number(b.stok_minimum ?? 5),
      satuan_dasar: String(b.satuan_dasar || "Pcs"),
    }));
  }

  if (tukarRes.count !== null && tukarRes.count !== undefined) {
    result.penukaranMenungguCount = tukarRes.count;
  }

  if (custRes.count !== null && custRes.count !== undefined) {
    result.pelangganCount = custRes.count;
  }

  if (ksbRes.data) {
    result.kasbonMenungguCount = ksbRes.data.length;
    result.pendingKasbonList = (
      ksbRes.data as Array<Record<string, unknown>>
    ).map((k) => {
      const plg = (k.pelanggan as Record<string, unknown>) || null;
      const trx = (k.transaksi as Record<string, unknown>) || null;
      return {
        id_kasbon: String(k.id_kasbon),
        no_nota: trx?.no_nota ? String(trx.no_nota) : "-",
        nama_pelanggan: plg?.nama ? String(plg.nama) : "Pelanggan",
        tanggal: trx?.tanggal
          ? new Date(String(trx.tanggal)).toLocaleString("id-ID", {
              dateStyle: "short",
              timeStyle: "short",
            })
          : "-",
        jumlah_kasbon: Number(k.jumlah_kasbon) || 0,
        status: String(k.status || "menunggu"),
      };
    });
  }

  if (poRes.data) {
    const rawPo = poRes.data as Array<Record<string, unknown>>;
    result.pesananCount = rawPo.length;
    result.totalHutangPemasok = rawPo.reduce(
      (acc, p) => acc + (Number(p.sisa_tagihan) || 0),
      0
    );
    const mappedPo: AdminPesananRow[] = rawPo.map((p) => {
      const pmk = (p.pemasok as Record<string, unknown>) || null;
      return {
        id_pesanan: String(p.id_pesanan),
        no_pesanan: String(p.no_pesanan),
        nama_pemasok: pmk?.nama ? String(pmk.nama) : "Pemasok",
        nama_sales: p.nama_sales ? String(p.nama_sales) : "-",
        tanggal_pesan: p.tanggal_pesan
          ? new Date(String(p.tanggal_pesan)).toLocaleDateString("id-ID")
          : "-",
        jenis_bayar: String(p.jenis_bayar || "tunai"),
        status_barang: String(p.status_barang || "menunggu"),
        status_bayar: String(p.status_bayar || "belum_lunas"),
        total: Number(p.total) || 0,
      };
    });
    result.recentPesananList = mappedPo.slice(0, 5);
    result.pesananMenungguList = mappedPo
      .filter(
        (p) =>
          p.status_barang !== "diterima" && p.status_barang !== "Selesai"
      )
      .slice(0, 5);
  }

  if (krmRes.data) {
    const rawKrm = krmRes.data as Array<Record<string, unknown>>;
    const scopedKrm = penggunaId
      ? rawKrm.filter(
          (k) => !k.pengguna_id || String(k.pengguna_id) === penggunaId
        )
      : rawKrm;

    result.pengirimanStats.total = scopedKrm.length;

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
      const rawDet = Array.isArray(trx?.detail_transaksi)
        ? (trx.detail_transaksi as Array<Record<string, unknown>>)
        : [];
      const ringkasanBarang =
        rawDet
          .map((d) => {
            const sb = (d.satuan_barang as Record<string, unknown>) || null;
            const brg = (sb?.barang as Record<string, unknown>) || null;
            const qty = Number(d.jumlah || 0);
            const sat = sb?.nama_satuan ? String(sb.nama_satuan) : "Pcs";
            const nm = brg?.nama ? String(brg.nama) : "Barang";
            return `${qty} ${sat} ${nm}`;
          })
          .join(", ") || "Lihat rincian nota";
      return {
        id_pengiriman: String(k.id_pengiriman),
        no_nota: trx?.no_nota ? String(trx.no_nota) : "-",
        pelanggan: plg?.nama ? String(plg.nama) : "Pelanggan",
        alamat_tujuan: String(k.alamat_tujuan || "-"),
        ringkasan_barang: ringkasanBarang,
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
