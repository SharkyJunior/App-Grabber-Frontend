import { NextResponse } from "next/server";
import { search } from "@/lib/api/apps";
import { errorResponse, upstreamHeaders } from "@/lib/api/route";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const stores = searchParams.get("stores")?.trim() ?? "";

  if (!q) return NextResponse.json({ query: "", results: [] });

  try {
    const data = await search(q, stores, upstreamHeaders(req));
    return NextResponse.json(data);
  } catch (e) {
    return errorResponse(e);
  }
}
