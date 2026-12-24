import { supabase, getCurrentUser, logAktivitas } from "@/lib/supabase";
import {
  kirimNotifikasiKePenggunaAtauPeran,
  kirimNotifikasiKePeran,
} from "@/lib/notif-penerima";
import type { Database, JenisPembayaran, StatusBayar } from "@/lib/types";
import {
  type BarangRow as MappedBarangRow,
  mapBarangWithSatuan,
} from "@/components/barang/layanan-barang";

export type BarangRow = MappedBarangRow;
export type PelangganRow = Database["public"]["Tables"]["pelanggan"]["Row"] & {
  id: string;
};
export type TransaksiRow = Database["public"]["Tables"]["transaksi"]["Row"] & {
  id: string;
  pelanggan?: { nama: string; alamat?: string | null } | null;
  pengguna?: { nama: string } | null;
  detail_transaksi?: Array<{
    id: string;
    id_detail_transaksi?: string;
    satuan_barang_id?: string;
    jumlah: number;
    harga_awal?: number;
    harga_modal?: number;
    harga_asli?: number;
    harga_nego?: number | null;
    harga_satuan: number;
    subtotal: number;
    satuan_barang?: {
      id_satuan_barang?: string;
      id: string;
      nama_satuan: string;
      harga_modal: number;
      harga_jual_awal: number;
      barang?: {
        kode_barang: string;
        nama: string;
        satuan_dasar: string;
      } | null;
    } | null;
    barang?: { kode_barang: string; nama: string; satuan: string } | null;
  }>;
};

export interface CartItem {
  barang: BarangRow;
  jumlah: number;
  hargaNego: string; // Kosong jika pakai harga jual awal, terisi jika pembeli menawar harga
}

export interface SnapPayResult {
  transaction_id?: string;
  order_id?: string;
  payment_type?: string;
  transaction_status?: string;
  status_message?: string;
}

export interface SnapPayCallbacks {
  onSuccess?: (result: SnapPayResult) => void;
  onPending?: (result: SnapPayResult) => void;
  onError?: (result: SnapPayResult) => void;
  onClose?: () => void;
}

declare global {
  interface Window {
    snap?: {
      pay: (snapToken: string, callbacks?: SnapPayCallbacks) => void;
    };
  }
}

export const MIDTRANS_VA_QRIS_PAYMENTS = [
  "gopay",
  "other_qris",
  "bca_va",
  "bni_va",
  "bri_va",
  "echannel",
  "permata_va",
  "cimb_va",
  "other_va",
];

let snapScriptPromise: Promise<void> | null = null;

export function loadMidtransSnapScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Midtrans Snap hanya berjalan di browser."));
  }
  if (window.snap && typeof window.snap.pay === "function") {
    return Promise.resolve();
  }
  if (snapScriptPromise) {
    return snapScriptPromise;
  }

  snapScriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(
      "midtrans-snap-script"
    ) as HTMLScriptElement | null;
    if (existing) {
      if (window.snap && typeof window.snap.pay === "function") {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          snapScriptPromise = null;
          reject(new Error("Gagal memuat skrip Midtrans Snap."));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.id = "midtrans-snap-script";
    script.src = "https://app.sandbox.midtrans.com/snap/snap.js";
    const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || "";
    if (clientKey) {
      script.setAttribute("data-client-key", clientKey);
    }
    script.async = true;
    script.onload = () => {
      if (window.snap && typeof window.snap.pay === "function") {
        resolve();
      } else {
        snapScriptPromise = null;
        reject(new Error("Objek Midtrans Snap tidak tersedia."));
      }
    };
    script.onerror = () => {
      snapScriptPromise = null;
      reject(new Error("Gagal mengunduh skrip Midtrans Snap Sandbox."));
    };
    document.body.appendChild(script);
  });

  return snapScriptPromise;
}

export interface SnapModalState {
  orderId: string;
  total: number;
  token: string;
  redirectUrl: string;
  metode: "qris" | "va";
}

