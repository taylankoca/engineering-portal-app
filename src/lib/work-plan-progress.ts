import type { WorkPlanItem } from "@/types";

export type PhysicalProgressBreakdown = {
  totalWeight: number;
  completedWeight: number;
  inProgressWeight: number;
  /** completedWeight / totalWeight * 100 */
  completedPercent: number;
  /** inProgressWeight / totalWeight * 100 */
  inProgressPercent: number;
};

function weightOf(item: WorkPlanItem): number {
  const value = Number(item.weight_percent);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return value;
}

function countsTowardProgress(item: WorkPlanItem): boolean {
  const kind = String(item.row_kind || "item").toLowerCase();
  if (kind === "summary") return false;
  if (String(item.status || "").toLowerCase() === "cancelled") return false;
  return weightOf(item) > 0;
}

export function computePhysicalProgress(items: WorkPlanItem[]): PhysicalProgressBreakdown {
  let totalWeight = 0;
  let completedWeight = 0;
  let inProgressWeight = 0;

  for (const item of items) {
    if (!countsTowardProgress(item)) continue;
    const weight = weightOf(item);
    totalWeight += weight;
    const status = String(item.status || "pending").toLowerCase();
    if (status === "completed") completedWeight += weight;
    else if (status === "in_progress") inProgressWeight += weight;
  }

  const ratio = (part: number) => (totalWeight > 0 ? (part / totalWeight) * 100 : 0);

  return {
    totalWeight,
    completedWeight,
    inProgressWeight,
    completedPercent: Math.round(ratio(completedWeight) * 100) / 100,
    inProgressPercent: Math.round(ratio(inProgressWeight) * 100) / 100,
  };
}
