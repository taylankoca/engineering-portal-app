"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useI18n } from "@/i18n/context";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DateInput } from "@/components/ui/date-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { projectDisplayName } from "@/lib/project-label";
import { portalApi } from "@/lib/portal-client";
import type { Communication, Project } from "@/types";

interface CommunicationFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: Project[];
  communication?: Communication | null;
  defaultProjectId?: number;
  onSaved: (communication: Communication) => void;
}

export function CommunicationFormDialog({
  open,
  onOpenChange,
  projects,
  communication,
  defaultProjectId,
  onSaved,
}: CommunicationFormDialogProps) {
  const { t } = useI18n();
  const isEdit = Boolean(communication);
  const [saving, setSaving] = useState(false);
  const [projectId, setProjectId] = useState("");
  const [direction, setDirection] = useState<"incoming" | "outgoing">("incoming");
  const [subject, setSubject] = useState("");
  const [institution, setInstitution] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [date, setDate] = useState("");
  const [commtype, setCommtype] = useState("");
  const [summary, setSummary] = useState("");
  const letterFileRef = useRef<HTMLInputElement>(null);
  const attachmentFilesRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setProjectId(
        String(communication?.project_id || defaultProjectId || projects[0]?.id || "")
      );
      setDirection(communication?.direction || "incoming");
      setSubject(communication?.subject || "");
      setInstitution(communication?.institution || "");
      setReferenceNo(communication?.reference_no || "");
      setDate(communication?.date?.slice(0, 10) || new Date().toISOString().slice(0, 10));
      setCommtype(communication?.commtype || "");
      setSummary(communication?.summary || "");
      if (letterFileRef.current) letterFileRef.current.value = "";
      if (attachmentFilesRef.current) attachmentFilesRef.current.value = "";
    }
  }, [open, communication, defaultProjectId, projects]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId || !subject.trim()) {
      toast.error(t("correspondence", "projectSubjectRequired"));
      return;
    }
    setSaving(true);
    try {
      const letterFile = letterFileRef.current?.files?.[0];
      const attachmentFiles = attachmentFilesRef.current?.files;
      const hasFiles = Boolean(letterFile || (attachmentFiles && attachmentFiles.length > 0));

      let result;
      if (hasFiles) {
        const formData = new FormData();
        formData.append("project_id", projectId);
        formData.append("direction", direction);
        formData.append("subject", subject.trim());
        formData.append("title", subject.trim());
        if (institution.trim()) formData.append("institution", institution.trim());
        if (referenceNo.trim()) formData.append("reference_no", referenceNo.trim());
        formData.append("date", date);
        formData.append("communicated_at", date);
        if (commtype) formData.append("commtype", commtype);
        if (summary.trim()) formData.append("summary", summary.trim());
        if (letterFile) formData.append("letter_file", letterFile);
        if (attachmentFiles) {
          Array.from(attachmentFiles).forEach((f) => formData.append("attachment_files[]", f));
        }
        result =
          isEdit && communication
            ? await portalApi.updateCommunication(communication.id, formData)
            : await portalApi.createCommunication(formData);
      } else {
        const payload = {
          project_id: Number(projectId),
          direction,
          subject: subject.trim(),
          title: subject.trim(),
          institution: institution.trim(),
          reference_no: referenceNo.trim() || undefined,
          date,
          communicated_at: date,
          commtype: commtype || undefined,
          summary: summary.trim() || undefined,
        };
        result =
          isEdit && communication
            ? await portalApi.updateCommunication(communication.id, payload)
            : await portalApi.createCommunication(payload);
      }
      onSaved(result.communication as Communication);
      toast.success(isEdit ? t("correspondence", "updated") : t("correspondence", "created"));
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? t("correspondence", "editTitle") : t("correspondence", "newTitle")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>{t("fields", "project")} *</Label>
            <Select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              disabled={isEdit}
            >
              <option value="">{t("common", "select")}</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {projectDisplayName(p)}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>{t("fields", "direction")}</Label>
              <Select
                value={direction}
                onChange={(e) => setDirection(e.target.value as "incoming" | "outgoing")}
              >
                <option value="incoming">Gelen</option>
                <option value="outgoing">Giden</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "date")}</Label>
              <DateInput value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>{t("fields", "subject")} *</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label>{t("fields", "institution")}</Label>
            <Input value={institution} onChange={(e) => setInstitution(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>{t("fields", "reference")}</Label>
              <Input value={referenceNo} onChange={(e) => setReferenceNo(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "kind")}</Label>
              <Select value={commtype} onChange={(e) => setCommtype(e.target.value)}>
                <option value="">{t("common", "select")}</option>
                <option value="hakedis">{t("correspondence", "typeProgress")}</option>
                <option value="program">{t("correspondence", "typeSchedule")}</option>
                <option value="personel">{t("correspondence", "typePersonnelShort")}</option>
                <option value="teknik">{t("correspondence", "typeTechnicalShort")}</option>
                <option value="gorus">{t("correspondence", "typeOpinion")}</option>
                <option value="diger">{t("common", "other")}</option>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>{t("fields", "summary")}</Label>
            <Textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={3} />
          </div>
          <div className="space-y-2">
            <Label>{t("fields", "letterFile")}</Label>
            <Input ref={letterFileRef} type="file" />
          </div>
          <div className="space-y-2">
            <Label>{t("fields", "attachments")}</Label>
            <Input ref={attachmentFilesRef} type="file" multiple />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("common", "cancel")}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? t("common", "saving") : t("common", "save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
