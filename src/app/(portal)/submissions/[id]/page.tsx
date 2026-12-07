import { notFound } from "next/navigation";
import { BackLink } from "@/components/shared/back-link";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { SubmissionDetailClient } from "./submission-detail-client";

export default async function SubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = await getAuthToken();
  const submission = await dataService.getSubmission(Number(id), token);
  if (!submission) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <BackLink href="/submissions" section="submissions" label="title" />
      <SubmissionDetailClient submission={submission} />
    </div>
  );
}
