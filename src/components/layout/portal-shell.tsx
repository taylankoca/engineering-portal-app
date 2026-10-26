"use client";

import { useEffect, useState } from "react";
import { AppSidebar } from "./app-sidebar";
import { AppHeader } from "./app-header";
import { AccessProvider } from "./access-context";
import { SessionRefresh } from "./session-refresh";
import { UnreadNotificationsProvider } from "./unread-notifications-context";
import type { User } from "@/types";

const SIDEBAR_KEY = "engineering-portal-sidebar";

export function PortalShell({
  user,
  canViewVehicles,
  canEditCorrespondence,
  canEditRecords,
  canManageSubcontractors,
  canViewRequestLogs,
  children,
}: {
  user: User;
  canViewVehicles: boolean;
  canEditCorrespondence: boolean;
  canEditRecords: boolean;
  canManageSubcontractors: boolean;
  canViewRequestLogs: boolean;
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(SIDEBAR_KEY) === "collapsed") {
      setCollapsed(true);
    }
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const setDesktopCollapsed = (next: boolean) => {
    setCollapsed(next);
    localStorage.setItem(SIDEBAR_KEY, next ? "collapsed" : "open");
  };

  return (
    <AccessProvider
      canViewVehicles={canViewVehicles}
      canEditCorrespondence={canEditCorrespondence}
      canEditRecords={canEditRecords}
      canManageSubcontractors={canManageSubcontractors}
      canViewRequestLogs={canViewRequestLogs}
    >
      <UnreadNotificationsProvider>
        <div className="flex min-h-screen bg-muted/20">
          <SessionRefresh />
          <AppSidebar
            open={sidebarOpen}
            collapsed={collapsed}
            onClose={() => setSidebarOpen(false)}
            onCollapse={() => setDesktopCollapsed(true)}
            onExpand={() => setDesktopCollapsed(false)}
            canViewVehicles={canViewVehicles}
            canViewRequestLogs={canViewRequestLogs}
          />
          <div
            className={
            collapsed
              ? "flex flex-1 flex-col transition-[margin] duration-200 md:ml-16"
              : "flex flex-1 flex-col transition-[margin] duration-200 md:ml-64"
            }
          >
            <AppHeader
              user={user}
              onMenuClick={() => {
                if (window.matchMedia("(min-width: 768px)").matches) {
                  setDesktopCollapsed(!collapsed);
                  return;
                }
                setSidebarOpen(true);
              }}
            />
            <main className="flex-1 p-4 md:p-6">{children}</main>
          </div>
        </div>
      </UnreadNotificationsProvider>
    </AccessProvider>
  );
}
