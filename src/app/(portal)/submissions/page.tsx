import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { SubmissionsClient } from "./submissions-client";

export default async function SubmissionsPage() {
  const token = await getAuthToken();
  const [buckets, archived] = await Promise.all([
    dataService.getSubmissionBuckets(token),
    dataService.getArchivedSubmissions(token),
  ]);

  return (
    <SubmissionsClient
      mine={buckets.mine}
      approvals={buckets.pending_approvals}
      actions={buckets.my_actions}
      archived={archived}
    />
  );
}
