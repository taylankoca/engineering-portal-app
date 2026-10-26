"use client";

import { createContext, useContext } from "react";

interface PortalAccess {
  canViewVehicles: boolean;
  canEditCorrespondence: boolean;
  canEditRecords: boolean;
  canManageSubcontractors: boolean;
  canViewRequestLogs: boolean;
}

const AccessContext = createContext<PortalAccess>({
  canViewVehicles: false,
  canEditCorrespondence: false,
  canEditRecords: false,
  canManageSubcontractors: false,
  canViewRequestLogs: false,
});

export function AccessProvider({
  canViewVehicles,
  canEditCorrespondence,
  canEditRecords,
  canManageSubcontractors,
  canViewRequestLogs,
  children,
}: PortalAccess & { children: React.ReactNode }) {
  return (
    <AccessContext.Provider
      value={{
        canViewVehicles,
        canEditCorrespondence,
        canEditRecords,
        canManageSubcontractors,
        canViewRequestLogs,
      }}
    >
      {children}
    </AccessContext.Provider>
  );
}

export function usePortalAccess() {
  return useContext(AccessContext);
}
