import { redirect } from "next/navigation";
import { PortalShell } from "@/components/layout/portal-shell";
import { getAuthToken, getSessionUser } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieUser = await getSessionUser();
  if (!cookieUser) redirect("/login");
  if (!cookieUser.onboarded) redirect("/onboarding");

  const token = await getAuthToken();
  const [access, sessionUser] = await Promise.all([
    dataService.getPortalAccess(token),
    dataService.getAuthSession(token),
  ]);

  const user = sessionUser
    ? {
        ...cookieUser,
        ...sessionUser,
        photo_url: sessionUser.photo_url || cookieUser.photo_url || null,
      }
    : cookieUser;

  return (
    <PortalShell
      user={user}
      canViewVehicles={access.vehicles}
      canEditCorrespondence={access.correspondence}
      canEditRecords={access.records}
      canManageSubcontractors={access.subcontractors}
      canViewRequestLogs={access.request_logs}
    >
      {children}
    </PortalShell>
  );
}
