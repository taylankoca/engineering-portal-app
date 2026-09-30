import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { AUTH_COOKIE, USER_COOKIE } from "@/lib/session";

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge,
    path: "/",
  };
}

export async function POST() {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await dataService.refreshToken(token);
    const response = NextResponse.json({
      success: true,
      expires_in: result.expires_in,
    });
    response.cookies.set(AUTH_COOKIE, result.access_token, cookieOptions(result.expires_in));
    response.cookies.set(USER_COOKIE, JSON.stringify(result.user), cookieOptions(result.expires_in));
    return response;
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Token yenilenemedi" },
      { status: 401 }
    );
  }
}
