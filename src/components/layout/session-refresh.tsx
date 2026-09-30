"use client";

import { useEffect } from "react";
import { portalApi } from "@/lib/portal-client";

const REFRESH_INTERVAL_MS = 45 * 60 * 1000;

/** Keeps JWT cookie fresh while the portal is open. */
export function SessionRefresh() {
  useEffect(() => {
    const refresh = () => {
      portalApi.refreshSession().catch(() => {
        // Silent — middleware redirects on expired session
      });
    };

    refresh();
    const id = window.setInterval(refresh, REFRESH_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, []);

  return null;
}
