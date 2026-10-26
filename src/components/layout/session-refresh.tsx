"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { portalApi } from "@/lib/portal-client";

const REFRESH_INTERVAL_MS = 45 * 60 * 1000;

/** Keeps JWT cookie fresh while the portal is open. */
export function SessionRefresh() {
  const router = useRouter();

  useEffect(() => {
    const refresh = () => {
      portalApi
        .refreshSession()
        .then(() => router.refresh())
        .catch(() => {
          // Silent — middleware redirects on expired session
        });
    };

    refresh();
    const id = window.setInterval(refresh, REFRESH_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [router]);

  return null;
}
