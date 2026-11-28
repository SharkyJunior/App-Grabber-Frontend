import type { CompareInputItem } from "./compare";
import { API_BASE } from "./client";

export async function fetchComparison(headers: HeadersInit): Promise<Response> {
  return fetch(`${API_BASE}/api/compare`, {
    headers,
    cache: "no-store",
  });
}

export async function fetchAddComparisonItems(
  headers: HeadersInit,
  items: CompareInputItem[],
): Promise<Response> {
  const requestHeaders = new Headers(headers);
  requestHeaders.set("content-type", "application/json");

  return fetch(`${API_BASE}/api/compare`, {
    method: "POST",
    headers: requestHeaders,
    body: JSON.stringify({ items }),
    cache: "no-store",
  });
}

export async function fetchRemoveComparisonItem(
  headers: HeadersInit,
  store: string,
  packageName: string,
): Promise<Response> {
  return fetch(
    `${API_BASE}/api/compare/${encodeURIComponent(store)}/${encodeURIComponent(packageName)}`,
    {
      method: "DELETE",
      headers,
      cache: "no-store",
    },
  );
}
