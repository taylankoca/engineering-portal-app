"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Eye } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/i18n/context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate } from "@/lib/utils";
import { portalApi } from "@/lib/portal-client";
import type { FormSubmission } from "@/types";

const statusVariant: Record<string, "warning" | "success" | "destructive" | "secondary"> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
  cancelled: "secondary",
};

const statusLabel: Record<string, string> = {
  pending: "Onay Bekliyor",
  approved: "Onaylandı",
  rejected: "Reddedildi",
  cancelled: "İptal Edildi",
};

const actionLabel: Record<string, string> = {
  approved: "Onayladım",
  rejected: "Reddettim",
};

function Table({
  rows,
  showUser,
  showAction,
  onAct,
  onDecision,
}: {
  rows: FormSubmission[];
  showUser?: boolean;
  showAction?: boolean;
  onAct: (id: number, action: "approve" | "reject" | "cancel" | "archive") => void;
  onDecision: (id: number, action: "approve" | "reject") => void;
}) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <table className="w-full text-sm">
        <thead className="border-b bg-muted/50">
          <tr>
            <th className="px-4 py-3 text-left">Form</th>
            {showUser && <th className="px-4 py-3 text-left">Başvuran</th>}
            <th className="px-4 py-3 text-left">{showAction ? "İşlemim" : "Durum"}</th>
            <th className="px-4 py-3 text-left">Tarih</th>
            <th className="px-4 py-3 text-right">İşlem</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => (
            <tr key={s.id} className="border-b hover:bg-muted/30">
              <td className="px-4 py-3 font-medium">
                {s.form_title || s.form_code}
                {s.form_number ? (
                  <div className="text-xs text-muted-foreground">{s.form_number}</div>
                ) : null}
              </td>
              {showUser && (
                <td className="px-4 py-3">
                  {s.user ? `${s.user.first_name || ""} ${s.user.last_name || ""}`.trim() : "—"}
                </td>
              )}
              <td className="px-4 py-3">
                {showAction ? (
                  <div>
                    <Badge variant={statusVariant[s.my_action?.status || ""] || "secondary"}>
                      {actionLabel[s.my_action?.status || ""] || s.my_action?.status || "—"}
                    </Badge>
                    {s.my_action?.note ? (
                      <div className="mt-1 text-xs text-muted-foreground">{s.my_action.note}</div>
                    ) : null}
                  </div>
                ) : (
                  <Badge variant={statusVariant[s.status] || "secondary"}>
                    {statusLabel[s.status] || s.status}
                  </Badge>
                )}
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {formatDate(showAction ? s.my_action?.approved_at || s.updated_at : s.submitted_at)}
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="ghost" asChild>
                    <Link href={`/submissions/${s.id}`}>
                      <Eye className="mr-1 h-4 w-4" />
                      Detay
                    </Link>
                  </Button>
                  {!showAction && s.can_approve && s.status === "pending" && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => onDecision(s.id, "approve")}>
                        Onayla
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => onDecision(s.id, "reject")}>
                        Reddet
                      </Button>
                    </>
                  )}
                  {!showAction && s.can_cancel && (
                    <Button size="sm" variant="outline" onClick={() => onAct(s.id, "cancel")}>
                      İptal
                    </Button>
                  )}
                  {!showAction && s.can_archive && (
                    <Button size="sm" variant="ghost" onClick={() => onAct(s.id, "archive")}>
                      Arşivle
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && (
        <p className="p-8 text-center text-muted-foreground">Kayıt yok.</p>
      )}
    </div>
  );
}

export function SubmissionsClient({
  mine,
  approvals,
  actions,
  archived,
}: {
  mine: FormSubmission[];
  approvals: FormSubmission[];
  actions: FormSubmission[];
  archived: FormSubmission[];
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [decision, setDecision] = useState<{ id: number; action: "approve" | "reject" } | null>(null);
  const [note, setNote] = useState("");

  const act = async (
    id: number,
    action: "approve" | "reject" | "cancel" | "archive",
    decisionNote?: string
  ) => {
    try {
      const result = await portalApi.actOnSubmission(id, action, decisionNote);
      toast.success(
        result.message ||
          (action === "approve"
            ? "Onaylandı"
            : action === "reject"
              ? "Reddedildi"
              : action === "cancel"
                ? "İptal edildi"
                : "Arşivlendi")
      );
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "İşlem başarısız");
    }
  };

  const exportXls = async () => {
    try {
      await portalApi.exportSubmissions();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Dışa aktarılamadı");
    }
  };

  return (
    <Tabs defaultValue="mine">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <TabsList>
          <TabsTrigger value="mine">Başvurular</TabsTrigger>
          <TabsTrigger value="approvals">Onay ({approvals.length})</TabsTrigger>
          <TabsTrigger value="actions">İşlemlerim ({actions.length})</TabsTrigger>
          <TabsTrigger value="archive">Arşiv ({archived.length})</TabsTrigger>
        </TabsList>
        <Button variant="outline" onClick={exportXls}>
          <Download className="mr-1 h-4 w-4" />
          Excel İndir
        </Button>
      </div>
      <TabsContent value="mine">
        <Table rows={mine} onAct={act} onDecision={(id, action) => { setNote(""); setDecision({ id, action }); }} />
      </TabsContent>
      <TabsContent value="approvals">
        <Table rows={approvals} showUser onAct={act} onDecision={(id, action) => { setNote(""); setDecision({ id, action }); }} />
      </TabsContent>
      <TabsContent value="actions">
        <Table rows={actions} showUser showAction onAct={act} onDecision={(id, action) => { setNote(""); setDecision({ id, action }); }} />
      </TabsContent>
      <TabsContent value="archive">
        <Table rows={archived} onAct={act} onDecision={(id, action) => { setNote(""); setDecision({ id, action }); }} />
      </TabsContent>

      <Dialog open={Boolean(decision)} onOpenChange={(open) => { if (!open) setDecision(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{decision?.action === "reject" ? "Başvuruyu reddet" : "Başvuruyu onayla"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label>{t("fields", "note")}</Label>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="İsteğe bağlı not" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDecision(null)}>Vazgeç</Button>
            <Button
              type="button"
              variant={decision?.action === "reject" ? "destructive" : "default"}
              onClick={() => {
                if (!decision) return;
                const current = decision;
                setDecision(null);
                void act(current.id, current.action, note.trim() || undefined);
              }}
            >
              {decision?.action === "reject" ? "Reddet" : "Onayla"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Tabs>
  );
}
