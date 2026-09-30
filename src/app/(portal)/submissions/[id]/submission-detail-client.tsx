"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileDown } from "lucide-react";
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

const statusLabel: Record<string, string> = {
  pending: "Onay Bekliyor",
  approved: "Onaylandı",
  rejected: "Reddedildi",
  cancelled: "İptal Edildi",
};

const decisionLabel: Record<string, string> = {
  approved: "Onaylandı",
  rejected: "Reddedildi",
};

export function SubmissionDetailClient({ submission }: { submission: FormSubmission }) {
  const router = useRouter();
  const { t } = useI18n();
  const [note, setNote] = useState("");

  const act = async (action: "approve" | "reject" | "cancel" | "archive") => {
    try {
      const result = await portalApi.actOnSubmission(
        submission.id,
        action,
        action === "approve" || action === "reject" ? note.trim() || undefined : undefined
      );
      toast.success(result.message || "İşlendi");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "İşlem başarısız");
    }
  };

  const pdf = async () => {
    try {
      await portalApi.downloadSubmissionPdf(submission.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "PDF alınamadı");
    }
  };

  const fieldEntries = submission.records?.length
    ? submission.records.map((r) => [r.field_name, r.value] as const)
    : Object.entries(submission.fields || {});

  return (
    <>
      <PageHeader title={submission.form_title || "Başvuru"} subtitle={submission.form_number || undefined}>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={pdf}>
            <FileDown className="mr-1 h-4 w-4" />
            PDF İndir
          </Button>
          {submission.can_approve && submission.status === "pending" && (
            <>
              <Button onClick={() => act("approve")}>Onayla</Button>
              <Button variant="destructive" onClick={() => act("reject")}>
                Reddet
              </Button>
            </>
          )}
          {submission.can_cancel && (
            <Button variant="outline" onClick={() => act("cancel")}>
              İptal Et
            </Button>
          )}
          {submission.can_archive && (
            <Button variant="ghost" onClick={() => act("archive")}>
              Arşivle
            </Button>
          )}
        </div>
      </PageHeader>

      <Card>
        <CardContent className="space-y-4 p-6 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Durum</span>
            <Badge>{statusLabel[submission.status] || submission.status}</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Gönderim</span>
            <span>{formatDate(submission.submitted_at)}</span>
          </div>
          {submission.user && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Başvuran</span>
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
              placeholder="İsteğe bağlı not"
            />
          </CardContent>
        </Card>
      )}

      {(submission.approvals || []).length > 0 && (
        <Card>
          <CardContent className="space-y-3 p-6">
            <p className="font-medium">Onay kayıtları</p>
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
          <p className="mb-4 font-medium">Form Alanları</p>
          {fieldEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground">Alan yok.</p>
          ) : (
            <dl className="space-y-3 text-sm">
              {fieldEntries.map(([key, value]) => (
                <div key={key} className="flex justify-between gap-4 border-b pb-2 last:border-0">
                  <dt className="text-muted-foreground">{localizedFormFieldLabel(String(key), String(key), t)}</dt>
                  <dd className="text-right font-medium">{String(value ?? "—")}</dd>
                </div>
              ))}
            </dl>
          )}
        </CardContent>
      </Card>
    </>
  );
}
