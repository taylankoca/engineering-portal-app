export function isSampleInventoryName(name?: string | null): boolean {
  const trimmed = (name || "").trim();
  if (!trimmed) return false;

  const lower = trimmed.toLowerCase();
  return (
    /^sample(\s+\d+)?$/i.test(trimmed) ||
    /^örnek(\s+\d+)?$/i.test(trimmed) ||
    lower.startsWith("api test") ||
    lower.includes("api_test")
  );
}

export function filterDisplayInventories<T extends { name?: string | null }>(items: T[]): T[] {
  return items.filter((item) => !isSampleInventoryName(item.name));
}
