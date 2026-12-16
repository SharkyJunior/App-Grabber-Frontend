import { NextRequest, NextResponse } from "next/server";
import type { CompareInputItem } from "@/lib/api/compare";
import {
  fetchFavoriteComparisons,
  fetchSaveFavoriteComparison,
} from "@/lib/api/comparison";
import { errorResponse, passthrough, upstreamHeaders } from "@/lib/api/route";

export async function GET(req: NextRequest) {
  const limit = req.nextUrl.searchParams.get("limit");
  const offset = req.nextUrl.searchParams.get("offset");

  try {
    const upstream = await fetchFavoriteComparisons(upstreamHeaders(req), {
      limit: limit ? Number(limit) : undefined,
      offset: offset ? Number(offset) : undefined,
    });
    return passthrough(upstream);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function PUT(req: NextRequest) {
  let body: { items?: CompareInputItem[] };
  try {
    body = (await req.json()) as { items?: CompareInputItem[] };
  } catch {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  if (!Array.isArray(body?.items) || body.items.length === 0) {
    return NextResponse.json(
      { error: "Передайте непустой массив items" },
      { status: 400 },
    );
  }

  try {
    const upstream = await fetchSaveFavoriteComparison(
      upstreamHeaders(req),
      body.items,
    );
    return passthrough(upstream);
  } catch (e) {
    return errorResponse(e);
  }
}
