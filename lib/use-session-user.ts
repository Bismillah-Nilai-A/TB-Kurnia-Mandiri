"use client";

import { useEffect, useState } from "react";
import { getCurrentUser, type POSUser } from "./supabase";
import type { Role } from "./db";

export function useSessionUser() {
  const [user, setUser] = useState<POSUser | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((u) => {
        if (active) setUser(u);
      })
      .finally(() => {
        if (active) setLoadingSession(false);
      });

    const onSessionChange = (e: Event) => {
      const detail = (e as CustomEvent<POSUser | null>).detail;
      if (detail !== undefined) {
        setUser(detail);
      } else {
        getCurrentUser().then((u) => {
          if (active) setUser(u);
        });
      }
    };

    window.addEventListener("cvkm-session-change", onSessionChange);
    window.addEventListener("storage", onSessionChange);
    return () => {
      active = false;
      window.removeEventListener("cvkm-session-change", onSessionChange);
      window.removeEventListener("storage", onSessionChange);
    };
  }, []);

  const role: Role = user?.role || "kasir";
  return { user, role, loadingSession };
}
