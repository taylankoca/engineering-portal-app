"use client";

import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import type { Project } from "@/types";

function clampPercent(value?: number | null) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(100, n);
}

export function ProjectProgressBars({
  project,
  compact = false,
  show = "both",
  className,
}: {
  project: Project;
  compact?: boolean;
  show?: "both" | "physical" | "financial";
  className?: string;
}) {
  const { t } = useI18n();
  const physical = clampPercent(project.physical_progress);
  const inProgress = clampPercent(project.physical_progress_in_progress);
  const financial = clampPercent(project.financial_progress);
  const inProgressWidth = Math.min(100 - physical, inProgress);
  const showPhysical = show === "both" || show === "physical";
  const showFinancial = show === "both" || show === "financial";

  return (
    <div className={cn("space-y-2", className)}>
      {showPhysical ? (
        <div className="space-y-1">
          <div className={cn("flex justify-between gap-2", compact ? "text-[10px]" : "text-xs")}>
            <span className="text-muted-foreground">{t("projects", "physicalProgress")}</span>
            <span className="font-medium tabular-nums">
              {physical}%
              {inProgress > 0 ? (
                <span className="ml-1 font-normal text-muted-foreground">
                  (+{inProgress}% {t("projects", "inProgressShare").toLowerCase()})
                </span>
              ) : null}
            </span>
          </div>
          <div
            className={cn(
              "relative w-full overflow-hidden rounded-full bg-secondary",
              compact ? "h-1.5" : "h-2"
            )}
            role="progressbar"
            aria-label={t("projects", "physicalProgress")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={physical}
          >
            <div className="absolute inset-y-0 left-0 flex w-full">
              <div className="h-full bg-green-600 transition-all" style={{ width: `${physical}%` }} />
              <div
                className="h-full bg-amber-500 transition-all"
                style={{ width: `${inProgressWidth}%` }}
              />
            </div>
          </div>
        </div>
      ) : null}
      {showFinancial ? (
        <div className="space-y-1">
          <div className={cn("flex justify-between gap-2", compact ? "text-[10px]" : "text-xs")}>
            <span className="text-muted-foreground">{t("projects", "financialProgress")}</span>
            <span className="font-medium tabular-nums">{financial}%</span>
          </div>
          <Progress value={financial} className={compact ? "h-1.5" : "h-2"} />
        </div>
      ) : null}
    </div>
  );
}
