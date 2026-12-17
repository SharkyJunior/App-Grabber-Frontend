import { API_BASE } from "@/lib/api/client";
import { errorResponse, passthrough } from "@/lib/api/route";

export async function GET(req: Request) {
  try {
    const upstream = await fetch(`${API_BASE}/api/appgallery/preview${new URL(req.url).search}`, {
      cache: "no-store",
    });
    return passthrough(upstream);
  } catch (error) {
    return errorResponse(error);
  }
}
