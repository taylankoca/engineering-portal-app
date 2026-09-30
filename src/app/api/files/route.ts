import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export async function POST(request: NextRequest) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = await dataService.uploadFile(token, formData);
    return NextResponse.json({ success: true, file, message: "Dosya yüklendi" });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Dosya yüklenemedi" },
      { status: 500 }
    );
  }
}
