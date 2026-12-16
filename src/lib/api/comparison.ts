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

export async function fetchClearComparison(
  headers: HeadersInit,
): Promise<Response> {
  return fetch(`${API_BASE}/api/compare/all`, {
    method: "DELETE",
    headers,
    cache: "no-store",
  });
}

export async function fetchSaveFavoriteComparison(
  headers: HeadersInit,
  items: CompareInputItem[],
): Promise<Response> {
  const requestHeaders = new Headers(headers);
  requestHeaders.set("content-type", "application/json");

  return fetch(`${API_BASE}/api/compare/favorites`, {
    method: "PUT",
    headers: requestHeaders,
    body: JSON.stringify({ items }),
    cache: "no-store",
  });
}

export async function fetchFavoriteComparisons(
  headers: HeadersInit,
  params: { limit?: number; offset?: number } = {},
): Promise<Response> {
  const q = new URLSearchParams();
  if (params.limit != null) q.set("limit", String(params.limit));
  if (params.offset != null) q.set("offset", String(params.offset));
  const qs = q.toString();

  return fetch(
    `${API_BASE}/api/compare/favorites${qs ? `?${qs}` : ""}`,
    {
      headers,
      cache: "no-store",
    },
  );
}

export async function fetchFavoriteComparison(
  headers: HeadersInit,
  id: string,
): Promise<Response> {
  return fetch(
    `${API_BASE}/api/compare/favorites/${encodeURIComponent(id)}`,
    {
      headers,
      cache: "no-store",
    },
  );
}

export async function fetchDeleteFavoriteComparison(
  headers: HeadersInit,
  id: string,
): Promise<Response> {
  return fetch(
    `${API_BASE}/api/compare/favorites/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers,
      cache: "no-store",
    },
  );
}
