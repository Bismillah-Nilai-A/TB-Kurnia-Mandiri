"use client";

import { PageHeader } from "@/components/ui/page-header";
import { ResponsiveTabs } from "@/components/ui";
import { Users, Shield, Bell, CheckCircle2 } from "lucide-react";
import { usePengaturan } from "./use-pengaturan";
import { TabelPenggunaLogNotif } from "./komponen/TabelPenggunaLogNotif";

export function PengaturanPage() {
  const {
    activeTab,
    setActiveTab,
    message,
    error,
    users,
    showUserModal,
    setShowUserModal,
    userForm,
    setUserForm,
    logs,
    filterModul,
    setFilterModul,
    modulList,
    notifs,
    handleCreateUser,
    handleChangeUserRole,
    handleToggleUserStatus,
    handleResetPassword,
    handleDownloadLogsCSV,
    handleTriggerCronNotif,
  } = usePengaturan();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        crumbs={[
          { label: "Laporan & Sistem" },
          { label: "Pengguna & Aktivitas" },
        ]}
        title="Pengguna, Hak Akses & Log Aktivitas"
      />

      <ResponsiveTabs
        value={activeTab}
        onChange={(v) => setActiveTab(v)}
        aria-label="Pilih tab pengguna dan log aktivitas"
        options={[
          {
            id: "pengguna",
            label: `Pengguna & Hak Akses (${users.length})`,
            icon: Users,
          },
          {
            id: "log",
            label: `Log Aktivitas (${logs.length})`,
            icon: Shield,
          },
          {
            id: "notifikasi",
            label: `Riwayat Notifikasi (${notifs.length})`,
            icon: Bell,
          },
        ]}
      />

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2 text-xs text-emerald-800 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      <TabelPenggunaLogNotif
        activeTab={activeTab}
        users={users}
        logs={logs}
        filterModul={filterModul}
        setFilterModul={setFilterModul}
        modulList={modulList}
        notifs={notifs}
        showUserModal={showUserModal}
        setShowUserModal={setShowUserModal}
        userForm={userForm}
        setUserForm={setUserForm}
        onCreateUser={handleCreateUser}
        onChangeUserRole={handleChangeUserRole}
        onResetPassword={handleResetPassword}
        onToggleUserStatus={handleToggleUserStatus}
        onDownloadLogsCSV={handleDownloadLogsCSV}
        onTriggerCronNotif={handleTriggerCronNotif}
      />
    </div>
  );
}
