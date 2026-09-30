import { cookies } from "next/headers";
import type { User } from "@/types";
import {
  AUTH_COOKIE,
  USER_COOKIE,
  isValidApiToken,
} from "@/lib/session";

export { AUTH_COOKIE, USER_COOKIE, clearAuthCookies, isValidApiToken, isJwtFormat } from "@/lib/session";

export async function getAuthToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  return isValidApiToken(token) ? token : undefined;
}

export async function getSessionUser(): Promise<User | null> {
  const token = await getAuthToken();
  if (!token) return null;

  const cookieStore = await cookies();
  const userCookie = cookieStore.get(USER_COOKIE)?.value;
  if (!userCookie) return null;
  try {
    return JSON.parse(userCookie) as User;
  } catch {
    return null;
  }
}

export function isAuthenticated(token: string | undefined): boolean {
  return isValidApiToken(token);
}
