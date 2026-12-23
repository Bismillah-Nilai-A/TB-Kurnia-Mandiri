import { supabase } from "./supabase";
import type { Role } from "./db";
import type { NotificationChannel } from "./types";

interface PenerimaKontak {
  id_pengguna: string;
  nama: string;
  role: Role;
  no_whatsapp: string | null;
  email: string | null;
}

/** Ambil daftar kontak pengguna aktif berdasarkan peran dari tabel pengguna */
export async function ambilKontakPenggunaByRole(
  roles: Role[]
): Promise<PenerimaKontak[]> {
  const { data, error } = await supabase
    .from("pengguna")
    .select("id_pengguna, nama, role, no_whatsapp, email")
    .in("role", roles)
    .eq("status", "aktif");

  if (error || !data) return [];
  return (data as Array<Record<string, unknown>>).map((row) => ({
    id_pengguna: String(row.id_pengguna),
    nama: String(row.nama || ""),
    role: row.role as Role,
    no_whatsapp: row.no_whatsapp ? String(row.no_whatsapp).trim() : null,
    email: row.email ? String(row.email).trim() : null,
  }));
}

/** Ambil kontak satu pengguna aktif berdasarkan id_pengguna */
export async function ambilKontakPenggunaById(
  penggunaId: string | null | undefined
): Promise<PenerimaKontak | null> {
  if (!penggunaId) return null;
  const { data, error } = await supabase
    .from("pengguna")
    .select("id_pengguna, nama, role, no_whatsapp, email")
    .eq("id_pengguna", penggunaId)
    .eq("status", "aktif")
    .maybeSingle();

  if (error || !data) return null;
  const row = data as Record<string, unknown>;
  return {
    id_pengguna: String(row.id_pengguna),
    nama: String(row.nama || ""),
    role: row.role as Role,
    no_whatsapp: row.no_whatsapp ? String(row.no_whatsapp).trim() : null,
    email: row.email ? String(row.email).trim() : null,
  };
}

/**
 * Catat outbox notifikasi ke tabel `notifikasi` untuk satu pengguna.
 * Prioritas saluran: WhatsApp (Fonnte) ke `no_whatsapp`.
 * Email hanya dipakai sebagai cadangan atau untuk Pemilik (`admin`).
 */
export async function catatNotifikasiPengguna({
  pengguna,
  jenis,
  pesan,
  fallbackAdminEmail,
}: {
  pengguna: PenerimaKontak;
  jenis: string;
  pesan: string;
  fallbackAdminEmail?: string | null;
}): Promise<boolean> {
  const wa = pengguna.no_whatsapp?.trim() || "";
  const email = pengguna.email?.trim() || "";

  let saluran: NotificationChannel | null = null;
  let penerima = "";

  if (wa) {
    saluran = "whatsapp";
    penerima = wa;
  } else if (email) {
    saluran = "email";
    penerima = email;
  } else if (pengguna.role === "admin" && fallbackAdminEmail?.trim()) {
    saluran = "email";
    penerima = fallbackAdminEmail.trim();
  }

  if (!saluran || !penerima) {
    return false;
  }

  const { error } = await supabase.from("notifikasi").insert({
    pengguna_id: pengguna.id_pengguna,
    jenis,
    penerima,
    saluran,
    pesan,
    status_kirim: "pending",
    waktu: new Date().toISOString(),
  });

  return !error;
}

/** Kirim notifikasi ke semua pengguna aktif dengan peran tertentu */
export async function kirimNotifikasiKePeran({
  roles,
  jenis,
  pesan,
  includeTargetIds,
}: {
  roles: Role[];
  jenis: string;
  pesan: string;
  includeTargetIds?: Array<string | null | undefined>;
}): Promise<number> {
  const recipients = new Map<string, PenerimaKontak>();

  if (roles.length > 0) {
    const byRole = await ambilKontakPenggunaByRole(roles);
    for (const r of byRole) {
      recipients.set(r.id_pengguna, r);
    }
  }

  for (const tid of includeTargetIds || []) {
    if (!tid || recipients.has(tid)) continue;
    const single = await ambilKontakPenggunaById(tid);
    if (single) recipients.set(single.id_pengguna, single);
  }

  const adminEmailFallback =
    Array.from(recipients.values()).find((r) => r.role === "admin" && r.email)
      ?.email || null;

  let queued = 0;
  for (const pengguna of recipients.values()) {
    const ok = await catatNotifikasiPengguna({
      pengguna,
      jenis,
      pesan,
      fallbackAdminEmail: adminEmailFallback,
    });
    if (ok) queued++;
  }

  if (queued > 0 && typeof fetch !== "undefined") {
    fetch("/api/cron/notifikasi", { method: "POST" }).catch(() => {});
  }

  return queued;
}

/**
 * Helper khusus notifikasi ke satu pengguna (mis. Pengirim yang ditugaskan,
 * atau Kasir pembuat transaksi kasbon). Jika tidak ada targetId valid,
 * jatuh ke peran fallback (`fallbackRole`).
 */
export async function kirimNotifikasiKePenggunaAtauPeran({
  penggunaId,
  fallbackRole,
  jenis,
  pesan,
}: {
  penggunaId: string | null | undefined;
  fallbackRole: Role;
  jenis: string;
  pesan: string;
}): Promise<number> {
  const target = await ambilKontakPenggunaById(penggunaId);
  if (target) {
    const ok = await catatNotifikasiPengguna({
      pengguna: target,
      jenis,
      pesan,
    });
    if (ok) {
      if (typeof fetch !== "undefined") {
        fetch("/api/cron/notifikasi", { method: "POST" }).catch(() => {});
      }
      return 1;
    }
  }

  return kirimNotifikasiKePeran({
    roles: [fallbackRole],
    jenis,
    pesan,
  });
}
