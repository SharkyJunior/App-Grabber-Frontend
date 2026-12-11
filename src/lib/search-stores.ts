export const SEARCH_STORES = ["google_play", "rustore"] as const;
export type StoreName = (typeof SEARCH_STORES)[number];

export function normalizeSearchStores(value: unknown): StoreName[] {
  const stores = Array.isArray(value)
    ? value.filter((store): store is StoreName =>
        SEARCH_STORES.some((supported) => supported === store),
      )
    : [];

  return stores.length > 0 ? [...new Set(stores)] : [SEARCH_STORES[0]];
}
