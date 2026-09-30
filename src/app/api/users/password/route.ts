import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export async function POST(request: Request) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = await dataService.changePassword(token, {
      user_id: Number(body.user_id),
      current_password: String(body.current_password || ""),
      password: String(body.password || ""),
      password_confirmation: String(body.password_confirmation || ""),
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Password update failed" },
      { status: 403 }
    );
  }
}
