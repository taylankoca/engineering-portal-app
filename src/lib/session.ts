export const AUTH_COOKIE = "engineering_portal_token";
export const USER_COOKIE = "engineering_portal_user";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";

export function isJwtFormat(token: string): boolean {
  const parts = token.split(".");
  return parts.length === 3 && parts.every((part) => part.length > 0);
}

export function isValidApiToken(token: string | undefined): boolean {
  if (!token) return false;
  if (USE_MOCK) {
    return token === "mock-jwt-token" || isJwtFormat(token);
  }
  return isJwtFormat(token);
}

export function clearAuthCookies(response: { cookies: { delete: (name: string) => void } }) {
  response.cookies.delete(AUTH_COOKIE);
  response.cookies.delete(USER_COOKIE);
}
