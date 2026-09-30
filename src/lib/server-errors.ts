import { redirect } from "next/navigation";

export function isAuthExpiredError(error: unknown): boolean {
  return error instanceof Error && error.message.startsWith("AUTH_EXPIRED:");
}

/** Clears session via logout route, then sends user to login. */
export function logoutAndRedirect(): never {
  redirect("/api/auth/logout");
}

export function rethrowAuthOrFallback<T>(error: unknown, fallback: T): T {
  if (isAuthExpiredError(error)) {
    logoutAndRedirect();
  }
  return fallback;
}
