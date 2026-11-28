import { NextRequest } from "next/server";
import { fetchRemoveComparisonItem } from "@/lib/api/comparison";
import { errorResponse, passthrough, upstreamHeaders } from "@/lib/api/route";

type Ctx = { params: Promise<{ store: string; packageName: string }> };

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { store, packageName } = await ctx.params;

  try {
    const upstream = await fetchRemoveComparisonItem(
      upstreamHeaders(req),
      decodeURIComponent(store),
      decodeURIComponent(packageName),
    );
    return passthrough(upstream);
  } catch (e) {
    return errorResponse(e);
  }
}
