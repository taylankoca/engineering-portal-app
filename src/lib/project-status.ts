const STATUS_LABEL_KEYS: Record<string, string> = {
  draft: "statusDraft",
  ongoing: "statusOngoing",
  "completed-supervision": "statusCompletedSupervision",
  completed: "statusCompleted",
  archive: "statusArchived",
};

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  ongoing: "bg-sky-100 text-sky-800",
  "completed-supervision": "bg-violet-100 text-violet-800",
  completed: "bg-emerald-100 text-emerald-800",
  archive: "bg-zinc-200 text-zinc-700",
};

const STATUS_CANONICAL: Record<string, string> = {
  "not-started": "ongoing",
  notstarted: "ongoing",
  active: "ongoing",
  in_progress: "ongoing",
  "in-progress": "ongoing",
  on_hold: "ongoing",
  "on-hold": "ongoing",
  paused: "ongoing",
  complete: "completed",
  done: "completed",
  archived: "archive",
  cancelled: "archive",
  canceled: "archive",
};

export const PROJECT_STATUS_FILTERS = [
  "draft",
  "ongoing",
  "completed-supervision",
  "completed",
  "archive",
] as const;

export const DEFAULT_PROJECT_STATUS_FILTER = [
  "draft",
  "ongoing",
  "completed-supervision",
  "completed",
] as const;

export function projectStatusValue(status?: string | null): string {
  return (status || "").trim().toLowerCase();
}

export function canonicalProjectStatus(status?: string | null): string {
  const value = projectStatusValue(status);
  if (!value) return "";
  return STATUS_CANONICAL[value] || value;
}

export function projectStatusLabelKey(status?: string | null): string | null {
  const value = canonicalProjectStatus(status);
  if (!value) return null;
  return STATUS_LABEL_KEYS[value] || null;
}

export function projectStatusClass(status?: string | null): string {
  const value = canonicalProjectStatus(status);
  return STATUS_COLORS[value] || "bg-muted text-muted-foreground";
}
