"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Label,
  CustomSelect,
  SearchField,
  TablePagination,
} from "@/components/ui";
import { StatusBadge } from "@/components/ui/status-badge";
import { usernameToSyntheticEmail } from "@/lib/supabase";
import {
  KeyRound,
  RefreshCw,
  Edit3,
  Check,
  Eye,
  EyeOff,
  AlertTriangle,
  X,
} from "lucide-react";
import type { Role, StatusAkun } from "@/lib/types";
import type {
  UserRow,
  LogRow,
  NotifRow,
  TabPengaturan,
} from "../layanan-pengaturan";

interface TabelPenggunaLogNotifProps {
  activeTab: TabPengaturan;
  users: UserRow[];
  logs: LogRow[];
  filterModul: string;
  setFilterModul: (v: string) => void;
  modulList: string[];
  notifs: NotifRow[];
  showUserModal: boolean;
  setShowUserModal: (v: boolean) => void;
  editingUser: UserRow | null;
  onOpenEditUser: (u: UserRow) => void;
  userForm: {
    nama: string;
    username: string;
    password: string;
    email: string;
    no_whatsapp: string;
    role: Role;
    status: StatusAkun;
  };
  setUserForm: (v: {
    nama: string;
    username: string;
    password: string;
    email: string;
    no_whatsapp: string;
    role: Role;
    status: StatusAkun;
  }) => void;
  onCreateUser: (e: React.FormEvent) => void;
  onChangeUserRole: (u: UserRow, newRole: Role) => void;
  onResetPassword: (u: UserRow, newPass: string) => Promise<boolean>;
  onToggleUserStatus: (u: UserRow) => Promise<void> | void;
  onDownloadLogsCSV: () => void;
  onTriggerCronNotif: () => void;
}

