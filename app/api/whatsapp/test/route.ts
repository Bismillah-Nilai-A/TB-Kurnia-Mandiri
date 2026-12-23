import { NextRequest, NextResponse } from "next/server";
import { getFonnteDeviceStatus, sendWhatsAppFonnte } from "@/lib/notif";

/**
 * Cek status koneksi device WhatsApp di Fonnte.
 */
export async function GET() {
  const status = await getFonnteDeviceStatus();
  return NextResponse.json(status);
}

/**
 * Kirim pesan uji coba WhatsApp melalui Fonnte.
 * Body JSON: { target: string, message?: string }
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as {
      target?: unknown;
      message?: unknown;
    } | null;

    const target = typeof body?.target === "string" ? body.target.trim() : "";
    const message =
      typeof body?.message === "string" && body.message.trim()
        ? body.message.trim()
        : "Tes koneksi WhatsApp Fonnte dari sistem CV Kurnia Mandiri.";

    if (!target) {
      return NextResponse.json(
        { ok: false, error: "Field 'target' (nomor WhatsApp tujuan) wajib diisi." },
        { status: 400 }
      );
    }

    const result = await sendWhatsAppFonnte(target, message);
    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: result.reason || "Gagal mengirim pesan WhatsApp via Fonnte.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      detail: result.detail,
      id: result.id,
      target: result.target,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Terjadi kesalahan server",
      },
      { status: 500 }
    );
  }
}
