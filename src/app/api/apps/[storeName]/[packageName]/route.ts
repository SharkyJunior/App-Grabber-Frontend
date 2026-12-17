import { NextResponse } from "next/server";
import { getApp } from "@/lib/api/apps";
import { errorResponse, upstreamHeaders } from "@/lib/api/route";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ storeName: string; packageName: string }> },
) {
  const { storeName, packageName } = await params;

  try {
    const app = await getApp(
      decodeURIComponent(storeName),
      decodeURIComponent(packageName),
      upstreamHeaders(req),
    );

    if (!app) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    return NextResponse.json(app);
  } catch (e) {
    return errorResponse(e);
  }
}
