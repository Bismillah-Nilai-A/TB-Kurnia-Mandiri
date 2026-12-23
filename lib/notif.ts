import type {
  NotificationChannel,
  NotificationConfig,
  NotificationPayload,
  NotificationType,
} from "./types";
import { sendEmailDirect } from "./resend";

export const CHANNEL_EMAIL: NotificationChannel = "email";
export const CHANNEL_WHATSAPP: NotificationChannel = "whatsapp";

export function jenisLabel(jenis: NotificationType): string {
  const map: Record<NotificationType, string> = {
    stok_hampir_habis: "Stok Hampir Habis",
    transaksi_selesai: "Transaksi Selesai",
    pembayaran_lunas: "Pembayaran Lunas",
    piutang_lunas: "Piutang Lunas",
    kasbon_disetujui: "Kasbon Disetujui",
    notifikasi_other: "Notifikasi Sistem",
  };
  return map[jenis] || "Notifikasi";
}

/** Kirim email via Resend */
export async function sendEmail(to: string, subject: string, html: string) {
  return sendEmailDirect({ to, subject, html });
}

/** Normalisasi nomor WhatsApp tujuan untuk Fonnte (mempertahankan ID grup @g.us). */
export function normalizeWhatsAppTarget(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Izinkan ID grup WhatsApp (mis. 120363...@g.us)
  if (trimmed.endsWith("@g.us")) {
    return trimmed;
  }

  // Tolak alamat email agar tidak dikirim ke Fonnte
  if (trimmed.includes("@")) {
    return null;
  }

  let digits = trimmed.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  }

  return digits.length >= 9 ? digits : null;
}

export interface FonnteSendResult {
  ok: boolean;
  status?: boolean;
  detail?: string;
  reason?: string;
  id?: string[];
  target?: string[];
}

export interface FonnteDeviceStatus {
  ok: boolean;
  configured: boolean;
  device?: string;
  device_status?: string;
  name?: string;
  package?: string;
  quota?: string;
  expired?: string;
  reason?: string;
}

function getFonnteToken(): string {
  return (process.env.FONNTE_TOKEN || process.env.WHATSAPP_API_KEY || "").trim();
}

/** Cek status perangkat WhatsApp yang terhubung di dashboard Fonnte. */
export async function getFonnteDeviceStatus(): Promise<FonnteDeviceStatus> {
  const token = getFonnteToken();
  if (!token) {
    return {
      ok: false,
      configured: false,
      reason: "FONNTE_TOKEN belum dikonfigurasi di .env",
    };
  }

  try {
    const res = await fetch("https://api.fonnte.com/device", {
      method: "POST",
      headers: {
        Authorization: token,
      },
      cache: "no-store",
    });

    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!res.ok || !data || data.status !== true) {
      return {
        ok: false,
        configured: true,
        reason:
          (typeof data?.reason === "string" && data.reason) ||
          `HTTP ${res.status}`,
      };
    }

    return {
      ok: true,
      configured: true,
      device: typeof data.device === "string" ? data.device : undefined,
      device_status:
        typeof data.device_status === "string" ? data.device_status : undefined,
      name: typeof data.name === "string" ? data.name : undefined,
      package: typeof data.package === "string" ? data.package : undefined,
      quota: data.quota !== undefined ? String(data.quota) : undefined,
      expired: typeof data.expired === "string" ? data.expired : undefined,
    };
  } catch (error) {
    return {
      ok: false,
      configured: true,
      reason: error instanceof Error ? error.message : "Gagal menghubungi Fonnte",
    };
  }
}

/** Kirim WhatsApp via Fonnte API dengan detail respons lengkap. */
export async function sendWhatsAppFonnte(
  to: string,
  message: string
): Promise<FonnteSendResult> {
  const token = getFonnteToken();
  if (!token) {
    console.warn("[WhatsApp/Fonnte] FONNTE_TOKEN belum dikonfigurasi di .env");
    return {
      ok: false,
      reason: "FONNTE_TOKEN belum dikonfigurasi di .env",
    };
  }

  const target = normalizeWhatsAppTarget(to);
  if (!target) {
    console.warn(`[WhatsApp/Fonnte] Nomor tujuan tidak valid: ${to}`);
    return {
      ok: false,
      reason: "Nomor WhatsApp tujuan tidak valid",
    };
  }

  const formData = new FormData();
  formData.append("target", target);
  formData.append("message", message);
  formData.append("countryCode", process.env.FONNTE_COUNTRY_CODE || "62");

  try {
    const res = await fetch("https://api.fonnte.com/send", {
      method: "POST",
      headers: {
        Authorization: token,
      },
      body: formData,
    });

    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!res.ok || !data || data.status !== true) {
      const reason =
        (typeof data?.reason === "string" && data.reason) ||
        `HTTP ${res.status}`;
      console.error(`[WhatsApp/Fonnte] Gagal mengirim pesan: ${reason}`);
      return {
        ok: false,
        status: false,
        reason,
      };
    }

    return {
      ok: true,
      status: true,
      detail: typeof data.detail === "string" ? data.detail : "sent",
      id: Array.isArray(data.id) ? data.id.map(String) : undefined,
      target: Array.isArray(data.target) ? data.target.map(String) : undefined,
    };
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : "Gagal menghubungi API Fonnte";
    console.error(`[WhatsApp/Fonnte] Exception: ${reason}`);
    return {
      ok: false,
      reason,
    };
  }
}

/** Kirim WhatsApp via Fonnte API */
export async function sendWhatsApp(to: string, message: string) {
  const result = await sendWhatsAppFonnte(to, message);
  return result.ok;
}

export async function sendNotification(payload: NotificationPayload) {
  if (payload.channel === CHANNEL_EMAIL) {
    return sendEmail(
      payload.penerima,
      `CV Kurnia Mandiri | ${jenisLabel(payload.jenis)}`,
      `<div style="font-family: sans-serif; padding: 16px;">${payload.pesan}</div>`
    );
  } else {
    return sendWhatsApp(payload.penerima, payload.pesan);
  }
}

export async function getNotificationConfig(): Promise<NotificationConfig> {
  const emailEnabled = process.env.NOTIF_EMAIL_ENABLED !== "false";
  const whatsappEnabled =
    process.env.NOTIF_WHATSAPP_ENABLED !== "false" && Boolean(getFonnteToken());
  return {
    email_enabled: emailEnabled,
    email_from: process.env.RESEND_FROM_EMAIL || "CV Kurnia Mandiri <onboarding@resend.dev>",
    whatsapp_enabled: whatsappEnabled,
    whatsapp_phone: process.env.WHATSAPP_PHONE || "",
    default_channel: emailEnabled ? CHANNEL_EMAIL : CHANNEL_WHATSAPP,
  };
}
