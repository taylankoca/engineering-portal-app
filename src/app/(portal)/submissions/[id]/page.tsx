import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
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
      <Link
        href="/submissions"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Başvurular
      </Link>
      <SubmissionDetailClient submission={submission} />
    </div>
  );
}
