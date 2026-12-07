import { NextResponse } from "next/server";
import { AUTH_COOKIE, getAuthToken, getSessionUser, USER_COOKIE } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { cookies } from "next/headers";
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

export async function POST() {
  const user = await getSessionUser();
  const token = await getAuthToken();
  if (!user || !token) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await dataService.skipOnboarding(token);
    const updatedUser = {
      ...user,
      ...(result.user || {}),
      onboarded: 1,
      onboarding_step:
        result.onboarding_step ||
        result.user?.onboarding_step ||
        user.onboarding_step ||
        7,
    };

    const cookieStore = await cookies();
    const authMaxAge = cookieStore.get(AUTH_COOKIE)?.value ? 60 * 60 * 24 * 7 : 3600;

    const response = NextResponse.json({
      success: true,
      message: result.message || (await serverText("onboardingSkipped")),
      onboarded: true,
      user: updatedUser,
    });

    response.cookies.set(USER_COOKIE, JSON.stringify(updatedUser), cookieOptions(authMaxAge));

    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : await serverText("skipFailed") },
      { status: 500 }
    );
  }
}
