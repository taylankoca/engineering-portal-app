import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, USER_COOKIE } from "@/lib/auth";

function clearSession(response: NextResponse) {
  response.cookies.delete(AUTH_COOKIE);
  response.cookies.delete(USER_COOKIE);
  return response;
}

export async function POST() {
  return clearSession(NextResponse.json({ success: true }));
}

/** Used by server redirects when API returns 401 (expired/invalid JWT). */
export async function GET(request: NextRequest) {
  const loginUrl = new URL("/login", request.url);
  return clearSession(NextResponse.redirect(loginUrl));
}
