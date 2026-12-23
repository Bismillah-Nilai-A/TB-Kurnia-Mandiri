import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import type { Role } from "./db";

export const SESSION_COOKIE_NAME = "cvkm_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 hari

export interface ServerSessionUser {
  id: string;
  nama: string;
  username: string;
  email: string | null;
  no_whatsapp: string | null;
  role: Role;
  status: string;
}

interface SessionPayload extends ServerSessionUser {
  exp: number;
}

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  const fallbackSource =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.DATABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "cv-kurnia-mandiri-session-key";
  return crypto
    .createHash("sha256")
    .update(`cvkm-session:${fallbackSource}`)
    .digest("hex");
}

function signPayload(dataB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(dataB64)
    .digest("base64url");
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(
  plain: string,
  hashed: string
): Promise<boolean> {
  if (!hashed || !hashed.startsWith("$2")) {
    return false;
  }
  return bcrypt.compare(plain, hashed);
}

export function createSessionToken(user: ServerSessionUser): string {
  const payload: SessionPayload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const dataB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(dataB64);
  return `${dataB64}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined | null
): ServerSessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [dataB64, sig] = parts;
  if (!dataB64 || !sig) return null;

  const expectedSig = signPayload(dataB64);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(dataB64, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.id || !parsed.username || !parsed.role) return null;
    if (typeof parsed.exp !== "number" || parsed.exp < Date.now() / 1000) {
      return null;
    }
    return {
      id: parsed.id,
      nama: parsed.nama,
      username: parsed.username,
      email: parsed.email ?? null,
      no_whatsapp: parsed.no_whatsapp ?? null,
      role: parsed.role,
      status: parsed.status || "aktif",
    };
  } catch {
    return null;
  }
}

export async function getServerSessionUser(): Promise<ServerSessionUser | null> {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE_NAME)?.value;
    return verifySessionToken(token);
  } catch {
    return null;
  }
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
