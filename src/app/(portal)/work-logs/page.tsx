import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { WorkLogsClient } from "./work-logs-client";

export default async function WorkLogsPage() {
  const token = await getAuthToken();
  const logs = await dataService.getWorklogs(token);
  return <WorkLogsClient logs={logs} />;
}
