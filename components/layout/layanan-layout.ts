import {
  LayoutDashboard,
  Package,
  Receipt,
  PackageCheck,
  Banknote,
  Settings,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  supabase,
  usernameToSyntheticEmail,
  type POSUser,
} from "@/lib/supabase";
import type { Role } from "@/lib/db";

export interface SubMenuItem {
  href: string;
  label: string;
  roles?: Role[];
  labelByRole?: Partial<Record<Role, string>>;
}

export interface NavDropdownItem {
  id: string;
  label: string;
  roles?: Role[];
  labelByRole?: Partial<Record<Role, string>>;
  icon: LucideIcon;
  href?: string;
  children?: SubMenuItem[];
}

export interface NavGroup {
  label: string;
  roles?: Role[];
  items: NavDropdownItem[];
}

export interface HeaderNotif {
  id: string;
  title: string;
  time: string;
  tone: "warning" | "success" | "info";
}

export interface SearchEntry {
  id: string;
  category: "Halaman" | "Barang" | "Transaksi";
  title: string;
  subtitle: string;
  href: string;
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Utama",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        icon: LayoutDashboard,
        href: "/dashboard",
      },
    ],
  },
  {
    label: "Pemantauan Toko",
    roles: ["admin"],
    items: [
      {
        id: "grup-admin-pantau",
        label: "Stok, Penjualan & Pesanan",
        roles: ["admin"],
        icon: Package,
        children: [
          { href: "/barang", label: "Stok Barang", roles: ["admin"] },
          { href: "/transaksi", label: "Riwayat Transaksi", roles: ["admin"] },
          {
            href: "/barang?tab=restok",
            label: "Laporan Pesanan",
            roles: ["admin"],
          },
        ],
      },
    ],
  },
  {
    label: "Keuangan & Persetujuan",
    roles: ["admin"],
    items: [
      {
        id: "grup-admin-keuangan",
        label: "Hutang & Piutang",
        roles: ["admin"],
        icon: Banknote,
        children: [
          {
            href: "/barang?tab=hutang",
            label: "Hutang Pemasok",
            roles: ["admin"],
          },
          { href: "/piutang", label: "Piutang Pelanggan", roles: ["admin"] },
        ],
      },
    ],
  },
  {
    label: "Pengawasan & Sistem",
    roles: ["admin"],
    items: [
      {
        id: "grup-admin-sistem",
        label: "Kendala, Audit & Akun",
        roles: ["admin"],
        icon: Settings,
        children: [
          {
            href: "/pengiriman",
            label: "Kendala Pengiriman",
            roles: ["admin"],
          },
          {
            href: "/pengaturan?tab=log",
            label: "Catatan Aktivitas",
            roles: ["admin"],
          },
          {
            href: "/pengaturan?tab=pengguna",
            label: "Pengguna & Hak Akses",
            roles: ["admin"],
          },
          { href: "/laporan", label: "Laporan & Rekap", roles: ["admin"] },
        ],
      },
    ],
  },
  {
    label: "Penjualan & Kasir",
    roles: ["kasir"],
    items: [
      {
        id: "grup-kasir-penjualan",
        label: "Kasir & Transaksi",
        roles: ["kasir"],
        icon: Receipt,
        children: [
          {
            href: "/transaksi",
            label: "Transaksi Penjualan",
            roles: ["kasir"],
          },
          {
            href: "/transaksi?mode=riwayat",
            label: "Riwayat Transaksi",
            roles: ["kasir"],
          },
          {
            href: "/transaksi?mode=penukaran",
            label: "Penukaran Barang",
            roles: ["kasir"],
          },
        ],
      },
      {
        id: "grup-kasir-pelanggan",
        label: "Pelanggan & Piutang",
        roles: ["kasir"],
        icon: Users,
        children: [
          {
            href: "/piutang?tab=pelanggan",
            label: "Data Pelanggan",
            roles: ["kasir"],
          },
          {
            href: "/piutang?tab=tagihan",
            label: "Pembayaran & Piutang",
            roles: ["kasir"],
          },
        ],
      },
    ],
  },
  {
    label: "Persediaan & Pembelian",
    roles: ["kasir"],
    items: [
      {
        id: "grup-kasir-gudang",
        label: "Pesanan & Gudang",
        roles: ["kasir"],
        icon: PackageCheck,
        children: [
          {
            href: "/barang?tab=restok",
            label: "Pesanan Pembelian",
            roles: ["kasir"],
          },
          {
            href: "/barang?tab=mutasi",
            label: "Barang Keluar",
            roles: ["kasir"],
          },
          {
            href: "/barang",
            label: "Barang & Stok",
            roles: ["kasir"],
          },
        ],
      },
    ],
  },
  {
    label: "Koordinasi Kirim",
    roles: ["kasir"],
    items: [
      {
        id: "grup-kasir-kirim",
        label: "Penugasan Armada",
        roles: ["kasir"],
        icon: Truck,
        children: [
          {
            href: "/pengiriman",
            label: "Penugasan Pengiriman",
            roles: ["kasir"],
          },
        ],
      },
    ],
  },
  {
    label: "Operasional Lapangan",
    roles: ["pengirim"],
    items: [
      {
        id: "grup-pengirim-tugas",
        label: "Pengiriman Barang",
        roles: ["pengirim"],
        icon: Truck,
        children: [
          {
            href: "/pengiriman",
            label: "Daftar Penugasan Pengiriman",
            roles: ["pengirim"],
          },
          {
            href: "/pengiriman?tab=proses",
            label: "Proses Pengiriman Barang",
            roles: ["pengirim"],
          },
          {
            href: "/pengiriman?tab=kendala",
            label: "Laporan Kendala Pengiriman",
            roles: ["pengirim"],
          },
          {
            href: "/pengiriman?tab=riwayat",
            label: "Riwayat Pengiriman",
            roles: ["pengirim"],
          },
        ],
      },
    ],
  },
];

