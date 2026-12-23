import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  verifyPassword,
  createSessionToken,
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  type ServerSessionUser,
} from "@/lib/auth-server";
import type { Role } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      username?: unknown;
      password?: unknown;
    };

    const cleanUser =
      typeof body.username === "string"
        ? body.username.trim().toLowerCase()
        : "";
    const rawPassword =
      typeof body.password === "string" ? body.password : "";

    if (!cleanUser || !rawPassword) {
      return NextResponse.json(
        { error: "Username dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    const user = await prisma.pengguna.findUnique({
      where: { username: cleanUser },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Username atau password salah. Silakan coba lagi." },
        { status: 401 }
      );
    }

    if (user.status === "nonaktif") {
      return NextResponse.json(
        { error: "Akun Anda telah dinonaktifkan oleh Admin." },
        { status: 403 }
      );
    }

    const valid = await verifyPassword(rawPassword, user.password);
    if (!valid) {
      return NextResponse.json(
        { error: "Username atau password salah. Silakan coba lagi." },
        { status: 401 }
      );
    }

    const sessionUser: ServerSessionUser = {
      id: user.id_pengguna,
      nama: user.nama,
      username: user.username,
      email:
        user.email ||
        (user.username.includes("@")
          ? user.username
          : `${user.username}@kurnia.local`),
      no_whatsapp: user.no_whatsapp ?? null,
      role: user.role as Role,
      status: user.status,
    };

    const token = createSessionToken(sessionUser);

    await prisma.log_aktivitas
      .create({
        data: {
          pengguna_id: user.id_pengguna,
          modul: "Autentikasi",
          aktivitas: `Login ${user.nama} (${user.role})`.slice(0, 95),
          data_sesudah: { username: user.username, role: user.role },
        },
      })
      .catch(() => {});

    const res = NextResponse.json({
      user: sessionUser,
      redirectTo: user.role === "pengirim" ? "/pengiriman" : "/dashboard",
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return res;
  } catch (err) {
    console.error("[api/auth/login] Error:", err);
    return NextResponse.json(
      { error: "Gagal memproses login. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