export interface PenukaranRow {
  id: string;
  id_penukaran: string;
  transaksi_id: string;
  status: string;
  alasan_penukaran: string | null;
  alasan_penolakan: string | null;
  selisih_harga: number;
  tanggal_pengajuan: string;
  tanggal_selesai: string | null;
  no_nota: string;
  nama_pelanggan: string;
  ringkasan_tukar: string;
}

export const STATUS_MAP: Record<StatusBayar, { label: string; style: string }> = {
  lunas: { label: "Lunas", style: "bg-emerald-50 text-emerald-700" },
  menunggu: { label: "Menunggu", style: "bg-amber-50 text-amber-700" },
  sebagian: { label: "Sebagian", style: "bg-blue-50 text-blue-700" },
  dibatalkan: { label: "Dibatalkan", style: "bg-red-50 text-red-700" },
};

export const FALLBACK_PRODUCTS: BarangRow[] = [];
export const FALLBACK_CUSTOMERS: PelangganRow[] = [];
export const FALLBACK_TRANSACTIONS: TransaksiRow[] = [];

export const getHargaModal = (b: BarangRow) =>
  Number(b.harga_modal) ||
  Number(b.harga_beli) ||
  Math.round(Number(b.harga) / 1.3);

export const getEffectivePrice = (c: CartItem) => {
  if (c.hargaNego.trim() !== "" && !isNaN(Number(c.hargaNego))) {
    return Number(c.hargaNego);
  }
  return Number(c.barang.harga);
};

export const isNegoInvalid = (c: CartItem) => {
  if (c.hargaNego.trim() === "") return false;
  const negoNum = Number(c.hargaNego);
  const modalNum = getHargaModal(c.barang);
  return isNaN(negoNum) || negoNum < modalNum;
};

