import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export async function POST(request: NextRequest) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const project = await dataService.createProject(token, body);
    return NextResponse.json({ success: true, project, message: "Proje oluşturuldu" });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Proje oluşturulamadı" },
      { status: 500 }
    );
  }
}
