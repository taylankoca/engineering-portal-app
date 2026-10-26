export const VIEW_COOKIE = "engineering-portal-view";

export type ViewOmit = { groups: number[]; units: number[] };

export function emptyView(): ViewOmit {
  return { groups: [], units: [] };
}

function idList(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const ids: number[] = [];
  for (const item of value) {
    const id = Number(item);
    if (Number.isInteger(id) && id > 0) ids.push(id);
    if (ids.length >= 40) break;
  }
  return ids;
}

export function parseViewCookie(raw?: string | null): ViewOmit {
  if (!raw) return emptyView();
  let text = raw;
  try {
    if (text.includes("%")) text = decodeURIComponent(text);
  } catch {
    return emptyView();
  }
  try {
    const data = JSON.parse(text) as { groups?: unknown; units?: unknown };
    return { groups: idList(data.groups), units: idList(data.units) };
  } catch {
    return emptyView();
  }
}

export function viewOmitHeaders(omit: ViewOmit): Record<string, string> {
  const headers: Record<string, string> = {};
  if (omit.groups.length) headers["X-Alter-Omit-Groups"] = omit.groups.join(",");
  if (omit.units.length) headers["X-Alter-Omit-Units"] = omit.units.join(",");
  return headers;
}

export function readViewCookie(): ViewOmit {
  if (typeof document === "undefined") return emptyView();
  const row = document.cookie.split("; ").find((part) => part.startsWith(`${VIEW_COOKIE}=`));
  return parseViewCookie(row ? row.slice(VIEW_COOKIE.length + 1) : null);
}

export function writeViewCookie(omit: ViewOmit) {
  if (!omit.groups.length && !omit.units.length) {
    document.cookie = `${VIEW_COOKIE}=;path=/;max-age=0;samesite=lax`;
    return;
  }
  const value = encodeURIComponent(JSON.stringify(omit));
  document.cookie = `${VIEW_COOKIE}=${value};path=/;samesite=lax`;
}
