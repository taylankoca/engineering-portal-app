import { NextResponse } from "next/server";
import { dataService } from "@/lib/data-service";
import { AUTH_COOKIE, USER_COOKIE } from "@/lib/auth";
import { API_COOKIE, resolveApiBase } from "@/lib/api-hosts";
import { serverText } from "@/lib/server-i18n";

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge,
    path: "/",
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim();
    const password = String(body.password || "");
    const apiBase = resolveApiBase(body.apiHost || body.apiUrl);

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: await serverText("loginRequired") },
        { status: 422 }
      );
    }

    const result = await dataService.login(email, password, apiBase);
    const response = NextResponse.json({
      success: true,
      user: result.user,
      onboarded: Boolean(result.user.onboarded),
      apiHost: apiBase,
    });

    response.cookies.set(AUTH_COOKIE, result.access_token, cookieOptions(result.expires_in));
    response.cookies.set(USER_COOKIE, JSON.stringify(result.user), cookieOptions(result.expires_in));
    response.cookies.set(API_COOKIE, apiBase, cookieOptions(60 * 60 * 24 * 30));

    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Login failed" },
      { status: 401 }
    );
  }
}