export async function muatDataPos(): Promise<{
  transactions: TransaksiRow[];
  barangList: BarangRow[];
  pelangganList: PelangganRow[];
  penukaranList: PenukaranRow[];
}> {
  const [trxRes, brgRes, plgRes, pnkRes] = await Promise.all([
    supabase
      .from("transaksi")
      .select(
        `
        *,
        pelanggan:pelanggan_id(nama, alamat),
        pengguna:pengguna_id(nama),
        detail_transaksi(
          id_detail_transaksi, satuan_barang_id, jumlah, harga_awal, harga_nego, harga_satuan, subtotal,
          satuan_barang:satuan_barang_id(
            id_satuan_barang, nama_satuan, harga_modal, harga_jual_awal,
            barang:barang_id(kode_barang, nama, satuan_dasar)
          )
        )
      `
      )
      .order("tanggal", { ascending: false })
      .limit(100),
    supabase
      .from("barang")
      .select("*, satuan_barang(*)")
      .neq("status", "nonaktif")
      .order("kode_barang", { ascending: true }),
    supabase
      .from("pelanggan")
      .select("*")
      .order("nama", { ascending: true }),
    supabase
      .from("penukaran")
      .select(
        `
        *,
        transaksi:transaksi_id(no_nota, pelanggan:pelanggan_id(nama)),
        detail_penukaran(
          jumlah_kembali, kondisi_barang, jumlah_pengganti,
          satuan_asal:satuan_asal_id(nama_satuan, barang:barang_id(nama)),
          satuan_pengganti:satuan_pengganti_id(nama_satuan, barang:barang_id(nama))
        )
      `
      )
      .order("tanggal_pengajuan", { ascending: false }),
  ]);

  if (trxRes.error) throw trxRes.error;
  if (brgRes.error) throw brgRes.error;
  if (plgRes.error) throw plgRes.error;

  const barangList = (
    (brgRes.data || []) as Array<Record<string, unknown>>
  ).map(mapBarangWithSatuan);

  const transactions: TransaksiRow[] = (
    (trxRes.data || []) as Array<Record<string, unknown>>
  ).map((t) => {
    const rawDet = Array.isArray(t.detail_transaksi)
      ? (t.detail_transaksi as Array<Record<string, unknown>>)
      : [];
    const idTrx = String(t.id_transaksi || t.id);
    return {
      ...(t as unknown as TransaksiRow),
      id_transaksi: idTrx,
      id: idTrx,
      detail_transaksi: rawDet.map((d) => {
        const sb = (d.satuan_barang as Record<string, unknown>) || null;
        const brg = (sb?.barang as Record<string, unknown>) || null;
        const hargaAwal = Number(d.harga_awal ?? d.harga_satuan ?? 0);
        const idDet = String(d.id_detail_transaksi || d.id);
        return {
          id: idDet,
          id_detail_transaksi: idDet,
          satuan_barang_id: d.satuan_barang_id
            ? String(d.satuan_barang_id)
            : undefined,
          jumlah: Number(d.jumlah ?? 0),
          harga_awal: hargaAwal,
          harga_asli: hargaAwal,
          harga_modal: Number(sb?.harga_modal ?? 0),
          harga_nego: d.harga_nego !== null ? Number(d.harga_nego) : null,
          harga_satuan: Number(d.harga_satuan ?? 0),
          subtotal: Number(d.subtotal ?? 0),
          barang: brg
            ? {
                kode_barang: String(brg.kode_barang),
                nama: String(brg.nama),
                satuan: String(sb?.nama_satuan || brg.satuan_dasar || "Pcs"),
              }
            : null,
        };
      }),
    };
  });

  const pelangganList: PelangganRow[] = (
    (plgRes.data || []) as Array<Record<string, unknown>>
  ).map((p) => ({
    ...(p as unknown as PelangganRow),
    id_pelanggan: String(p.id_pelanggan || p.id),
    id: String(p.id_pelanggan || p.id),
  }));

  const penukaranList: PenukaranRow[] = (
    (pnkRes.data || []) as Array<Record<string, unknown>>
  ).map((p) => {
    const trx = (p.transaksi as Record<string, unknown>) || null;
    const plg = (trx?.pelanggan as Record<string, unknown>) || null;
    const dets = Array.isArray(p.detail_penukaran)
      ? (p.detail_penukaran as Array<Record<string, unknown>>)
      : [];
    const firstDet = dets[0] || null;
    const asalSb = (firstDet?.satuan_asal as Record<string, unknown>) || null;
    const asalBrg = (asalSb?.barang as Record<string, unknown>) || null;
    const gantiSb =
      (firstDet?.satuan_pengganti as Record<string, unknown>) || null;
    const gantiBrg = (gantiSb?.barang as Record<string, unknown>) || null;
    const ringkasan =
      asalBrg && gantiBrg
        ? `${asalBrg.nama} (${firstDet?.jumlah_kembali}) -> ${gantiBrg.nama} (${firstDet?.jumlah_pengganti})`
        : "Menunggu verifikasi barang pengganti";
    const idPnk = String(p.id_penukaran || p.id);
    return {
      id: idPnk,
      id_penukaran: idPnk,
      transaksi_id: String(p.transaksi_id),
      status: String(p.status || "menunggu"),
      alasan_penukaran: p.alasan_penukaran ? String(p.alasan_penukaran) : null,
      alasan_penolakan: p.alasan_penolakan ? String(p.alasan_penolakan) : null,
      selisih_harga: Number(p.selisih_harga || 0),
      tanggal_pengajuan: String(p.tanggal_pengajuan),
      tanggal_selesai: p.tanggal_selesai ? String(p.tanggal_selesai) : null,
      no_nota: trx?.no_nota ? String(trx.no_nota) : "-",
      nama_pelanggan: plg?.nama ? String(plg.nama) : "Pelanggan Umum",
      ringkasan_tukar: ringkasan,
    };
  });

  return {
    transactions,
    barangList,
    pelangganList: pelangganList.length > 0 ? pelangganList : FALLBACK_CUSTOMERS,
    penukaranList,
  };
}

