import { redirect } from "next/navigation";
import { PortalShell } from "@/components/layout/portal-shell";
import { getAuthToken, getSessionUser } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!user.onboarded) redirect("/onboarding");

  const token = await getAuthToken();
  const access = await dataService.getPortalAccess(token);

  return (
    <PortalShell
      user={user}
      canViewVehicles={access.vehicles}
      canEditCorrespondence={access.correspondence}
      canEditRecords={access.records}
    >
      {children}
    </PortalShell>
  );
}