export function TabelPenggunaLogNotif({
  activeTab,
  users,
  logs,
  filterModul,
  setFilterModul,
  modulList,
  notifs,
  showUserModal,
  setShowUserModal,
  editingUser,
  onOpenEditUser,
  userForm,
  setUserForm,
  onCreateUser,
  onResetPassword,
  onToggleUserStatus,
  onTriggerCronNotif,
}: TabelPenggunaLogNotifProps) {
  const [detailLog, setDetailLog] = useState<LogRow | null>(null);
  const [resetTarget, setResetTarget] = useState<UserRow | null>(null);
  const [resetPassVal, setResetPassVal] = useState("");
  const [showResetPass, setShowResetPass] = useState(false);
  const [resetError, setResetError] = useState("");
  const [toggleTarget, setToggleTarget] = useState<UserRow | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [userPage, setUserPage] = useState(1);
  const [userPageSize, setUserPageSize] = useState(5);
  const [logPage, setLogPage] = useState(1);
  const [logPageSize, setLogPageSize] = useState(5);
  const [logSearch, setLogSearch] = useState("");
  const [logRoleFilter, setLogRoleFilter] = useState("SEMUA");

  useEffect(() => {
    setUserPage(1);
  }, [users.length]);

  useEffect(() => {
    setLogPage(1);
  }, [logs.length, filterModul, logSearch, logRoleFilter]);

  const filteredLogs = logs.filter((l) => {
    const matchModul = filterModul === "SEMUA" || l.modul === filterModul;
    const matchRole =
      logRoleFilter === "SEMUA" || l.pengguna?.role === logRoleFilter;
    const q = logSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      (l.pengguna?.nama || "Sistem").toLowerCase().includes(q) ||
      l.modul.toLowerCase().includes(q) ||
      l.aktivitas.toLowerCase().includes(q);
    return matchModul && matchRole && matchSearch;
  });

  const pagedUsers = users.slice(
    (userPage - 1) * userPageSize,
    userPage * userPageSize
  );
  const pagedLogs = filteredLogs.slice(
    (logPage - 1) * logPageSize,
    logPage * logPageSize
  );

  useEffect(() => {
    if (!detailLog && !resetTarget && !toggleTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDetailLog(null);
        setResetTarget(null);
        setToggleTarget(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailLog, resetTarget, toggleTarget]);

  const roleLabelLong = (r: string) => {
    if (r === "admin") return "Pemilik / Admin";
    if (r === "kasir") return "Pegawai Toko (Kasir)";
    return "Karyawan Lapangan (Pengirim)";
  };

  const formatTerdaftar = (iso?: string | null) => {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const isEditingPrimaryAdmin = editingUser?.username === "admin";

  return (
    <>
      {activeTab === "pengguna" && showUserModal && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingUser
                ? "Ubah Data Akun & Peran Pengguna"
                : "Tambah Akun Pengguna Baru"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onCreateUser} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="f-usr-nama">Nama Lengkap Pengguna</Label>
                <Input
                  id="f-usr-nama"
                  placeholder="Contoh: Rina Amelia (Kasir 2)"
                  value={userForm.nama}
                  onChange={(e) =>
                    setUserForm({ ...userForm, nama: e.target.value })
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-usr-uname">Nama Pengguna (Username)</Label>
                  <Input
                    id="f-usr-uname"
                    value={userForm.username}
                    onChange={(e) =>
                      setUserForm({ ...userForm, username: e.target.value })
                    }
                    readOnly={isEditingPrimaryAdmin}
                    className={
                      isEditingPrimaryAdmin
                        ? "bg-[#F8FAFC] text-[#64748B]"
                        : undefined
                    }
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-usr-pass">
                    {editingUser
                      ? "Kata Sandi (Kosongkan jika tetap)"
                      : "Kata Sandi Awal"}
                  </Label>
                  <Input
                    id="f-usr-pass"
                    type="password"
                    placeholder="Masukkan kata sandi..."
                    value={userForm.password}
                    onChange={(e) =>
                      setUserForm({ ...userForm, password: e.target.value })
                    }
                    required={!editingUser}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-usr-wa">No. WhatsApp (Fonnte)</Label>
                  <Input
                    id="f-usr-wa"
                    type="tel"
                    placeholder="Contoh: 081234567890"
                    value={userForm.no_whatsapp}
                    onChange={(e) =>
                      setUserForm({ ...userForm, no_whatsapp: e.target.value })
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-usr-email">
                    Email Notifikasi (Opsional / Cadangan)
                  </Label>
                  <Input
                    id="f-usr-email"
                    type="email"
                    placeholder="Contoh: nama@email.com"
                    value={userForm.email}
                    onChange={(e) =>
                      setUserForm({ ...userForm, email: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-usr-role">Peran &amp; Hak Akses</Label>
                  <CustomSelect
                    id="f-usr-role"
                    value={isEditingPrimaryAdmin ? "admin" : userForm.role}
                    onChange={(e) =>
                      setUserForm({ ...userForm, role: e.target.value as Role })
                    }
                    aria-label="Pilih peran pengguna"
                    disabled={isEditingPrimaryAdmin}
                    className="w-full"
                  >
                    <option value="admin">
                      Pemilik / Admin (Pemantauan, Hutang, Kasbon, Audit, &amp; Akun)
                    </option>
                    <option value="kasir">
                      Pegawai Toko / Kasir (POS, Pesanan, Gudang, Pelanggan, &amp; Kirim)
                    </option>
                    <option value="pengirim">
                      Karyawan Lapangan / Pengirim (Tugas, Proses Kirim, &amp; Kendala)
                    </option>
                  </CustomSelect>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="f-usr-status">Status Akun</Label>
                  <CustomSelect
                    id="f-usr-status"
                    value={isEditingPrimaryAdmin ? "aktif" : userForm.status}
                    onChange={(e) =>
                      setUserForm({
                        ...userForm,
                        status: e.target.value as StatusAkun,
                      })
                    }
                    aria-label="Status akun"
                    disabled={isEditingPrimaryAdmin}
                    className="w-full"
                  >
                    <option value="aktif">Aktif</option>
                    <option value="nonaktif">Nonaktif</option>
                  </CustomSelect>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-[#E2E8F0]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowUserModal(false)}
                >
                  Batal
                </Button>
                <Button type="submit">
                  <Check className="w-4 h-4" />
                  <span>Simpan Data Akun</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === "pengguna" && !showUserModal && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Daftar Akun Pengguna Sistem</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                    <th className="py-3 px-4">Nama Lengkap</th>
                    <th className="py-3 px-4">Nama Pengguna</th>
                    <th className="py-3 px-4">No. WhatsApp</th>
                    <th className="py-3 px-4">Peran &amp; Hak Akses</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Terdaftar</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {pagedUsers.map((u) => {
                    const isPrimaryAdmin = u.username === "admin";
                    return (
                      <tr key={u.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 px-4 font-semibold text-[#1E293B]">
                          {u.nama}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[#334155]">
                          {u.username}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[#334155] whitespace-nowrap">
                          {u.no_whatsapp || (
                            <span className="text-[#94A3B8]">Belum diisi</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#334155]">
                          {roleLabelLong(u.role)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <StatusBadge
                            status={u.status}
                            tone={u.status === "aktif" ? "success" : "danger"}
                            label={u.status === "aktif" ? "Aktif" : "Nonaktif"}
                          />
                        </td>
                        <td className="py-3 px-4 text-xs text-[#64748B] whitespace-nowrap">
                          {formatTerdaftar(u.created_at)}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onOpenEditUser(u)}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Ubah Hak Akses</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setResetTarget(u);
                                setResetPassVal(
                                  `KM-${Math.floor(1000 + Math.random() * 9000)}`
                                );
                                setShowResetPass(false);
                                setResetError("");
                              }}
                            >
                              <span>Atur Ulang Sandi</span>
                            </Button>
                            {!isPrimaryAdmin && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setToggleTarget(u)}
                              >
                                <span>
                                  {u.status === "aktif"
                                    ? "Nonaktifkan"
                                    : "Aktifkan"}
                                </span>
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <TablePagination
              currentPage={userPage}
              totalItems={users.length}
              pageSize={userPageSize}
              onPageChange={setUserPage}
              onPageSizeChange={setUserPageSize}
              pageSizeOptions={[5, 10, 25]}
              itemLabel="akun"
            />
          </CardContent>
        </Card>
      )}

      {activeTab === "log" && (
        <Card>
          <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_180px_180px] gap-2.5 w-full lg:flex-1">
              <SearchField
                placeholder="Cari pengguna, modul, atau aktivitas..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="w-full sm:col-span-2 lg:col-span-1"
              />
              <CustomSelect
                value={logRoleFilter}
                onChange={(e) => setLogRoleFilter(e.target.value)}
                aria-label="Saring peran pengguna"
                className="w-full"
              >
                <option value="SEMUA">Semua Peran</option>
                <option value="admin">Pemilik / Admin</option>
                <option value="kasir">Pegawai Toko (Kasir)</option>
                <option value="pengirim">Pengirim Lapangan</option>
              </CustomSelect>
              <CustomSelect
                value={filterModul}
                onChange={(e) => setFilterModul(e.target.value)}
                aria-label="Filter modul log"
                className="w-full"
              >
                {modulList.map((m) => (
                  <option key={m} value={m}>
                    {m === "SEMUA" ? "Semua Modul" : m}
                  </option>
                ))}
              </CustomSelect>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] font-semibold text-[#64748B]">
                    <th className="py-3 px-4">Waktu</th>
                    <th className="py-3 px-4">Pengguna</th>
                    <th className="py-3 px-4">Peran</th>
                    <th className="py-3 px-4">Modul</th>
                    <th className="py-3 px-4">Aktivitas</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {pagedLogs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-8 text-center text-sm text-[#64748B]"
                      >
                        Tidak ada catatan aktivitas yang cocok dengan saringan
                        ini.
                      </td>
                    </tr>
                  ) : (
                    pagedLogs.map((l) => (
                      <tr key={l.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-2.5 px-4 text-[#64748B] whitespace-nowrap">
                          {new Date(l.waktu).toLocaleString("id-ID")}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-[#1E293B]">
                          {l.pengguna?.nama || "Sistem"}
                        </td>
                        <td className="py-2.5 px-4">
                          <span className="px-2 py-0.5 bg-[#F1F5F9] text-[#334155] rounded font-semibold uppercase">
                            {l.pengguna?.role || "sistem"}
                          </span>
                        </td>
                        <td className="py-2.5 px-4">
                          <span className="px-2 py-0.5 bg-[#EFF6FF] text-[#1D4ED8] rounded font-semibold">
                            {l.modul}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-[#1E293B]">
                          {l.aktivitas}
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          {l.data_sebelum || l.data_sesudah ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setDetailLog(l)}
                            >
                              Rincian Perubahan
                            </Button>
                          ) : (
                            <span className="text-[#64748B]">-</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <TablePagination
              currentPage={logPage}
              totalItems={filteredLogs.length}
              pageSize={logPageSize}
              onPageChange={setLogPage}
              onPageSizeChange={setLogPageSize}
              pageSizeOptions={[5, 10, 25]}
              itemLabel="catatan aktivitas"
            />
          </CardContent>
        </Card>
      )}

      {activeTab === "notifikasi" && (
        <Card>
          <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3">
            <CardTitle>Riwayat Pengiriman Notifikasi</CardTitle>
            <Button
              size="sm"
              variant="secondary"
              onClick={onTriggerCronNotif}
            >
              <RefreshCw className="w-4 h-4" />
              <span>Kirim Ulang Antrean</span>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 font-semibold text-gray-500">
                    <th className="py-3 px-4">Waktu</th>
                    <th className="py-3 px-4">Jenis</th>
                    <th className="py-3 px-4">Penerima</th>
                    <th className="py-3 px-4">Saluran</th>
                    <th className="py-3 px-4">Isi Pesan</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {notifs.map((n) => (
                    <tr key={n.id} className="hover:bg-gray-50">
                      <td className="py-2.5 px-4 text-gray-500 whitespace-nowrap">
                        {new Date(n.waktu).toLocaleString("id-ID")}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-gray-800">
                        {n.jenis}
                      </td>
                      <td className="py-2.5 px-4 text-blue-600">
                        {n.penerima}
                      </td>
                      <td className="py-2.5 px-4 uppercase font-medium">
                        {n.saluran}
                      </td>
                      <td className="py-2.5 px-4 text-gray-700 max-w-md">
                        {n.pesan}
                      </td>
                      <td className="py-2.5 px-4">
                        <StatusBadge
                          status={n.status_kirim}
                          tone={
                            n.status_kirim === "terkirim"
                              ? "success"
                              : "warning"
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {resetTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-reset-sandi-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div>
                <h3
                  id="modal-reset-sandi-title"
                  className="font-bold text-[#1E293B]"
                >
                  Atur Ulang Kata Sandi
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {resetTarget.nama} (@{resetTarget.username})
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog atur ulang sandi"
                onClick={() => setResetTarget(null)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!resetPassVal.trim() || resetPassVal.trim().length < 6) {
                  setResetError("Kata sandi baru minimal 6 karakter.");
                  return;
                }
                setActionBusy(true);
                setResetError("");
                try {
                  const ok = await onResetPassword(resetTarget, resetPassVal);
                  if (ok) setResetTarget(null);
                } finally {
                  setActionBusy(false);
                }
              }}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="f-reset-pass-modal">Kata Sandi Baru</Label>
                <div className="relative">
                  <Input
                    id="f-reset-pass-modal"
                    type={showResetPass ? "text" : "password"}
                    value={resetPassVal}
                    onChange={(e) => {
                      setResetPassVal(e.target.value);
                      setResetError("");
                    }}
                    placeholder="Minimal 6 karakter"
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    aria-label={
                      showResetPass ? "Sembunyikan sandi" : "Tampilkan sandi"
                    }
                    onClick={() => setShowResetPass((v) => !v)}
                    className="absolute right-0 top-0 h-10 w-10 inline-flex items-center justify-center text-[#64748B] hover:text-[#1E293B] cursor-pointer"
                  >
                    {showResetPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {resetError && (
                  <p className="text-xs text-[#DC2626] font-medium">
                    {resetError}
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setResetTarget(null)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={actionBusy}>
                  <KeyRound className="w-4 h-4" />
                  <span>
                    {actionBusy ? "Menyimpan..." : "Simpan Kata Sandi"}
                  </span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toggleTarget && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="alert-toggle-user-title"
          aria-describedby="alert-toggle-user-desc"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 rounded-lg bg-[#FEF2F2] text-[#DC2626] inline-flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </span>
                <h3
                  id="alert-toggle-user-title"
                  className="font-bold text-[#1E293B]"
                >
                  {toggleTarget.status === "aktif"
                    ? "Nonaktifkan Akun Pengguna"
                    : "Aktifkan Akun Pengguna"}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup konfirmasi"
                onClick={() => setToggleTarget(null)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p
              id="alert-toggle-user-desc"
              className="text-sm text-[#475569] leading-relaxed"
            >
              Apakah Anda yakin ingin mengubah status akun{" "}
              <strong className="text-[#1E293B]">
                {toggleTarget.nama} (@{toggleTarget.username})
              </strong>{" "}
              menjadi{" "}
              <strong className="text-[#1E293B]">
                {toggleTarget.status === "aktif" ? "NONAKTIF" : "AKTIF"}
              </strong>
              ?
            </p>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
              <Button
                type="button"
                variant="outline"
                onClick={() => setToggleTarget(null)}
              >
                Tutup
              </Button>
              <Button
                type="button"
                variant={
                  toggleTarget.status === "aktif" ? "destructive" : "default"
                }
                disabled={actionBusy}
                onClick={async () => {
                  setActionBusy(true);
                  try {
                    await onToggleUserStatus(toggleTarget);
                    setToggleTarget(null);
                  } finally {
                    setActionBusy(false);
                  }
                }}
              >
                {toggleTarget.status === "aktif"
                  ? "Ya, Nonaktifkan"
                  : "Ya, Aktifkan"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {detailLog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-detail-log-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3
                  id="modal-detail-log-title"
                  className="font-bold text-gray-900"
                >
                  Detail Aktivitas ({detailLog.modul})
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {detailLog.aktivitas} -{" "}
                  {new Date(detailLog.waktu).toLocaleString("id-ID")}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => setDetailLog(null)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex flex-col gap-1.5">
                <span className="font-semibold text-gray-600">
                  Data Sebelum
                </span>
                <pre className="rounded-lg bg-gray-50 border border-gray-200 p-3 font-mono text-gray-700 overflow-x-auto max-h-60">
                  {detailLog.data_sebelum
                    ? JSON.stringify(detailLog.data_sebelum, null, 2)
                    : "Tidak ada data sebelum"}
                </pre>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="font-semibold text-gray-600">
                  Data Sesudah
                </span>
                <pre className="rounded-lg bg-blue-50/50 border border-blue-100 p-3 font-mono text-gray-800 overflow-x-auto max-h-60">
                  {detailLog.data_sesudah
                    ? JSON.stringify(detailLog.data_sesudah, null, 2)
                    : "Tidak ada data sesudah"}
                </pre>
              </div>
            </div>
            <div className="flex justify-end pt-2 border-t">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDetailLog(null)}
              >
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
