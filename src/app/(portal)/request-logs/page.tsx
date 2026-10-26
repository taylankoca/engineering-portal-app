import { redirect } from "next/navigation";
import { RequestLogsClient } from "./request-logs-client";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function RequestLogsPage() {
  const token = await getAuthToken();
  const access = await dataService.getPortalAccess(token);
  if (!access.request_logs) redirect("/dashboard");

  const [initial, users] = await Promise.all([
    dataService.getRequestLogs(token, { page: 1, limit: 50, group_by: "user" }),
    dataService.getUsers(token),
  ]);

  return <RequestLogsClient initial={initial} users={users} />;
}
