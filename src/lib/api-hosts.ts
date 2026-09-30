export const API_COOKIE = "engineering_portal_api";

export const API_HOSTS = [
  { host: "engineering-portal-api.livstag.com", url: "https://engineering-portal-api.livstag.com" },
] as const;

export const DEFAULT_API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://engineering-portal-api.livstag.com"
).replace(/\/$/, "");

const ALLOWED_URLS = new Set<string>(API_HOSTS.map((item) => item.url));

function normalizeApiUrl(value?: string | null): string {
  if (!value) return "";
  let url = value.trim().replace(/\/$/, "");
  if (!url) return "";
  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }
  url = url.replace(/^http:\/\//i, "https://");
  return url;
}

export function resolveApiBase(value?: string | null): string {
  const normalized = normalizeApiUrl(value);
  if (normalized && ALLOWED_URLS.has(normalized)) {
    return normalized;
  }
  const fallback = normalizeApiUrl(DEFAULT_API_URL);
  return ALLOWED_URLS.has(fallback) ? fallback : API_HOSTS[0].url;
}

export function isAllowedApiUrl(value?: string | null): boolean {
  const normalized = normalizeApiUrl(value);
  return Boolean(normalized && ALLOWED_URLS.has(normalized));
}
