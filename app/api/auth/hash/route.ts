import { NextRequest, NextResponse } from "next/server";
import { getServerSessionUser, hashPassword } from "@/lib/auth-server";

/**
 * Endpoint server-side untuk menghasilkan hash bcrypt kata sandi.
 * Hanya dapat diakses oleh Admin/Pemilik yang sudah terautentikasi.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSessionUser();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Akses ditolak. Hanya Pemilik/Admin yang diizinkan." },
        { status: 403 }
      );
    }

    const body = (await req.json()) as { password?: unknown };
    const rawPassword =
      typeof body.password === "string" ? body.password : "";

    if (!rawPassword || rawPassword.length < 6) {
      return NextResponse.json(
        { error: "Kata sandi minimal 6 karakter." },
        { status: 400 }
      );
    }

    const hash = await hashPassword(rawPassword);
    return NextResponse.json({ hash });
  } catch (err) {
    console.error("[api/auth/hash] Error:", err);
    return NextResponse.json(
      { error: "Gagal mengenkripsi kata sandi." },
      { status: 500 }
    );
  }
}
