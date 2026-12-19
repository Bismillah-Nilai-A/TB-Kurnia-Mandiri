"use client";

import { useCallback } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui";
import { TabParamSync } from "@/components/ui/tab-param-sync";
import { CheckCircle2, Plus, Download, ArrowLeft } from "lucide-react";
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
    handleCreateUser,
    handleChangeUserRole,
    handleToggleUserStatus,
    handleResetPassword,
    handleDownloadLogsCSV,
    handleTriggerCronNotif,
  } = usePengaturan();

  const handleTabFromUrl = useCallback(
    (tab: string) => {
      setActiveTab(tab as "pengguna" | "log" | "notifikasi");
    },
    [setActiveTab]
  );

  const pageTitle =
    activeTab === "log"
      ? "Catatan Aktivitas"
      : activeTab === "notifikasi"
        ? "Riwayat Notifikasi"
        : "Pengguna & Hak Akses";

  return (
    <div className="flex flex-col gap-6">
      <TabParamSync
        allowedTabs={["pengguna", "log", "notifikasi"]}
        onTab={handleTabFromUrl}
      />
      <PageHeader
        crumbs={
          activeTab === "pengguna" && showUserModal
            ? [
                { label: "Pengawasan & Sistem" },
                { label: "Pengguna & Hak Akses" },
                { label: "Formulir Akun" },
              ]
            : [{ label: "Pengawasan & Sistem" }, { label: pageTitle }]
        }
        title={
          activeTab === "pengguna" && showUserModal ? "Formulir Akun" : pageTitle
        }
        actions={
          activeTab === "pengguna" ? (
            showUserModal ? (
              <Button
                variant="outline"
                onClick={() => setShowUserModal(false)}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </Button>
            ) : (
              <Button onClick={openCreateUserPage}>
                <Plus className="w-4 h-4" />
                <span>Tambah Akun</span>
              </Button>
            )
          ) : activeTab === "log" ? (
            <Button onClick={handleDownloadLogsCSV}>
              <Download className="w-4 h-4" />
              <span>Ekspor Catatan ke Excel</span>
            </Button>
          ) : undefined
        }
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
        editingUser={editingUser}
        onOpenEditUser={openEditUserPage}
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
