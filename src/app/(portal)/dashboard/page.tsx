import { DashboardClient } from "./dashboard-client";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function DashboardPage() {
  const token = await getAuthToken();
  const [stats, activity, charts, widgets, users] = await Promise.all([
    dataService.getDashboardStats(token),
    dataService.getDashboardActivity(token),
    dataService.getDashboardCharts(token),
    dataService.getDashboardWidgets(token),
    dataService.getUsers(token),
  ]);
  return (
    <DashboardClient
      stats={stats}
      activity={activity}
      charts={charts}
      widgets={widgets}
      users={users}
    />
  );
}
