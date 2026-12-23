"use client";

import { useState, useEffect, useCallback } from "react";
import type { Role, StatusAkun } from "@/lib/types";
import {
  DEFAULT_USERS,
  DEFAULT_LOGS,
  DEFAULT_NOTIFS,
  muatSemuaPengaturan,
  simpanPengaturanSistemSupabase,
  tambahPenggunaBaruSupabase,
  updatePenggunaSupabase,
  ubahRolePenggunaSupabase,
  resetPasswordPenggunaSupabase,
  ubahStatusPenggunaSupabase,
  unduhCsvLogAktivitas,
  picuCronNotifikasiApi,
  type UserRow,
  type LogRow,
  type NotifRow,
  type TabPengaturan,
} from "./layanan-pengaturan";

export function usePengaturan() {
  const [activeTab, setActiveTab] = useState<TabPengaturan>("pengguna");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [notifEnabled, setNotifEnabled] = useState(true);
  const [saluranNotif, setSaluranNotif] = useState<"email" | "whatsapp">(
    "whatsapp"
  );
  const [penerimaNotif, setPenerimaNotif] = useState("");
  const [notifDetail, setNotifDetail] = useState(
    "WhatsApp Fonnte + Email Resend cadangan"
  );
  const [penyediaGateway, setPenyediaGateway] = useState("midtrans");
  const [kunciApi, setKunciApi] = useState("SB-Mid-server-****-7O5s");
  const [gatewayName, setGatewayName] = useState("Midtrans Snap Sandbox");
  const [gatewayDetail, setGatewayDetail] = useState(
    "QRIS & Virtual Account (Server Key: ****-7O5s | Client Key: ****-M41f)"
  );

  const [users, setUsers] = useState<UserRow[]>(DEFAULT_USERS);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [userForm, setUserForm] = useState({
    nama: "",
    username: "",
    password: "",
    email: "",
    no_whatsapp: "",
    role: "kasir" as Role,
    status: "aktif" as StatusAkun,
  });

  const [logs, setLogs] = useState<LogRow[]>(DEFAULT_LOGS);
  const [filterModul, setFilterModul] = useState("SEMUA");
  const [notifs, setNotifs] = useState<NotifRow[]>(DEFAULT_NOTIFS);

  const fetchAllSettings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await muatSemuaPengaturan();
      if (data.settings) {
        setNotifEnabled(data.settings.notifikasi);
        setSaluranNotif(
          (data.settings.saluran_notifikasi as "email" | "whatsapp") ||
            "whatsapp"
        );
        setPenerimaNotif(data.settings.penerima_notifikasi || "");
        setNotifDetail(data.settings.notifikasi_detail || "");
        setPenyediaGateway(data.settings.penyedia_gateway || "midtrans");
        setKunciApi(data.settings.kunci_api || "SB-Mid-server-****-7O5s");
        setGatewayName(data.settings.gateway || "Midtrans");
        setGatewayDetail(data.settings.gateway_detail || "");
      }
      setUsers(data.users);
      setLogs(data.logs);
      setNotifs(data.notifs);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllSettings();
  }, [fetchAllSettings]);

  useEffect(() => {
    if (activeTab !== "pengguna") {
      setShowUserModal(false);
    }
  }, [activeTab]);

  const handleSaveSystemSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await simpanPengaturanSistemSupabase({
        notifEnabled,
        saluranNotif,
        penerimaNotif,
        notifDetail,
        penyediaGateway,
        kunciApi,
        gatewayName,
        gatewayDetail,
      });
      setMessage("Konfigurasi sistem berhasil disimpan ke database.");
      await fetchAllSettings();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan pengaturan"
      );
    }
  };

  const openCreateUserPage = () => {
    setEditingUser(null);
    setUserForm({
      nama: "",
      username: "",
      password: "",
      email: "",
      no_whatsapp: "",
      role: "kasir",
      status: "aktif",
    });
    setError(null);
    setShowUserModal(true);
  };

  const openEditUserPage = (u: UserRow) => {
    setEditingUser(u);
    setUserForm({
      nama: u.nama,
      username: u.username,
      password: "",
      email: u.email || "",
      no_whatsapp: u.no_whatsapp || "",
      role: u.role as Role,
      status: (u.status as StatusAkun) || "aktif",
    });
    setError(null);
    setShowUserModal(true);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (editingUser) {
        const safeForm =
          editingUser.username === "admin"
            ? { ...userForm, role: "admin" as Role, status: "aktif" as StatusAkun }
            : userForm;
        const cleanUsername = await updatePenggunaSupabase(editingUser, safeForm);
        setShowUserModal(false);
        setEditingUser(null);
        setMessage(`Akun @${cleanUsername} berhasil diperbarui.`);
      } else {
        const cleanUsername = await tambahPenggunaBaruSupabase(userForm);
        setShowUserModal(false);
        setMessage(`Akun @${cleanUsername} berhasil dibuat.`);
      }
      setUserForm({
        nama: "",
        username: "",
        password: "",
        email: "",
        no_whatsapp: "",
        role: "kasir",
        status: "aktif",
      });
      await fetchAllSettings();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan akun");
    }
  };

  const handleChangeUserRole = async (u: UserRow, newRole: Role) => {
    setError(null);
    const activeAdmins = users.filter(
      (x) => x.role === "admin" && x.status === "aktif"
    );
    if (
      u.role === "admin" &&
      newRole !== "admin" &&
      activeAdmins.length <= 1
    ) {
      setError(
        "Tidak dapat mengubah peran satu-satunya Admin aktif di sistem!"
      );
      return;
    }

    const err = await ubahRolePenggunaSupabase(u, newRole);
    if (!err) {
      await fetchAllSettings();
    }
  };

  const handleResetPassword = async (
    u: UserRow,
    newPass: string
  ): Promise<boolean> => {
    setError(null);
    if (!newPass.trim() || newPass.trim().length < 6) {
      setError("Kata sandi baru minimal 6 karakter.");
      return false;
    }

    try {
      const err = await resetPasswordPenggunaSupabase(u, newPass.trim());
      if (err) {
        setError(err.message || "Gagal mengatur ulang kata sandi.");
        return false;
      }
      setMessage(`Kata sandi untuk @${u.username} berhasil diperbarui.`);
      return true;
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Gagal mengatur ulang kata sandi."
      );
      return false;
    }
  };

  const handleToggleUserStatus = async (u: UserRow) => {
    setError(null);
    const nextStatus: StatusAkun =
      u.status === "aktif" ? "nonaktif" : "aktif";

    const activeAdmins = users.filter(
      (x) => x.role === "admin" && x.status === "aktif"
    );
    if (
      u.role === "admin" &&
      nextStatus === "nonaktif" &&
      activeAdmins.length <= 1
    ) {
      setError("Tidak dapat menonaktifkan satu-satunya Admin aktif!");
      return;
    }

    const err = await ubahStatusPenggunaSupabase(u, nextStatus);
    if (!err) {
      await fetchAllSettings();
    }
  };

  const handleDownloadLogsCSV = () => {
    unduhCsvLogAktivitas(logs);
  };

  const handleTriggerCronNotif = async () => {
    setMessage(null);
    try {
      const data = await picuCronNotifikasiApi();
      setMessage(
        `Outbox diproses: ${data.processed || 0} antrean diperiksa (${data.sent || 0} terkirim).`
      );
      await fetchAllSettings();
    } catch {
      setError("Gagal memicu cron notifikasi");
    }
  };

  const modulList = [
    "SEMUA",
    ...Array.from(new Set(logs.map((l) => l.modul))),
  ];

  return {
    activeTab,
    setActiveTab,
    loading,
    message,
    error,
    notifEnabled,
    setNotifEnabled,
    saluranNotif,
    setSaluranNotif,
    penerimaNotif,
    setPenerimaNotif,
    notifDetail,
    setNotifDetail,
    penyediaGateway,
    setPenyediaGateway,
    kunciApi,
    setKunciApi,
    gatewayName,
    setGatewayName,
    gatewayDetail,
    setGatewayDetail,
    users,
    showUserModal,
    setShowUserModal,
    editingUser,
    openCreateUserPage,
    openEditUserPage,
    userForm,
    setUserForm,
    logs,
    filterModul,
    setFilterModul,
    modulList,
    notifs,
    fetchAllSettings,
    handleSaveSystemSettings,
    handleCreateUser,
    handleChangeUserRole,
    handleToggleUserStatus,
    handleResetPassword,
    handleDownloadLogsCSV,
    handleTriggerCronNotif,
  };
}
