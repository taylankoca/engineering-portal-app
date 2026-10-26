"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, FileDown } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n/context";
import { localizedFormFieldLabel } from "@/lib/form-labels";
import { portalApi } from "@/lib/portal-client";
import { formatDate } from "@/lib/utils";
import type { FormSubmission } from "@/types";

export function SubmissionDetailClient({ submission }: { submission: FormSubmission }) {
  const router = useRouter();
  const { t } = useI18n();
  const [note, setNote] = useState("");

  const statusLabel: Record<string, string> = {
    pending: t("submissions", "statusPending"),
    approved: t("submissions", "statusApproved"),
    rejected: t("submissions", "statusRejected"),
    cancelled: t("submissions", "statusCancelled"),
  };

  const decisionLabel: Record<string, string> = {
    approved: t("submissions", "statusApproved"),
    rejected: t("submissions", "statusRejected"),
  };

  const act = async (action: "approve" | "reject" | "cancel" | "archive") => {
    try {
      const result = await portalApi.actOnSubmission(
        submission.id,
        action,
        action === "approve" || action === "reject" ? note.trim() || undefined : undefined
      );
      toast.success(
        result.message ||
          (action === "approve"
            ? t("submissions", "toastApproved")
            : action === "reject"
              ? t("submissions", "toastRejected")
              : action === "cancel"
                ? t("submissions", "toastCancelled")
                : t("submissions", "toastArchived"))
      );
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("submissions", "toastFailed"));
    }
  };

  const [pdfBusy, setPdfBusy] = useState<"download" | "view" | null>(null);

  const downloadPdf = async () => {
    setPdfBusy("download");
    try {
      await portalApi.downloadSubmissionPdf(submission.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("forms", "pdfFailed"));
    } finally {
      setPdfBusy(null);
    }
  };

  const viewPdf = async () => {
    const preview = window.open("", "_blank");
    if (!preview) {
      toast.error(t("correspondence", "viewBlocked"));
      return;
    }
    setPdfBusy("view");
    try {
      preview.document.title = t("correspondence", "viewInline");
      await portalApi.viewSubmissionPdf(submission.id, preview);
    } catch (error) {
      if (!preview.closed) preview.close();
      toast.error(error instanceof Error ? error.message : t("correspondence", "viewFailed"));
    } finally {
      setPdfBusy(null);
    }
  };

  const fieldEntries = submission.records?.length
    ? submission.records.map((r) => [r.field_name, r.value] as const)
    : Object.entries(submission.fields || {});

  return (
    <>
      <PageHeader
        title={submission.form_title || t("submissions", "fallbackTitle")}
        subtitle={submission.form_number || undefined}
      >
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={downloadPdf} disabled={pdfBusy !== null}>
            <FileDown className="mr-1 h-4 w-4" />
            {pdfBusy === "download" ? "..." : t("forms", "pdfDownload")}
          </Button>
          <Button variant="outline" onClick={viewPdf} disabled={pdfBusy !== null}>
            <Eye className="mr-1 h-4 w-4" />
            {pdfBusy === "view" ? "..." : t("correspondence", "viewInline")}
          </Button>
          {submission.can_approve && submission.status === "pending" && (
            <>
              <Button onClick={() => act("approve")}>{t("submissions", "approve")}</Button>
              <Button variant="destructive" onClick={() => act("reject")}>
                {t("submissions", "reject")}
              </Button>
            </>
          )}
          {submission.can_cancel && (
            <Button variant="outline" onClick={() => act("cancel")}>
              {t("submissions", "cancelFull")}
            </Button>
          )}
          {submission.can_archive && (
            <Button variant="ghost" onClick={() => act("archive")}>
              {t("submissions", "archive")}
            </Button>
          )}
        </div>
      </PageHeader>

      <Card>
        <CardContent className="space-y-4 p-6 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t("submissions", "status")}</span>
            <Badge>{statusLabel[submission.status] || submission.status}</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t("submissions", "submittedAt")}</span>
            <span>{formatDate(submission.submitted_at)}</span>
          </div>
          {submission.user && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("submissions", "applicant")}</span>
              <span>
                {submission.user.first_name} {submission.user.last_name}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {submission.can_approve && submission.status === "pending" && (
        <Card>
          <CardContent className="space-y-2 p-6">
            <Label htmlFor="approval-note">{t("fields", "approvalNote")}</Label>
            <Textarea
              id="approval-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder={t("submissions", "optionalNote")}
            />
          </CardContent>
        </Card>
      )}

      {(submission.approvals || []).length > 0 && (
        <Card>
          <CardContent className="space-y-3 p-6">
            <p className="font-medium">{t("submissions", "approvalRecords")}</p>
            {submission.approvals?.map((approval) => (
              <div key={approval.id} className="border-b pb-3 text-sm last:border-0">
                <div className="flex justify-between gap-4">
                  <span>{decisionLabel[approval.status || ""] || approval.status}</span>
                  <span className="text-muted-foreground">{formatDate(approval.approved_at || "")}</span>
                </div>
                {approval.note ? <p className="mt-1 text-muted-foreground">{approval.note}</p> : null}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-6">
          <p className="mb-4 font-medium">{t("submissions", "formFields")}</p>
          {fieldEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("submissions", "noFields")}</p>
          ) : (
            <dl className="space-y-3 text-sm">
              {fieldEntries.map(([key, value]) => (
                <div key={key} className="flex justify-between gap-4 border-b pb-2 last:border-0">
                  <dt className="text-muted-foreground">
                    {localizedFormFieldLabel(String(key), String(key), t)}
                  </dt>
                  <dd className="text-right font-medium">{String(value ?? t("common", "none"))}</dd>
                </div>
              ))}
            </dl>
          )}
        </CardContent>
      </Card>
    </>
  );
}
