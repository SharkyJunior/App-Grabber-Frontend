import { NextRequest } from "next/server";
import {
  fetchDeleteFavoriteComparison,
  fetchFavoriteComparison,
} from "@/lib/api/comparison";
import { errorResponse, passthrough, upstreamHeaders } from "@/lib/api/route";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;

  try {
    const upstream = await fetchFavoriteComparison(
      upstreamHeaders(req),
      decodeURIComponent(id),
    );
    return passthrough(upstream);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;

  try {
    const upstream = await fetchDeleteFavoriteComparison(
      upstreamHeaders(req),
      decodeURIComponent(id),
    );
    return passthrough(upstream);
  } catch (e) {
    return errorResponse(e);
  }
}
