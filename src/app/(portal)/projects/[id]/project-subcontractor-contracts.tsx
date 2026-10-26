"use client";

import { useRef, useState } from "react";
import { Download, Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/i18n/context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { isPreviewableFile } from "@/lib/file-preview";
import { portalApi } from "@/lib/portal-client";
import { formatDate } from "@/lib/utils";
import type { Subcontractor, SubcontractorContract } from "@/types";

export function ProjectSubcontractorContracts({
  projectId,
  item,
  canManage,
  onChange,
}: {
  projectId: number;
  item: Subcontractor;
  canManage: boolean;
  onChange: (contracts: SubcontractorContract[]) => void;
}) {
  const { t } = useI18n();
  const contracts = item.contracts || [];
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const addContract = async (event: React.FormEvent) => {
    event.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file || !note.trim()) return;
    setSaving(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("note", note.trim());
      const result = await portalApi.addSubcontractorContract(projectId, item.id, body);
      const created = result.contract as SubcontractorContract;
      onChange([created, ...contracts]);
      setNote("");
      if (fileRef.current) fileRef.current.value = "";
      toast.success(t("projects", "contractAdded"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("projects", "contractAddFailed"));
    } finally {
      setSaving(false);
    }
  };

  const download = async (contract: SubcontractorContract) => {
    setBusyId(contract.id);
    try {
      await portalApi.downloadSubcontractorContract(contract.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("correspondence", "downloadFailed"));
    } finally {
      setBusyId(null);
    }
  };

  const view = async (contract: SubcontractorContract) => {
    if (!isPreviewableFile({ name: contract.file_name })) {
      toast.error(t("correspondence", "viewFailed"));
      return;
    }
    const preview = window.open("", "_blank");
    if (!preview) {
      toast.error(t("correspondence", "viewBlocked"));
      return;
    }
    setBusyId(contract.id);
    try {
      preview.document.title = t("correspondence", "viewInline");
      await portalApi.viewSubcontractorContract(contract.id, preview);
    } catch (error) {
      if (!preview.closed) preview.close();
      toast.error(error instanceof Error ? error.message : t("correspondence", "viewFailed"));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (contract: SubcontractorContract) => {
    if (!window.confirm(t("projects", "contractDeleteConfirm"))) return;
    try {
      await portalApi.deleteSubcontractorContract(projectId, item.id, contract.id);
      onChange(contracts.filter((row) => row.id !== contract.id));
      toast.success(t("projects", "contractDeleted"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "deleteFailed"));
    }
  };

  return (
    <div className="mt-3 space-y-3 border-t pt-3">
      <p className="text-sm font-medium">{t("projects", "contracts")}</p>
      {contracts.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("projects", "noContracts")}</p>
      ) : (
        <div className="divide-y overflow-hidden rounded-md border">
          {contracts.map((contract) => (
            <div key={contract.id} className="flex items-start gap-3 px-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{contract.file_name || t("projects", "contractLabel")}</p>
                <p className="text-sm text-muted-foreground">{contract.note || "—"}</p>
                <p className="text-xs text-muted-foreground">
                  {[
                    contract.created_at ? formatDate(contract.created_at) : "",
                    `${contract.user?.first_name || ""} ${contract.user?.last_name || ""}`.trim(),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-1">
                {isPreviewableFile({ name: contract.file_name }) ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busyId === contract.id}
                    onClick={() => view(contract)}
                  >
                    <Eye className="mr-1 h-4 w-4" />
                    {t("correspondence", "viewInline")}
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busyId === contract.id}
                  onClick={() => download(contract)}
                >
                  <Download className="mr-1 h-4 w-4" />
                  {t("common", "download")}
                </Button>
              </div>
              {canManage ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive"
                  onClick={() => remove(contract)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              ) : null}
            </div>
          ))}
        </div>
      )}
      {canManage ? (
        <form onSubmit={addContract} className="grid gap-2 sm:grid-cols-[1fr_16rem_auto] sm:items-end">
          <div className="space-y-1">
            <Label className="text-xs">{t("fields", "note")}</Label>
            <Textarea value={note} onChange={(event) => setNote(event.target.value)} rows={2} required />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">{t("fields", "file")}</Label>
            <Input ref={fileRef} type="file" required />
          </div>
          <Button type="submit" size="sm" disabled={saving}>
            {saving ? t("projects", "addContracting") : t("projects", "addContract")}
          </Button>
        </form>
      ) : null}
    </div>
  );
}
