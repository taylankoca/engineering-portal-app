const PREVIEWABLE_EXTENSIONS = new Set([
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "txt",
  "csv",
]);

export function fileExtension(nameOrType?: string | null): string {
  const value = String(nameOrType || "").trim().toLowerCase();
  if (!value) return "";
  if (!value.includes(".")) return value.replace(/^\./, "");
  return value.split(".").pop() || "";
}

export function isPreviewableFile(file: { name?: string | null; type?: string | null }): boolean {
  const fromType = fileExtension(file.type);
  if (fromType && PREVIEWABLE_EXTENSIONS.has(fromType)) return true;
  const fromName = fileExtension(file.name);
  return Boolean(fromName && PREVIEWABLE_EXTENSIONS.has(fromName));
}