export async function buatTransaksiMidtrans({
  noNota,
  cartTotal,
  selectedCustomer,
  cart,
}: {
  noNota: string;
  cartTotal: number;
  selectedCustomer?: PelangganRow;
  cart: CartItem[];
}): Promise<{ token: string; redirect_url: string }> {
  const res = await fetch("/api/payment/create-transaction", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      transaction_details: {
        order_id: noNota,
        gross_amount: Math.round(cartTotal),
      },
      enabled_payments: MIDTRANS_VA_QRIS_PAYMENTS,
      customer_details: {
        first_name: selectedCustomer?.nama || "Pelanggan Umum",
        phone: selectedCustomer?.kontak || "08123456789",
      },
      item_details: cart.map((c) => ({
        id: c.barang.kode_barang,
        price: Math.round(getEffectivePrice(c)),
        quantity: c.jumlah,
        name: c.barang.nama.slice(0, 45),
      })),
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      data.error || "Gagal menghubungkan ke Midtrans Payment Gateway"
    );
  }

  return {
    token: data.token,
    redirect_url: data.redirect_url,
  };
}

export async function simpanTransaksiKeDatabase({
  noNota,
  statusBayar,
  jumlahDibayar,
  sisaTagihan,
  refGateway,
  selectedPelangganId,
  selectedCustomer,
  jenisPembayaran,
  cartTotal,
  perluDikirim,
  alamatKirim,
  cart,
}: {
  noNota: string;
  statusBayar: StatusBayar;
  jumlahDibayar: number;
  sisaTagihan: number;
  refGateway?: string;
  selectedPelangganId: string;
  selectedCustomer?: PelangganRow;
  jenisPembayaran: JenisPembayaran;
  cartTotal: number;
  perluDikirim: boolean;
  alamatKirim: string;
  cart: CartItem[];
}): Promise<TransaksiRow> {
  const user = await getCurrentUser();

  // 1. Insert header transaksi
  const { data: trxHeader, error: trxErr } = await supabase
    .from("transaksi")
    .insert({
      no_nota: noNota.slice(0, 20),
      pengguna_id: user?.id || null,
      pelanggan_id: selectedPelangganId || null,
      jenis_pembayaran: jenisPembayaran,
      total: cartTotal,
      jumlah_dibayar: jumlahDibayar,
      sisa_tagihan: sisaTagihan,
      status_bayar: statusBayar,
      perlu_dikirim: perluDikirim,
      tanggal: new Date().toISOString(),
    })
    .select("*, pengguna:pengguna_id(nama), pelanggan:pelanggan_id(nama, alamat)")
    .single();

  if (trxErr || !trxHeader)
    throw trxErr || new Error("Gagal menyimpan transaksi");
  const trxHeaderId = String(trxHeader.id_transaksi || trxHeader.id);

  // 2. Pastikan setiap item di keranjang memiliki satuan_barang_id sesuai Class Diagram (DetailTransaksi -> SatuanBarang)
  const detailPayloads = [];
  for (const c of cart) {
    let satuanBarangId =
      c.barang.satuan_utama_id ||
      c.barang.satuan_barang?.[0]?.id_satuan_barang ||
      c.barang.satuan_barang?.[0]?.id;

    if (!satuanBarangId) {
      const { data: newSb } = await supabase
        .from("satuan_barang")
        .insert({
          barang_id: c.barang.id_barang || c.barang.id,
          nama_satuan: c.barang.satuan_dasar || "Pcs",
          jumlah_konversi: 1,
          harga_modal: getHargaModal(c.barang),
          margin_persen: 30,
          harga_jual_awal: Number(c.barang.harga),
        })
        .select("id_satuan_barang")
        .single();
      satuanBarangId = newSb?.id_satuan_barang;
    }

    const hargaAwal = Number(c.barang.harga);
    const adaNego = c.hargaNego.trim() !== "";
    const hargaFinal = getEffectivePrice(c);

    detailPayloads.push({
      transaksi_id: trxHeaderId,
      satuan_barang_id: satuanBarangId!,
      jumlah: c.jumlah,
      harga_awal: hargaAwal,
      harga_nego: adaNego ? hargaFinal : null,
      harga_satuan: hargaFinal,
      subtotal: hargaFinal * c.jumlah,
    });
  }

  const { error: detErr } = await supabase
    .from("detail_transaksi")
    .insert(detailPayloads);
  if (detErr) throw detErr;

  // 3. Jika pembayaran lunas (Tunai / QRIS / VA), kurangi stok & catat mutasi keluar + pembayaran
  if (statusBayar === "lunas") {
    await supabase.from("pembayaran").insert({
      transaksi_id: trxHeaderId,
      metode: jenisPembayaran,
      nominal: cartTotal,
      referensi_gateway: refGateway ? refGateway.slice(0, 50) : null,
      status: "berhasil",
      tanggal: new Date().toISOString(),
    });

    const { data: mutHeader } = await supabase
      .from("mutasi_barang")
      .insert({
        pengguna_id: user?.id || null,
        jenis: "keluar",
        no_surat_jalan: noNota.slice(0, 30),
        tujuan: (selectedCustomer?.nama || "Pelanggan Umum").slice(0, 50),
        alasan: `Penjualan POS Nota ${noNota}`,
        tanggal: new Date().toISOString(),
      })
      .select("*")
      .single();

    for (const c of cart) {
      const stokSebelum = Number(c.barang.stok);
      const stokSesudah = Math.max(0, stokSebelum - c.jumlah);
      const barangId = c.barang.id_barang || c.barang.id;

      await supabase
        .from("barang")
        .update({ stok: stokSesudah })
        .eq("id_barang", barangId);

      if (mutHeader) {
        const hargaFinal = getEffectivePrice(c);
        await supabase.from("detail_mutasi_barang").insert({
          mutasi_id: mutHeader.id_mutasi || mutHeader.id,
          barang_id: barangId,
          satuan_pembelian: c.barang.satuan_dasar || "Pcs",
          jumlah: c.jumlah,
          harga_beli: hargaFinal,
          subtotal: hargaFinal * c.jumlah,
          stok_sebelum: stokSebelum,
          stok_sesudah: stokSesudah,
        });
      }

      if (stokSesudah <= Number(c.barang.stok_minimum)) {
        await kirimNotifikasiKePeran({
          roles: ["admin"],
          jenis: "stok_hampir_habis",
          pesan: `Stok ${c.barang.kode_barang} - ${c.barang.nama} mencapai batas minimum (Sisa: ${stokSesudah} ${c.barang.satuan_dasar}).`,
        });
      }
    }
  }

  // 4. Jika Kasbon, catat pengajuan kasbon & kirim notifikasi WhatsApp ke Pemilik
  if (jenisPembayaran === "kasbon") {
    await supabase.from("kasbon").insert({
      pelanggan_id: selectedPelangganId,
      transaksi_id: trxHeaderId,
      jumlah_kasbon: cartTotal,
      status: "menunggu",
    });

    await kirimNotifikasiKePeran({
      roles: ["admin"],
      jenis: "pengajuan_kasbon",
      pesan: `Pengajuan kasbon baru menunggu persetujuan.\nPelanggan: ${selectedCustomer?.nama || "Pelanggan"}\nJumlah Kasbon: Rp ${cartTotal.toLocaleString("id-ID")}\nNo. Nota: ${noNota}`,
    });
  }

  // 5. Jika perlu dikirim, buat penugasan pengiriman otomatis sesuai Class Diagram (Pengiriman)
  if (perluDikirim) {
    const { data: driverUser } = await supabase
      .from("pengguna")
      .select("id_pengguna")
      .eq("role", "pengirim")
      .eq("status", "aktif")
      .limit(1)
      .maybeSingle();

    const tujuanAlamat =
      alamatKirim.trim() ||
      selectedCustomer?.alamat ||
      "Alamat Pelanggan CV Kurnia Mandiri";

    await supabase.from("pengiriman").insert({
      transaksi_id: trxHeaderId,
      pengguna_id: driverUser?.id_pengguna || null,
      alamat_tujuan: tujuanAlamat,
      status: "belum_dikirim",
      tanggal_penugasan: new Date().toISOString(),
    });

    await kirimNotifikasiKePenggunaAtauPeran({
      penggunaId: driverUser?.id_pengguna || null,
      fallbackRole: "pengirim",
      jenis: "penugasan_pengiriman",
      pesan: `Penugasan pengiriman baru untuk nota ${noNota} (${selectedCustomer?.nama || "Pelanggan"}) ke alamat: ${tujuanAlamat}.`,
    });
  }

  // 6. Catat Outbox Notifikasi (WhatsApp ke Pemilik / Email cadangan) & Log Aktivitas
  if (jenisPembayaran !== "kasbon") {
    await kirimNotifikasiKePeran({
      roles: ["admin"],
      jenis: statusBayar === "lunas" ? "pembayaran_lunas" : "transaksi_selesai",
      pesan: `Transaksi POS Nota ${noNota} (${selectedCustomer?.nama || "Pelanggan Umum"}) sebesar Rp ${cartTotal.toLocaleString("id-ID")} via ${jenisPembayaran.toUpperCase()} berstatus ${statusBayar.toUpperCase()}.`,
    });
  }

  await logAktivitas({
    modul: "Transaksi POS",
    aktivitas: `Transaksi ${noNota} (${jenisPembayaran.toUpperCase()})`.slice(
      0,
      50
    ),
    dataSesudah: {
      no_nota: noNota,
      total: cartTotal,
      jenis_pembayaran: jenisPembayaran,
      item_count: cart.length,
    },
  });

  // Siapkan objek struk untuk dicetak (sertakan relasi pengguna & pelanggan dari database)
  const joinedPengguna = (
    trxHeader as { pengguna?: { nama: string } | null }
  ).pengguna;
  const joinedPelanggan = (
    trxHeader as { pelanggan?: { nama: string; alamat?: string | null } | null }
  ).pelanggan;

  const fullStruk: TransaksiRow = {
    ...trxHeader,
    id_transaksi: trxHeaderId,
    id: trxHeaderId,
    pengguna: joinedPengguna ?? (user?.nama ? { nama: user.nama } : null),
    pelanggan:
      joinedPelanggan ??
      (selectedCustomer?.nama
        ? {
            nama: selectedCustomer.nama,
            alamat: alamatKirim || selectedCustomer.alamat || null,
          }
        : null),
    detail_transaksi: cart.map((c, idx) => {
      const hargaFinal = getEffectivePrice(c);
      const hargaAwal = Number(c.barang.harga);
      const adaNego = c.hargaNego.trim() !== "";
      return {
        id: String(idx),
        jumlah: c.jumlah,
        harga_awal: hargaAwal,
        harga_modal: getHargaModal(c.barang),
        harga_asli: hargaAwal,
        harga_nego: adaNego ? hargaFinal : null,
        harga_satuan: hargaFinal,
        subtotal: hargaFinal * c.jumlah,
        barang: {
          kode_barang: c.barang.kode_barang,
          nama: c.barang.nama,
          satuan: c.barang.satuan_dasar,
        },
      };
    }),
  };

  return fullStruk;
}