export const PAGE_SEARCH_ENTRIES: SearchEntry[] = [
  {
    id: "page-dashboard",
    category: "Halaman",
    title: "Dashboard Ringkasan",
    subtitle: "Utama > Dashboard",
    href: "/dashboard",
  },
  {
    id: "page-transaksi",
    category: "Halaman",
    title: "Transaksi Kasir (POS)",
    subtitle: "Penjualan > Transaksi Kasir",
    href: "/transaksi",
  },
  {
    id: "page-piutang",
    category: "Halaman",
    title: "Piutang & Pelanggan",
    subtitle: "Penjualan > Piutang & Pelanggan",
    href: "/piutang",
  },
  {
    id: "page-pengiriman",
    category: "Halaman",
    title: "Pengiriman Barang",
    subtitle: "Penjualan > Pengiriman",
    href: "/pengiriman",
  },
  {
    id: "page-barang",
    category: "Halaman",
    title: "Barang & Stok Gudang",
    subtitle: "Persediaan > Barang & Stok",
    href: "/barang",
  },
  {
    id: "page-laporan",
    category: "Halaman",
    title: "Laporan Toko",
    subtitle: "Laporan & Sistem > Laporan",
    href: "/laporan",
  },
  {
    id: "page-pengaturan",
    category: "Halaman",
    title: "Pengaturan Sistem",
    subtitle: "Laporan & Sistem > Pengaturan",
    href: "/pengaturan",
  },
];

export const ROLE_LABEL: Record<string, string> = {
  admin: "Pemilik / Admin",
  kasir: "Pegawai Toko (Kasir)",
  pengirim: "Karyawan Lapangan (Pengirim)",
};

function mapPenggunaRow(row: {
  id_pengguna?: string;
  id?: string;
  nama: string;
  username: string;
  role: string;
  status: string;
}): POSUser {
  const uname = String(row.username);
  return {
    id: String(row.id_pengguna || row.id),
    nama: String(row.nama),
    username: uname,
    email: usernameToSyntheticEmail(uname),
    role: row.role as Role,
    status: String(row.status),
  };
}

