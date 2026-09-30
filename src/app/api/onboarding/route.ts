import { NextResponse } from "next/server";
import { getAuthToken, USER_COOKIE } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: 3600,
    path: "/",
  };
}

export async function GET() {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const status = await dataService.getOnboarding(token);
    return NextResponse.json(status);
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Onboarding fetch failed" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    const payload = contentType.includes("multipart/form-data")
      ? await request.formData()
      : await request.json();

    const result = await dataService.submitOnboarding(token, payload);
    const response = NextResponse.json(result);
    response.cookies.set(USER_COOKIE, JSON.stringify(result.user), cookieOptions());
    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Onboarding update failed" },
      { status: 422 }
    );
  }
}
