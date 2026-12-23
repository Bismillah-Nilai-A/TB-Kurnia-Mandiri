import { supabase, logAktivitas } from "@/lib/supabase";
import {
  ambilKontakPenggunaByRole,
  kirimNotifikasiKePenggunaAtauPeran,
} from "@/lib/notif-penerima";
import type { Database, JenisPelanggan, StatusKasbon } from "@/lib/types";

export type PelangganRow = Database["public"]["Tables"]["pelanggan"]["Row"] & {
  id: string;
};

export interface PiutangTransaksi {
  id: string;
  id_transaksi?: string;
  no_nota: string;
  pelanggan_id: string | null;
  total: number;
  jumlah_dibayar: number;
  sisa_tagihan: number;
  status_bayar: string;
  tanggal: string;
  pelanggan?: {
    nama: string;
    jenis: string;
    kontak: string | null;
    batas_kasbon: number;
  } | null;
}

export interface KasbonJoined {
  id: string;
  id_kasbon?: string;
  pelanggan_id: string;
  transaksi_id: string | null;
  jumlah_kasbon: number;
  status: StatusKasbon;
  alasan_penolakan: string | null;
  pelanggan?: {
    nama: string;
    kontak?: string | null;
    batas_kasbon: number;
  } | null;
  transaksi?: {
    no_nota: string;
    total: number;
    sisa_tagihan: number;
    tanggal?: string;
  } | null;
}

export interface RiwayatBayarPelangganRow {
  id_pembayaran: string;
  tanggal: string;
  no_nota: string;
  metode: string;
  referensi: string;
  nominal: number;
}

export interface KwitansiBayarState {
  noNota: string;
  pelanggan: string;
  nominal: number;
  sisaBaru: number;
  metode: string;
  tanggal: string;
}

export interface PelangganFormState {
  nama: string;
  jenis: JenisPelanggan;
  kontak: string;
  alamat: string;
  batas_kasbon: string;
  status_kasbon: StatusKasbon;
}

export const FALLBACK_TAGIHAN: PiutangTransaksi[] = [];
export const FALLBACK_KASBON: KasbonJoined[] = [];
export const FALLBACK_PELANGGAN: PelangganRow[] = [];

export const DEFAULT_PELANGGAN_FORM: PelangganFormState = {
  nama: "",
  jenis: "proyek",
  kontak: "",
  alamat: "",
  batas_kasbon: "25000000",
  status_kasbon: "aktif",
};

export async function fetchAllPiutangData(): Promise<{
  pelangganList: PelangganRow[];
  tagihanList: PiutangTransaksi[];
  kasbonList: KasbonJoined[];
}> {
  const [plgRes, trxRes, ksbRes] = await Promise.all([
    supabase
      .from("pelanggan")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("transaksi")
      .select(
        `
        id_transaksi, no_nota, pelanggan_id, total, jumlah_dibayar, sisa_tagihan, status_bayar, tanggal,
        pelanggan:pelanggan_id(nama, jenis, kontak, batas_kasbon)
      `
      )
      .gt("sisa_tagihan", 0)
      .order("tanggal", { ascending: false }),
    supabase
      .from("kasbon")
      .select(
        `
        *,
        pelanggan:pelanggan_id(nama, kontak, batas_kasbon),
        transaksi:transaksi_id(no_nota, total, sisa_tagihan, tanggal)
      `
      )
      .order("id_kasbon", { ascending: false }),
  ]);

  if (plgRes.error) throw plgRes.error;

  const pelangganList: PelangganRow[] = (
    (plgRes.data || []) as Array<Record<string, unknown>>
  ).map((p) => ({
    ...(p as unknown as PelangganRow),
    id_pelanggan: String(p.id_pelanggan || p.id),
    id: String(p.id_pelanggan || p.id),
  }));

  const tagihanList: PiutangTransaksi[] = (
    (trxRes.data || []) as Array<Record<string, unknown>>
  ).map((t) => ({
    ...(t as unknown as PiutangTransaksi),
    id_transaksi: String(t.id_transaksi || t.id),
    id: String(t.id_transaksi || t.id),
  }));

  const kasbonList: KasbonJoined[] = (
    (ksbRes.data || []) as Array<Record<string, unknown>>
  ).map((k) => ({
    ...(k as unknown as KasbonJoined),
    id_kasbon: String(k.id_kasbon || k.id),
    id: String(k.id_kasbon || k.id),
  }));

  return {
    pelangganList,
    tagihanList,
    kasbonList,
  };
}

