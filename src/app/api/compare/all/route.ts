import { NextRequest } from "next/server";
import { fetchClearComparison } from "@/lib/api/comparison";
import { errorResponse, passthrough, upstreamHeaders } from "@/lib/api/route";

export async function DELETE(req: NextRequest) {
  try {
    const upstream = await fetchClearComparison(upstreamHeaders(req));
    return passthrough(upstream);
  } catch (e) {
    return errorResponse(e);
  }
}