// Ambil seluruh akun pengguna aktif dari Supabase agar daftar peran tidak memakai dummy statis.
export async function muatDaftarAkunPeranSupabase(): Promise<{
  users: POSUser[];
  byRole: Partial<Record<Role, POSUser>>;
}> {
  const { data } = await supabase
    .from("pengguna")
    .select("id_pengguna, nama, username, role, status")
    .eq("status", "aktif")
    .order("id_pengguna", { ascending: true });

  const users = (data || []).map(mapPenggunaRow);
  const byRole: Partial<Record<Role, POSUser>> = {};

  for (const u of users) {
    if (!byRole[u.role] || u.username === u.role) {
      byRole[u.role] = u;
    }
  }

  return { users, byRole };
}

export async function cariAkunAktifPeranSupabase(
  targetRole: Role
): Promise<POSUser | null> {
  const { data } = await supabase
    .from("pengguna")
    .select("id_pengguna, nama, username, role, status")
    .eq("role", targetRole)
    .eq("status", "aktif")
    .order("id_pengguna", { ascending: true })
    .limit(1)
    .maybeSingle();

  return data ? mapPenggunaRow(data) : null;
}

export function initials(nama: string) {
  return nama
    .replace(/\(.*?\)/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export async function muatDataHeaderSupabase(): Promise<{
  notifications: HeaderNotif[];
  searchEntries: SearchEntry[];
}> {
  const [{ data: notifRows }, { data: barangRows }, { data: trxRows }] =
    await Promise.all([
      supabase
        .from("notifikasi")
        .select("id_notifikasi, jenis, pesan, waktu, status_kirim")
        .order("waktu", { ascending: false })
        .limit(5),
      supabase
        .from("barang")
        .select(
          "id_barang, kode_barang, nama, stok, satuan_dasar, harga_modal, satuan_barang(harga_jual_awal)"
        )
        .order("kode_barang", { ascending: true })
        .limit(40),
      supabase
        .from("transaksi")
        .select("id_transaksi, no_nota, total, status_bayar")
        .order("tanggal", { ascending: false })
        .limit(15),
    ]);

  const notifications: HeaderNotif[] = (notifRows || []).map((n) => ({
    id: String(n.id_notifikasi),
    title: String(n.pesan || n.jenis),
    time: new Date(String(n.waktu)).toLocaleString("id-ID", {
      dateStyle: "short",
      timeStyle: "short",
    }),
    tone: String(n.jenis).toLowerCase().includes("stok")
      ? "warning"
      : String(n.status_kirim) === "terkirim"
        ? "success"
        : "info",
  }));

  const searchEntries: SearchEntry[] = [];
  if (barangRows) {
    for (const b of barangRows as Array<Record<string, unknown>>) {
      const sbList = Array.isArray(b.satuan_barang)
        ? (b.satuan_barang as Array<Record<string, unknown>>)
        : [];
      const hargaJual =
        Number(sbList[0]?.harga_jual_awal) ||
        Math.round(Number(b.harga_modal || 0) * 1.3);
      searchEntries.push({
        id: `brg-${b.id_barang}`,
        category: "Barang",
        title: `${b.kode_barang} - ${b.nama}`,
        subtitle: `Stok: ${b.stok} ${b.satuan_dasar} | Rp ${hargaJual.toLocaleString("id-ID")}`,
        href: "/barang",
      });
    }
  }
  if (trxRows) {
    for (const t of trxRows) {
      searchEntries.push({
        id: `trx-${t.id_transaksi}`,
        category: "Transaksi",
        title: `Nota ${t.no_nota}`,
        subtitle: `Rp ${Number(t.total).toLocaleString("id-ID")} (${String(t.status_bayar).toUpperCase()})`,
        href: "/transaksi",
      });
    }
  }

  return { notifications, searchEntries };
}
