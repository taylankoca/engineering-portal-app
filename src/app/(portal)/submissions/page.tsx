import { PageHeader } from "@/components/shared/page-header";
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
    <div className="space-y-6">
      <PageHeader
        title="Başvurular"
        subtitle="Kendi başvurularınız, onay kuyruğu, yaptığınız işlemler ve arşiv."
      />
      <SubmissionsClient
        mine={buckets.mine}
        approvals={buckets.pending_approvals}
        actions={buckets.my_actions}
        archived={archived}
      />
    </div>
  );
}
