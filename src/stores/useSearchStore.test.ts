import { afterEach, describe, expect, it, vi } from "vitest";
import { useSearchStore } from "./useSearchStore";

describe("saved search stores", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    useSearchStore.getState().reset();
    localStorage.removeItem("search-storage");
  });

  it("loads an AppGallery preview with the complete link", async () => {
    const url = "https://appgallery.huawei.com/#/app/C101291451";
    const preview = { app_id: "C101291451", name: "T-Bank", icon_url: "https://example.com/icon.png", store_url: url };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(preview));
    vi.stubGlobal("fetch", fetchMock);

    await useSearchStore.getState().runSearch(url, ["google_play"]);

    expect(fetchMock.mock.calls[0][0]).toBe(`/api/appgallery/preview?${new URLSearchParams({ url })}`);
    expect(useSearchStore.getState().appGalleryPreview).toEqual(preview);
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
