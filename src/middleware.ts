import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  AUTH_COOKIE,
  USER_COOKIE,
  clearAuthCookies,
  isValidApiToken,
} from "@/lib/session";

const PUBLIC_PATHS = ["/login", "/api/auth/login", "/api/auth/logout", "/api/proxy"];
const AUTH_ONLY_PATHS = ["/onboarding"];

function readOnboarded(request: NextRequest): boolean | null {
  const userCookie = request.cookies.get(USER_COOKIE)?.value;
  if (!userCookie) return null;
  try {
    const user = JSON.parse(userCookie) as { onboarded?: number | boolean };
    return Boolean(user.onboarded);
  } catch {
    return null;
  }
}

function privateDocument(response: NextResponse) {
  response.headers.set(
    "Cache-Control",
    "private, no-cache, no-store, max-age=0, must-revalidate",
  );
  response.headers.set("CDN-Cache-Control", "no-store");
  return response;
}

function redirectToLogin(request: NextRequest, clearSession = false) {
  const response = NextResponse.redirect(new URL("/login", request.url));
  if (clearSession) {
    clearAuthCookies(response);
  }
  return privateDocument(response);
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const rawToken = request.cookies.get(AUTH_COOKIE)?.value;
  const token = isValidApiToken(rawToken) ? rawToken : undefined;
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));
  const isAuthOnly = AUTH_ONLY_PATHS.some((p) => pathname.startsWith(p));
  const onboarded = token ? readOnboarded(request) : null;

  if (rawToken && !token && !isPublic) {
    return redirectToLogin(request, true);
  }

  if (!token && isAuthOnly) {
    return redirectToLogin(request);
  }

  if (!token && !isPublic && pathname !== "/") {
    return redirectToLogin(request);
  }

  if (token && pathname === "/login") {
    const target = onboarded === false ? "/onboarding" : "/dashboard";
    return privateDocument(NextResponse.redirect(new URL(target, request.url)));
  }

  if (token && onboarded === false && !isAuthOnly && !isPublic && !pathname.startsWith("/api/")) {
    return privateDocument(NextResponse.redirect(new URL("/onboarding", request.url)));
  }

  if (token && onboarded === true && isAuthOnly) {
    return privateDocument(NextResponse.redirect(new URL("/dashboard", request.url)));
  }

  if (pathname === "/") {
    if (!token) {
      return redirectToLogin(request, Boolean(rawToken));
    }
    const target = onboarded === false ? "/onboarding" : "/dashboard";
    return privateDocument(NextResponse.redirect(new URL(target, request.url)));
  }

  return privateDocument(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
