"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CommunicationFormDialog } from "@/components/correspondence/communication-form-dialog";
import { CommunicationList } from "@/components/correspondence/communication-list";
import { PageHeader } from "@/components/shared/page-header";
import { Select } from "@/components/ui/select";
import { useI18n } from "@/i18n/context";
import { usePortalAccess } from "@/components/layout/access-context";
import { projectDisplayName } from "@/lib/project-label";
import type { Communication, Project } from "@/types";

export function CorrespondenceClient({
  communications: initialCommunications,
  projects,
}: {
  communications: Communication[];
  projects: Project[];
}) {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const { canEditCorrespondence } = usePortalAccess();
  const [communications, setCommunications] = useState(initialCommunications);
  const [projectFilter, setProjectFilter] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Communication | null>(null);
  const openId = Number(searchParams.get("open") || 0) || null;

  const filteredByProject = useMemo(() => {
    if (!projectFilter) return communications;
    return communications.filter((c) => c.project_id === Number(projectFilter));
  }, [communications, projectFilter]);

  const handleSaved = (saved: Communication) => {
    setCommunications((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      if (exists) return prev.map((c) => (c.id === saved.id ? saved : c));
      return [saved, ...prev];
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("correspondence", "title")} subtitle={t("correspondence", "subtitle")} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Select
          className="w-full sm:w-64"
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
        >
          <option value="">{t("common", "allProjects")}</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {projectDisplayName(p)}
            </option>
          ))}
        </Select>
      </div>

      <CommunicationList
        communications={filteredByProject}
        showProjectLink
        exportFilename="yazismalar.xls"
        initialOpenId={openId}
        onUpdated={handleSaved}
        onEdit={
          canEditCorrespondence
            ? (c) => {
                setEditing(c);
                setDialogOpen(true);
              }
            : undefined
        }
      />

      <CommunicationFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        projects={projects}
        communication={editing}
        onSaved={handleSaved}
      />
    </div>
  );
}
