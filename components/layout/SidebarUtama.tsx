"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { X, ChevronDown } from "lucide-react";
import type { POSUser } from "@/lib/supabase";
import type { Role } from "@/lib/db";
import { NAV_GROUPS, type NavDropdownItem } from "./layanan-layout";

interface SidebarUtamaProps {
  user: POSUser | null;
  pathname: string;
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  isDarkSidebar: boolean;
  sidebarSkin?: "default" | "prime" | "dark";
  sidebarBgClass: string;
  openGroups: Set<string>;
  openSubMenus: Set<string>;
  footerMenuOpen: boolean;
  onCloseMobileSidebar: () => void;
  onToggleGroup: (label: string) => void;
  onToggleSubMenu: (id: string) => void;
  onToggleFooterMenu: () => void;
  onSwitchRole: (role: Role) => void;
  onLogout: () => void;
  isVisible: (href: string) => boolean;
}

function SidebarNavBody({
  user,
  pathname,
  isDarkSidebar,
  sidebarHeaderDividerClass,
  openGroups,
  openSubMenus,
  onToggleGroup,
  onToggleSubMenu,
  isVisible,
}: {
  user: POSUser | null;
  pathname: string;
  isDarkSidebar: boolean;
  sidebarHeaderDividerClass: string;
  openGroups: Set<string>;
  openSubMenus: Set<string>;
  onToggleGroup: (label: string) => void;
  onToggleSubMenu: (id: string) => void;
  isVisible: (href: string) => boolean;
}) {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab");
  const currentMode = searchParams.get("mode");

  const isRouteActive = (href: string) => {
    const [basePath, queryStr] = href.split("?");
    if (pathname !== basePath && !pathname.startsWith(basePath + "/")) {
      return false;
    }
    if (queryStr) {
      const sp = new URLSearchParams(queryStr);
      const targetTab = sp.get("tab");
      const targetMode = sp.get("mode");
      if (targetTab) return currentTab === targetTab;
      if (targetMode) return currentMode === targetMode;
    }
    if (basePath === "/barang" || basePath === "/pengaturan") {
      return !currentTab || currentTab === "katalog";
    }
    if (basePath === "/transaksi") {
      return !currentMode || currentMode === "pos";
    }
    if (basePath === "/piutang") {
      return !currentTab || currentTab === "tagihan";
    }
    if (basePath === "/pengiriman") {
      return !currentTab || currentTab === "daftar";
    }
    return true;
  };

  return (
    <>
      {NAV_GROUPS.map((group) => {
        if (group.roles && (!user?.role || !group.roles.includes(user.role))) {
          return null;
        }
        const visibleItems = group.items
          .map((item) => {
            if (item.roles && (!user?.role || !item.roles.includes(user.role))) {
              return null;
            }
            if (item.href) {
              return isVisible(item.href) ? item : null;
            }
            const children = (item.children || []).filter(
              (c) =>
                isVisible(c.href) &&
                (!c.roles || (user?.role && c.roles.includes(user.role)))
            );
            return children.length > 0 ? { ...item, children } : null;
          })
          .filter((x): x is NavDropdownItem => x !== null);

        if (visibleItems.length === 0) return null;
        const groupOpen = openGroups.has(group.label);

        return (
          <div
            key={group.label}
            className={`border-b pb-1.5 mb-1.5 last:border-b-0 last:mb-0 ${sidebarHeaderDividerClass}`}
          >
            <button
              type="button"
              onClick={() => onToggleGroup(group.label)}
              aria-expanded={groupOpen}
              className={`w-full flex items-center justify-between gap-2 px-5 py-2 text-left text-[11px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                isDarkSidebar
                  ? "text-white/80 hover:text-white"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <span>{group.label}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-300 ease-in-out ${
                  groupOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <div
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                groupOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <ul className="flex flex-col gap-0.5 px-3 mt-0.5">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;

                    if (item.href) {
                      const active = isRouteActive(item.href);
                      return (
                        <li key={item.id}>
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={`relative flex min-h-10 items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors duration-150 ${
                              active
                                ? isDarkSidebar
                                  ? "bg-white/15 font-semibold text-white before:content-[''] before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[3px] before:rounded-r-[3px] before:bg-[#60A5FA]"
                                  : "bg-[#EFF6FF] font-semibold text-[#1D4ED8] before:content-[''] before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[3px] before:rounded-r-[3px] before:bg-[#2563EB]"
                                : isDarkSidebar
                                  ? "font-medium text-white/80 hover:bg-white/10 hover:text-white"
                                  : "font-medium text-[#1E293B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                            }`}
                          >
                            <Icon
                              className={`h-[18px] w-[18px] shrink-0 ${
                                active
                                  ? isDarkSidebar
                                    ? "text-[#60A5FA]"
                                    : "text-[#2563EB]"
                                  : isDarkSidebar
                                    ? "text-white/60"
                                    : "text-[#64748B]"
                              }`}
                              aria-hidden="true"
                            />
                            <span className="leading-snug">
                              {(user?.role && item.labelByRole?.[user.role]) ||
                                item.label}
                            </span>
                          </Link>
                        </li>
                      );
                    }

                    const children = item.children || [];
                    const hasActiveChild = children.some((c) =>
                      isRouteActive(c.href)
                    );
                    const subOpen = openSubMenus.has(item.id);

                    return (
                      <li key={item.id} className="flex flex-col">
                        <button
                          type="button"
                          onClick={() => onToggleSubMenu(item.id)}
                          aria-expanded={subOpen}
                          className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 cursor-pointer ${
                            hasActiveChild
                              ? isDarkSidebar
                                ? "font-semibold text-white bg-white/10"
                                : "font-semibold text-[#1D4ED8] bg-[#EFF6FF]/60"
                              : isDarkSidebar
                                ? "font-medium text-white/80 hover:bg-white/10 hover:text-white"
                                : "font-medium text-[#1E293B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`h-[18px] w-[18px] shrink-0 ${
                                hasActiveChild
                                  ? isDarkSidebar
                                    ? "text-[#60A5FA]"
                                    : "text-[#2563EB]"
                                  : isDarkSidebar
                                    ? "text-white/60"
                                    : "text-[#64748B]"
                              }`}
                              aria-hidden="true"
                            />
                            <span className="leading-snug">
                              {(user?.role && item.labelByRole?.[user.role]) ||
                                item.label}
                            </span>
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 transition-transform duration-300 ease-in-out ${
                              subOpen ? "rotate-180" : ""
                            } ${
                              isDarkSidebar
                                ? "text-white/60"
                                : "text-[#64748B]"
                            }`}
                            aria-hidden="true"
                          />
                        </button>

                        <div
                          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                            subOpen
                              ? "grid-rows-[1fr] opacity-100"
                              : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div
                              className={`ml-5 mt-0.5 mb-1 pl-2.5 border-l flex flex-col gap-0.5 ${
                                isDarkSidebar
                                  ? "border-white/15"
                                  : "border-[#E2E8F0]"
                              }`}
                            >
                              {children.map((sub) => {
                                const subActive = isRouteActive(sub.href);
                                return (
                                  <Link
                                    key={sub.href}
                                    href={sub.href}
                                    aria-current={
                                      subActive ? "page" : undefined
                                    }
                                    className={`relative flex min-h-9 items-center px-2.5 py-1.5 text-[13.5px] rounded-lg transition-colors duration-150 ${
                                      subActive
                                        ? isDarkSidebar
                                          ? "font-semibold text-white bg-white/15 before:content-[''] before:absolute before:left-[-11px] before:top-1.5 before:bottom-1.5 before:w-[2.5px] before:bg-[#60A5FA]"
                                          : "font-semibold text-[#1D4ED8] bg-[#EFF6FF] before:content-[''] before:absolute before:left-[-11px] before:top-1.5 before:bottom-1.5 before:w-[2.5px] before:bg-[#2563EB]"
                                        : isDarkSidebar
                                          ? "font-normal text-white/85 hover:text-white hover:bg-white/10"
                                          : "font-medium text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC]"
                                    }`}
                                  >
                                    <span className="leading-snug">
                                      {(user?.role &&
                                        sub.labelByRole?.[user.role]) ||
                                        sub.label}
                                    </span>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}

export function SidebarUtama({
  user,
  pathname,
  sidebarOpen,
  sidebarCollapsed,
  isDarkSidebar,
  sidebarSkin = "default",
  sidebarBgClass,
  openGroups,
  openSubMenus,
  footerMenuOpen,
  onCloseMobileSidebar,
  onToggleGroup,
  onToggleSubMenu,
  onToggleFooterMenu,
  onSwitchRole,
  onLogout,
  isVisible,
}: SidebarUtamaProps) {
  const isBlueSidebar = sidebarSkin === "prime";
  const sidebarDividerClass = isBlueSidebar
    ? "border-[#2563EB]/35"
    : isDarkSidebar
      ? "border-[#1E293B]"
      : "border-[#E2E8F0]";
  const sidebarHeaderDividerClass = isBlueSidebar
    ? "border-[#2563EB]/35"
    : isDarkSidebar
      ? "border-[#1E293B]"
      : "border-[#F1F5F9]";
  const onlineDotRingClass = isBlueSidebar
    ? "ring-[#1E3A8A]"
    : isDarkSidebar
      ? "ring-[#0F172A]"
      : "ring-white";

  return (
    <aside
      id="sidebar-menu"
      className={`fixed inset-y-0 left-0 z-40 w-[260px] shrink-0 border-r flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] will-change-transform print:hidden ${sidebarBgClass} ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      } ${sidebarCollapsed ? "lg:-translate-x-full" : "lg:translate-x-0"}`}
    >
      {/* Sidebar Header (.sidebar-header) */}
      <div
        className={`h-[72px] shrink-0 flex items-center justify-between px-5 border-b ${sidebarHeaderDividerClass}`}
      >
        <Link
          href="/dashboard"
          className={`inline-flex items-baseline text-[22px] font-bold tracking-tight ${
            isDarkSidebar ? "text-white" : "text-[#1E293B]"
          }`}
        >
          <span>Kurnia Mandiri</span>
          <span
            className={`ml-1 inline-block w-1.5 h-1.5 rounded-full ${
              isDarkSidebar ? "bg-[#60A5FA]" : "bg-[#2563EB]"
            }`}
            aria-hidden="true"
          />
        </Link>
        <button
          type="button"
          onClick={onCloseMobileSidebar}
          className={`lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg cursor-pointer ${
            isDarkSidebar
              ? "text-white/70 hover:bg-white/10"
              : "text-[#64748B] hover:bg-[#F1F5F9]"
          }`}
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Sidebar Body (.sidebar-body) */}
      <nav
        id="sidebarMenu"
        className="flex-1 overflow-y-auto py-3"
        aria-label="Menu utama"
      >
        <Suspense fallback={null}>
          <SidebarNavBody
            user={user}
            pathname={pathname}
            isDarkSidebar={isDarkSidebar}
            sidebarHeaderDividerClass={sidebarHeaderDividerClass}
            openGroups={openGroups}
            openSubMenus={openSubMenus}
            onToggleGroup={onToggleGroup}
            onToggleSubMenu={onToggleSubMenu}
            isVisible={isVisible}
          />
        </Suspense>
      </nav>
    </aside>
  );
}
