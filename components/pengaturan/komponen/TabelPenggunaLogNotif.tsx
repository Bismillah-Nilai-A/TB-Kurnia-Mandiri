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
  Plus,
  KeyRound,
  UserX,
  UserCheck,
  Download,
  RefreshCw,
  X,
} from "lucide-react";
import type { Role } from "@/lib/types";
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
  userForm: {
    nama: string;
    username: string;
    password: string;
    role: Role;
  };
  setUserForm: (v: {
    nama: string;
    username: string;
    password: string;
    role: Role;
  }) => void;
  onCreateUser: (e: React.FormEvent) => void;
  onChangeUserRole: (u: UserRow, newRole: Role) => void;
  onResetPassword: (u: UserRow) => void;
  onToggleUserStatus: (u: UserRow) => void;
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
  userForm,
  setUserForm,
  onCreateUser,
  onChangeUserRole,
  onResetPassword,
  onToggleUserStatus,
  onDownloadLogsCSV,
  onTriggerCronNotif,
}: TabelPenggunaLogNotifProps) {
  const [detailLog, setDetailLog] = useState<LogRow | null>(null);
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
    if (!detailLog && !showUserModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDetailLog(null);
        setShowUserModal(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailLog, showUserModal, setShowUserModal]);

  return (
    <>
      {activeTab === "pengguna" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Daftar Pengguna</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-500">
                    <th className="py-3 px-4">Nama Lengkap</th>
                    <th className="py-3 px-4">Username</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Peran</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {pagedUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-semibold text-gray-900">
                        {u.nama}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-blue-600">
                        @{u.username}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-gray-500">
                        {usernameToSyntheticEmail(u.username)}
                      </td>
                      <td className="py-3 px-4">
                        <CustomSelect
                          value={u.role}
                          onChange={(e) =>
                            onChangeUserRole(u, e.target.value as Role)
                          }
                          aria-label={`Peran ${u.nama}`}
                          className="w-36"
                        >
                          <option value="admin">Pemilik</option>
                          <option value="kasir">Kasir</option>
                          <option value="pengirim">Pengirim</option>
                        </CustomSelect>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge
                          status={u.status}
                          tone={u.status === "aktif" ? "success" : "danger"}
                          label={u.status === "aktif" ? "Aktif" : "Nonaktif"}
                        />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => onResetPassword(u)}
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Reset Sandi</span>
                          </Button>
                          {u.role !== "admin" && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => onToggleUserStatus(u)}
                            >
                              {u.status === "aktif" ? (
                                <>
                                  <UserX className="w-3.5 h-3.5 text-red-600" />
                                  <span>Nonaktifkan</span>
                                </>
                              ) : (
                                <>
                                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Aktifkan</span>
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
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

      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-gray-900">
                Tambah Akun Pengguna Baru
              </h3>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => setShowUserModal(false)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={onCreateUser} className="flex flex-col gap-3">
              <div>
                <Label>Nama Lengkap Staf</Label>
                <Input
                  placeholder="Contoh: Rina Wulandari"
                  value={userForm.nama}
                  onChange={(e) =>
                    setUserForm({ ...userForm, nama: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label>Username Login</Label>
                <Input
                  placeholder="Contoh: rina"
                  value={userForm.username}
                  onChange={(e) =>
                    setUserForm({ ...userForm, username: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label>Password Awal</Label>
                <Input
                  type="password"
                  placeholder="Minimal 6 karakter"
                  value={userForm.password}
                  onChange={(e) =>
                    setUserForm({ ...userForm, password: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label>Peran (Role)</Label>
                <CustomSelect
                  value={userForm.role}
                  onChange={(e) =>
                    setUserForm({ ...userForm, role: e.target.value as Role })
                  }
                  aria-label="Pilih peran pengguna"
                  className="w-full mt-1"
                >
                  <option value="kasir">Kasir</option>
                  <option value="pengirim">Pengirim</option>
                  <option value="admin">Pemilik</option>
                </CustomSelect>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowUserModal(false)}
                >
                  Batal
                </Button>
                <Button type="submit">Buat Akun</Button>
              </div>
            </form>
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
