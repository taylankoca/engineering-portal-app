import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth";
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
    const project = await dataService.updateProject(Number(id), token, body);
    return NextResponse.json({ success: true, project, message: await serverText("projectUpdated") });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : await serverText("projectUpdateFailed") },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  try {
    await dataService.deleteProject(Number(id), token);
    return NextResponse.json({ success: true, message: await serverText("projectDeleted") });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : await serverText("projectDeleteFailed") },
      { status: 500 }
    );
  }
}
