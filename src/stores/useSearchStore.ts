// src/stores/useSearchStore.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AppSearchResult } from "@/lib/api/apps";
import { authFetch } from "@/lib/api/authFetch";
import { readError } from "@/lib/api/client";
import { normalizeSearchStores, type StoreName } from "@/lib/search-stores";

interface SearchState {
  // persisted
  query: string;
  queryHistory: string[];
  selectedStores: StoreName[];

  // ephemeral
  searchResult: AppSearchResult | null;
  isSearching: boolean;
  searchError: string | null;

  // actions
  setQuery: (q: string) => void;
  toggleStore: (store: StoreName) => void;
  appendToHistory: (q: string) => void;
  clearHistory: () => void;
  reset: () => void;

  runSearch: (q: string, stores: StoreName[]) => Promise<void>;
  clearResults: () => void;
}

const initialState = {
  query: "",
  queryHistory: [] as string[],
  selectedStores: ["google_play"] as StoreName[],
  searchResult: null as AppSearchResult | null,
  isSearching: false,
  searchError: null as string | null,
};

// Ignores stale responses when the user submits two searches in quick succession.
let searchGeneration = 0;

export const useSearchStore = create<SearchState>()(
  persist(
    (set) => ({
      ...initialState,

      setQuery: (query) => set({ query }),

      toggleStore: (store) =>
        set((state) => ({
          selectedStores: normalizeSearchStores(
            state.selectedStores.includes(store)
              ? state.selectedStores.filter((s) => s !== store)
              : [...state.selectedStores, store],
          ),
        })),

      appendToHistory: (q) =>
        set((state) => {
          const trimmed = q.trim();
          if (!trimmed) return state;
          const deduped = state.queryHistory.filter((h) => h !== trimmed);
          return { queryHistory: [trimmed, ...deduped].slice(0, 13) };
        }),

      clearHistory: () => set({ queryHistory: [] }),

      clearResults: () =>
        set({ searchResult: null, searchError: null, isSearching: false }),

      runSearch: async (q, stores) => {
        const trimmed = q.trim();
        if (!trimmed) return;

        const gen = ++searchGeneration;
        set({ isSearching: true, searchError: null, searchResult: null });

        try {
          const params = new URLSearchParams({
            q: trimmed,
            stores: normalizeSearchStores(stores).join(","),
          });

          const res = await authFetch(`/api/search?${params}`);

          if (gen !== searchGeneration) return;

          if (!res.ok) {
            const { message } = await readError(res);
            if (gen === searchGeneration) set({ isSearching: false, searchError: message });
            return;
          }

          const data = (await res.json()) as AppSearchResult;

          if (gen !== searchGeneration) return;

          if (data.results.length === 0) {
            set({ isSearching: false, searchError: "Ничего не найдено" });
            return;
          }

          set({ isSearching: false, searchResult: data });
        } catch {
          if (gen !== searchGeneration) return;
          set({ isSearching: false, searchError: "Ошибка сети" });
        }
      },

      reset: () => set(initialState),
    }),
    {
      name: "search-storage",
      storage: createJSONStorage(() => localStorage),
      merge: (stored, current) => {
        const saved = stored as Partial<SearchState> | undefined;
        return {
          ...current,
          ...saved,
          selectedStores: normalizeSearchStores(saved?.selectedStores),
        };
      },
      partialize: (s) => ({
        query: s.query,
        queryHistory: s.queryHistory,
        selectedStores: s.selectedStores,
      }),
    },
  ),
);
