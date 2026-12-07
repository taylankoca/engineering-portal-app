import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { serverText } from "@/lib/server-i18n";

export async function POST(request: NextRequest) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const project = await dataService.createProject(token, body);
    return NextResponse.json({ success: true, project, message: await serverText("projectCreated") });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : await serverText("projectCreateFailed") },
      { status: 500 }
    );
  }
}
