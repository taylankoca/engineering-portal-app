import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth";
import { API_COOKIE, resolveApiBase } from "@/lib/api-hosts";
import { VIEW_COOKIE, parseViewCookie, viewOmitHeaders } from "@/lib/view-as";
import { serverText } from "@/lib/server-i18n";

export async function POST(request: NextRequest) {
  const apiBase = resolveApiBase(request.cookies.get(API_COOKIE)?.value);
  const token = await getAuthToken();
  const body = await request.text();

  const ticketResponse = await fetch(new URL("/api/downloads", apiBase), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": "EngineeringPortalApp/1.0",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...viewOmitHeaders(parseViewCookie(request.cookies.get(VIEW_COOKIE)?.value)),
    },
    body,
  });

  const ticket = (await ticketResponse.json().catch(() => ({}))) as {
    url?: string;
    message?: string;
  };
  if (!ticketResponse.ok || !ticket.url) {
    return NextResponse.json(
      { message: ticket.message || (await serverText("downloadTicketFailed")) },
      { status: ticketResponse.status || 502 }
    );
  }

  let path = "";
  try {
    const parsed = new URL(ticket.url, apiBase);
    if (!parsed.pathname.startsWith("/api/downloads/")) {
      return NextResponse.json({ message: await serverText("downloadInvalid") }, { status: 502 });
    }
    path = `${parsed.pathname}${parsed.search}`;
  } catch {
    return NextResponse.json({ message: await serverText("downloadInvalid") }, { status: 502 });
  }

  const fileResponse = await fetch(new URL(path, apiBase), {
    headers: { "User-Agent": "EngineeringPortalApp/1.0" },
    redirect: "follow",
  });
  const data = await fileResponse.arrayBuffer();
  const contentType = fileResponse.headers.get("Content-Type") || "application/octet-stream";

  if (!fileResponse.ok || contentType.includes("application/json") || contentType.includes("text/html")) {
    let message = await serverText("downloadFailed");
    try {
      const parsed = JSON.parse(new TextDecoder().decode(data)) as { message?: string };
      if (parsed.message) message = parsed.message;
    } catch {
      // JSON olmayan yanıtta hazır ileti kalır
    }
    return NextResponse.json({ message }, { status: fileResponse.ok ? 502 : fileResponse.status });
  }

  const headers: Record<string, string> = {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
  };
  const disposition = fileResponse.headers.get("Content-Disposition");
  if (disposition) headers["Content-Disposition"] = disposition;

  return new NextResponse(data, { status: 200, headers });
}
