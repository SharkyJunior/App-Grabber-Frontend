import { create } from "zustand";
import { ApiError } from "@/lib/api/client";
import {
  fetchComparisonItems,
  type CompareItem,
} from "@/lib/api/compare";

export type CompareLoadStatus =
  | "idle"
  | "loading"
  | "ready"
  | "error"
  | "unauthorized";

interface CompareState {
  items: CompareItem[];
  count: number;
  loaded: boolean;
  status: CompareLoadStatus;
  error: string | null;

  setItems: (items: CompareItem[]) => void;
  refresh: () => Promise<void>;
  clear: () => void;
}

// Параллельные монтирования шапки и страницы не должны делать два GET.
let inFlight: Promise<void> | null = null;
let generation = 0;

export const useCompareStore = create<CompareState>((set) => ({
  items: [],
  count: 0,
  loaded: false,
  status: "idle",
  error: null,

  setItems: (items) =>
    set({
      items,
      count: items.length,
      loaded: true,
      status: "ready",
      error: null,
    }),

  refresh: () => {
    if (inFlight) return inFlight;

    const requestGeneration = generation;
    set((state) => ({
      status: "loading",
      error: null,
      // При фоновом обновлении уже загруженный список не прячем.
      loaded: state.loaded,
    }));

    const request = (async () => {
      try {
        const data = await fetchComparisonItems();
        if (requestGeneration !== generation) return;

        set({
          items: data.items,
          count: data.items.length,
          loaded: true,
          status: "ready",
          error: null,
        });
      } catch (e) {
        if (requestGeneration !== generation) return;

        if (e instanceof ApiError && e.status === 401) {
          set({
            items: [],
            count: 0,
            loaded: false,
            status: "unauthorized",
            error: null,
          });
          return;
        }

        set({
          status: "error",
          error:
            e instanceof Error
              ? e.message
              : "Не удалось загрузить список сравнения",
        });
      } finally {
        if (requestGeneration === generation) inFlight = null;
      }
    })();

    inFlight = request;
    return request;
  },

  clear: () => {
    generation += 1;
    inFlight = null;
    set({
      items: [],
      count: 0,
      loaded: false,
      status: "idle",
      error: null,
    });
  },
}));
