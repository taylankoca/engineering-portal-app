type Translate = (section: "tasks" | "common" | "fields" | "projects", key: string, vars?: Record<string, string | number>) => string;

/** Map API/mapper sentinel or legacy TR fallbacks to UI copy. */
export function localizedTaskGroupName(name: string | null | undefined, t: Translate): string {
  const value = String(name || "").trim();
  if (!value || value === "__default_list__" || value === "Görevler") {
    return t("tasks", "defaultList");
  }
  if (value === "__mgmt_group__" || value === "Yönetimden Gelen Görev") {
    return t("tasks", "mgmtGroup");
  }
  if (value === "__other__" || value === "Diğer") {
    return t("common", "other");
  }
  return value;
}

export function localizedTaskTitle(title: string | null | undefined, t: Translate): string {
  const value = String(title || "").trim();
  if (!value || value === "__task__" || value === "Görev") {
    return t("fields", "task");
  }
  return value;
}
