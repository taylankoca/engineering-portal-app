"use client";

import { createContext, useContext } from "react";

interface PortalAccess {
  canViewVehicles: boolean;
  canEditCorrespondence: boolean;
  canEditRecords: boolean;
}

const AccessContext = createContext<PortalAccess>({
  canViewVehicles: false,
  canEditCorrespondence: false,
  canEditRecords: false,
});

export function AccessProvider({
  canViewVehicles,
  canEditCorrespondence,
  canEditRecords,
  children,
}: PortalAccess & { children: React.ReactNode }) {
  return (
    <AccessContext.Provider value={{ canViewVehicles, canEditCorrespondence, canEditRecords }}>
      {children}
    </AccessContext.Provider>
  );
}

export function usePortalAccess() {
  return useContext(AccessContext);
}
