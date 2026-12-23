import { headers } from "next/headers";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getServerSessionUser } from "@/lib/auth-server";
import { ROLE_PERMISSIONS, type Role } from "@/lib/db";
import ProtectedLayoutView from "@/components/layout/ProtectedLayoutView";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessionUser = await getServerSessionUser();
  if (!sessionUser) {
    redirect("/login");
  }

  // Verifikasi status & peran terbaru langsung dari database di sisi server
  const dbUser = await prisma.pengguna.findUnique({
    where: { id_pengguna: sessionUser.id },
    select: {
      id_pengguna: true,
      nama: true,
      username: true,
      email: true,
      no_whatsapp: true,
      role: true,
      status: true,
    },
  });

  if (!dbUser || dbUser.status !== "aktif") {
    redirect("/login");
  }

  const verifiedUser = {
    id: dbUser.id_pengguna,
    nama: dbUser.nama,
    username: dbUser.username,
    email:
      dbUser.email ||
      (dbUser.username.includes("@")
        ? dbUser.username
        : `${dbUser.username}@kurnia.local`),
    no_whatsapp: dbUser.no_whatsapp ?? null,
    role: dbUser.role as Role,
    status: dbUser.status,
  };

  const hdrs = await headers();
  const pathname = hdrs.get("x-pathname") || "";
  const allowedRoutes = ROLE_PERMISSIONS[verifiedUser.role] || [];
  const serverAllowed = pathname
    ? allowedRoutes.some(
        (r) => pathname === r || pathname.startsWith(`${r}/`)
      )
    : true;

  return (
    <ProtectedLayoutView
      initialUser={verifiedUser}
      serverAllowed={serverAllowed}
    >
      {serverAllowed ? children : null}
    </ProtectedLayoutView>
  );
}
