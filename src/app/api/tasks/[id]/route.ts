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
    const task = await dataService.updateTask(Number(id), token, body);
    return NextResponse.json({ success: true, task });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : await serverText("taskUpdateFailed") },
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
    await dataService.deleteTask(Number(id), token);
    return NextResponse.json({ success: true, message: await serverText("taskDeleted") });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : await serverText("taskDeleteFailed") },
      { status: 500 }
    );
  }
}
