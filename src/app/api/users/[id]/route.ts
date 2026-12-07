import { NextRequest, NextResponse } from "next/server";
import { getAuthToken, USER_COOKIE } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { serverText } from "@/lib/server-i18n";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  try {
    const body = await request.json();
    const user = await dataService.updateUserProfile(Number(id), token, body);
    const response = NextResponse.json({ success: true, user, message: await serverText("profileUpdated") });
    response.cookies.set(USER_COOKIE, JSON.stringify(user), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 3600,
      path: "/",
    });
    return response;
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : await serverText("profileUpdateFailed") },
      { status: 500 }
    );
  }
}
