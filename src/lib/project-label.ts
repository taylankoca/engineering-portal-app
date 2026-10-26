/** Display label: alter project no + name, wherever a project name is shown. */
export function projectDisplayName(
  project?: {
    name?: string | null;
    alter_no?: string | null;
    alter_project_no?: string | null;
  } | null,
  fallback = "—"
): string {
  if (!project) return fallback;
  const name = String(project.name || "").trim();
  const no = String(project.alter_no || project.alter_project_no || "").trim();
  if (no && name) return `${no} · ${name}`;
  if (name) return name;
  if (no) return no;
  return fallback;
}

export function projectDisplayNameFromParts(
  name?: string | null,
  alterNo?: string | null,
  fallback = "—"
): string {
  return projectDisplayName({ name, alter_no: alterNo }, fallback);
}
