import { afterEach, describe, expect, it } from "vitest";
import { useSearchStore } from "./useSearchStore";

describe("saved search stores", () => {
  afterEach(() => {
    useSearchStore.getState().reset();
    localStorage.removeItem("search-storage");
  });

  it.each([
    { selected: [], expected: ["google_play"] },
    { selected: ["apkpure"], expected: ["google_play"] },
    { selected: ["apkpure", "rustore"], expected: ["rustore"] },
  ])("restores a usable selection from $selected", async ({ selected, expected }) => {
    localStorage.setItem("search-storage", JSON.stringify({
      state: { selectedStores: selected },
      version: 0,
    }));

    await useSearchStore.persist.rehydrate();

    expect(useSearchStore.getState().selectedStores).toEqual(expected);
  });
});
