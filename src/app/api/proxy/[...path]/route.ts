import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth";
import { API_COOKIE, resolveApiBase } from "@/lib/api-hosts";
import { VIEW_COOKIE, parseViewCookie, viewOmitHeaders } from "@/lib/view-as";

async function proxyRequest(request: NextRequest, path: string[]) {
  const apiBase = resolveApiBase(request.cookies.get(API_COOKIE)?.value);
  const targetPath = `/api/${path.join("/")}`;
  const url = new URL(targetPath, apiBase);
  request.nextUrl.searchParams.forEach((value, key) => {
    url.searchParams.set(key, value);
  });

  const token = await getAuthToken();
  const headers: HeadersInit = {};
  const contentType = request.headers.get("content-type");
  if (contentType) headers["Content-Type"] = contentType;
  if (token) headers["Authorization"] = `Bearer ${token}`;
  Object.assign(headers, viewOmitHeaders(parseViewCookie(request.cookies.get(VIEW_COOKIE)?.value)));

  const init: RequestInit = {
    method: request.method,
    headers,
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    if (contentType?.includes("multipart/form-data")) {
      init.body = await request.arrayBuffer();
    } else {
      init.body = await request.text();
    }
  }

  try {
    const res = await fetch(url.toString(), init);
    const contentType = res.headers.get("Content-Type") || "application/json";
    const data = await res.arrayBuffer();
    const headers: Record<string, string> = { "Content-Type": contentType };
    const disposition = res.headers.get("Content-Disposition");
    if (disposition) headers["Content-Disposition"] = disposition;
    return new NextResponse(data, { status: res.status, headers });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Proxy error" },
      { status: 502 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxyRequest(request, path);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxyRequest(request, path);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxyRequest(request, path);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxyRequest(request, path);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxyRequest(request, path);
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}
