"use client";

import { useEffect, useState } from "react";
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
import { canonicalProjectStatus } from "@/lib/project-status";
import { portalApi } from "@/lib/portal-client";
import type { Project } from "@/types";

interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project?: Project | null;
  onSaved: (project: Project) => void;
}

export function ProjectFormDialog({
  open,
  onOpenChange,
  project,
  onSaved,
}: ProjectFormDialogProps) {
  const { t } = useI18n();
  const isEdit = Boolean(project);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [client, setClient] = useState("");
  const [location, setLocation] = useState("");
  const [alterNo, setAlterNo] = useState("");
  const [status, setStatus] = useState("ongoing");
  const [shortName, setShortName] = useState("");
  const [type, setType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [country, setCountry] = useState("");

  useEffect(() => {
    if (open) {
      setName(project?.name || "");
      setDescription(project?.description || "");
      setClient(project?.client || "");
      setLocation(project?.location || "");
      setAlterNo(project?.alter_no || "");
      setStatus(canonicalProjectStatus(project?.status) || "ongoing");
      setShortName(project?.short_name || "");
      setType(project?.type || "");
      setStartDate(project?.start_date || "");
      setEndDate(project?.end_date || "");
      setCountry(project?.country || "");
    }
  }, [open, project]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error(t("projects", "nameRequired"));
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        client: client.trim() || undefined,
        employer: client.trim() || undefined,
        location: location.trim() || undefined,
        alter_no: alterNo.trim() || undefined,
        alter_project_no: alterNo.trim() || undefined,
        status,
        short_name: shortName.trim() || undefined,
        type: type || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        country: country.trim() || undefined,
      };
      const result = isEdit && project
        ? await portalApi.updateProject(project.id, payload)
        : await portalApi.createProject(payload);
      const saved = result.project as Project;
      onSaved(saved);
      toast.success(result.message || (isEdit ? t("projects", "projectUpdated") : t("projects", "projectCreated")));
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? t("projects", "editProject") : t("projects", "newProject")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project-name">{t("fields", "projectName")} *</Label>
            <Input
              id="project-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="project-desc">{t("fields", "description")}</Label>
            <Textarea
              id="project-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="project-alter">{t("projects", "alterNo")}</Label>
              <Input id="project-alter" value={alterNo} onChange={(e) => setAlterNo(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-status">{t("fields", "status")}</Label>
              <Select id="project-status" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="draft">{t("projects", "statusDraft")}</option>
                <option value="ongoing">{t("projects", "statusOngoing")}</option>
                <option value="completed-supervision">{t("projects", "statusCompletedSupervision")}</option>
                <option value="completed">{t("projects", "statusCompleted")}</option>
                <option value="archive">{t("projects", "statusArchived")}</option>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="project-client">{t("projects", "client")}</Label>
            <Input id="project-client" value={client} onChange={(e) => setClient(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="project-location">{t("fields", "location")}</Label>
            <Input id="project-location" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>{t("fields", "shortName")}</Label>
              <Input value={shortName} onChange={(e) => setShortName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "kind")}</Label>
              <Select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="">{t("common", "select")}</option>
                <option value="planning">{t("projects", "typePlanning")}</option>
                <option value="planning-design">{t("projects", "typePlanningDesign")}</option>
                <option value="design">{t("projects", "typeDesign")}</option>
                <option value="design-supervision">{t("projects", "typeDesignSupervision")}</option>
                <option value="supervision">{t("projects", "typeSupervision")}</option>
                <option value="masterplan">{t("projects", "typeMasterplan")}</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>{t("fields", "start")}</Label>
              <DateInput value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "end")}</Label>
              <DateInput value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>{t("fields", "country")}</Label>
            <Input value={country} onChange={(e) => setCountry(e.target.value)} />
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
