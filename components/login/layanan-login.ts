import { setCurrentSessionUser, type POSUser } from "@/lib/supabase";
import { ShieldCheck, UserCheck, Truck } from "lucide-react";

export const QUICK_ROLES = [
  { u: "admin", p: "admin123", label: "Pemilik", icon: ShieldCheck },
  { u: "kasir", p: "kasir123", label: "Kasir", icon: UserCheck },
  { u: "pengirim", p: "pengirim123", label: "Pengirim", icon: Truck },
] as const;

export async function prosesLoginPengguna(
  username: string,
  password: string
): Promise<{ redirectTo?: string; error?: string }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: username.trim().toLowerCase(),
      password,
    }),
  });

  const data = (await res.json().catch(() => null)) as {
    user?: POSUser;
    redirectTo?: string;
    error?: string;
  } | null;

  if (!res.ok || !data?.user) {
    return {
      error: data?.error || "Username atau password salah. Silakan coba lagi.",
    };
  }

  setCurrentSessionUser(data.user);
  return {
    redirectTo:
      data.redirectTo ||
      (data.user.role === "pengirim" ? "/pengiriman" : "/dashboard"),
  };
}
