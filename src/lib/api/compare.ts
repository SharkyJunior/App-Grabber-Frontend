import type { App } from "./apps";
import { authFetch } from "./authFetch";
import { readError } from "./client";

export type CompareStatus = "ok" | "not_found" | "unavailable";

export type CompareItem = {
  store: string;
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