export async function prosesPenukaranKeDatabase({
  existingPenukaranId,
  transaksi,
  barangPengganti,
  jumlahKembali,
  kondisiBarang,
  jumlahPengganti,
  alasanPenukaran,
  barangList,
}: {
  existingPenukaranId?: string;
  transaksi: TransaksiRow;
  barangPengganti: BarangRow;
  jumlahKembali: number;
  kondisiBarang: "layak_jual" | "rusak";
  jumlahPengganti: number;
  alasanPenukaran: string;
  barangList: BarangRow[];
}): Promise<void> {
  if (jumlahPengganti > Number(barangPengganti.stok)) {
    throw new Error("Stok barang pengganti tidak mencukupi.");
  }

  const asalDetail = transaksi.detail_transaksi?.[0];
  const satuanAsalId =
    asalDetail?.satuan_barang_id ||
    barangPengganti.satuan_utama_id ||
    barangPengganti.satuan_barang?.[0]?.id_satuan_barang;
  const satuanPenggantiId =
    barangPengganti.satuan_utama_id ||
    barangPengganti.satuan_barang?.[0]?.id_satuan_barang;

  if (!satuanAsalId || !satuanPenggantiId) {
    throw new Error("Satuan barang asal atau pengganti tidak ditemukan.");
  }

  const nilaiAsal =
    Number(asalDetail?.harga_satuan || 0) * Math.max(1, jumlahKembali);
  const hargaGanti = Number(barangPengganti.harga || 0);
  const selisihHarga = Math.max(0, hargaGanti * jumlahPengganti - nilaiAsal);

  let penukaranId = existingPenukaranId || "";
  if (penukaranId) {
    const { error: updErr } = await supabase
      .from("penukaran")
      .update({
        status: "selesai",
        alasan_penukaran: alasanPenukaran,
        selisih_harga: selisihHarga,
        tanggal_selesai: new Date().toISOString(),
      })
      .eq("id_penukaran", penukaranId);
    if (updErr) throw updErr;
  } else {
    const { data: created, error: insErr } = await supabase
      .from("penukaran")
      .insert({
        transaksi_id: transaksi.id_transaksi || transaksi.id,
        status: "selesai",
        alasan_penukaran: alasanPenukaran,
        selisih_harga: selisihHarga,
        tanggal_pengajuan: new Date().toISOString(),
        tanggal_selesai: new Date().toISOString(),
      })
      .select("id_penukaran")
      .single();
    if (insErr || !created)
      throw insErr || new Error("Gagal menyimpan penukaran.");
    penukaranId = created.id_penukaran;
  }

  const { error: detErr } = await supabase.from("detail_penukaran").insert({
    penukaran_id: penukaranId,
    satuan_asal_id: satuanAsalId,
    satuan_pengganti_id: satuanPenggantiId,
    jumlah_kembali: jumlahKembali,
    kondisi_barang: kondisiBarang,
    jumlah_pengganti: jumlahPengganti,
    harga_pengganti: hargaGanti,
  });
  if (detErr) throw detErr;

  if (kondisiBarang === "layak_jual" && asalDetail?.barang?.kode_barang) {
    const brgAsal = barangList.find(
      (b) => b.kode_barang === asalDetail.barang?.kode_barang
    );
    if (brgAsal) {
      await supabase
        .from("barang")
        .update({ stok: Number(brgAsal.stok) + jumlahKembali })
        .eq("id_barang", brgAsal.id_barang || brgAsal.id);
    }
  }

  await supabase
    .from("barang")
    .update({
      stok: Math.max(0, Number(barangPengganti.stok) - jumlahPengganti),
    })
    .eq("id_barang", barangPengganti.id_barang || barangPengganti.id);

  await logAktivitas({
    modul: "Penukaran Barang",
    aktivitas: `Proses penukaran nota ${transaksi.no_nota}`.slice(0, 80),
    dataSesudah: {
      no_nota: transaksi.no_nota,
      kondisi_barang: kondisiBarang,
      selisih_harga: selisihHarga,
    },
  });
}

