import { OrgChartClient } from "./org-chart-client";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function OrgChartPage() {
  const token = await getAuthToken();
  const [org, projects, users] = await Promise.all([
    dataService.getUnits(token),
    dataService.getProjects(token),
    dataService.getUsers(token),
  ]);
  return (
    <OrgChartClient
      units={org.units}
      canManageUnits={org.canManage}
      projects={projects}
      users={users}
    />
  );
}
