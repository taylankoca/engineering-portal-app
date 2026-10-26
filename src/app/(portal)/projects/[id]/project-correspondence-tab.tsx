"use client";

import { useI18n } from "@/i18n/context";

import { useState } from "react";
import { CommunicationFormDialog } from "@/components/correspondence/communication-form-dialog";
import { CommunicationList } from "@/components/correspondence/communication-list";
import { usePortalAccess } from "@/components/layout/access-context";
import type { Communication, Project } from "@/types";

export function ProjectCorrespondenceTab({
  projectId,
  communications: initialCommunications,
  projects,
}: {
  projectId: number;
  communications: Communication[];
  projects: Project[];
}) {
  const { t } = useI18n();
  const [communications, setCommunications] = useState(initialCommunications);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Communication | null>(null);
  const { canEditCorrespondence } = usePortalAccess();

  const handleSaved = (saved: Communication) => {
    setCommunications((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      if (exists) return prev.map((c) => (c.id === saved.id ? saved : c));
      return [saved, ...prev];
    });
  };

  return (
    <div className="space-y-4">
      <CommunicationList
        communications={communications}
        showProjectLink={false}
        showFilters={false}
        exportFilename={`yazismalar-proje-${projectId}.xls`}
        emptyMessage={t("correspondence", "emptyProject")}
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
        defaultProjectId={projectId}
        onSaved={handleSaved}
      />
    </div>
  );
}
