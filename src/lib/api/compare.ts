import type { App, StoreKind } from "./apps";
import { authFetch } from "./authFetch";
import { readError } from "./client";

export type CompareStatus = "ok" | "not_found" | "unavailable";

export type CompareItem = {
  store: StoreKind;
  package_name: string;
  added_at: string;
  status: CompareStatus;
  stale: boolean;
  app?: App;
  fetched_at?: string;
};

export type CompareList = {
  items: CompareItem[];
};

export type CompareInputItem = {
  store: string;
  package_name: string;
};

export type FavoriteComparisonItem = {
  store: StoreKind;
  package_name: string;
};

export type FavoriteComparison = {
  id: string;
  saved_at: string;
  items: FavoriteComparisonItem[];
};

export type FavoriteComparisonList = {
  items: FavoriteComparison[];
  limit: number;
  offset: number;
};

export type FavoriteComparisonDetail = {
  id: string;
  saved_at: string;
  items: CompareItem[];
};

// Клиентские запросы к прокси Next.js. Cookie и Authorization добавляет authFetch.
export async function fetchComparisonItems(): Promise<CompareList> {
  const res = await authFetch("/api/compare", { cache: "no-store" });
  if (!res.ok) throw await readError(res);
  return res.json() as Promise<CompareList>;
}

export async function addComparisonItem(item: CompareInputItem): Promise<void> {
  const res = await authFetch("/api/compare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [item] }),
  });
  if (!res.ok) throw await readError(res);
}

export async function removeComparisonItem(
  store: string,
  packageName: string,
): Promise<void> {
  const res = await authFetch(
    `/api/compare/${encodeURIComponent(store)}/${encodeURIComponent(packageName)}`,
    { method: "DELETE" },
  );
  if (!res.ok) throw await readError(res);
}

export async function clearComparison(): Promise<void> {
  const res = await authFetch("/api/compare/all", { method: "DELETE" });
  if (!res.ok) throw await readError(res);
}

export async function saveFavoriteComparison(
  items: CompareInputItem[],
): Promise<FavoriteComparison> {
  const res = await authFetch("/api/compare/favorites", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
  if (!res.ok) throw await readError(res);
  return res.json() as Promise<FavoriteComparison>;
}

export async function fetchFavoriteComparisons(
  params: { limit?: number; offset?: number } = {},
): Promise<FavoriteComparisonList> {
  const q = new URLSearchParams();
  if (params.limit != null) q.set("limit", String(params.limit));
  if (params.offset != null) q.set("offset", String(params.offset));
  const qs = q.toString();

  const res = await authFetch(
    `/api/compare/favorites${qs ? `?${qs}` : ""}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw await readError(res);
  return res.json() as Promise<FavoriteComparisonList>;
}

export async function fetchFavoriteComparison(
  id: string,
): Promise<FavoriteComparisonDetail> {
  const res = await authFetch(
    `/api/compare/favorites/${encodeURIComponent(id)}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw await readError(res);
  return res.json() as Promise<FavoriteComparisonDetail>;
}

export async function deleteFavoriteComparison(id: string): Promise<void> {
  const res = await authFetch(
    `/api/compare/favorites/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
  if (!res.ok) throw await readError(res);
}