export async function tolakPenukaranDiDatabase(
  penukaran: PenukaranRow | null,
  alasanPenolakan: string,
  fallbackTransaksiId?: string,
  fallbackNoNota?: string
): Promise<void> {
  if (!alasanPenolakan.trim()) {
    throw new Error("Alasan penolakan penukaran wajib diisi.");
  }
  if (penukaran?.id_penukaran) {
    const { error } = await supabase
      .from("penukaran")
      .update({
        status: "ditolak",
        alasan_penolakan: alasanPenolakan.trim(),
        tanggal_selesai: new Date().toISOString(),
      })
      .eq("id_penukaran", penukaran.id_penukaran);
    if (error) throw error;
  } else if (fallbackTransaksiId) {
    const { error } = await supabase.from("penukaran").insert({
      transaksi_id: fallbackTransaksiId,
      status: "ditolak",
      alasan_penukaran: "Tidak memenuhi ketentuan penukaran toko",
      alasan_penolakan: alasanPenolakan.trim(),
      selisih_harga: 0,
      tanggal_pengajuan: new Date().toISOString(),
      tanggal_selesai: new Date().toISOString(),
    });
    if (error) throw error;
  } else {
    throw new Error("Pilih pengajuan atau nota transaksi asal terlebih dahulu.");
  }

  await logAktivitas({
    modul: "Penukaran Barang",
    aktivitas: `Tolak penukaran nota ${penukaran?.no_nota || fallbackNoNota || "-"}`.slice(
      0,
      80
    ),
    dataSesudah: { alasan_penolakan: alasanPenolakan.trim() },
  });
}