export async function muatRiwayatBayarPelangganDB(
  pelangganId: string
): Promise<RiwayatBayarPelangganRow[]> {
  if (!pelangganId) return [];
  const { data, error } = await supabase
    .from("pembayaran")
    .select(
      `
      id_pembayaran, tanggal, metode, nominal, bukti_transfer_url, referensi_gateway,
      transaksi:transaksi_id!inner(no_nota, pelanggan_id)
    `
    )
    .eq("transaksi.pelanggan_id", pelangganId)
    .order("tanggal", { ascending: false })
    .limit(20);

  if (error || !data) return [];

  return (data as Array<Record<string, unknown>>).map((row) => {
    const trx = (row.transaksi as Record<string, unknown>) || null;
    return {
      id_pembayaran: String(row.id_pembayaran || row.id),
      tanggal: String(row.tanggal || ""),
      no_nota: trx?.no_nota ? String(trx.no_nota) : "-",
      metode: String(row.metode || "tunai").toUpperCase(),
      referensi: String(
        row.bukti_transfer_url || row.referensi_gateway || "-"
      ),
      nominal: Number(row.nominal || 0),
    };
  });
}

export async function prosesPembayaranPiutangDB(params: {
  bayarModal: PiutangTransaksi;
  nominal: number;
  metodeBayar: "tunai" | "transfer";
  buktiTransferRef: string;
}): Promise<KwitansiBayarState> {
  const { bayarModal, nominal, metodeBayar, buktiTransferRef } = params;
  const sisaSaatIni = Number(bayarModal.sisa_tagihan);
  const dibayarBaru = Number(bayarModal.jumlah_dibayar) + nominal;
  const sisaBaru = Math.max(0, sisaSaatIni - nominal);
  const statusBaru = sisaBaru === 0 ? "lunas" : "sebagian";
  const trxId = bayarModal.id_transaksi || bayarModal.id;

  // 1. Insert ke tabel pembayaran
  const { error: payErr } = await supabase.from("pembayaran").insert({
    transaksi_id: trxId,
    metode: metodeBayar,
    nominal,
    bukti_transfer_url:
      metodeBayar === "transfer" ? buktiTransferRef || "TF-VERIFIED" : null,
    status: "berhasil",
    tanggal: new Date().toISOString(),
  });
  if (payErr) throw payErr;

  // 2. Update transaksi
  const { error: trxErr } = await supabase
    .from("transaksi")
    .update({
      jumlah_dibayar: dibayarBaru,
      sisa_tagihan: sisaBaru,
      status_bayar: statusBaru,
    })
    .eq("id_transaksi", trxId);
  if (trxErr) throw trxErr;

  // 3. Jika lunas, update status kasbon terkait menjadi lunas
  if (sisaBaru === 0) {
    await supabase
      .from("kasbon")
      .update({ status: "lunas" })
      .eq("transaksi_id", trxId);
  }

  await logAktivitas({
    modul: "Pembayaran Piutang",
    aktivitas: `Bayar piutang ${bayarModal.no_nota} Rp ${nominal}`.slice(0, 50),
    dataSebelum: { sisa_tagihan: sisaSaatIni },
    dataSesudah: {
      nominal_bayar: nominal,
      sisa_tagihan: sisaBaru,
      status_bayar: statusBaru,
    },
  });

  const pelangganNama = bayarModal.pelanggan?.nama || "Pelanggan";
  return {
    noNota: bayarModal.no_nota,
    pelanggan: pelangganNama,
    nominal,
    sisaBaru,
    metode: metodeBayar.toUpperCase(),
    tanggal: new Date().toLocaleString("id-ID"),
  };
}

