import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { serverText } from "@/lib/server-i18n";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { code } = await params;
  try {
    const body = await request.json();
    const locale = request.headers.get("x-locale") || "tr";
    const result = await dataService.submitForm(code, token, body, locale);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : await serverText("formSubmitFailed") },
      { status: 500 }
    );
  }
}
