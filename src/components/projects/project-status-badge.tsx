"use client";

import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/i18n/context";
import { projectStatusClass, projectStatusLabelKey, projectStatusValue } from "@/lib/project-status";

export function ProjectStatusBadge({ status }: { status?: string | null }) {
  const { t } = useI18n();
  const labelKey = projectStatusLabelKey(status);
  const label = labelKey
    ? t("projects", labelKey)
    : projectStatusValue(status) || t("projects", "statusUnknown");

  return (
    <Badge variant="outline" className={`h-auto whitespace-normal border-transparent text-left ${projectStatusClass(status)}`}>
      {label}
    </Badge>
  );
}