export async function setujuiKasbonDB(ksb: KasbonJoined): Promise<void> {
  const { error: updErr } = await supabase
    .from("kasbon")
    .update({
      status: "disetujui",
    })
    .eq("id_kasbon", ksb.id_kasbon || ksb.id);
  if (updErr) throw updErr;

  // Cari Kasir pembuat transaksi terkait agar notifikasi tepat sasaran
  let kasirId: string | null = null;
  if (ksb.transaksi_id) {
    const { data: trx } = await supabase
      .from("transaksi")
      .select("pengguna_id")
      .eq("id_transaksi", ksb.transaksi_id)
      .maybeSingle();
    kasirId = trx?.pengguna_id ? String(trx.pengguna_id) : null;
  }

  await kirimNotifikasiKePenggunaAtauPeran({
    penggunaId: kasirId,
    fallbackRole: "kasir",
    jenis: "kasbon_disetujui",
    pesan: `Pengajuan kasbon (${ksb.pelanggan?.nama || "Pelanggan"}) sebesar Rp ${Number(ksb.jumlah_kasbon).toLocaleString("id-ID")} untuk nota ${ksb.transaksi?.no_nota || "-"} telah DISETUJUI oleh Pemilik.`,
  });

  await logAktivitas({
    modul: "Kasbon",
    aktivitas: `Setujui kasbon ${ksb.pelanggan?.nama || ""}`.slice(0, 50),
    dataSebelum: { status: ksb.status },
    dataSesudah: { status: "disetujui" },
  });
}

export async function tolakKasbonDB(
  tolakModal: KasbonJoined,
  alasanPenolakan: string
): Promise<void> {
  const alasanClean = alasanPenolakan.trim();
  const { error: updErr } = await supabase
    .from("kasbon")
    .update({
      status: "ditolak",
      alasan_penolakan: alasanClean,
    })
    .eq("id_kasbon", tolakModal.id_kasbon || tolakModal.id);
  if (updErr) throw updErr;

  let kasirId: string | null = null;
  if (tolakModal.transaksi_id) {
    const { data: trx } = await supabase
      .from("transaksi")
      .select("pengguna_id")
      .eq("id_transaksi", tolakModal.transaksi_id)
      .maybeSingle();
    kasirId = trx?.pengguna_id ? String(trx.pengguna_id) : null;

    await supabase
      .from("transaksi")
      .update({
        status_bayar: "dibatalkan",
        sisa_tagihan: 0,
      })
      .eq("id_transaksi", tolakModal.transaksi_id);
  }

  await kirimNotifikasiKePenggunaAtauPeran({
    penggunaId: kasirId,
    fallbackRole: "kasir",
    jenis: "kasbon_ditolak",
    pesan: `Pengajuan kasbon DITOLAK oleh Pemilik.\nPelanggan: ${tolakModal.pelanggan?.nama || "Pelanggan"}\nJumlah Kasbon: Rp ${Number(tolakModal.jumlah_kasbon).toLocaleString("id-ID")}\nAlasan Penolakan: ${alasanClean}`,
  });

  await logAktivitas({
    modul: "Kasbon",
    aktivitas: `Tolak kasbon ${tolakModal.pelanggan?.nama || ""}`.slice(0, 50),
    dataSebelum: { status: tolakModal.status },
    dataSesudah: { status: "ditolak", alasan_penolakan: alasanClean },
  });
}

export async function simpanPelangganDB(
  pelangganForm: PelangganFormState,
  editingPelanggan: PelangganRow | null
): Promise<void> {
  const payload = {
    nama: pelangganForm.nama.trim().slice(0, 50),
    jenis: pelangganForm.jenis,
    kontak: pelangganForm.kontak.trim()
      ? pelangganForm.kontak.trim().slice(0, 20)
      : null,
    alamat: pelangganForm.alamat.trim() || null,
    batas_kasbon: Number(pelangganForm.batas_kasbon) || 0,
    status_kasbon: pelangganForm.status_kasbon,
  };

  if (editingPelanggan) {
    const { error: updErr } = await supabase
      .from("pelanggan")
      .update(payload)
      .eq("id_pelanggan", editingPelanggan.id_pelanggan || editingPelanggan.id);
    if (updErr) throw updErr;

    await logAktivitas({
      modul: "Pelanggan",
      aktivitas: `Mengubah pelanggan ${payload.nama}`.slice(0, 50),
      dataSesudah: payload,
    });
  } else {
    const { error: insErr } = await supabase
      .from("pelanggan")
      .insert(payload);
    if (insErr) throw insErr;

    await logAktivitas({
      modul: "Pelanggan",
      aktivitas: `Menambah pelanggan ${payload.nama}`.slice(0, 50),
      dataSesudah: payload,
    });
  }
}

