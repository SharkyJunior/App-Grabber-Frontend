import { NextRequest, NextResponse } from "next/server";
import type { CompareInputItem } from "@/lib/api/compare";
import {
  fetchAddComparisonItems,
  fetchComparison,
} from "@/lib/api/comparison";
import { errorResponse, passthrough, upstreamHeaders } from "@/lib/api/route";

export async function GET(req: NextRequest) {
  try {
    const upstream = await fetchComparison(upstreamHeaders(req));
    return passthrough(upstream);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function POST(req: NextRequest) {
  let body: { items?: CompareInputItem[] };
  try {
    body = (await req.json()) as { items?: CompareInputItem[] };
  } catch {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  if (!Array.isArray(body?.items)) {
    return NextResponse.json(
      { error: "Передайте непустой массив items" },
      { status: 400 },
    );
  }

  try {
    const upstream = await fetchAddComparisonItems(
      upstreamHeaders(req),
      body.items,
    );
    return passthrough(upstream);
  } catch (e) {
    return errorResponse(e);
  }
}