export async function hapusPelangganDB(p: PelangganRow): Promise<void> {
  const { error: delErr } = await supabase
    .from("pelanggan")
    .delete()
    .eq("id_pelanggan", p.id_pelanggan || p.id);
  if (delErr) throw delErr;

  await logAktivitas({
    modul: "Pelanggan",
    aktivitas: `Menghapus pelanggan ${p.nama}`.slice(0, 50),
  });
}

export async function kirimPengingatPiutangDB(
  tagihan: PiutangTransaksi
): Promise<string> {
  const namaPelanggan = tagihan.pelanggan?.nama || "Pelanggan";
  const sisa = Number(tagihan.sisa_tagihan).toLocaleString("id-ID");
  const pesan = `Pengingat tagihan CV Kurnia Mandiri untuk ${namaPelanggan} atas nota ${tagihan.no_nota} sebesar Rp ${sisa}.`;
  const hasPhone = Boolean(tagihan.pelanggan?.kontak?.trim());
  let penerimaFallback = "";
  let saluranFallback: "whatsapp" | "email" = hasPhone ? "whatsapp" : "email";
  if (!hasPhone) {
    const admins = await ambilKontakPenggunaByRole(["admin"]);
    const adminWa = admins.find((a) => a.no_whatsapp)?.no_whatsapp;
    const adminEmail = admins.find((a) => a.email)?.email;
    if (adminWa) {
      penerimaFallback = adminWa;
      saluranFallback = "whatsapp";
    } else if (adminEmail) {
      penerimaFallback = adminEmail;
      saluranFallback = "email";
    }
  }

  const targetPenerima = tagihan.pelanggan?.kontak?.trim() || penerimaFallback;
  const { data: insertedNotif } = targetPenerima
    ? await supabase
        .from("notifikasi")
        .insert({
          jenis: "pengingat_piutang",
          penerima: targetPenerima,
          saluran: saluranFallback,
          pesan,
          status_kirim: "pending",
          waktu: new Date().toISOString(),
        })
        .select("id_notifikasi")
        .maybeSingle()
    : { data: null };

  let sentDirectly = false;
  try {
    const cronRes = await fetch("/api/cron/notifikasi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        insertedNotif?.id_notifikasi
          ? { id_notifikasi: insertedNotif.id_notifikasi }
          : {}
      ),
    });
    if (cronRes.ok) {
      const cronData = (await cronRes.json()) as { sent?: number };
      sentDirectly = Number(cronData.sent || 0) > 0;
    }
  } catch {
    // Abaikan error jaringan; fallback ditangani di bawah
  }

  await logAktivitas({
    modul: "Piutang",
    aktivitas: `Kirim tagihan piutang ${tagihan.no_nota}`.slice(0, 80),
    dataSesudah: {
      no_nota: tagihan.no_nota,
      sisa_tagihan: tagihan.sisa_tagihan,
      sent_via_gateway: sentDirectly,
    },
  });

  if (hasPhone && sentDirectly) {
    return `Pengingat piutang nota ${tagihan.no_nota} (${namaPelanggan}) berhasil dikirim via WhatsApp (Fonnte).`;
  }

  // Fallback ke wa.me jika Fonnte belum dikonfigurasi atau gagal mengirim otomatis
  if (tagihan.pelanggan?.kontak && typeof window !== "undefined") {
    const digits = tagihan.pelanggan.kontak.replace(/\D/g, "");
    const phone = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
    if (phone.length >= 9) {
      window.open(
        `https://wa.me/${phone}?text=${encodeURIComponent(pesan)}`,
        "_blank",
        "noopener,noreferrer"
      );
    }
  }

  return `Tagihan piutang nota ${tagihan.no_nota} (${namaPelanggan}) tercatat dan dikirim.`;
}
